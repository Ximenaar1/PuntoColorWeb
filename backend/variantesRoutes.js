const express = require('express')

const conexion = require('./db')

const router = express.Router()


/* =========================================================
   FUNCIÓN: OBTENER O CREAR TALLA
   ========================================================= */

async function obtenerOCrearTalla(
  conexionBD,
  idTalla,
  nombreTalla
) {

  if (idTalla) {

    return Number(idTalla)

  }


  const nombre =
    String(
      nombreTalla || ''
    ).trim()


  if (!nombre) {

    throw new Error(
      'Indica una talla, medida u opción.'
    )

  }


  const [existentes] =
    await conexionBD.query(
      `
      SELECT
        id_talla

      FROM talla

      WHERE
        LOWER(nombre) = LOWER(?)

      LIMIT 1
      `,
      [nombre]
    )


  if (
    existentes.length > 0
  ) {

    return existentes[0].id_talla

  }


  const [resultado] =
    await conexionBD.query(
      `
      INSERT INTO talla
      (
        nombre
      )

      VALUES
      (?)
      `,
      [nombre]
    )


  return resultado.insertId

}


/* =========================================================
   FUNCIÓN: OBTENER O CREAR COLOR
   ========================================================= */

async function obtenerOCrearColor(
  conexionBD,
  idColor,
  nombreColor
) {

  if (idColor) {

    return Number(idColor)

  }


  const nombre =
    String(
      nombreColor || ''
    ).trim()


  if (!nombre) {

    throw new Error(
      'Indica un color.'
    )

  }


  const [existentes] =
    await conexionBD.query(
      `
      SELECT
        id_color

      FROM color

      WHERE
        LOWER(nombre) = LOWER(?)

      LIMIT 1
      `,
      [nombre]
    )


  if (
    existentes.length > 0
  ) {

    return existentes[0].id_color

  }


  const [resultado] =
    await conexionBD.query(
      `
      INSERT INTO color
      (
        nombre
      )

      VALUES
      (?)
      `,
      [nombre]
    )


  return resultado.insertId

}


/* =========================================================
   OBTENER TODAS LAS VARIANTES
   ========================================================= */

router.get(
  '/variantes',
  async (req, res) => {

    try {

      const [variantes] =
        await conexion.query(
          `
          SELECT
            pv.id_variante,
            pv.id_producto,
            pv.id_talla,
            pv.id_color,
            pv.sku,
            pv.stock,
            pv.precio_adicional,

            p.nombre AS producto,
            p.precio_base,

            t.nombre AS talla,
            c.nombre AS color

          FROM producto_variante pv

          INNER JOIN producto p
            ON
            p.id_producto =
            pv.id_producto

          LEFT JOIN talla t
            ON
            t.id_talla =
            pv.id_talla

          LEFT JOIN color c
            ON
            c.id_color =
            pv.id_color

          ORDER BY
            p.nombre,
            pv.id_variante
          `
        )


      res.json(
        variantes
      )

    } catch (error) {

      console.error(
        'Error obteniendo variantes:',
        error
      )


      res
        .status(500)
        .json({

          mensaje:
            'No fue posible obtener las variantes.'

        })

    }

  }
)


/* =========================================================
   OBTENER TALLAS
   ========================================================= */

router.get(
  '/tallas',
  async (req, res) => {

    try {

      const [tallas] =
        await conexion.query(
          `
          SELECT
            id_talla,
            nombre

          FROM talla

          ORDER BY
            nombre
          `
        )


      res.json(
        tallas
      )

    } catch (error) {

      console.error(
        'Error obteniendo tallas:',
        error
      )


      res
        .status(500)
        .json({

          mensaje:
            'No fue posible obtener las tallas.'

        })

    }

  }
)


/* =========================================================
   OBTENER COLORES
   ========================================================= */

