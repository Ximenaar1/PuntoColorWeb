/* ============================================================
   PEDIDOS PERSONALIZADOS DE CLIENTES REGISTRADOS
   - Sin límite fijo de renglones ni cantidad de productos.
   - Precio y existencias consultados siempre en MySQL.
   - Fotografías por detalle en una petición separada, de 2 en 2.
   - Requiere token firmado de sesión.
   ============================================================ */
const express = require('express')
const multer = require('multer')
const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const { rateLimit } = require('express-rate-limit')
const db = require('./db')
const { autenticar } = require('./sesionFirmada')
const { soloLlevaFrente, MENSAJE_SOLO_FRENTE } = require('./reglasProductos')

const router = express.Router()
const limitar = rateLimit({ windowMs: 15 * 60 * 1000, limit: 80, standardHeaders: 'draft-7', legacyHeaders: false })

const cargar = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
    files: 2
  },
  fileFilter: (_req, archivo, cb) =>
    cb(null, ['frente', 'espalda'].includes(archivo.fieldname))
}).fields([
  { name: 'frente', maxCount: 1 },
  { name: 'espalda', maxCount: 1 }
])

function extensionValida(bytes) {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return '.png'
  if (bytes.length >= 3 && bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))) return '.jpg'
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return '.webp'
  return null
}

function fallo(mensaje, status = 400) {
  return Object.assign(new Error(mensaje), { status })
}

router.post('/registrados/personalizados', limitar, autenticar, async (req, res) => {
  let tx
  try {
    const items = req.body.items
    const metodo = String(req.body.metodo || '')
    const observaciones = String(req.body.observaciones || '').trim()
    if (!Array.isArray(items) || items.length === 0 || observaciones.length > 1000 || !['Efectivo', 'Tarjeta'].includes(metodo)) {
      throw fallo('Completa los productos y selecciona el método de pago.')
    }
    const cantidades = new Map()
    for (const item of items) {
      const id = Number(item.id_variante)
      const cantidad = Number(item.cantidad)
      if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(cantidad) || cantidad < 1) {
        throw fallo('Revisa las variantes y cantidades.')
      }
      const suma = (cantidades.get(id) || 0) + cantidad
      if (!Number.isSafeInteger(suma)) throw fallo('Cantidad inválida')
      cantidades.set(id, suma)
    }
    tx = await db.getConnection()
    await tx.beginTransaction()
    const [[usuario]] = await tx.query('SELECT id_usuario FROM usuario WHERE id_usuario=? AND activo=1 LIMIT 1', [req.idUsuario])
    if (!usuario) throw fallo('Cuenta no disponible', 403)
    const [[estado]] = await tx.query("SELECT id_estado FROM estado_pedido WHERE nombre='Pendiente' LIMIT 1")
    const [[estadoPago]] = await tx.query("SELECT id_estado_pago FROM estado_pago WHERE nombre='Pendiente' LIMIT 1")
    const [[metodoPago]] = await tx.query('SELECT id_metodo FROM metodo_pago WHERE nombre=? LIMIT 1', [metodo])
    if (!estado || !estadoPago || !metodoPago) throw fallo('Faltan catálogos de estado o pago.', 500)

    const variantes = new Map()
    for (const id of [...cantidades.keys()].sort((a, b) => a - b)) {
      const [[variante]] = await tx.query(`
        SELECT v.id_variante, v.stock, p.activo,
               (p.precio_base + COALESCE(v.precio_adicional,0)) AS precio_unitario
        FROM producto_variante v JOIN producto p ON p.id_producto=v.id_producto
        WHERE v.id_variante=? FOR UPDATE
      `, [id])
      if (!variante || Number(variante.activo) !== 1) throw fallo('Uno de los productos ya no está disponible.')
      if (Number(variante.stock) < cantidades.get(id)) throw fallo('No hay existencias suficientes para uno de los productos.')
      variantes.set(id, variante)
    }

    const [pedido] = await tx.query(`
      INSERT INTO pedido (id_usuario,id_estado,folio,fecha,tipo_entrega,direccion_entrega,observaciones)
      VALUES (?,?,'',NOW(),'recoger',NULL,?)
    `, [req.idUsuario, estado.id_estado, observaciones || 'Pedido personalizado desde la web'])
    const folio = `PC-R-${String(pedido.insertId).padStart(6, '0')}`
    await tx.query('UPDATE pedido SET folio=? WHERE id_pedido=?', [folio, pedido.insertId])

    let total = 0
    const detalles = []
    for (let i = 0; i < items.length; i++) {
      const id = Number(items[i].id_variante)
      const cantidad = Number(items[i].cantidad)
      const precio = Number(variantes.get(id).precio_unitario)
      if (!Number.isFinite(precio) || precio < 0) throw fallo('Precio no disponible.')
      total += cantidad * precio
      const [detalle] = await tx.query(`
        INSERT INTO detalle_pedido (id_pedido,id_variante,cantidad,precio_unitario)
        VALUES (?,?,?,?)
      `, [pedido.insertId, id, cantidad, precio])
      detalles.push({ indice: i, id_detalle: detalle.insertId })
    }
    if (!Number.isFinite(total) || total <= 0) throw fallo('Total no válido.')
    for (const [id, cantidad] of cantidades) {
      const [resultado] = await tx.query(`
        UPDATE producto_variante SET stock=stock-?
        WHERE id_variante=? AND stock>=?
      `, [cantidad, id, cantidad])
      if (resultado.affectedRows !== 1) throw fallo('Existencias insuficientes.')
    }
    await tx.query(`
      INSERT INTO pago (id_pedido,id_metodo,id_estado_pago,monto,fecha_pago,referencia)
      VALUES (?,?,?,?,NULL,NULL)
    `, [pedido.insertId, metodoPago.id_metodo, estadoPago.id_estado_pago, total.toFixed(2)])
    await tx.commit()
    res.status(201).json({ id_pedido: pedido.insertId, folio, total, estado: 'Pendiente', detalles })
  } catch (err) {
    if (tx) { try { await tx.rollback() } catch {} }
    console.error('Pedido personalizado registrado:', err.message)
    res.status(err.status || 500).json({ mensaje: err.status ? err.message : 'No fue posible registrar el pedido.' })
  } finally { if (tx) tx.release() }
})

