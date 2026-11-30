
/* ==============================================
   PEDIDOS COMO INVITADO - PUNTO COLOR
   Máximo dos playeras.
   Dos imágenes por playera: frente y espalda.
   Pago presencial y entrega en el local.
   ============================================== */

const express = require('express')
const crypto = require('node:crypto')
const fs = require('node:fs/promises')
const path = require('node:path')
const multer = require('multer')
const { rateLimit } = require('express-rate-limit')
const conexion = require('./db')

const router = express.Router()

/* ==============================================
   1. LIMITAR SOLICITUDES Y ARCHIVOS
   ============================================== */

const limitar = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false
})

const cargar = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 3 * 1024 * 1024,
    files: 4,
    fields: 1
  },
  fileFilter: (req, file, cb) => {
    if (!/^((frente|espalda)_[01])$/.test(file.fieldname)) {
      return cb(new Error('Campo de imagen inválido'))
    }
    cb(null, true)
  }
}).any()

/* ==============================================
   2. VALIDAR EL CONTENIDO DE LAS IMÁGENES
   ============================================== */

function validarImagen(buffer) {
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from('89504e470d0a1a0a', 'hex')
    )
  ) return '.png'

  if (
    buffer.length >= 3 &&
    buffer.subarray(0, 3).equals(
      Buffer.from('ffd8ff', 'hex')
    )
  ) return '.jpg'

  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) return '.webp'

  return null
}

function errorHttp(mensaje, status = 400) {
  return Object.assign(new Error(mensaje), { status })
}

/* ==============================================
   3. REGISTRAR PEDIDO DE INVITADO
   ============================================== */

