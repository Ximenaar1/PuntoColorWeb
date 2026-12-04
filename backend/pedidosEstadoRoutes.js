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
        'Listo para entregar',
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
         BUSCAR PEDIDO (Y BLOQUEARLO)
         ===================================================== */

      /*
        FOR UPDATE OF p bloquea SOLO el renglón del pedido
        hasta el commit o rollback. Si llegan dos solicitudes
        al mismo tiempo, la segunda espera y lee el estado
        ya actualizado. No bloquea estado_pedido para no
        frenar la creación de pedidos nuevos.

        Se elimina el FOR UPDATE OF ep porque no es necesario bloquear
        la tabla de estados, ya que no se va a modificar. Solo se
        necesita bloquear el pedido para evitar que dos solicitudes
        cambien su estado al mismo tiempo.
      */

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

          FOR UPDATE 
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
         ORDEN DE LOS ESTADOS
         Pendiente → En producción → Listo para entregar → Entregado (final)
         Solo se avanza un paso, nunca se regresa.
         ===================================================== */

      const siguienteEstado = {

        'Pendiente':
          'En producción',

        'En producción':
          'Listo para entregar',
        'Listo para entregar':
          'Entregado'

      }


      if (
        pedido.estado_actual ===
        'Entregado'
      ) {

        throw new Error(
          `El pedido ${pedido.folio} ya fue entregado y no puede cambiar de estado.`
        )

      }


      if (
        pedido.estado_actual ===
        estado
      ) {

        throw new Error(
          `El pedido ${pedido.folio} ya se encuentra en "${estado}".`
        )

      }


      if (
        siguienteEstado[
          pedido.estado_actual
        ] !== estado
      ) {

        throw new Error(
          `El pedido ${pedido.folio} está en "${pedido.estado_actual}" y solo puede pasar a "${siguienteEstado[pedido.estado_actual]}".`
        )

      }


      /* =====================================================
         EN PRODUCCIÓN O ENTREGADO: COMPROBAR PAGO DEL 100%
         ===================================================== */

      if (
        estado ===
          'En producción' ||
        estado === 'Listo para entregar' ||
        estado ===
          'Entregado'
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

          const accion =
            estado === 'Entregado'
              ? 'marcarse como entregado'
              : 'pasar a producción'


          throw new Error(
            `El pedido ${pedido.folio} no puede ${accion} porque todavía no está pagado al 100%.`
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
