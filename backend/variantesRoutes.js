
const express = require('express')
const conexion = require('./db')
const { soloLlevaFrente } = require('./reglasProductos')

const router = express.Router()

/* =========================================================
   VALIDACIONES
   ========================================================= */

function enteroPositivo(valor, campo) {
  const numero = Number(valor)

  if (!Number.isSafeInteger(numero) || numero <= 0) {
    throw new Error(`${campo} no válido.`)
  }

  return numero
}

function validarDatos(datos) {
  const sku = String(datos.sku || '').trim().toUpperCase()
  const stock = Number(datos.stock ?? 0)
  const precio = Number(datos.precio_adicional ?? 0)

  if (!sku || sku.length > 50) {
    throw new Error('El SKU debe tener entre 1 y 50 caracteres.')
  }

  if (!Number.isSafeInteger(stock) || stock < 0 || stock > 2147483647) {
    throw new Error('El stock debe ser un número entero no negativo.')
  }

  if (!Number.isFinite(precio) || precio < 0 || precio > 99999999.99) {
    throw new Error('El precio adicional no es válido.')
  }

  return {
    sku,
    stock,
    precio_adicional: precio
  }
}

/* =========================================================
   OBTENER O CREAR TALLA
   ========================================================= */

async function obtenerOCrearTalla(cliente, idTalla, nombreTalla) {
  if (idTalla) {
    return enteroPositivo(idTalla, 'Talla')
  }

  const nombre = String(nombreTalla || '').trim()

  if (!nombre || nombre.length > 20) {
    throw new Error('Indica una talla válida.')
  }

  const [resultado] = await cliente.query(
    `INSERT INTO talla (nombre)
     VALUES (?)
     ON DUPLICATE KEY UPDATE
       id_talla = LAST_INSERT_ID(id_talla)`,
    [nombre]
  )

  return resultado.insertId
}

/* =========================================================
   OBTENER O CREAR COLOR
   ========================================================= */

async function obtenerOCrearColor(cliente, idColor, nombreColor) {
  if (idColor) {
    return enteroPositivo(idColor, 'Color')
  }

  const nombre = String(nombreColor || '').trim()

  if (!nombre || nombre.length > 50) {
    throw new Error('Indica un color válido.')
  }

  const [resultado] = await cliente.query(
    `INSERT INTO color (nombre)
     VALUES (?)
     ON DUPLICATE KEY UPDATE
       id_color = LAST_INSERT_ID(id_color)`,
    [nombre]
  )

  return resultado.insertId
}

/* =========================================================
   OBTENER TODAS LAS VARIANTES
   ========================================================= */

router.get('/variantes', async (req, res) => {
  try {
    const [variantes] = await conexion.query(`
      SELECT
        pv.id_variante,
        pv.id_producto,
        pv.id_publico,
        pv.id_corte,
        pv.id_talla,
        pv.id_color,
        pv.sku,
        pv.stock,
        pv.precio_adicional,

        p.nombre AS producto,
        p.precio_base,

        pu.nombre AS publico,
        co.nombre AS corte,
        t.nombre AS talla,
        c.nombre AS color,
        c.codigo_hex

      FROM producto_variante pv

      INNER JOIN producto p
        ON p.id_producto = pv.id_producto

      INNER JOIN publico pu
        ON pu.id_publico = pv.id_publico

      INNER JOIN corte co
        ON co.id_corte = pv.id_corte

      LEFT JOIN talla t
        ON t.id_talla = pv.id_talla

      LEFT JOIN color c
        ON c.id_color = pv.id_color

      ORDER BY
        p.nombre,
        pv.id_publico,
        pv.id_corte,
        pv.id_variante
    `)

    // La pantalla usa solo_frente para ocultar la imagen de espalda.
    res.json(variantes.map(v => ({
      ...v,
      solo_frente: soloLlevaFrente(v.producto)
    })))

  } catch (error) {
    console.error('Error obteniendo variantes:', error)

    res.status(500).json({
      mensaje: 'No fue posible obtener las variantes.'
    })
  }
})