router.post('/invitados/pedidos', limitar, (req, res) => {
  cargar(req, res, async (errorCarga) => {

    if (errorCarga) {
      return res.status(400).json({
        mensaje: errorCarga.message
      })
    }

    let tx
    const archivosGuardados = []

    try {
      const datos = JSON.parse(req.body.datos || '{}')

      const nombre = String(datos.nombre || '').trim()
      const telefono = String(datos.telefono || '').trim()
      const metodo = String(datos.metodo || '').trim()
      const items = datos.items

      /* Validar datos del invitado */

      if (
        nombre.length < 2 ||
        nombre.length > 120 ||
        !/^[0-9+()\s-]{8,20}$/.test(telefono)
      ) {
        throw errorHttp('Nombre o teléfono inválidos')
      }

      /* Validar método de pago */

      if (!['Efectivo', 'Tarjeta'].includes(metodo)) {
        throw errorHttp('Método de pago inválido')
      }

      /* Limitar el pedido a dos unidades */

      if (
        !Array.isArray(items) ||
        items.length < 1 ||
        items.length > 2 ||
        items.some(i =>
          !Number.isInteger(Number(i.id_variante)) ||
          Number(i.id_variante) < 1 ||
          Number(i.cantidad) !== 1
        )
      ) {
        throw errorHttp('Solo puedes pedir una o dos playeras')
      }

      /* Validar archivos y su posición */

      const archivos = []

      for (const archivo of req.files || []) {
        const posicionIndice = archivo.fieldname.split('_')
        if (Number(posicionIndice[1]) >= items.length) {
          throw errorHttp('Imagen asociada a artículo inexistente')
        }

        const extension = validarImagen(archivo.buffer)

        if (!extension) {
          throw errorHttp('Solo imágenes PNG, JPG o WEBP válidas')
        }

        archivos.push({ ...archivo, extension })
      }

      /* Iniciar transacción SQL */

      tx = await conexion.getConnection()
      await tx.beginTransaction()

      /* Consultar catálogos */

      const [[estado]] = await tx.query(
        "SELECT id_estado FROM estado_pedido WHERE nombre='Pendiente' LIMIT 1"
      )

      const [[estadoPago]] = await tx.query(
        "SELECT id_estado_pago FROM estado_pago WHERE nombre='Pendiente' LIMIT 1"
      )

      const [[metodoPago]] = await tx.query(
        "SELECT id_metodo FROM metodo_pago WHERE nombre=? LIMIT 1",
        [metodo]
      )

      if (!estado || !estadoPago || !metodoPago) {
        throw errorHttp('Faltan catálogos de pedidos o pagos', 500)
      }

      /* ==============================================
         4. CONSULTAR VARIANTES Y PRECIOS DESDE MYSQL
         ============================================== */

      const ids = [
        ...new Set(items.map(i => Number(i.id_variante)))
      ].sort((a, b) => a - b)

      const variantes = new Map()

      for (const id of ids) {
        const [resultado] = await tx.query(`
          SELECT
            v.id_variante,
            v.stock,
            v.precio_adicional,
            p.nombre,
            p.precio_base,
            p.activo,
            c.nombre AS categoria
          FROM producto_variante v
          JOIN producto p
            ON p.id_producto = v.id_producto
          JOIN categoria c
            ON c.id_categoria = p.id_categoria
          WHERE v.id_variante = ?
          FOR UPDATE
        `, [id])

        if (
          !resultado.length ||
          !resultado[0].activo ||
          !/playera/i.test(
            resultado[0].categoria + ' ' + resultado[0].nombre
          )
        ) {
          throw errorHttp('Selecciona una playera válida')
        }

        variantes.set(id, resultado[0])
      }

      /* Verificar existencias */

      const consumos = new Map()

      for (const item of items) {
        const id = Number(item.id_variante)
        consumos.set(id, (consumos.get(id) || 0) + 1)
      }

      for (const [id, cantidad] of consumos) {
        if (variantes.get(id).stock < cantidad) {
          throw errorHttp('Existencias insuficientes')
        }
      }

      /* ==============================================
         5. CREAR INVITADO Y PEDIDO
         ============================================== */

      const [invitado] = await tx.query(
        'INSERT INTO invitado (nombre, telefono) VALUES (?, ?)',
        [nombre, telefono]
      )

      const codigo = 'PC-I-' +
        crypto.randomBytes(16).toString('hex').toUpperCase()

      const hash = crypto
        .createHash('sha256')
        .update(codigo)
        .digest('hex')

      const [pedido] = await tx.query(`
        INSERT INTO pedido (
          id_usuario,
          id_invitado,
          id_estado,
          folio,
          fecha,
          tipo_entrega,
          direccion_entrega,
          observaciones,
          seguimiento_hash
        )
        VALUES (
          NULL, ?, ?, '', NOW(),
          'recoger', NULL, ?, ?
        )
      `, [
        invitado.insertId,
        estado.id_estado,
        'Pedido invitado; pago presencial',
        hash
      ])

      const folio = 'PC-I-' +
        String(pedido.insertId).padStart(6, '0')

      await tx.query(
        'UPDATE pedido SET folio=? WHERE id_pedido=?',
        [folio, pedido.insertId]
      )

      /* ==============================================
         6. REGISTRAR PRODUCTOS Y DISEÑOS
         ============================================== */

      const carpeta = path.join(
        __dirname,
        'archivos_privados',
        'pedidos',
        String(pedido.insertId)
      )

      await fs.mkdir(carpeta, { recursive: true })

      let total = 0

      for (let i = 0; i < items.length; i++) {

        const variante = variantes.get(
          Number(items[i].id_variante)
        )

        const precio =
          Number(variante.precio_base) +
          Number(variante.precio_adicional || 0)

        total += precio

        const [detalle] = await tx.query(`
          INSERT INTO detalle_pedido (
            id_pedido,
            id_variante,
            cantidad,
            precio_unitario
          )
          VALUES (?, ?, 1, ?)
        `, [
          pedido.insertId,
          variante.id_variante,
          precio
        ])

        for (const posicion of ['frente', 'espalda']) {

          const archivo = archivos.find(
            f => f.fieldname === `${posicion}_${i}`
          )

          if (!archivo) continue

          const nombreArchivo =
            crypto.randomUUID() + archivo.extension

          const ubicacion = path.join(carpeta, nombreArchivo)

          await fs.writeFile(
            ubicacion,
            archivo.buffer,
            { flag: 'wx' }
          )

          archivosGuardados.push(ubicacion)

          await tx.query(`
            INSERT INTO diseno_pedido (
              id_detalle,
              posicion,
              archivo
            )
            VALUES (?, ?, ?)
          `, [
            detalle.insertId,
            posicion,
            path.posix.join(
              'pedidos',
              String(pedido.insertId),
              nombreArchivo
            )
          ])
        }
      }

      /* Descontar inventario */

      for (const [id, cantidad] of consumos) {

        const [resultado] = await tx.query(`
          UPDATE producto_variante
          SET stock = stock - ?
          WHERE id_variante = ?
            AND stock >= ?
        `, [cantidad, id, cantidad])

        if (resultado.affectedRows !== 1) {
          throw errorHttp('Stock insuficiente')
        }
      }

      /* ==============================================
         7. REGISTRAR PAGO PENDIENTE
         ============================================== */

      if (!(total > 0)) {
        throw errorHttp('El precio del pedido no es válido')
      }

      await tx.query(`
        INSERT INTO pago (
          id_pedido,
          id_metodo,
          id_estado_pago,
          monto,
          fecha_pago,
          referencia
        )
        VALUES (?, ?, ?, ?, NULL, NULL)
      `, [
        pedido.insertId,
        metodoPago.id_metodo,
        estadoPago.id_estado_pago,
        total
      ])

      /* Confirmar toda la operación */

      await tx.commit()

      res.status(201).json({
        folio,
        codigo_seguimiento: codigo,
        estado: 'Pendiente',
        total,
        metodo,
        entrega: 'Recoger en el local'
      })

    } catch (error) {

      if (tx) {
        try { await tx.rollback() } catch {}
      }

      await Promise.all(
        archivosGuardados.map(
          archivo => fs.unlink(archivo).catch(() => {})
        )
      )

      console.error('Pedido invitado:', error.message)

      res.status(error.status || 500).json({
        mensaje: error.status
          ? error.message
          : 'No se pudo guardar el pedido'
      })

    } finally {
      if (tx) tx.release()
    }
  })
})

