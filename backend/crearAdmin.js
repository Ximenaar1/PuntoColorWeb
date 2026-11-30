const bcrypt = require('bcryptjs') // Importa bcrypt para cifrar la contraseña.

require('dotenv').config() // Carga las variables del archivo .env.

const conexion = require('./db') // Importa la conexión con MySQL.


async function crearAdministrador() { // Crea los roles y el administrador temporal.

  try {

    /* ==================== CREAR ROLES ==================== */

    await conexion.query(

      `INSERT IGNORE INTO rol
      (nombre, descripcion)
      VALUES
      ('Cliente', 'Cliente registrado en Punto Color'),
      ('Administrador', 'Administrador del sistema Punto Color')`

    ) // Crea los roles solamente si todavía no existen.


    /* ==================== OBTENER ROL ADMINISTRADOR ==================== */

    const [roles] = await conexion.query(

      `SELECT id_rol
      FROM rol
      WHERE nombre = 'Administrador'
      LIMIT 1`

    )

    const idRolAdministrador = roles[0].id_rol // Guarda el id del rol Administrador.


    /* ==================== CIFRAR CONTRASEÑA ==================== */

    const contrasenaCifrada = await bcrypt.hash(
      'Admin123',
      10
    ) // Convierte Admin123 en una contraseña cifrada.


    /* ==================== BUSCAR ADMINISTRADOR ==================== */

    const [usuarios] = await conexion.query(

      `SELECT id_usuario
      FROM usuario
      WHERE correo = ?
      LIMIT 1`,

      ['admin@puntocolor.com']

    )


    if (usuarios.length > 0) { // Comprueba si el administrador ya existe.

      await conexion.query(

        `UPDATE usuario
        SET
          id_rol = ?,
          nombre = ?,
          apellido = ?,
          contrasena = ?,
          activo = 1
        WHERE correo = ?`,

        [
          idRolAdministrador,
          'Administrador',
          'Punto Color',
          contrasenaCifrada,
          'admin@puntocolor.com'
        ]

      )

      console.log('Administrador actualizado correctamente.')

    } else { // Crea el administrador si todavía no existe.

      await conexion.query(

        `INSERT INTO usuario
        (
          id_rol,
          nombre,
          apellido,
          correo,
          telefono,
          contrasena,
          activo
        )
        VALUES (?, ?, ?, ?, ?, ?, 1)`,

        [
          idRolAdministrador,
          'Administrador',
          'Punto Color',
          'admin@puntocolor.com',
          null,
          contrasenaCifrada
        ]

      )

      console.log('Administrador creado correctamente.')

    }


    console.log('Correo: admin@puntocolor.com')

    console.log('Contraseña temporal: Admin123')

  } catch (error) {

    console.error(
      'Error al crear el administrador:',
      error.message
    )

  } finally {

    await conexion.end() // Cierra la conexión al terminar.

  }

}


crearAdministrador() // Ejecuta la función.