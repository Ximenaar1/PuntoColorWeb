import {
  useEffect,
  useState
} from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  obtenerUsuarios,
  obtenerRoles,
  editarUsuario,
  cambiarEstadoUsuario
} from '../../servicios/api.js'


function UsuariosAdmin({
  cambiarVentana,
  cerrarSesion,
  usuarioActivo
}) {

  const [usuarios, cambiarUsuarios] =
    useState([])

  const [roles, cambiarRoles] =
    useState([])

  const [buscar, cambiarBuscar] =
    useState('')

  const [
    usuarioEditar,
    cambiarUsuarioEditar
  ] = useState(null)

  const [nombre, cambiarNombre] =
    useState('')

  const [apellido, cambiarApellido] =
    useState('')

  const [correo, cambiarCorreo] =
    useState('')

  const [telefono, cambiarTelefono] =
    useState('')

  const [idRol, cambiarIdRol] =
    useState('')


  async function cargarUsuarios() {

    try {

      const datos =
        await obtenerUsuarios()

      cambiarUsuarios(datos)

    } catch (error) {

      alert(error.message)

    }

  }


  async function cargarRoles() {

    try {

      const datos =
        await obtenerRoles()

      cambiarRoles(datos)

    } catch (error) {

      alert(error.message)

    }

  }


  useEffect(() => {

    cargarUsuarios()

    cargarRoles()

  }, [])


  const usuariosFiltrados =
    usuarios.filter((usuario) => {

      const texto =
        buscar.toLowerCase()


      return (

        usuario.nombre
          .toLowerCase()
          .includes(texto) ||

        usuario.apellido
          .toLowerCase()
          .includes(texto) ||

        usuario.correo
          .toLowerCase()
          .includes(texto)

      )

    })


  function prepararEdicion(usuario) {

    cambiarUsuarioEditar(
      usuario
    )

    cambiarNombre(
      usuario.nombre
    )

    cambiarApellido(
      usuario.apellido
    )

    cambiarCorreo(
      usuario.correo
    )

    cambiarTelefono(
      usuario.telefono || ''
    )

    cambiarIdRol(
      String(usuario.id_rol)
    )

  }


  function limpiarFormulario() {

    cambiarUsuarioEditar(null)

    cambiarNombre('')

    cambiarApellido('')

    cambiarCorreo('')

    cambiarTelefono('')

    cambiarIdRol('')

  }


  async function guardarUsuario(evento) {

    evento.preventDefault()


    try {

      await editarUsuario(
        usuarioEditar.id_usuario,
        {

          id_rol:
            Number(idRol),

          nombre:
            nombre,

          apellido:
            apellido,

          correo:
            correo,

          telefono:
            telefono

        }
      )


      alert(
        'Usuario actualizado correctamente.'
      )


      limpiarFormulario()


      await cargarUsuarios()

    } catch (error) {

      alert(error.message)

    }

  }


  async function cambiarEstado(usuario) {

    if (
      usuarioActivo &&
      usuario.id_usuario ===
      usuarioActivo.id_usuario
    ) {

      alert(
        'No puedes desactivar la cuenta con la que tienes la sesión iniciada.'
      )

      return

    }


    try {

      await cambiarEstadoUsuario(
        usuario.id_usuario,
        !Boolean(
          usuario.activo
        )
      )


      await cargarUsuarios()

    } catch (error) {

      alert(error.message)

    }

  }


  return (

    <div className="administrador">

      <MenuAdministrador
        cambiarVentana={
          cambiarVentana
        }
        cerrarSesion={
          cerrarSesion
        }
      />


      <main className="contenido-administrador">

        <section className="encabezado-admin">

          <span>
            ADMINISTRACIÓN
          </span>

          <h1>
            Usuarios
          </h1>

          <p>
            Consulta y administra las cuentas registradas en Punto Color.
          </p>

        </section>


        <section className="resumen-usuarios-admin">

          <article>

            <span>
              TOTAL DE USUARIOS
            </span>

            <strong>
              {usuarios.length}
            </strong>

            <p>
              Cuentas registradas
            </p>

          </article>


          <article>

            <span>
              CLIENTES
            </span>

            <strong>
              {
                usuarios.filter(
                  (usuario) =>
                    usuario.rol ===
                    'Cliente'
                ).length
              }
            </strong>

            <p>
              Clientes registrados
            </p>

          </article>


          <article>

            <span>
              ADMINISTRADORES
            </span>

            <strong>
              {
                usuarios.filter(
                  (usuario) =>
                    usuario.rol ===
                    'Administrador'
                ).length
              }
            </strong>

            <p>
              Cuentas administrativas
            </p>

          </article>


          <article>

            <span>
              INACTIVOS
            </span>

            <strong>
              {
                usuarios.filter(
                  (usuario) =>
                    !usuario.activo
                ).length
              }
            </strong>

            <p>
              Cuentas desactivadas
            </p>

          </article>

        </section>


        <div className="usuarios-admin-contenido">

          <section className="lista-usuarios-admin">

            <div className="buscador-admin">

              <input
                type="text"
                placeholder="Buscar por nombre, apellido o correo..."
                value={buscar}
                onChange={(evento) =>
                  cambiarBuscar(
                    evento.target.value
                  )
                }
              />

            </div>


            <div className="fila-usuario-admin encabezado-usuarios-admin">

              <span>
                NOMBRE
              </span>

              <span>
                CORREO
              </span>

              <span>
                TELÉFONO
              </span>

              <span>
                ROL
              </span>

              <span>
                ESTADO
              </span>

              <span>
                ACCIONES
              </span>

            </div>


            {usuariosFiltrados.map(
              (usuario) => (

                <div
                  className="fila-usuario-admin"
                  key={
                    usuario.id_usuario
                  }
                >

                  <strong>
                    {usuario.nombre}{' '}
                    {usuario.apellido}
                  </strong>


                  <span>
                    {usuario.correo}
                  </span>


                  <span>
                    {usuario.telefono ||
                      '-'}
                  </span>


                  <span>
                    {usuario.rol}
                  </span>


                  <span
                    className={
                      usuario.activo
                        ? 'estado-activo'
                        : 'estado-inactivo'
                    }
                  >
                    {usuario.activo
                      ? 'Activo'
                      : 'Inactivo'}
                  </span>


                  <div className="acciones-producto-admin">

                    <button
                      type="button"
                      onClick={() =>
                        prepararEdicion(
                          usuario
                        )
                      }
                    >
                      EDITAR
                    </button>


                    <button
                      type="button"
                      onClick={() =>
                        cambiarEstado(
                          usuario
                        )
                      }
                    >
                      {usuario.activo
                        ? 'DESACTIVAR'
                        : 'ACTIVAR'}
                    </button>

                  </div>

                </div>

              )
            )}

          </section>


          <section className="formulario-producto-admin">

            <h2>
              {usuarioEditar
                ? 'Editar usuario'
                : 'Selecciona un usuario'}
            </h2>


            {usuarioEditar ? (

              <form
                onSubmit={
                  guardarUsuario
                }
              >

                <label htmlFor="nombreUsuario">
                  Nombre
                </label>

                <input
                  id="nombreUsuario"
                  type="text"
                  value={nombre}
                  onChange={(evento) =>
                    cambiarNombre(
                      evento.target.value
                    )
                  }
                  required
                />


                <label htmlFor="apellidoUsuario">
                  Apellido
                </label>

                <input
                  id="apellidoUsuario"
                  type="text"
                  value={apellido}
                  onChange={(evento) =>
                    cambiarApellido(
                      evento.target.value
                    )
                  }
                  required
                />


                <label htmlFor="correoUsuario">
                  Correo electrónico
                </label>

                <input
                  id="correoUsuario"
                  type="email"
                  value={correo}
                  onChange={(evento) =>
                    cambiarCorreo(
                      evento.target.value
                    )
                  }
                  required
                />


                <label htmlFor="telefonoUsuario">
                  Teléfono
                </label>

                <input
                  id="telefonoUsuario"
                  type="tel"
                  value={telefono}
                  onChange={(evento) =>
                    cambiarTelefono(
                      evento.target.value
                    )
                  }
                />


                <label htmlFor="rolUsuario">
                  Rol
                </label>

                <select
                  id="rolUsuario"
                  value={idRol}
                  onChange={(evento) =>
                    cambiarIdRol(
                      evento.target.value
                    )
                  }
                  required
                >

                  {roles.map((rol) => (

                    <option
                      key={rol.id_rol}
                      value={rol.id_rol}
                    >
                      {rol.nombre}
                    </option>

                  ))}

                </select>


                <button
                  className="boton-guardar-admin"
                  type="submit"
                >
                  GUARDAR CAMBIOS
                </button>


                <button
                  className="boton-cancelar-admin"
                  type="button"
                  onClick={
                    limpiarFormulario
                  }
                >
                  CANCELAR
                </button>

              </form>

            ) : (

              <p>
                Presiona EDITAR en un usuario para modificar sus datos.
              </p>

            )}

          </section>

        </div>

      </main>

    </div>

  )

}


export default UsuariosAdmin