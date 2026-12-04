const express = require('express')
const conexion = require('./db')
const { autenticar } = require('./sesionFirmada')

const router = express.Router()

// Cada consulta exige una sesión firmada y rol Administrador activo.
async function exigirAdministrador(req, res, next) {
  try {
    const [filas] = await conexion.query(
      `SELECT u.id_usuario
       FROM usuario u
       INNER JOIN rol r ON r.id_rol = u.id_rol
       WHERE u.id_usuario = ? AND u.activo = 1 AND r.nombre = 'Administrador'
       LIMIT 1`,
      [req.idUsuario]
    )
    if (!filas.length) return res.status(403).json({ mensaje: 'Acceso exclusivo para administradores.' })
    next()
  } catch (error) {
    console.error('Error de permisos en reportes:', error)
    res.status(500).json({ mensaje: 'No fue posible comprobar los permisos.' })
  }
}

function fechaValida(fecha) {
  if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false
  const [anio, mes, dia] = fecha.split('-').map(Number)
  const fechaUTC = new Date(Date.UTC(anio, mes - 1, dia))
  return fechaUTC.getUTCFullYear() === anio && fechaUTC.getUTCMonth() + 1 === mes && fechaUTC.getUTCDate() === dia
}

router.get('/admin/reportes/ventas', autenticar, exigirAdministrador, async (req, res) => {
  const { desde, hasta } = req.query
  if (!fechaValida(desde) || !fechaValida(hasta) || desde > hasta) {
    return res.status(400).json({ mensaje: 'Selecciona un rango válido de fechas (AAAA-MM-DD).' })
  }
  const dias = (Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / 86400000
  if (dias > 366) return res.status(400).json({ mensaje: 'El período máximo es de 367 días.' })

  try {
    // Ventas: pedidos creados en el período, aunque no estén pagados.
    const [[resumen]] = await conexion.query(
      `SELECT COUNT(p.id_pedido) AS cantidadPedidos,
              COALESCE(SUM(t.total), 0) AS totalVentas
       FROM pedido p
       LEFT JOIN (
         SELECT id_pedido, SUM(cantidad * precio_unitario) AS total
         FROM detalle_pedido GROUP BY id_pedido
       ) t ON t.id_pedido = p.id_pedido
       WHERE p.fecha >= ? AND p.fecha < DATE_ADD(?, INTERVAL 1 DAY)`,
      [desde, hasta]
    )

    // Cobros: pagos efectivamente marcados como Pagado EN el período.
    // No se suman pagos pendientes ni se duplican pedidos por hacer JOIN a detalles.
    const [[cobros]] = await conexion.query(
      `SELECT COUNT(pg.id_pago) AS cantidadPagos,
              COALESCE(SUM(pg.monto), 0) AS totalCobrado
       FROM pago pg
       INNER JOIN estado_pago ep ON ep.id_estado_pago = pg.id_estado_pago
       WHERE ep.nombre = 'Pagado'
         AND pg.fecha_pago >= ? AND pg.fecha_pago < DATE_ADD(?, INTERVAL 1 DAY)`,
      [desde, hasta]
    )

    const [porMetodo] = await conexion.query(
      `SELECT mp.nombre AS metodo, COUNT(pg.id_pago) AS operaciones,
              COALESCE(SUM(pg.monto), 0) AS monto
       FROM pago pg
       INNER JOIN estado_pago ep ON ep.id_estado_pago = pg.id_estado_pago
       INNER JOIN metodo_pago mp ON mp.id_metodo = pg.id_metodo
       WHERE ep.nombre = 'Pagado'
         AND pg.fecha_pago >= ? AND pg.fecha_pago < DATE_ADD(?, INTERVAL 1 DAY)
       GROUP BY mp.id_metodo, mp.nombre ORDER BY monto DESC`,
      [desde, hasta]
    )

    const [porProducto] = await conexion.query(
      `SELECT pr.nombre AS producto, SUM(dp.cantidad) AS unidades,
              COALESCE(SUM(dp.cantidad * dp.precio_unitario), 0) AS importe
       FROM pedido p
       INNER JOIN detalle_pedido dp ON dp.id_pedido = p.id_pedido
       INNER JOIN producto_variante pv ON pv.id_variante = dp.id_variante
       INNER JOIN producto pr ON pr.id_producto = pv.id_producto
       WHERE p.fecha >= ? AND p.fecha < DATE_ADD(?, INTERVAL 1 DAY)
       GROUP BY pr.id_producto, pr.nombre
       ORDER BY unidades DESC, importe DESC LIMIT 15`,
      [desde, hasta]
    )

    const [porDia] = await conexion.query(
      `SELECT DATE_FORMAT(p.fecha, '%Y-%m-%d') AS fecha,
              COUNT(DISTINCT p.id_pedido) AS pedidos,
              COALESCE(SUM(dp.cantidad * dp.precio_unitario), 0) AS ventas
       FROM pedido p
       LEFT JOIN detalle_pedido dp ON dp.id_pedido = p.id_pedido
       WHERE p.fecha >= ? AND p.fecha < DATE_ADD(?, INTERVAL 1 DAY)
       GROUP BY DATE(p.fecha) ORDER BY fecha`,
      [desde, hasta]
    )

    const [porCliente] = await conexion.query(
      `SELECT CASE WHEN p.id_usuario IS NULL THEN 'Invitados' ELSE 'Registrados' END AS tipo,
              COUNT(p.id_pedido) AS pedidos,
              COALESCE(SUM(t.total), 0) AS importe
       FROM pedido p
       LEFT JOIN (
         SELECT id_pedido, SUM(cantidad * precio_unitario) AS total
         FROM detalle_pedido GROUP BY id_pedido
       ) t ON t.id_pedido = p.id_pedido
       WHERE p.fecha >= ? AND p.fecha < DATE_ADD(?, INTERVAL 1 DAY)
       GROUP BY CASE WHEN p.id_usuario IS NULL THEN 'Invitados' ELSE 'Registrados' END`,
      [desde, hasta]
    )

    res.set('Cache-Control', 'no-store')
    res.json({
      periodo: { desde, hasta },
      resumen: {
        cantidadPedidos: Number(resumen.cantidadPedidos),
        totalVentas: Number(resumen.totalVentas),
        cantidadPagos: Number(cobros.cantidadPagos),
        totalCobrado: Number(cobros.totalCobrado)
      },
      porMetodo, porProducto, porDia, porCliente
    })
  } catch (error) {
    console.error('Error al consultar reportes:', error)
    res.status(500).json({ mensaje: 'No fue posible generar el reporte.' })
  }
})

module.exports = router
