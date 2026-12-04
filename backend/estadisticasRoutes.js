const express = require('express')

const conexion = require('./db')

const router = express.Router()


/* =========================================================
   RESUMEN DE CADA PEDIDO
   ========================================================= */

/*
  Total, pagado y fecha en que quedó pagado, uno por pedido.
  Se calculan con subconsultas y no con JOIN: un pedido con
  3 detalles y 2 pagos daría 6 renglones y los montos
  saldrían multiplicados.

  Solo cuentan los pagos con estado 'Pagado' (misma fórmula
  que pagosRoutes.js). Incluye clientes registrados e invitados.
*/

const RESUMEN_PEDIDOS = `
  SELECT
    p.id_pedido,

    COALESCE(
      (
        SELECT SUM(dp.cantidad * dp.precio_unitario)
        FROM detalle_pedido dp
        WHERE dp.id_pedido = p.id_pedido
      ),
      0
    ) AS total,

    COALESCE(
      (
        SELECT SUM(pg.monto)
        FROM pago pg
        INNER JOIN estado_pago epa
          ON epa.id_estado_pago = pg.id_estado_pago
        WHERE pg.id_pedido = p.id_pedido
          AND epa.nombre = 'Pagado'
      ),
      0
    ) AS pagado,

    (
      SELECT MAX(pg.fecha_pago)
      FROM pago pg
      INNER JOIN estado_pago epa
        ON epa.id_estado_pago = pg.id_estado_pago
      WHERE pg.id_pedido = p.id_pedido
        AND epa.nombre = 'Pagado'
    ) AS fecha_liquidacion

  FROM pedido p
`


/*
  Pedidos vendidos en un mes: pagados al 100 % y cuyo
  último pago 'Pagado' cae dentro del rango [?, ?).
*/

const PEDIDOS_VENDIDOS_EN_RANGO = `
  SELECT r.id_pedido
  FROM (${RESUMEN_PEDIDOS}) r
  WHERE r.total > 0
    AND r.pagado >= r.total
    AND r.fecha_liquidacion >= ?
    AND r.fecha_liquidacion < ?
`


/* =========================================================
   FECHAS
   ========================================================= */

/*
  Devuelve 'AAAA-MM'. El mes puede pasarse de 1 a 12
  (por ejemplo 0 o 13) y se acomoda al año que corresponde.
*/

function textoMes(
  anio,
  mes
) {

  const fecha =
    new Date(
      Date.UTC(anio, mes - 1, 1)
    )

  return `${fecha.getUTCFullYear()}-${String(
    fecha.getUTCMonth() + 1
  ).padStart(2, '0')}`

}


function mesActual() {

  const hoy =
    new Date()

  return textoMes(
    hoy.getFullYear(),
    hoy.getMonth() + 1
  )

}


/* Redondea a centavos para no mandar 1234.5000 */

function dinero(
  valor
) {

  return Math.round(
    Number(valor || 0) * 100
  ) / 100

}


/* =========================================================
   ESTADÍSTICAS DEL ADMINISTRADOR
   ========================================================= */

/*
  seguridadRoutes.js ya exige sesión de Administrador para
  /api/estadisticas. Esta revisión es un segundo candado por
  si alguien cambia el orden de las rutas en server.js.
*/

