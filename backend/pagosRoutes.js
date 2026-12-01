const express = require('express')

const conexion = require('./db')

const router = express.Router()


/* =========================================================
   CONSULTAR MÉTODOS DE PAGO
   ========================================================= */

router.get(
  '/metodos-pago',
  async (req, res) => {

    try {

      const [metodos] =
        await conexion.query(
          `
          SELECT
            id_metodo,
            nombre
          FROM metodo_pago
          ORDER BY nombre
          `
        )


      res.json(metodos)

    } catch (error) {

      console.error(error)

      res.status(500).json({
        mensaje:
          'No fue posible obtener los métodos de pago.'
      })

    }

  }
)


/* =========================================================
   CONSULTAR PAGOS
   ========================================================= */

router.get(
  '/pagos',
  async (req, res) => {

    try {

      const [pagos] =
        await conexion.query(
          `
          SELECT
            p.id_pedido,
            p.folio,
            p.fecha,

            COALESCE(u.nombre, i.nombre) AS nombre,
            COALESCE(u.apellido, '') AS apellido,
            COALESCE(u.correo, i.correo) AS correo,

            ep.nombre AS estado_pedido,

            COALESCE(
              (
                SELECT
                  SUM(
                    dp.cantidad *
                    dp.precio_unitario
                  )
                FROM detalle_pedido dp
                WHERE
                  dp.id_pedido =
                  p.id_pedido
              ),
              0
            ) AS total,

            COALESCE(
              (
                SELECT
                  SUM(pg.monto)
                FROM pago pg
                INNER JOIN estado_pago epa
                  ON
                  epa.id_estado_pago =
                  pg.id_estado_pago
                WHERE
                  pg.id_pedido =
                  p.id_pedido
                  AND epa.nombre =
                  'Pagado'
              ),
              0
            ) AS pagado,

            COALESCE(
              (
                SELECT
                  SUM(
                    dp.cantidad *
                    dp.precio_unitario
                  )
                FROM detalle_pedido dp
                WHERE
                  dp.id_pedido =
                  p.id_pedido
              ),
              0
            )
            -
            COALESCE(
              (
                SELECT
                  SUM(pg.monto)
                FROM pago pg
                INNER JOIN estado_pago epa
                  ON
                  epa.id_estado_pago =
                  pg.id_estado_pago
                WHERE
                  pg.id_pedido =
                  p.id_pedido
                  AND epa.nombre =
                  'Pagado'
              ),
              0
            ) AS saldo,

            (
              SELECT mp.nombre
              FROM pago pg
              INNER JOIN metodo_pago mp
                ON mp.id_metodo =
                pg.id_metodo
              WHERE
                pg.id_pedido =
                p.id_pedido
              ORDER BY
                pg.id_pago DESC
              LIMIT 1
            ) AS metodo_pago,

            (
              SELECT epa.nombre
              FROM pago pg
              INNER JOIN estado_pago epa
                ON
                epa.id_estado_pago =
                pg.id_estado_pago
              WHERE
                pg.id_pedido =
                p.id_pedido
              ORDER BY
                pg.id_pago DESC
              LIMIT 1
            ) AS estado_pago,

            (
              SELECT pg.referencia
              FROM pago pg
              WHERE
                pg.id_pedido =
                p.id_pedido
              ORDER BY
                pg.id_pago DESC
              LIMIT 1
            ) AS referencia,

            (
              SELECT pg.fecha_pago
              FROM pago pg
              WHERE
                pg.id_pedido =
                p.id_pedido
              ORDER BY
                pg.id_pago DESC
              LIMIT 1
            ) AS fecha_pago

          FROM pedido p

          LEFT JOIN usuario u ON u.id_usuario = p.id_usuario
          LEFT JOIN invitado i ON i.id_invitado = p.id_invitado

          INNER JOIN estado_pedido ep
            ON
            ep.id_estado =
            p.id_estado

          ORDER BY
            p.id_pedido DESC
          `
        )


      res.json(pagos)

    } catch (error) {

      console.error(error)

      res.status(500).json({
        mensaje:
          'No fue posible obtener los pagos.'
      })

    }

  }
)


/* =========================================================
   REGISTRAR PAGO COMPLETO
   ========================================================= */

