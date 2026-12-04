/* =========================================================
   IMPORTACIONES
   ========================================================= */

const express = require('express')

const cors = require('cors')

const bcrypt = require('bcryptjs')

require('dotenv').config()

const conexion = require('./db')
const path = require('node:path')
const { autenticar } = require('./sesionFirmada')
const { crearToken } = require('./sesionFirmada')
const pedidosRegistradosPersonalizados = require('./PedidosRegistradosPersonalizadosRoutes')

const seguridadRoutes = require('./seguridadRoutes')

// Compras y seguimiento sin cuenta
const pedidosInvitadosRoutes = require('./PedidosInvitadosRoutes')


/* =========================================================
   RUTAS SEPARADAS
   ========================================================= */

const variantesRoutes =
  require('./variantesRoutes')

const pagosRoutes =
  require('./pagosRoutes')

const pedidosEstadoRoutes =
  require('./pedidosEstadoRoutes')

const reportesRoutes = require('./reportesRoutes')


/* =========================================================
   CONFIGURACIÓN
   ========================================================= */

const app = express()

const PUERTO =
  process.env.PORT || 3000


app.use(cors())

app.use(express.json())
// Validar sesión y permisos antes de procesar rutas protegidas.
app.use('/api', seguridadRoutes)

app.use('/api', pedidosInvitadosRoutes)
app.use('/api', pedidosRegistradosPersonalizados)


/* =========================================================
   RUTAS EXTERNAS
   ========================================================= */

app.use(
  '/api',
  variantesRoutes
)

app.use(
  '/api',
  pagosRoutes
)

app.use(
  '/api',
  pedidosEstadoRoutes
)

app.use('/api', reportesRoutes)


/* =========================================================
   RUTA PRINCIPAL
   ========================================================= */

app.get(
  '/',
  (req, res) => {

    res.send(
      'Backend de Punto Color funcionando correctamente.'
    )

  }
)


/* =========================================================
   PRUEBA
   ========================================================= */

app.get(
  '/api/prueba',
  (req, res) => {

    res.json({
      mensaje:
        'Conexión frontend-backend correcta.'
    })

  }
)


/* =========================================================
   REGISTRO DE USUARIO
   ========================================================= */
/* =========================================================
   REGISTRO DE USUARIO
   ========================================================= */

app.post(
  '/api/registro',
  async (req, res) => {

    try {

      /* =====================================================
         RECIBIR DATOS
         ===================================================== */

      const nombre =
        String(
          req.body.nombre || ''
        ).trim()


      const apellido =
        String(
          req.body.apellido || ''
        ).trim()


      const correo =
        String(
          req.body.correo || ''
        )
          .trim()
          .toLowerCase()


      const telefono =
        String(
          req.body.telefono || ''
        ).trim()


      /*
        Aceptamos contrasena o password para evitar
        incompatibilidad entre frontend y backend.
      */

      const contrasena =
        req.body.contrasena ||
        req.body.password ||
        ''


      /* =====================================================
         VALIDAR CAMPOS
         ===================================================== */

      if (
        !nombre ||
        !apellido ||
        !correo ||
        !contrasena
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'Completa los campos obligatorios.'

          })

      }


      /* =====================================================
         VERIFICAR SI EL CORREO YA EXISTE
         ===================================================== */

      const [usuariosExistentes] =
        await conexion.query(
          `
          SELECT
            id_usuario

          FROM usuario

          WHERE
            LOWER(correo) = ?

          LIMIT 1
          `,
          [correo]
        )


      if (
        usuariosExistentes.length > 0
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'Ya existe una cuenta con ese correo electrónico.'

          })

      }


      /* =====================================================
         OBTENER ROL CLIENTE
         ===================================================== */

      const [roles] =
        await conexion.query(
          `
          SELECT
            id_rol

          FROM rol

          WHERE
            nombre = 'Cliente'

          LIMIT 1
          `
        )


      if (
        roles.length === 0
      ) {

        return res
          .status(500)
          .json({

            mensaje:
              'No se encontró el rol Cliente.'

          })

      }


      const idRol =
        roles[0].id_rol


      /* =====================================================
         CIFRAR CONTRASEÑA
         ===================================================== */

      const contrasenaCifrada =
        await bcrypt.hash(
          String(contrasena),
          10
        )


      /* =====================================================
         GUARDAR USUARIO
         ===================================================== */

      const [resultado] =
        await conexion.query(
          `
          INSERT INTO usuario
          (
            id_rol,
            nombre,
            apellido,
            correo,
            telefono,
            contrasena,
            activo
          )

          VALUES
          (?, ?, ?, ?, ?, ?, 1)
          `,
          [
            idRol,
            nombre,
            apellido,
            correo,
            telefono || null,
            contrasenaCifrada
          ]
        )


      /* =====================================================
         RESPUESTA
         ===================================================== */

      return res
        .status(201)
        .json({

          mensaje:
            'Cuenta creada correctamente.',

          id_usuario:
            resultado.insertId

        })

    } catch (error) {

      console.error(
        'ERROR AL REGISTRAR USUARIO:',
        error
      )


      return res
        .status(500)
        .json({

          mensaje:
            error.message ||
            'No fue posible crear la cuenta.'

        })

    }

  }
)

