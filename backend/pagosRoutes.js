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

            u.nombre,
            u.apellido,
            u.correo,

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

          INNER JOIN usuario u
            ON
            u.id_usuario =
            p.id_usuario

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
         BUSCAR PEDIDO Y TOTAL
         ===================================================== */

      const [pedidos] =
        await cliente.query(
          `
          SELECT
            p.id_pedido,
            p.folio,

            COALESCE(
              SUM(
                dp.cantidad *
                dp.precio_unitario
              ),
              0
            ) AS total

          FROM pedido p

          LEFT JOIN detalle_pedido dp
            ON
            dp.id_pedido =
            p.id_pedido

          WHERE
            p.id_pedido = ?

          GROUP BY
            p.id_pedido,
            p.folio

          LIMIT 1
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
          pedido.total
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

      const [resultado] =
        await cliente.query(
          `
          INSERT INTO pago
          (
            id_pedido,
            id_metodo,
            id_estado_pago,
            monto,
            referencia,
            fecha_pago
          )
          VALUES (?, ?, ?, ?, ?, NOW())
          `,
          [
            Number(id_pedido),
            idMetodo,
            idEstadoPago,
            saldo,
            referencia
              ? String(referencia).trim()
              : null
          ]
        )


      await cliente.commit()


      res.status(201).json({

        mensaje:
          'Pago confirmado correctamente.',

        id_pago:
          resultado.insertId,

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