router.get(
  '/estadisticas',
  async (req, res) => {

    if (
      !req.usuarioActual ||
      req.usuarioActual.rol !== 'Administrador'
    ) {

      return res
        .status(403)
        .json({
          mensaje:
            'Acceso exclusivo de administración.'
        })

    }


    /* ================= VALIDAR MES ================= */

    const mes =
      req.query.mes === undefined
        ? mesActual()
        : String(req.query.mes)


    if (
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)
    ) {

      return res
        .status(400)
        .json({
          mensaje:
            'El mes debe tener el formato AAAA-MM.'
        })

    }


    const anio =
      Number(mes.slice(0, 4))

    const numeroMes =
      Number(mes.slice(5, 7))


    /*
      Rangos [inicio, fin): incluye todo el último día
      del mes sin depender de la hora.
    */

    const inicioMes =
      `${mes}-01`

    const finMes =
      `${textoMes(anio, numeroMes + 1)}-01`

    const inicioDoceMeses =
      `${textoMes(anio, numeroMes - 11)}-01`


    try {

      const [
        [ingresosMes],
        [pedidosMes],
        [ticket],
        [porCobrar],
        [topPiezas],
        [topIngresos],
        [ventasMeses],
        [estados],
        [pendientes]
      ] = await Promise.all([


        /* ---------- 1. Ingresos cobrados del mes ---------- */

        conexion.query(
          `
          SELECT
            COALESCE(SUM(pg.monto), 0) AS ingresos

          FROM pago pg

          INNER JOIN estado_pago epa
            ON epa.id_estado_pago = pg.id_estado_pago

          WHERE
            epa.nombre = 'Pagado'
            AND pg.fecha_pago >= ?
            AND pg.fecha_pago < ?
          `,
          [inicioMes, finMes]
        ),


        /* ---------- 1. Pedidos creados en el mes ---------- */

        conexion.query(
          `
          SELECT
            COUNT(*) AS pedidos

          FROM pedido

          WHERE
            fecha >= ?
            AND fecha < ?
          `,
          [inicioMes, finMes]
        ),


        /* ---------- 1. Ticket promedio ---------- */

        conexion.query(
          `
          SELECT
            COALESCE(AVG(r.total), 0) AS promedio,
            COUNT(*) AS pedidos

          FROM (${RESUMEN_PEDIDOS}) r

          WHERE
            r.total > 0
            AND r.pagado >= r.total
            AND r.fecha_liquidacion >= ?
            AND r.fecha_liquidacion < ?
          `,
          [inicioMes, finMes]
        ),


        /* ---------- 1. Dinero por cobrar (hoy) ---------- */

        conexion.query(
          `
          SELECT
            COALESCE(SUM(r.total - r.pagado), 0) AS saldo,
            COUNT(*) AS pedidos

          FROM (${RESUMEN_PEDIDOS}) r

          WHERE
            r.total - r.pagado > 0
          `
        ),


        /* ---------- 2. Top 5 por piezas ---------- */

        /*
          Cada detalle tiene una sola variante y cada
          variante un solo producto: este JOIN no duplica.
        */

        conexion.query(
          `
          SELECT
            pr.id_producto,
            pr.nombre,
            SUM(dp.cantidad) AS piezas,
            SUM(dp.cantidad * dp.precio_unitario) AS ingresos

          FROM detalle_pedido dp

          INNER JOIN producto_variante pv
            ON pv.id_variante = dp.id_variante

          INNER JOIN producto pr
            ON pr.id_producto = pv.id_producto

          WHERE
            dp.id_pedido IN (${PEDIDOS_VENDIDOS_EN_RANGO})

          GROUP BY
            pr.id_producto,
            pr.nombre

          ORDER BY
            piezas DESC,
            ingresos DESC

          LIMIT 5
          `,
          [inicioMes, finMes]
        ),


        /* ---------- 2. Top 5 por ingresos ---------- */

        conexion.query(
          `
          SELECT
            pr.id_producto,
            pr.nombre,
            SUM(dp.cantidad) AS piezas,
            SUM(dp.cantidad * dp.precio_unitario) AS ingresos

          FROM detalle_pedido dp

          INNER JOIN producto_variante pv
            ON pv.id_variante = dp.id_variante

          INNER JOIN producto pr
            ON pr.id_producto = pv.id_producto

          WHERE
            dp.id_pedido IN (${PEDIDOS_VENDIDOS_EN_RANGO})

          GROUP BY
            pr.id_producto,
            pr.nombre

          ORDER BY
            ingresos DESC,
            piezas DESC

          LIMIT 5
          `,
          [inicioMes, finMes]
        ),


        /* ---------- 3. Ingresos de los últimos 12 meses ---------- */

        conexion.query(
          `
          SELECT
            DATE_FORMAT(pg.fecha_pago, '%Y-%m') AS mes,
            SUM(pg.monto) AS ingresos

          FROM pago pg

          INNER JOIN estado_pago epa
            ON epa.id_estado_pago = pg.id_estado_pago

          WHERE
            epa.nombre = 'Pagado'
            AND pg.fecha_pago >= ?
            AND pg.fecha_pago < ?

          GROUP BY
            mes

          ORDER BY
            mes
          `,
          [inicioDoceMeses, finMes]
        ),


        /* ---------- 4. Pedidos por estado (hoy) ---------- */

        conexion.query(
          `
          SELECT
            ep.nombre AS estado,
            COUNT(p.id_pedido) AS pedidos

          FROM estado_pedido ep

          LEFT JOIN pedido p
            ON p.id_estado = ep.id_estado

          GROUP BY
            ep.id_estado,
            ep.nombre

          ORDER BY
            ep.id_estado
          `
        ),


        /* ---------- 5. Pedidos por cobrar (hoy) ---------- */

        /*
          Cada pedido tiene a lo más un usuario o un
          invitado: estos LEFT JOIN no duplican.
        */

        conexion.query(
          `
          SELECT
            p.id_pedido,
            p.folio,
            p.fecha,
            r.total,
            r.pagado,
            r.total - r.pagado AS saldo,

            COALESCE(
              CONCAT(u.nombre, ' ', u.apellido),
              i.nombre
            ) AS cliente,

            IF(
              p.id_usuario IS NOT NULL,
              'Registrado',
              'Invitado'
            ) AS tipo_cliente,

            DATEDIFF(CURDATE(), DATE(p.fecha)) AS dias

          FROM (${RESUMEN_PEDIDOS}) r

          INNER JOIN pedido p
            ON p.id_pedido = r.id_pedido

          LEFT JOIN usuario u
            ON u.id_usuario = p.id_usuario

          LEFT JOIN invitado i
            ON i.id_invitado = p.id_invitado

          WHERE
            r.total - r.pagado > 0

          ORDER BY
            p.fecha ASC,
            p.id_pedido ASC
          `
        )

      ])


      /* ================= 12 MESES, CON CERO SI NO HUBO VENTAS ================= */

      const ingresosPorMes =
        new Map(
          ventasMeses.map((fila) => [
            fila.mes,
            dinero(fila.ingresos)
          ])
        )

      const ventasPorMes = []

      for (let atras = 11; atras >= 0; atras--) {

        const clave =
          textoMes(anio, numeroMes - atras)

        ventasPorMes.push({
          mes: clave,
          ingresos: ingresosPorMes.get(clave) || 0
        })

      }


      /* ================= CONVERTIR DECIMALES A NÚMERO ================= */

      const convertirProducto =
        (fila) => ({
          id_producto: fila.id_producto,
          nombre: fila.nombre,
          piezas: Number(fila.piezas),
          ingresos: dinero(fila.ingresos)
        })


      res.json({

        mes,

        tarjetas: {
          ingresos_cobrados: dinero(ingresosMes[0].ingresos),
          pedidos_mes: Number(pedidosMes[0].pedidos),
          ticket_promedio: dinero(ticket[0].promedio),
          pedidos_pagados_mes: Number(ticket[0].pedidos),
          por_cobrar: dinero(porCobrar[0].saldo),
          pedidos_por_cobrar: Number(porCobrar[0].pedidos)
        },

        top_piezas:
          topPiezas.map(convertirProducto),

        top_ingresos:
          topIngresos.map(convertirProducto),

        ventas_por_mes:
          ventasPorMes,

        pedidos_por_estado:
          estados.map((fila) => ({
            estado: fila.estado,
            pedidos: Number(fila.pedidos)
          })),

        pedidos_por_cobrar:
          pendientes.map((fila) => ({
            id_pedido: fila.id_pedido,
            folio: fila.folio,
            fecha: fila.fecha,
            cliente: fila.cliente || 'Sin nombre',
            tipo_cliente: fila.tipo_cliente,
            total: dinero(fila.total),
            pagado: dinero(fila.pagado),
            saldo: dinero(fila.saldo),
            dias: Number(fila.dias)
          }))

      })

    } catch (error) {

      console.error(
        'ERROR AL OBTENER ESTADÍSTICAS:',
        error
      )

      res
        .status(500)
        .json({
          mensaje:
            'No fue posible obtener las estadísticas.'
        })

    }

  }
)


module.exports = router