/* =========================================================
   INICIAR SESIÓN
   ========================================================= */

app.post(
  '/api/iniciar-sesion',
  async (req, res) => {

    try {

      /* =====================================================
         ACEPTAR password O contrasena
         ===================================================== */

      const correo =
        String(
          req.body.correo || ''
        )
          .trim()
          .toLowerCase()


      const contrasena =
        req.body.contrasena ||
        req.body.password ||
        ''


      if (
        !correo ||
        !contrasena
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'Ingresa correo y contraseña.'
          })

      }


      /* =====================================================
         BUSCAR USUARIO
         ===================================================== */

      const [usuarios] =
        await conexion.query(
          `
          SELECT
            u.id_usuario,
            u.id_rol,
            u.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            u.contrasena,
            u.activo,
            r.nombre AS rol

          FROM usuario u

          INNER JOIN rol r
            ON
            r.id_rol = u.id_rol

          WHERE
            LOWER(u.correo) = ?

          LIMIT 1
          `,
          [correo]
        )


      if (
        usuarios.length === 0
      ) {

        console.log(
          'Usuario no encontrado:',
          correo
        )


        return res
          .status(401)
          .json({
            mensaje:
              'Correo o contraseña incorrectos.'
          })

      }


      const usuario =
        usuarios[0]


      /* =====================================================
         VALIDAR ESTADO
         ===================================================== */

      if (
        Number(
          usuario.activo
        ) !== 1
      ) {

        return res
          .status(403)
          .json({
            mensaje:
              'Esta cuenta se encuentra desactivada.'
          })

      }


      /* =====================================================
         VALIDAR CONTRASEÑA
         ===================================================== */

      const contrasenaCorrecta =
        await bcrypt.compare(
          String(contrasena),
          usuario.contrasena
        )


      console.log(
        'Contraseña correcta:',
        contrasenaCorrecta
      )


      if (
        !contrasenaCorrecta
      ) {

        return res
          .status(401)
          .json({
            mensaje:
              'Correo o contraseña incorrectos.'
          })

      }


      /* =====================================================
         QUITAR HASH
         ===================================================== */

      delete usuario.contrasena


      /* =====================================================
         RESPUESTA COMPATIBLE
         ===================================================== */

      return res.json({

        mensaje:
          'Sesión iniciada correctamente.',

        /* Datos directos */
        id_usuario:
          usuario.id_usuario,

        id_rol:
          usuario.id_rol,

        nombre:
          usuario.nombre,

        apellido:
          usuario.apellido,

        correo:
          usuario.correo,

        telefono:
          usuario.telefono,

        activo:
          usuario.activo,

        rol:
          usuario.rol,


        token: crearToken(usuario),

        /* También dentro de usuario */
        usuario:
          usuario

      })

    } catch (error) {

      console.error(
        'ERROR AL INICIAR SESIÓN:',
        error
      )


      return res
        .status(500)
        .json({

          mensaje:
            error.message ||
            'No fue posible iniciar sesión.'

        })

    }

  }
)
/* =========================================================
   ROLES
   ========================================================= */

app.get(
  '/api/roles',
  async (req, res) => {

    try {

      const [roles] =
        await conexion.query(
          `
          SELECT
            id_rol,
            nombre

          FROM rol

          ORDER BY nombre
          `
        )


      res.json(roles)

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener los roles.'

      })

    }

  }
)


/* =========================================================
   USUARIOS
   ========================================================= */

app.get(
  '/api/usuarios',
  async (req, res) => {

    try {

      const [usuarios] =
        await conexion.query(
          `
          SELECT
            u.id_usuario,
            u.id_rol,
            u.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            u.activo,
            r.nombre AS rol

          FROM usuario u

          INNER JOIN rol r
            ON
            r.id_rol =
            u.id_rol

          ORDER BY
            u.id_usuario DESC
          `
        )


      res.json(usuarios)

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener los usuarios.'

      })

    }

  }
)


/* =========================================================
   CREAR USUARIO (ADMINISTRADOR)
   ========================================================= */

/*
  seguridadRoutes.js ya exige sesión de Administrador
  para cualquier ruta /api/usuarios, incluida esta.
*/

const ROLES_PERMITIDOS_ALTA = [
  'Administrador',
  'Cliente'
]