router.post(
  '/pagos',
  async (req, res) => {

    const cliente =
      await conexion.getConnection()


    try {

      const {
        id_pedido,
        metodo,
        referencia
      } = req.body


      if (!id_pedido) {

        return res.status(400).json({
          mensaje:
            'Selecciona un pedido.'
        })

      }


      if (!metodo) {

        return res.status(400).json({
          mensaje:
            'Selecciona un método de pago.'
        })

      }


      await cliente.beginTransaction()


      /* =====================================================
         BUSCAR PEDIDO Y BLOQUEARLO
         ===================================================== */

      /*
        IMPORTANTE: esta debe ser la PRIMERA consulta
        después de beginTransaction(). No la muevas.

        FOR UPDATE OF p bloquea solo el renglón del pedido
        hasta el commit o rollback. Si llegan dos pagos al
        mismo tiempo (doble clic), el segundo espera aquí.

        MySQL (REPEATABLE READ) toma una "foto" de los datos
        en la primera lectura normal de la transacción. Como
        el bloqueo va primero, el segundo pago toma su foto
        DESPUÉS de que el primero guardó, ve el saldo en 0
        y se rechaza. Si alguna consulta normal se pusiera
        antes de este bloqueo, la foto sería vieja y se
        podría registrar un pago doble.
      */

      const [pedidos] =
        await cliente.query(
          `
          SELECT
            p.id_pedido,
            p.folio

          FROM pedido p

          WHERE
            p.id_pedido = ?

          LIMIT 1

          FOR UPDATE OF p
          `,
          [Number(id_pedido)]
        )


      if (pedidos.length === 0) {

        throw new Error(
          'El pedido seleccionado no existe.'
        )

      }


      const pedido =
        pedidos[0]


      /* =====================================================
         TOTAL DEL PEDIDO
         (misma fórmula que pedidosEstadoRoutes.js)
         ===================================================== */

      const [resultadoTotal] =
        await cliente.query(
          `
          SELECT
            COALESCE(
              SUM(
                cantidad *
                precio_unitario
              ),
              0
            ) AS total

          FROM detalle_pedido

          WHERE
            id_pedido = ?
          `,
          [Number(id_pedido)]
        )


      /* =====================================================
         BUSCAR MÉTODO DE PAGO
         ===================================================== */

      const [metodos] =
        await cliente.query(
          `
          SELECT id_metodo
          FROM metodo_pago
          WHERE
            LOWER(nombre) =
            LOWER(?)
          LIMIT 1
          `,
          [metodo]
        )


      if (metodos.length === 0) {

        throw new Error(
          'El método de pago no existe.'
        )

      }


      const idMetodo =
        metodos[0].id_metodo


      /* =====================================================
         BUSCAR ESTADO PAGADO
         ===================================================== */

      const [estados] =
        await cliente.query(
          `
          SELECT id_estado_pago
          FROM estado_pago
          WHERE
            nombre = 'Pagado'
          LIMIT 1
          `
        )


      if (estados.length === 0) {

        throw new Error(
          'No existe el estado de pago Pagado.'
        )

      }


      const idEstadoPago =
        estados[0].id_estado_pago


      /* =====================================================
         REVISAR CUÁNTO YA ESTÁ PAGADO
         ===================================================== */

      const [pagosAnteriores] =
        await cliente.query(
          `
          SELECT
            COALESCE(
              SUM(pg.monto),
              0
            ) AS pagado

          FROM pago pg

          INNER JOIN estado_pago ep
            ON
            ep.id_estado_pago =
            pg.id_estado_pago

          WHERE
            pg.id_pedido = ?
            AND ep.nombre =
            'Pagado'
          `,
          [Number(id_pedido)]
        )


      const totalPedido =
        Number(
          resultadoTotal[0].total || 0
        )


      const totalPagado =
        Number(
          pagosAnteriores[0].pagado
        )


      const saldo =
        totalPedido -
        totalPagado


      if (saldo <= 0) {

        throw new Error(
          'Este pedido ya se encuentra pagado al 100%.'
        )

      }


      /* =====================================================
         REGISTRAR PAGO
         ===================================================== */

      const [pendientes] = await cliente.query(`
        SELECT pg.id_pago FROM pago pg
        INNER JOIN estado_pago ep ON ep.id_estado_pago = pg.id_estado_pago
        WHERE pg.id_pedido = ? AND ep.nombre = 'Pendiente'
        ORDER BY pg.id_pago DESC LIMIT 1
      `, [Number(id_pedido)])
      const referenciaFinal = referencia ? String(referencia).trim() : null
      let idPago
      if (pendientes.length) {
        idPago = pendientes[0].id_pago
        await cliente.query(`UPDATE pago SET id_metodo = ?, id_estado_pago = ?,
          monto = ?, referencia = ?, fecha_pago = NOW() WHERE id_pago = ?`,
          [idMetodo, idEstadoPago, saldo, referenciaFinal, idPago])
      } else {
        const [resultado] = await cliente.query(`INSERT INTO pago
          (id_pedido, id_metodo, id_estado_pago, monto, referencia, fecha_pago)
          VALUES (?, ?, ?, ?, ?, NOW())`,
          [Number(id_pedido), idMetodo, idEstadoPago, saldo, referenciaFinal])
        idPago = resultado.insertId
      }

      await cliente.commit()


      res.status(201).json({

        mensaje:
          'Pago confirmado correctamente.',

        id_pago:
          idPago,

        folio:
          pedido.folio,

        monto:
          saldo

      })

    } catch (error) {

      await cliente.rollback()

      console.error(error)


      res.status(400).json({
        mensaje:
          error.message ||
          'No fue posible registrar el pago.'
      })

    } finally {

      cliente.release()

    }

  }
)


module.exports = router