router.get(
  '/colores',
  async (req, res) => {

    try {

      const [colores] =
        await conexion.query(
          `
          SELECT
            id_color,
            nombre

          FROM color

          ORDER BY
            nombre
          `
        )


      res.json(
        colores
      )

    } catch (error) {

      console.error(
        'Error obteniendo colores:',
        error
      )


      res
        .status(500)
        .json({

          mensaje:
            'No fue posible obtener los colores.'

        })

    }

  }
)


/* =========================================================
   AGREGAR VARIANTE
   ========================================================= */

router.post(
  '/variantes',
  async (req, res) => {

    const cliente =
      await conexion.getConnection()


    try {

      const {
        id_producto,

        id_talla,
        talla,

        id_color,
        color,

        sku,
        stock,
        precio_adicional
      } = req.body


      /* =====================================================
         VALIDACIONES
         ===================================================== */

      if (!id_producto) {

        return res
          .status(400)
          .json({

            mensaje:
              'No se recibió el producto.'

          })

      }


      if (
        !sku ||
        !String(sku).trim()
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'El SKU es obligatorio.'

          })

      }


      if (
        Number(stock) < 0
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'El stock no puede ser negativo.'

          })

      }


      await cliente.beginTransaction()


      /* =====================================================
         COMPROBAR QUE EL PRODUCTO EXISTA
         ===================================================== */

      const [productos] =
        await cliente.query(
          `
          SELECT
            id_producto

          FROM producto

          WHERE
            id_producto = ?

          LIMIT 1
          `,
          [
            Number(id_producto)
          ]
        )


      if (
        productos.length === 0
      ) {

        throw new Error(
          'El producto seleccionado no existe.'
        )

      }


      /* =====================================================
         COMPROBAR SKU
         ===================================================== */

      const skuLimpio =
        String(sku)
          .trim()
          .toUpperCase()


      const [skuExistente] =
        await cliente.query(
          `
          SELECT
            id_variante

          FROM producto_variante

          WHERE
            UPPER(sku) = ?

          LIMIT 1
          `,
          [skuLimpio]
        )


      if (
        skuExistente.length > 0
      ) {

        throw new Error(
          'Ya existe una variante con ese SKU.'
        )

      }


      /* =====================================================
         OBTENER / CREAR TALLA
         ===================================================== */

      const idTallaFinal =
        await obtenerOCrearTalla(
          cliente,
          id_talla,
          talla
        )


      /* =====================================================
         OBTENER / CREAR COLOR
         ===================================================== */

      const idColorFinal =
        await obtenerOCrearColor(
          cliente,
          id_color,
          color
        )


      /* =====================================================
         EVITAR MISMA COMBINACIÓN
         ===================================================== */

      const [combinacionExistente] =
        await cliente.query(
          `
          SELECT
            id_variante

          FROM producto_variante

          WHERE
            id_producto = ?

            AND id_talla = ?

            AND id_color = ?

          LIMIT 1
          `,
          [
            Number(id_producto),
            idTallaFinal,
            idColorFinal
          ]
        )


      if (
        combinacionExistente.length >
        0
      ) {

        throw new Error(
          'Este producto ya tiene una variante con esa talla/opción y color.'
        )

      }


      /* =====================================================
         INSERTAR VARIANTE
         ===================================================== */

      const [resultado] =
        await cliente.query(
          `
          INSERT INTO producto_variante
          (
            id_producto,
            id_talla,
            id_color,
            sku,
            stock,
            precio_adicional
          )

          VALUES
          (?, ?, ?, ?, ?, ?)
          `,
          [
            Number(id_producto),

            idTallaFinal,

            idColorFinal,

            skuLimpio,

            Number(
              stock || 0
            ),

            Number(
              precio_adicional || 0
            )
          ]
        )


      await cliente.commit()


      res
        .status(201)
        .json({

          mensaje:
            'Variante agregada correctamente.',

          id_variante:
            resultado.insertId

        })

    } catch (error) {

      await cliente.rollback()


      console.error(
        'Error agregando variante:',
        error
      )


      res
        .status(400)
        .json({

          mensaje:
            error.message ||
            'No fue posible agregar la variante.'

        })

    } finally {

      cliente.release()

    }

  }
)