app.post(
  '/api/usuarios',
  async (req, res) => {

    try {

      /* ================= RECIBIR DATOS ================= */

      const datos =
        req.body || {}


      const nombre =
        String(
          datos.nombre || ''
        ).trim()


      const apellido =
        String(
          datos.apellido || ''
        ).trim()


      const correo =
        String(
          datos.correo || ''
        )
          .trim()
          .toLowerCase()


      /* Se aceptan espacios y guiones; se guardan solo los dígitos */

      const telefono =
        String(
          datos.telefono || ''
        ).replace(/[\s-]/g, '')


      const contrasena =
        String(
          datos.contrasena || ''
        )


      const idRol =
        Number(
          datos.id_rol
        )


      /* ================= VALIDAR ================= */

      if (
        !nombre ||
        !apellido ||
        !correo ||
        !contrasena ||
        !datos.id_rol
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'Completa nombre, apellido, correo, contraseña temporal y rol.'
          })

      }


      if (
        nombre.length > 100 ||
        apellido.length > 100
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'El nombre y el apellido admiten máximo 100 caracteres.'
          })

      }


      if (
        correo.length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'Escribe un correo electrónico válido.'
          })

      }


      if (
        telefono &&
        !/^\d{10}$/.test(telefono)
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'El teléfono debe tener 10 dígitos.'
          })

      }


      /*
        bcrypt solo toma en cuenta los primeros 72 bytes;
        lo que pase de ahí lo ignora sin avisar.
      */

      if (
        contrasena.length < 8 ||
        Buffer.byteLength(contrasena, 'utf8') > 72
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'La contraseña temporal debe tener entre 8 y 72 caracteres.'
          })

      }


      if (
        !Number.isSafeInteger(idRol) ||
        idRol < 1
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'Selecciona un rol válido.'
          })

      }


      /* ================= VALIDAR ROL ================= */

      const [roles] =
        await conexion.query(
          `
          SELECT
            nombre

          FROM rol

          WHERE
            id_rol = ?

          LIMIT 1
          `,
          [idRol]
        )


      if (
        roles.length === 0 ||
        !ROLES_PERMITIDOS_ALTA.includes(
          roles[0].nombre
        )
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'El rol debe ser Administrador o Cliente.'
          })

      }


      /* ================= CORREO ÚNICO ================= */

      const [usuariosExistentes] =
        await conexion.query(
          `
          SELECT
            id_usuario

          FROM usuario

          WHERE
            LOWER(correo) = ?

          LIMIT 1
          `,
          [correo]
        )


      if (
        usuariosExistentes.length > 0
      ) {

        return res
          .status(409)
          .json({
            mensaje:
              'Ya existe una cuenta con ese correo electrónico.'
          })

      }


      /* ================= GUARDAR ================= */

      const contrasenaCifrada =
        await bcrypt.hash(
          contrasena,
          10
        )


      const [resultado] =
        await conexion.query(
          `
          INSERT INTO usuario
          (
            id_rol,
            nombre,
            apellido,
            correo,
            telefono,
            contrasena,
            activo
          )

          VALUES
          (?, ?, ?, ?, ?, ?, 1)
          `,
          [
            idRol,
            nombre,
            apellido,
            correo,
            telefono || null,
            contrasenaCifrada
          ]
        )


      return res
        .status(201)
        .json({

          mensaje:
            'Usuario creado correctamente.',

          id_usuario:
            resultado.insertId

        })

    } catch (error) {

      /*
        Si dos peticiones llegan al mismo tiempo con el
        mismo correo, la llave UNIQUE de la tabla lo frena.
      */

      if (
        error.code === 'ER_DUP_ENTRY'
      ) {

        return res
          .status(409)
          .json({
            mensaje:
              'Ya existe una cuenta con ese correo electrónico.'
          })

      }


      console.error(
        'ERROR AL CREAR USUARIO:',
        error
      )


      return res
        .status(500)
        .json({
          mensaje:
            'No fue posible crear el usuario.'
        })

    }

  }
)


/* =========================================================
   EDITAR USUARIO
   ========================================================= */

app.put(
  '/api/usuarios/:id',
  async (req, res) => {

    try {

      const idUsuario =
        Number(req.params.id)

      const {
        id_rol,
        nombre,
        apellido,
        correo,
        telefono
      } = req.body


      await conexion.query(
        `
        UPDATE usuario

        SET
          id_rol = ?,
          nombre = ?,
          apellido = ?,
          correo = ?,
          telefono = ?

        WHERE
          id_usuario = ?
        `,
        [
          id_rol,
          nombre,
          apellido,
          correo,
          telefono || null,
          idUsuario
        ]
      )


      res.json({

        mensaje:
          'Usuario actualizado correctamente.'

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible actualizar el usuario.'

      })

    }

  }
)


/* =========================================================
   ACTIVAR / DESACTIVAR USUARIO
   ========================================================= */

app.patch(
  '/api/usuarios/:id/estado',
  async (req, res) => {

    try {

      const idUsuario =
        Number(req.params.id)

      const {
        activo
      } = req.body


      await conexion.query(
        `
        UPDATE usuario

        SET
          activo = ?

        WHERE
          id_usuario = ?
        `,
        [
          activo ? 1 : 0,
          idUsuario
        ]
      )


      res.json({

        mensaje:
          'Estado del usuario actualizado correctamente.'

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible cambiar el estado del usuario.'

      })

    }

  }
)


