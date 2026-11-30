const express = require('express')

const conexion = require('./db')

const router = express.Router()


/* =========================================================
   CAMBIAR ESTADO DE UN PEDIDO
   ========================================================= */

router.patch(
  '/pedidos/:id/estado',
  async (req, res) => {

    const cliente =
      await conexion.getConnection()

    try {

      const idPedido =
        Number(req.params.id)

      const {
        estado
      } = req.body


      /* =====================================================
         VALIDACIONES BÁSICAS
         ===================================================== */

      if (!idPedido) {

        return res.status(400).json({
          mensaje:
            'El pedido no es válido.'
        })

      }


      const estadosPermitidos = [
        'Pendiente',
        'En producción',
        'Entregado'
      ]


      if (
        !estadosPermitidos.includes(
          estado
        )
      ) {

        return res.status(400).json({
          mensaje:
            'El estado seleccionado no es válido.'
        })

      }


      await cliente.beginTransaction()


      /* =====================================================
         BUSCAR PEDIDO
         ===================================================== */

      const [pedidos] =
        await cliente.query(
          `
          SELECT
            p.id_pedido,
            p.folio,
            ep.nombre AS estado_actual

          FROM pedido p

          INNER JOIN estado_pedido ep
            ON
            ep.id_estado =
            p.id_estado

          WHERE
            p.id_pedido = ?

          LIMIT 1
          `,
          [idPedido]
        )


      if (
        pedidos.length === 0
      ) {

        throw new Error(
          'El pedido no existe.'
        )

      }


      const pedido =
        pedidos[0]


      /* =====================================================
         SI PASA A PRODUCCIÓN, COMPROBAR PAGO
         ===================================================== */

      if (
        estado ===
        'En producción'
      ) {

        /* ================= TOTAL DEL PEDIDO ================= */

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
            [idPedido]
          )


        const totalPedido =
          Number(
            resultadoTotal[0]
              .total || 0
          )


        /* ================= TOTAL PAGADO ================= */

        const [resultadoPago] =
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
            [idPedido]
          )


        const totalPagado =
          Number(
            resultadoPago[0]
              .pagado || 0
          )


        /* ================= VALIDACIÓN ================= */

        if (
          totalPagado <
          totalPedido
        ) {

          throw new Error(
            `El pedido ${pedido.folio} no puede pasar a producción porque todavía no está pagado al 100%.`
          )

        }

      }


      /* =====================================================
         BUSCAR ID DEL NUEVO ESTADO
         ===================================================== */

      const [estados] =
        await cliente.query(
          `
          SELECT
            id_estado

          FROM estado_pedido

          WHERE
            nombre = ?

          LIMIT 1
          `,
          [estado]
        )


      if (
        estados.length === 0
      ) {

        throw new Error(
          `No existe el estado "${estado}" en la base de datos.`
        )

      }


      const idEstado =
        estados[0].id_estado


      /* =====================================================
         ACTUALIZAR PEDIDO
         ===================================================== */

      await cliente.query(
        `
        UPDATE pedido

        SET
          id_estado = ?

        WHERE
          id_pedido = ?
        `,
        [
          idEstado,
          idPedido
        ]
      )


      await cliente.commit()


      res.json({

        mensaje:
          `El pedido ${pedido.folio} cambió a "${estado}".`,

        id_pedido:
          idPedido,

        folio:
          pedido.folio,

        estado:
          estado

      })

    } catch (error) {

      await cliente.rollback()

      console.error(error)


      res.status(400).json({

        mensaje:
          error.message ||
          'No fue posible cambiar el estado del pedido.'

      })

    } finally {

      cliente.release()

    }

  }
)


module.exports = router