/* =========================================================
   EDITAR VARIANTE
   ========================================================= */

router.put(
  '/variantes/:id',
  async (req, res) => {

    const cliente =
      await conexion.getConnection()


    try {

      const idVariante =
        Number(
          req.params.id
        )


      const {
        id_talla,
        talla,

        id_color,
        color,

        sku,
        stock,
        precio_adicional
      } = req.body


      if (!idVariante) {

        return res
          .status(400)
          .json({

            mensaje:
              'La variante no es válida.'

          })

      }


      await cliente.beginTransaction()


      const idTallaFinal =
        await obtenerOCrearTalla(
          cliente,
          id_talla,
          talla
        )


      const idColorFinal =
        await obtenerOCrearColor(
          cliente,
          id_color,
          color
        )


      const skuLimpio =
        String(
          sku || ''
        )
          .trim()
          .toUpperCase()


      if (!skuLimpio) {

        throw new Error(
          'El SKU es obligatorio.'
        )

      }


      /* =====================================================
         COMPROBAR SKU
         ===================================================== */

      const [skuExistente] =
        await cliente.query(
          `
          SELECT
            id_variante

          FROM producto_variante

          WHERE
            UPPER(sku) = ?

            AND id_variante <> ?

          LIMIT 1
          `,
          [
            skuLimpio,
            idVariante
          ]
        )


      if (
        skuExistente.length > 0
      ) {

        throw new Error(
          'Ya existe otra variante con ese SKU.'
        )

      }


      /* =====================================================
         ACTUALIZAR
         ===================================================== */

      const [resultado] =
        await cliente.query(
          `
          UPDATE producto_variante

          SET
            id_talla = ?,
            id_color = ?,
            sku = ?,
            stock = ?,
            precio_adicional = ?

          WHERE
            id_variante = ?
          `,
          [
            idTallaFinal,
            idColorFinal,
            skuLimpio,

            Number(
              stock || 0
            ),

            Number(
              precio_adicional || 0
            ),

            idVariante
          ]
        )


      if (
        resultado.affectedRows === 0
      ) {

        throw new Error(
          'La variante no existe.'
        )

      }


      await cliente.commit()


      res.json({

        mensaje:
          'Variante actualizada correctamente.'

      })

    } catch (error) {

      await cliente.rollback()


      console.error(
        'Error editando variante:',
        error
      )


      res
        .status(400)
        .json({

          mensaje:
            error.message ||
            'No fue posible actualizar la variante.'

        })

    } finally {

      cliente.release()

    }

  }
)


/* =========================================================
   ACTUALIZAR STOCK
   ========================================================= */

router.patch(
  '/variantes/:id/stock',
  async (req, res) => {

    try {

      const idVariante =
        Number(
          req.params.id
        )


      const stock =
        Number(
          req.body.stock
        )


      if (
        !idVariante ||
        Number.isNaN(stock) ||
        stock < 0
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'El stock indicado no es válido.'

          })

      }


      const [resultado] =
        await conexion.query(
          `
          UPDATE producto_variante

          SET
            stock = ?

          WHERE
            id_variante = ?
          `,
          [
            stock,
            idVariante
          ]
        )


      if (
        resultado.affectedRows === 0
      ) {

        return res
          .status(404)
          .json({

            mensaje:
              'La variante no existe.'

          })

      }


      res.json({

        mensaje:
          'Stock actualizado correctamente.',

        stock:
          stock

      })

    } catch (error) {

      console.error(
        'Error actualizando stock:',
        error
      )


      res
        .status(500)
        .json({

          mensaje:
            'No fue posible actualizar el stock.'

        })

    }

  }
)


module.exports = router