/* =========================================================
   CATEGORÍAS
   ========================================================= */

app.get(
  '/api/categorias',
  async (req, res) => {

    try {

      const [categorias] =
        await conexion.query(
          `
          SELECT
            id_categoria,
            nombre,
            descripcion

          FROM categoria

          ORDER BY nombre
          `
        )


      res.json(categorias)

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener las categorías.'

      })

    }

  }
)


/* =========================================================
   CREAR CATEGORÍA
   ========================================================= */

app.post(
  '/api/categorias',
  async (req, res) => {

    try {

      const {
        nombre,
        descripcion
      } = req.body


      if (!nombre) {

        return res
          .status(400)
          .json({
            mensaje:
              'El nombre es obligatorio.'
          })

      }


      const [resultado] =
        await conexion.query(
          `
          INSERT INTO categoria
          (
            nombre,
            descripcion
          )

          VALUES
          (?, ?)
          `,
          [
            nombre,
            descripcion || null
          ]
        )


      res.status(201).json({

        mensaje:
          'Categoría creada correctamente.',

        id_categoria:
          resultado.insertId

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible crear la categoría.'

      })

    }

  }
)


/* =========================================================
   EDITAR CATEGORÍA
   ========================================================= */

app.put(
  '/api/categorias/:id',
  async (req, res) => {

    try {

      const idCategoria =
        Number(req.params.id)

      const {
        nombre,
        descripcion
      } = req.body


      await conexion.query(
        `
        UPDATE categoria

        SET
          nombre = ?,
          descripcion = ?

        WHERE
          id_categoria = ?
        `,
        [
          nombre,
          descripcion || null,
          idCategoria
        ]
      )


      res.json({

        mensaje:
          'Categoría actualizada correctamente.'

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible actualizar la categoría.'

      })

    }

  }
)


/* =========================================================
   ELIMINAR CATEGORÍA
   ========================================================= */

app.delete(
  '/api/categorias/:id',
  async (req, res) => {

    try {

      const idCategoria =
        Number(req.params.id)


      const [productos] =
        await conexion.query(
          `
          SELECT
            id_producto

          FROM producto

          WHERE
            id_categoria = ?

          LIMIT 1
          `,
          [idCategoria]
        )


      if (
        productos.length > 0
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'No puedes eliminar una categoría que tiene productos asociados.'

          })

      }


      await conexion.query(
        `
        DELETE FROM categoria

        WHERE
          id_categoria = ?
        `,
        [idCategoria]
      )


      res.json({

        mensaje:
          'Categoría eliminada correctamente.'

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible eliminar la categoría.'

      })

    }

  }
)


/* =========================================================
   PRODUCTOS
   ========================================================= */

app.get(
  '/api/productos',
  async (req, res) => {

    try {

      const [productos] =
        await conexion.query(
          `
          SELECT
            p.id_producto,
            p.id_categoria,
            p.nombre,
            p.descripcion,
            p.precio_base,
            p.activo,
            c.nombre AS categoria

          FROM producto p

          INNER JOIN categoria c
            ON
            c.id_categoria =
            p.id_categoria

          ORDER BY
            p.id_producto DESC
          `
        )


      res.json(productos)

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener los productos.'

      })

    }

  }
)


/* =========================================================
   CREAR PRODUCTO
   ========================================================= */

app.post(
  '/api/productos',
  async (req, res) => {

    try {

      const {
        id_categoria,
        nombre,
        descripcion,
        precio_base
      } = req.body


      if (
        !id_categoria ||
        !nombre ||
        precio_base === undefined
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'Completa los datos del producto.'

          })

      }


      const [resultado] =
        await conexion.query(
          `
          INSERT INTO producto
          (
            id_categoria,
            nombre,
            descripcion,
            precio_base,
            activo
          )

          VALUES
          (?, ?, ?, ?, 1)
          `,
          [
            id_categoria,
            nombre,
            descripcion || null,
            precio_base
          ]
        )


      res.status(201).json({

        mensaje:
          'Producto agregado correctamente.',

        id_producto:
          resultado.insertId

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible agregar el producto.'

      })

    }

  }
)


/* =========================================================
   EDITAR PRODUCTO
   ========================================================= */

app.put(
  '/api/productos/:id',
  async (req, res) => {

    try {

      const idProducto =
        Number(req.params.id)

      const {
        id_categoria,
        nombre,
        descripcion,
        precio_base
      } = req.body


      await conexion.query(
        `
        UPDATE producto

        SET
          id_categoria = ?,
          nombre = ?,
          descripcion = ?,
          precio_base = ?

        WHERE
          id_producto = ?
        `,
        [
          id_categoria,
          nombre,
          descripcion || null,
          precio_base,
          idProducto
        ]
      )


      res.json({

        mensaje:
          'Producto actualizado correctamente.'

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible actualizar el producto.'

      })

    }

  }
)


/* =========================================================
   ACTIVAR / DESACTIVAR PRODUCTO
   ========================================================= */