/* ==============================================
   8. CONSULTAR PEDIDO MEDIANTE CÓDIGO SECRETO
   ============================================== */

router.post(
  '/invitados/seguimiento',
  limitar,
  async (req, res) => {

    try {

      const codigo = String(
        req.body.codigo || ''
      ).trim().toUpperCase()

      if (!/^PC-I-[A-F0-9]{32}$/.test(codigo)) {
        return res.status(400).json({
          mensaje: 'Código de seguimiento inválido'
        })
      }

      const hash = crypto
        .createHash('sha256')
        .update(codigo)
        .digest('hex')

      const [pedidos] = await conexion.query(`
        SELECT
          p.folio,
          ep.nombre AS estado,
          p.fecha,
          (
            SELECT COALESCE(
              SUM(d.cantidad * d.precio_unitario), 0
            )
            FROM detalle_pedido d
            WHERE d.id_pedido = p.id_pedido
          ) AS total
        FROM pedido p
        JOIN estado_pedido ep
          ON ep.id_estado = p.id_estado
        WHERE p.seguimiento_hash = ?
          AND p.id_invitado IS NOT NULL
        LIMIT 1
      `, [hash])

      if (!pedidos.length) {
        return res.status(404).json({
          mensaje: 'Pedido no encontrado'
        })
      }

      res.json({
        folio: pedidos[0].folio,
        estado: pedidos[0].estado,
        fecha: pedidos[0].fecha,
        total: pedidos[0].total,
        entrega: 'Recoger en el local'
      })

    } catch (error) {

      console.error('Seguimiento:', error.message)

      res.status(500).json({
        mensaje: 'No se pudo consultar el pedido'
      })
    }
  }
)

module.exports = router
