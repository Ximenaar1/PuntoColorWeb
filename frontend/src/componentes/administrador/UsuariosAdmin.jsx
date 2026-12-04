import {
  useEffect,
  useState
} from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  obtenerUsuarios,
  obtenerRoles,
  editarUsuario,
  cambiarEstadoUsuario,
  crearUsuario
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


  /*
    Qué muestra el panel derecho:
    null (nada), 'editar' o 'nuevo'.
  */

  const [
    modoFormulario,
    cambiarModoFormulario
  ] = useState(null)

  const [contrasena, cambiarContrasena] =
    useState('')

  const [
    mostrarContrasena,
    cambiarMostrarContrasena
  ] = useState(false)

  const [guardando, cambiarGuardando] =
    useState(false)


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


  /* Al crear solo se permite Administrador o Cliente */

  const rolesAlta =
    roles.filter(
      (rol) =>
        ['Administrador', 'Cliente'].includes(
          rol.nombre
        )
    )


  function prepararEdicion(usuario) {

    limpiarFormulario()

    cambiarModoFormulario('editar')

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

    cambiarModoFormulario(null)

    cambiarUsuarioEditar(null)

    cambiarNombre('')

    cambiarApellido('')

    cambiarCorreo('')

    cambiarTelefono('')

    cambiarIdRol('')

    cambiarContrasena('')

    cambiarMostrarContrasena(false)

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


  /* =========================================================
     NUEVO USUARIO
     ========================================================= */

  function prepararNuevo() {

    limpiarFormulario()

    cambiarModoFormulario('nuevo')


    /* Cliente elegido de entrada */

    const rolCliente =
      roles.find(
        (rol) =>
          rol.nombre === 'Cliente'
      )

    cambiarIdRol(
      rolCliente
        ? String(rolCliente.id_rol)
        : ''
    )

  }


  async function crearNuevoUsuario(evento) {

    evento.preventDefault()


    /* Evita crear el usuario dos veces con doble clic */

    if (guardando) {

      return

    }


    try {

      cambiarGuardando(true)


      await crearUsuario({

        id_rol:
          Number(idRol),

        nombre:
          nombre,

        apellido:
          apellido,

        correo:
          correo,

        telefono:
          telefono,

        contrasena:
          contrasena

      })


      alert(
        'Usuario creado correctamente.'
      )


      limpiarFormulario()


      await cargarUsuarios()

    } catch (error) {

      alert(error.message)

    } finally {

      cambiarGuardando(false)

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
              {modoFormulario === 'editar'
                ? 'Editar usuario'
                : modoFormulario === 'nuevo'
                  ? 'Nuevo usuario'
                  : 'Selecciona un usuario'}
            </h2>


            {modoFormulario === 'editar' && usuarioEditar && (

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

            )}


            {modoFormulario === 'nuevo' && (

              <form
                onSubmit={
                  crearNuevoUsuario
                }
              >

                <label htmlFor="nombreNuevo">
                  Nombre
                </label>

                <input
                  id="nombreNuevo"
                  type="text"
                  maxLength={100}
                  value={nombre}
                  onChange={(evento) =>
                    cambiarNombre(
                      evento.target.value
                    )
                  }
                  required
                />


                <label htmlFor="apellidoNuevo">
                  Apellido
                </label>

                <input
                  id="apellidoNuevo"
                  type="text"
                  maxLength={100}
                  value={apellido}
                  onChange={(evento) =>
                    cambiarApellido(
                      evento.target.value
                    )
                  }
                  required
                />


                <label htmlFor="correoNuevo">
                  Correo electrónico
                </label>

                <input
                  id="correoNuevo"
                  type="email"
                  maxLength={150}
                  value={correo}
                  onChange={(evento) =>
                    cambiarCorreo(
                      evento.target.value
                    )
                  }
                  required
                />


                <label htmlFor="telefonoNuevo">
                  Teléfono (opcional, 10 dígitos)
                </label>

                <input
                  id="telefonoNuevo"
                  type="tel"
                  value={telefono}
                  onChange={(evento) =>
                    cambiarTelefono(
                      evento.target.value
                    )
                  }
                />


                <label htmlFor="contrasenaNueva">
                  Contraseña temporal (mínimo 8 caracteres)
                </label>

                <input
                  id="contrasenaNueva"
                  type={
                    mostrarContrasena
                      ? 'text'
                      : 'password'
                  }
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  value={contrasena}
                  onChange={(evento) =>
                    cambiarContrasena(
                      evento.target.value
                    )
                  }
                  required
                />


                <label className="casilla-admin">

                  <input
                    type="checkbox"
                    checked={mostrarContrasena}
                    onChange={(evento) =>
                      cambiarMostrarContrasena(
                        evento.target.checked
                      )
                    }
                  />

                  Mostrar contraseña

                </label>


                <label htmlFor="rolNuevo">
                  Rol
                </label>

                <select
                  id="rolNuevo"
                  value={idRol}
                  onChange={(evento) =>
                    cambiarIdRol(
                      evento.target.value
                    )
                  }
                  required
                >

                  {rolesAlta.map((rol) => (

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
                  disabled={guardando}
                >
                  {guardando
                    ? 'CREANDO USUARIO...'
                    : 'CREAR USUARIO'}
                </button>


                <button
                  className="boton-cancelar-admin"
                  type="button"
                  onClick={
                    limpiarFormulario
                  }
                  disabled={guardando}
                >
                  CANCELAR
                </button>

              </form>

            )}


            {!modoFormulario && (

              <>

                <p>
                  Presiona EDITAR en un usuario para modificar sus datos, o crea una cuenta nueva.
                </p>

                <button
                  className="boton-guardar-admin"
                  type="button"
                  onClick={
                    prepararNuevo
                  }
                >
                  NUEVO USUARIO
                </button>

              </>

            )}

          </section>

        </div>

      </main>

    </div>

  )

}


export default UsuariosAdmin