/* =========================================================
   CATÁLOGOS
   ========================================================= */

router.get('/tallas', async (req, res) => {
  try {
    const [datos] = await conexion.query(`
      SELECT id_talla, nombre
      FROM talla
      ORDER BY id_talla
    `)

    res.json(datos)

  } catch (error) {
    res.status(500).json({
      mensaje: 'No fue posible obtener las tallas.'
    })
  }
})

router.get('/colores', async (req, res) => {
  try {
    const [datos] = await conexion.query(`
      SELECT id_color, nombre, codigo_hex
      FROM color
      ORDER BY nombre
    `)

    res.json(datos)

  } catch (error) {
    res.status(500).json({
      mensaje: 'No fue posible obtener los colores.'
    })
  }
})

router.get('/publicos', async (req, res) => {
  try {
    const [datos] = await conexion.query(`
      SELECT id_publico, nombre
      FROM publico
      ORDER BY id_publico
    `)

    res.json(datos)

  } catch (error) {
    res.status(500).json({
      mensaje: 'No fue posible obtener los públicos.'
    })
  }
})

router.get('/cortes', async (req, res) => {
  try {
    const [datos] = await conexion.query(`
      SELECT id_corte, nombre
      FROM corte
      ORDER BY id_corte
    `)

    res.json(datos)

  } catch (error) {
    res.status(500).json({
      mensaje: 'No fue posible obtener los cortes.'
    })
  }
})

/* =========================================================
   PREPARAR ATRIBUTOS DE VARIANTE
   ========================================================= */

async function prepararAtributos(cliente, datos, anterior = {}) {

  const idPublico = enteroPositivo(
    datos.id_publico ?? anterior.id_publico ?? 1,
    'Público'
  )

  const idCorte = enteroPositivo(
    datos.id_corte ?? anterior.id_corte ?? 1,
    'Corte'
  )

  const idTalla = await obtenerOCrearTalla(
    cliente,
    datos.id_talla,
    datos.talla
  )

  const idColor = await obtenerOCrearColor(
    cliente,
    datos.id_color,
    datos.color
  )

  return {
    idPublico,
    idCorte,
    idTalla,
    idColor
  }
}

/* =========================================================
   INSERTAR VARIANTE
   ========================================================= */

