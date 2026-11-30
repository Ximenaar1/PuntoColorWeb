import { useState } from 'react' // Importa useState para controlar el formulario.

import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado.

import { registrarUsuario } from '../../servicios/api.js' // Importa el registro real.


function Registro({ cambiarVentana }) { // Crea la pantalla de Registro.

  const [nombre, cambiarNombre] = useState('')

  const [apellido, cambiarApellido] = useState('')

  const [correo, cambiarCorreo] = useState('')

  const [telefono, cambiarTelefono] = useState('')

  const [contrasena, cambiarContrasena] = useState('')

  const [confirmarContrasena, cambiarConfirmarContrasena] = useState('')


  async function registrarse(evento) { // Registra el usuario en MySQL.

    evento.preventDefault()


    if (contrasena !== confirmarContrasena) {

      alert('Las contraseñas no coinciden.')

      return

    }


    try {

      await registrarUsuario({

        nombre: nombre,

        apellido: apellido,

        correo: correo,

        telefono: telefono,

        contrasena: contrasena

      })


      alert('Cuenta creada correctamente. Ya puedes iniciar sesión.')


      cambiarVentana('inicioSesion')

    } catch (error) {

      alert(error.message)

    }

  }


  return (

    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />

      <main className="zona-sesion">

        <section className="tarjeta-sesion">

          <span className="etiqueta-sesion">
            NUEVA CUENTA
          </span>

          <h1>
            Crear cuenta
          </h1>

          <p>
            Regístrate para consultar tus pedidos y realizar compras en Punto Color.
          </p>

          <form onSubmit={registrarse}>

            <label htmlFor="nombreRegistro">
              Nombre
            </label>

            <input
              id="nombreRegistro"
              type="text"
              value={nombre}
              onChange={(evento) => cambiarNombre(evento.target.value)}
              required
            />


            <label htmlFor="apellidoRegistro">
              Apellido
            </label>

            <input
              id="apellidoRegistro"
              type="text"
              value={apellido}
              onChange={(evento) => cambiarApellido(evento.target.value)}
              required
            />


            <label htmlFor="correoRegistro">
              Correo electrónico
            </label>

            <input
              id="correoRegistro"
              type="email"
              value={correo}
              onChange={(evento) => cambiarCorreo(evento.target.value)}
              required
            />


            <label htmlFor="telefonoRegistro">
              Teléfono
            </label>

            <input
              id="telefonoRegistro"
              type="tel"
              value={telefono}
              onChange={(evento) => cambiarTelefono(evento.target.value)}
            />


            <label htmlFor="contrasenaRegistro">
              Contraseña
            </label>

            <input
              id="contrasenaRegistro"
              type="password"
              value={contrasena}
              onChange={(evento) => cambiarContrasena(evento.target.value)}
              required
            />


            <label htmlFor="confirmarRegistro">
              Confirmar contraseña
            </label>

            <input
              id="confirmarRegistro"
              type="password"
              value={confirmarContrasena}
              onChange={(evento) =>
                cambiarConfirmarContrasena(evento.target.value)
              }
              required
            />


            <button
              className="boton-sesion"
              type="submit"
            >
              CREAR CUENTA
            </button>

          </form>


          <div className="registro-sesion">

            <span>
              ¿Ya tienes una cuenta?
            </span>

            <button
              type="button"
              onClick={() => cambiarVentana('inicioSesion')}
            >
              INICIAR SESIÓN
            </button>

          </div>

        </section>

      </main>

    </div>

  )

}


export default Registro