app.patch(
  '/api/productos/:id/estado',
  async (req, res) => {

    try {

      const idProducto =
        Number(req.params.id)

      const {
        activo
      } = req.body


      await conexion.query(
        `
        UPDATE producto

        SET
          activo = ?

        WHERE
          id_producto = ?
        `,
        [
          activo ? 1 : 0,
          idProducto
        ]
      )


      res.json({

        mensaje:
          'Estado del producto actualizado correctamente.'

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible cambiar el estado del producto.'

      })

    }

  }
)


/* =========================================================
   CREAR PEDIDO
   ========================================================= */

app.post(
  '/api/pedidos',
  async (req, res) => {

    const cliente =
      await conexion.getConnection()


    try {

      const {
        id_usuario,
        fecha_requerida,
        tipo_entrega,
        direccion_entrega,
        metodo_pago,
        detalles
      } = req.body


      if (
        !id_usuario ||
        !Array.isArray(detalles) ||
        detalles.length === 0
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'El pedido no contiene productos.'

          })

      }


      /* ================= VALIDAR ENTREGA ================= */

      const tipoEntrega =
        String(
          tipo_entrega || ''
        )
          .trim()
          .toLowerCase()


      if (
        ![
          'recoger',
          'envio'
        ].includes(tipoEntrega)
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'Selecciona un tipo de entrega válido (recoger en local o envío nacional).'

          })

      }


      /*
        Si se recoge en el local no se guarda dirección.
        Si es envío, la dirección es obligatoria.
      */

      const direccionEntrega =
        tipoEntrega === 'envio'
          ? String(
              direccion_entrega || ''
            ).trim()
          : null


      if (
        tipoEntrega === 'envio' &&
        !direccionEntrega
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'Para un envío nacional debes indicar la dirección de entrega.'

          })

      }


      /* ================= VALIDAR MÉTODO DE PAGO ================= */

      /*
        Métodos aceptados para pedidos de clientes registrados.
        El efectivo solo se acepta al recoger en el local.
      */

      const METODOS_PAGO_VALIDOS = [
        'Transferencia',
        'Depósito',
        'Efectivo'
      ]


      const metodoPago =
        String(
          metodo_pago || ''
        )
          .trim()
          .normalize('NFC')


      if (
        !METODOS_PAGO_VALIDOS.includes(metodoPago)
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'Selecciona un método de pago válido (Transferencia, Depósito o Efectivo).'

          })

      }


      if (
        metodoPago === 'Efectivo' &&
        tipoEntrega === 'envio'
      ) {

        return res
          .status(400)
          .json({

            mensaje:
              'El pago en efectivo solo está disponible para recoger en el local.'

          })

      }


      /*
        Sin cambiar el esquema: el método se guarda
        en observaciones con un texto armado por el servidor.
      */

      const observacionesPedido =
        `Método de pago seleccionado: ${metodoPago}`


      await cliente.beginTransaction()


      /* ================= ESTADO PENDIENTE ================= */

      const [estados] =
        await cliente.query(
          `
          SELECT
            id_estado

          FROM estado_pedido

          WHERE
            nombre = 'Pendiente'

          LIMIT 1
          `
        )


      if (
        estados.length === 0
      ) {

        throw new Error(
          'No existe el estado Pendiente.'
        )

      }


      const idEstado =
        estados[0].id_estado


      /* ================= VALIDAR VARIANTES ================= */

      const detallesPreparados = []


      for (
        const detalle of detalles
      ) {

        const idVariante =
          Number(
            detalle.id_variante
          )

        const cantidad =
          Number(
            detalle.cantidad
          )


        if (
          !idVariante ||
          !cantidad ||
          cantidad <= 0
        ) {

          throw new Error(
            'Existe un producto inválido en el pedido.'
          )

        }


        const [variantes] =
          await cliente.query(
            `
            SELECT
              pv.id_variante,
              pv.stock,
              pv.precio_adicional,
              p.precio_base,
              p.nombre,
              p.activo,

              /*
                Precio real de una pieza, calculado por MySQL
                con decimales exactos. COALESCE cubre el caso
                de precio_adicional en NULL.
              */
              (
                p.precio_base +
                COALESCE(
                  pv.precio_adicional,
                  0
                )
              ) AS precio_unitario

            FROM producto_variante pv

            INNER JOIN producto p
              ON
              p.id_producto =
              pv.id_producto

            WHERE
              pv.id_variante = ?

            FOR UPDATE
            `,
            [idVariante]
          )


        if (
          variantes.length === 0
        ) {

          throw new Error(
            'Una variante del pedido ya no existe.'
          )

        }


        const variante =
          variantes[0]


        /* ================= PRODUCTO ACTIVO ================= */

        /*
          Si el administrador desactivó el producto,
          no se puede vender aunque siga en el carrito.
          El error cae en el catch, que hace ROLLBACK.
        */

        if (
          Number(
            variante.activo
          ) !== 1
        ) {

          throw new Error(
            `El producto ${variante.nombre} ya no está disponible. Quítalo de tu carrito para continuar.`
          )

        }


        if (
          Number(
            variante.stock
          ) < cantidad
        ) {

          throw new Error(
            `No hay suficiente stock de ${variante.nombre}.`
          )

        }


        /*
          El precio SIEMPRE sale de la base de datos.
          Se ignora cualquier precio_unitario que mande
          el navegador, porque puede estar alterado o
          desactualizado (carrito guardado en localStorage).
        */

        const precioUnitario =
          variante.precio_unitario


        detallesPreparados.push({

          id_variante:
            idVariante,

          cantidad:
            cantidad,

          precio_unitario:
            precioUnitario

        })

      }


      /* ================= INSERTAR PEDIDO ================= */

      const [resultadoPedido] =
        await cliente.query(
          `
          INSERT INTO pedido
          (
            id_usuario,
            id_estado,
            folio,
            fecha,
            fecha_requerida,
            tipo_entrega,
            direccion_entrega,
            observaciones
          )

          VALUES
          (?, ?, '', NOW(), ?, ?, ?, ?)
          `,
          [
            id_usuario,
            idEstado,
            fecha_requerida || null,
            tipoEntrega,
            direccionEntrega,
            observacionesPedido
          ]
        )


      const idPedido =
        resultadoPedido.insertId


      const folio =
        `PC-${String(
          idPedido
        ).padStart(
          6,
          '0'
        )}`


      await cliente.query(
        `
        UPDATE pedido

        SET
          folio = ?

        WHERE
          id_pedido = ?
        `,
        [
          folio,
          idPedido
        ]
      )


      /* ================= DETALLES + STOCK ================= */

      for (
        const detalle of
        detallesPreparados
      ) {

        await cliente.query(
          `
          INSERT INTO detalle_pedido
          (
            id_pedido,
            id_variante,
            cantidad,
            precio_unitario
          )

          VALUES
          (?, ?, ?, ?)
          `,
          [
            idPedido,
            detalle.id_variante,
            detalle.cantidad,
            detalle.precio_unitario
          ]
        )


        await cliente.query(
          `
          UPDATE producto_variante

          SET
            stock =
            stock - ?

          WHERE
            id_variante = ?
          `,
          [
            detalle.cantidad,
            detalle.id_variante
          ]
        )

      }


      /* ================= TOTAL REAL DEL PEDIDO ================= */

      /*
        Misma fórmula que usan Mis pedidos, el admin y Pagos,
        para que el total coincida en todo el sistema.
      */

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
          resultadoTotal[0].total
        )


      await cliente.commit()


      res.status(201).json({

        mensaje:
          'Pedido registrado correctamente.',

        id_pedido:
          idPedido,

        folio:
          folio,

        total:
          totalPedido

      })

    } catch (error) {

      await cliente.rollback()

      console.error(
        'Error creando pedido:',
        error
      )


      res.status(400).json({

        mensaje:
          error.message ||
          'No fue posible registrar el pedido.'

      })

    } finally {

      cliente.release()

    }

  }
)


