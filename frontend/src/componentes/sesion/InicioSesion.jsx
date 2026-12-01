import { useState } from 'react' // Importa useState para controlar el formulario.

import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado.

import {
  iniciarSesion
} from '../../servicios/api.js' // Importa la consulta al backend.

import {
  usarSesion
} from '../../contexto/SesionContexto.jsx' // Importa la sesión global.


function InicioSesion({
  cambiarVentana
}) { // Crea la pantalla de inicio de sesión.

  const [correo, cambiarCorreo] = useState('')

  const [contrasena, cambiarContrasena] = useState('')


  const {
    abrirSesion
  } = usarSesion() // Obtiene la función para guardar la sesión.


  async function entrar(evento) {

    evento.preventDefault()


    try {

      const resultado = await iniciarSesion({

        correo: correo,

        contrasena: contrasena

      })


      abrirSesion(
        resultado.usuario, resultado.token
      ) // Guarda globalmente al usuario.


      if (
        resultado.usuario.rol ===
        'Administrador'
      ) {

        cambiarVentana(
          'panelAdministrador'
        )

        return

      }


      alert(
        `Bienvenido, ${resultado.usuario.nombre}.`
      )


      cambiarVentana('inicio')

    } catch (error) {

      alert(error.message)

    }

  }


  return (

    <div className="pagina">

      <Encabezado
        cambiarVentana={cambiarVentana}
      />


      <main className="zona-sesion">

        <section className="tarjeta-sesion">

          <span className="etiqueta-sesion">
            BIENVENIDO
          </span>


          <h1>
            Iniciar sesión
          </h1>


          <p>
            Ingresa a tu cuenta de Punto Color.
          </p>


          <form onSubmit={entrar}>

            <label htmlFor="correoSesion">
              Correo electrónico
            </label>


            <input
              id="correoSesion"
              type="email"
              value={correo}
              onChange={(evento) =>
                cambiarCorreo(
                  evento.target.value
                )
              }
              required
            />


            <label htmlFor="contrasenaSesion">
              Contraseña
            </label>


            <input
              id="contrasenaSesion"
              type="password"
              value={contrasena}
              onChange={(evento) =>
                cambiarContrasena(
                  evento.target.value
                )
              }
              required
            />


            <button
              className="boton-sesion"
              type="submit"
            >
              INICIAR SESIÓN
            </button>

          </form>


          <div className="registro-sesion">

            <span>
              ¿No tienes una cuenta?
            </span>


            <button
              type="button"
              onClick={() =>
                cambiarVentana('registro')
              }
            >
              REGISTRARME
            </button>

          </div>

        </section>

      </main>

    </div>

  )

}


export default InicioSesion