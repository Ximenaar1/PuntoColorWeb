const mysql = require('mysql2/promise') // Importa MySQL para conectar Node.js con la base de datos.

require('dotenv').config() // Permite utilizar las variables guardadas en .env.

const conexion = mysql.createPool({ // Crea la conexión con MySQL.

  host: process.env.DB_HOST, // Servidor donde está MySQL.

  user: process.env.DB_USER, // Usuario de MySQL.

  password: process.env.DB_PASSWORD, // Contraseña de MySQL.

  database: process.env.DB_NAME, // Base de datos puntocolor.

  port: process.env.DB_PORT, // Puerto de MySQL.

  waitForConnections: true, // Espera cuando todas las conexiones estén ocupadas.

  connectionLimit: 10 // Permite hasta diez conexiones simultáneas.

}) // Termina la configuración.

module.exports = conexion // Permite utilizar esta conexión desde otros archivos.