router.post('/registrados/personalizados/:pedido/:detalle/disenos', limitar, autenticar, (req, res) => {
  cargar(req, res, async (errorCarga) => {
    if (errorCarga) return res.status(400).json({ mensaje: errorCarga.message })
    const idPedido = Number(req.params.pedido)
    const idDetalle = Number(req.params.detalle)
    const archivos = Object.entries(req.files || {}).flatMap(([posicion, arr]) => arr.map(archivo => ({ posicion, archivo })))
    if (!Number.isSafeInteger(idPedido) || !Number.isSafeInteger(idDetalle) || idPedido < 1 || idDetalle < 1 || archivos.length === 0) {
      return res.status(400).json({ mensaje: 'Archivos o detalle inválidos.' })
    }
    let tx
    const escritos = []
    try {
      const validados = archivos.map(({ posicion, archivo }) => {
        const extension = extensionValida(archivo.buffer)
        if (!extension) throw fallo('Solo PNG, JPG y WEBP válidos de máximo 50 MB.')
        return { posicion, archivo, extension }
      })
      tx = await db.getConnection()
      await tx.beginTransaction()
      const [existe] = await tx.query(`
        SELECT d.id_detalle, pr.nombre AS producto
        FROM detalle_pedido d
        JOIN pedido p ON p.id_pedido=d.id_pedido
        JOIN producto_variante v ON v.id_variante=d.id_variante
        JOIN producto pr ON pr.id_producto=v.id_producto
        WHERE d.id_detalle=? AND p.id_pedido=? AND p.id_usuario=? FOR UPDATE OF d, p
      `, [idDetalle, idPedido, req.idUsuario])
      if (!existe.length) throw fallo('No puedes modificar este pedido.', 403)
      // Regla de negocio: algunos productos (gorras, hoodies) solo llevan diseño al frente.
      if (soloLlevaFrente(existe[0].producto) &&validados.some(v => v.posicion === 'espalda')) {
        throw fallo(MENSAJE_SOLO_FRENTE)
      }
      const carpeta = path.join(__dirname, 'archivos_privados', 'pedidos', String(idPedido))
      await fs.mkdir(carpeta, { recursive: true })
      for (const { posicion, archivo, extension } of validados) {
        const nombre = `${crypto.randomUUID()}${extension}`
        const ruta = path.join(carpeta, nombre)
        await fs.writeFile(ruta, archivo.buffer, { flag: 'wx' })
        escritos.push(ruta)
        await tx.query(`
          INSERT INTO diseno_pedido (id_detalle,posicion,archivo) VALUES (?,?,?)
        `, [idDetalle, posicion, path.posix.join('pedidos', String(idPedido), nombre)])
      }
      await tx.commit()
      res.status(201).json({ mensaje: 'Diseños guardados correctamente.' })
    } catch (err) {
      if (tx) { try { await tx.rollback() } catch {} }
      await Promise.all(escritos.map(p => fs.unlink(p).catch(() => {})))
      console.error('Diseño registrado:', err.message)
      res.status(err.status || (err.code === 'ER_DUP_ENTRY' ? 409 : 500)).json({ mensaje: err.status ? err.message : err.code === 'ER_DUP_ENTRY' ? 'Ya existe una imagen para esta posición.' : 'No fue posible guardar los diseños.' })
    } finally { if (tx) tx.release() }
  })
})

module.exports = router