async function insertarVariante(cliente, datos) {

  const idProducto = enteroPositivo(
    datos.id_producto,
    'Producto'
  )

  const { sku, stock, precio_adicional } =
    validarDatos(datos)

  const atributos =
    await prepararAtributos(cliente, datos)

  const [resultado] = await cliente.query(`
    INSERT INTO producto_variante (
      id_producto,
      id_publico,
      id_corte,
      id_talla,
      id_color,
      sku,
      stock,
      precio_adicional
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    idProducto,
    atributos.idPublico,
    atributos.idCorte,
    atributos.idTalla,
    atributos.idColor,
    sku,
    stock,
    precio_adicional
  ])

  return resultado.insertId
}

/* =========================================================
   MANEJO DE ERRORES
   ========================================================= */

function responderError(res, error) {

  console.error('Error de variantes:', error)

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      mensaje:
        'Ya existe una variante con ese SKU o combinación de características.'
    })
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      mensaje:
        'El producto o alguna de sus características no existe.'
    })
  }

  if (error.code) {
    return res.status(500).json({
      mensaje: 'No fue posible guardar la variante.'
    })
  }

  return res.status(400).json({
    mensaje: error.message || 'No fue posible guardar la variante.'
  })
}

/* =========================================================
   AGREGAR UNA VARIANTE
   ========================================================= */

router.post('/variantes', async (req, res) => {

  let cliente

  try {
    cliente = await conexion.getConnection()
    await cliente.beginTransaction()

    const idVariante = await insertarVariante(
      cliente,
      req.body
    )

    await cliente.commit()

    res.status(201).json({
      mensaje: 'Variante agregada correctamente.',
      id_variante: idVariante
    })

  } catch (error) {
    if (cliente) await cliente.rollback()

    responderError(res, error)

  } finally {
    if (cliente) cliente.release()
  }
})

/* =========================================================
   CREAR VARIANTES MASIVAMENTE
   ========================================================= */

router.post('/variantes/masivas', async (req, res) => {

  let cliente

  try {
    const { id_producto, variantes } = req.body

    if (
      !Array.isArray(variantes) ||
      variantes.length === 0 ||
      variantes.length > 200
    ) {
      throw new Error(
        'Debes proporcionar entre 1 y 200 variantes.'
      )
    }

    cliente = await conexion.getConnection()
    await cliente.beginTransaction()

    const ids = []

    for (const variante of variantes) {

      const id = await insertarVariante(cliente, {
        ...variante,
        id_producto
      })

      ids.push(id)
    }

    await cliente.commit()

    res.status(201).json({
      mensaje: `${ids.length} variantes creadas correctamente.`,
      cantidad: ids.length,
      ids
    })

  } catch (error) {
    if (cliente) await cliente.rollback()

    responderError(res, error)

  } finally {
    if (cliente) cliente.release()
  }
})

/* =========================================================
   EDITAR VARIANTE
   ========================================================= */

router.put('/variantes/:id', async (req, res) => {

  let cliente

  try {
    const idVariante = enteroPositivo(
      req.params.id,
      'Variante'
    )

    cliente = await conexion.getConnection()
    await cliente.beginTransaction()

    const [existentes] = await cliente.query(`
      SELECT *
      FROM producto_variante
      WHERE id_variante = ?
      FOR UPDATE
    `, [idVariante])

    if (existentes.length === 0) {
      await cliente.rollback()

      return res.status(404).json({
        mensaje: 'La variante no existe.'
      })
    }

    const anterior = existentes[0]

    const { sku, stock, precio_adicional } =
      validarDatos({
        ...anterior,
        ...req.body
      })

    const atributos = await prepararAtributos(
      cliente,
      {
        ...req.body,
        id_talla:
          req.body.id_talla ??
          (req.body.talla ? null : anterior.id_talla),
        id_color:
          req.body.id_color ??
          (req.body.color ? null : anterior.id_color)
      },
      anterior
    )

    await cliente.query(`
      UPDATE producto_variante
      SET
        id_publico = ?,
        id_corte = ?,
        id_talla = ?,
        id_color = ?,
        sku = ?,
        stock = ?,
        precio_adicional = ?
      WHERE id_variante = ?
    `, [
      atributos.idPublico,
      atributos.idCorte,
      atributos.idTalla,
      atributos.idColor,
      sku,
      stock,
      precio_adicional,
      idVariante
    ])

    await cliente.commit()

    res.json({
      mensaje: 'Variante actualizada correctamente.'
    })

  } catch (error) {
    if (cliente) await cliente.rollback()

    responderError(res, error)

  } finally {
    if (cliente) cliente.release()
  }
})

/* =========================================================
   ACTUALIZAR STOCK
   ========================================================= */

router.patch('/variantes/:id/stock', async (req, res) => {
  try {
    const idVariante = enteroPositivo(
      req.params.id,
      'Variante'
    )

    const stock = Number(req.body.stock)

    if (
      req.body.stock == null ||
      req.body.stock === '' ||
      !Number.isSafeInteger(stock) ||
      stock < 0 ||
      stock > 2147483647
    ) {
      return res.status(400).json({
        mensaje: 'El stock indicado no es válido.'
      })
    }

    const [resultado] = await conexion.query(`
      UPDATE producto_variante
      SET stock = ?
      WHERE id_variante = ?
    `, [stock, idVariante])

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensaje: 'La variante no existe.'
      })
    }

    res.json({
      mensaje: 'Stock actualizado correctamente.',
      stock
    })

  } catch (error) {
    responderError(res, error)
  }
})

module.exports = router