/* =========================================================
   PEDIDOS DE UN USUARIO
   ========================================================= */

app.get(
  '/api/pedidos/usuario/:id',
  async (req, res) => {

    try {

      const idUsuario =
        Number(req.params.id)


      const [pedidos] =
        await conexion.query(
          `
          SELECT
            p.id_pedido,
            p.folio,
            p.fecha,
            p.fecha_requerida,
            p.tipo_entrega,
            p.direccion_entrega,
            p.observaciones,
            ep.nombre AS estado,

            COALESCE(
              SUM(
                dp.cantidad *
                dp.precio_unitario
              ),
              0
            ) AS total

          FROM pedido p

          INNER JOIN estado_pedido ep
            ON
            ep.id_estado =
            p.id_estado

          LEFT JOIN detalle_pedido dp
            ON
            dp.id_pedido =
            p.id_pedido

          WHERE
            p.id_usuario = ?

          GROUP BY
            p.id_pedido,
            p.folio,
            p.fecha,
            p.fecha_requerida,
            p.tipo_entrega,
            p.direccion_entrega,
            p.observaciones,
            ep.nombre

          ORDER BY
            p.id_pedido DESC
          `,
          [idUsuario]
        )


      res.json(pedidos)

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener los pedidos.'

      })

    }

  }
)


/* =========================================================
   TODOS LOS PEDIDOS PARA ADMIN
   ========================================================= */

app.get(
  '/api/pedidos',
  async (req, res) => {

    try {

      const [pedidos] =
        await conexion.query(
          `
          SELECT
            p.id_pedido,
            p.id_usuario,
            p.folio,
            p.fecha,
            p.fecha_requerida,
            p.tipo_entrega,
            p.direccion_entrega,
            p.observaciones,

            COALESCE(u.nombre, i.nombre) AS nombre,
            COALESCE(u.apellido, '') AS apellido,
            u.correo,
            COALESCE(u.telefono, i.telefono) AS telefono,

            ep.nombre AS estado,

            COALESCE(
              SUM(
                dp.cantidad *
                dp.precio_unitario
              ),
              0
            ) AS total

          FROM pedido p

          LEFT JOIN usuario u ON u.id_usuario = p.id_usuario
          LEFT JOIN invitado i ON i.id_invitado = p.id_invitado

          INNER JOIN estado_pedido ep
            ON
            ep.id_estado =
            p.id_estado

          LEFT JOIN detalle_pedido dp
            ON
            dp.id_pedido =
            p.id_pedido

          GROUP BY
            p.id_pedido,
            p.id_usuario,
            p.folio,
            p.fecha,
            p.fecha_requerida,
            p.tipo_entrega,
            p.direccion_entrega,
            p.observaciones,
            u.nombre,
            i.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            i.telefono,
            ep.nombre

          ORDER BY
            p.id_pedido DESC
          `
        )


      res.json(pedidos)

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener los pedidos.'

      })

    }

  }
)


/* =========================================================
   DETALLE DE PEDIDO
   ========================================================= */

app.get(
  '/api/pedidos/:id/detalle',
  async (req, res) => {

    try {

      /*
        seguridadRoutes.js ya exige sesión en esta ruta.
        Si por algún cambio futuro llegara sin usuario,
        se rechaza en lugar de tronar.
      */

      if (
        !req.usuarioActual ||
        !req.idUsuario
      ) {

        return res
          .status(401)
          .json({
            mensaje:
              'Inicia sesión nuevamente para continuar.'
          })

      }


      const idPedido =
        Number(req.params.id)


      if (
        !Number.isSafeInteger(idPedido) ||
        idPedido < 1
      ) {

        return res
          .status(400)
          .json({
            mensaje:
              'Pedido inválido.'
          })

      }


      /* ================= PEDIDO ================= */

      const [pedidos] =
        await conexion.query(
          `
          SELECT
            p.id_pedido,
            p.id_usuario,
            p.folio,
            p.fecha,
            p.fecha_requerida,
            p.tipo_entrega,
            p.direccion_entrega,
            p.observaciones,

            COALESCE(u.nombre, i.nombre) AS nombre,
            COALESCE(u.apellido, '') AS apellido,
            u.correo,
            COALESCE(u.telefono, i.telefono) AS telefono,

            ep.nombre AS estado,

            /*
              Suma de pagos confirmados.
              Misma fórmula que usa la pantalla de Pagos.
            */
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

            COALESCE(
              SUM(
                dp.cantidad *
                dp.precio_unitario
              ),
              0
            ) AS total

          FROM pedido p

          LEFT JOIN usuario u ON u.id_usuario = p.id_usuario
          LEFT JOIN invitado i ON i.id_invitado = p.id_invitado

          INNER JOIN estado_pedido ep
            ON
            ep.id_estado =
            p.id_estado

          LEFT JOIN detalle_pedido dp
            ON
            dp.id_pedido =
            p.id_pedido

          WHERE
            p.id_pedido = ?

          GROUP BY
            p.id_pedido,
            p.id_usuario,
            p.folio,
            p.fecha,
            p.fecha_requerida,
            p.tipo_entrega,
            p.direccion_entrega,
            p.observaciones,
            u.nombre,
            i.nombre,
            u.apellido,
            u.correo,
            u.telefono,
            i.telefono,
            ep.nombre
          `,
          [idPedido]
        )


      if (
        pedidos.length === 0
      ) {

        return res
          .status(404)
          .json({

            mensaje:
              'El pedido no existe.'

          })

      }


      /* ================= ¿PUEDE VERLO? ================= */

      /*
        El administrador ve todos los pedidos.
        Un cliente solo los suyos. Para un pedido ajeno
        se responde lo mismo que si no existiera, así
        no se puede saber qué folios existen.
      */

      const esAdministrador =
        req.usuarioActual.rol ===
        'Administrador'


      if (
        !esAdministrador &&
        Number(pedidos[0].id_usuario) !==
          req.idUsuario
      ) {

        return res
          .status(404)
          .json({
            mensaje:
              'El pedido no existe.'
          })

      }


      /* ================= DETALLES ================= */

      const [detalles] =
        await conexion.query(
          `
          SELECT
            dp.id_detalle,
            dp.id_variante,
            dp.cantidad,
            dp.precio_unitario,
            dp.subtotal,

            p.nombre AS producto,

            t.nombre AS talla,

            c.nombre AS color,

            pv.sku

          FROM detalle_pedido dp

          INNER JOIN producto_variante pv
            ON
            pv.id_variante =
            dp.id_variante

          INNER JOIN producto p
            ON
            p.id_producto =
            pv.id_producto

          INNER JOIN talla t
            ON
            t.id_talla =
            pv.id_talla

          INNER JOIN color c
            ON
            c.id_color =
            pv.id_color

          WHERE
            dp.id_pedido = ?
          `,
          [idPedido]
        )



      // Obtener diseños personalizados para el administrador
      const [disenos] = esAdministrador
        ? await conexion.query(
            `SELECT
               d.id_diseno,
               d.id_detalle,
               d.posicion
             FROM diseno_pedido d
             INNER JOIN detalle_pedido dp
               ON dp.id_detalle = d.id_detalle
             WHERE dp.id_pedido = ?`,
            [idPedido]
          )
        : [[]]

      for (const detalle of detalles) {
        detalle.disenos = disenos.filter(
          d => d.id_detalle === detalle.id_detalle
        )
      }

      res.json({

        pedido:
          pedidos[0],

        detalles:
          detalles

      })

    } catch (error) {

      console.error(error)


      res.status(500).json({

        mensaje:
          'No fue posible obtener el detalle del pedido.'

      })

    }

  }
)


/* =========================================================
   DISEÑOS PRIVADOS PARA ADMINISTRADORES
   Solo se entregan archivos a usuarios autenticados con rol
   Administrador. No exponer archivos_privados con express.static.
   ========================================================= */
async function exigirAdministrador(req, res, next) {
  try {
    const [usuarios] = await conexion.query(`
      SELECT u.id_usuario FROM usuario u
      INNER JOIN rol r ON r.id_rol = u.id_rol
      WHERE u.id_usuario = ? AND u.activo = 1 AND r.nombre = 'Administrador'
      LIMIT 1
    `, [req.idUsuario])
    if (!usuarios.length) return res.status(403).json({ mensaje: 'Acceso exclusivo para administradores.' })
    next()
  } catch (error) {
    console.error('Error al validar administrador:', error)
    res.status(500).json({ mensaje: 'No fue posible validar permisos.' })
  }
}

app.get('/api/admin/pedidos/:id/disenos', autenticar, exigirAdministrador, async (req, res) => {
  const idPedido = Number(req.params.id)
  if (!Number.isSafeInteger(idPedido) || idPedido < 1) {
    return res.status(400).json({ mensaje: 'Pedido inválido.' })
  }
  try {
    const [disenos] = await conexion.query(`
      SELECT d.id_diseno, d.id_detalle, d.posicion
      FROM diseno_pedido d
      INNER JOIN detalle_pedido dp ON dp.id_detalle = d.id_detalle
      WHERE dp.id_pedido = ?
      ORDER BY d.id_detalle, d.posicion
    `, [idPedido])
    res.json(disenos)
  } catch (error) {
    console.error('Error al consultar diseños:', error)
    res.status(500).json({ mensaje: 'No fue posible consultar los diseños.' })
  }
})

app.get('/api/admin/pedidos/:id/disenos/:idDiseno/archivo', autenticar, exigirAdministrador, async (req, res) => {
  const idPedido = Number(req.params.id)
  const idDiseno = Number(req.params.idDiseno)
  if (![idPedido, idDiseno].every(id => Number.isSafeInteger(id) && id > 0)) {
    return res.status(400).json({ mensaje: 'Identificador inválido.' })
  }
  try {
    const [archivos] = await conexion.query(`
      SELECT d.archivo FROM diseno_pedido d
      INNER JOIN detalle_pedido dp ON dp.id_detalle = d.id_detalle
      WHERE dp.id_pedido = ? AND d.id_diseno = ?
      LIMIT 1
    `, [idPedido, idDiseno])
    if (!archivos.length) return res.status(404).json({ mensaje: 'Diseño no encontrado.' })

    // Únicamente archivos con el formato que genera el sistema al subirlos.
    const rutaRelativa = String(archivos[0].archivo).replace(/\\/g, '/')
    const patron = new RegExp(`^pedidos/${idPedido}/([a-f0-9-]{36}\\.(?:png|jpg|webp))$`, 'i')
    const coincide = patron.exec(rutaRelativa)
    if (!coincide) return res.status(404).json({ mensaje: 'Ruta de diseño no válida.' })

    const archivo = path.join(__dirname, 'archivos_privados', 'pedidos', String(idPedido), coincide[1])
    res.set('Cache-Control', 'no-store')
    res.set('X-Content-Type-Options', 'nosniff')
    res.sendFile(archivo, error => {
      if (error && !res.headersSent) res.status(error.statusCode || 404).json({ mensaje: 'Archivo no disponible.' })
    })
  } catch (error) {
    console.error('Error al entregar diseño:', error)
    if (!res.headersSent) res.status(500).json({ mensaje: 'No fue posible abrir el diseño.' })
  }
})

/* =========================================================
   RUTA NO ENCONTRADA
   ========================================================= */

app.use(
  (req, res) => {

    res.status(404).json({

      mensaje:
        'Ruta no encontrada.'

    })

  }
)


/* =========================================================
   INICIAR SERVIDOR
   ========================================================= */

app.listen(
  PUERTO,
  () => {

    console.log(
      `Servidor Punto Color ejecutándose en http://localhost:${PUERTO}`
    )

  }
)