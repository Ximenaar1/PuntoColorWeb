import { usarCarrito } from '../../contexto/CarritoContexto.jsx'
import { usarTema } from '../../contexto/TemaContexto.jsx'
import { usarSesion } from '../../contexto/SesionContexto.jsx'

function Encabezado({ cambiarVentana }) {

  const { cantidadCarrito } = usarCarrito()
  const { modoOscuro, cambiarTema } = usarTema()
  const { usuarioActivo, cerrarSesion } = usarSesion()

  function salir() {
    cerrarSesion()
    cambiarVentana('inicio')
  }

  return (
    <header className="encabezado">

      {/* BARRA SUPERIOR */}

      <div className="barra-superior-encabezado">

        <div className="zona-usuario-encabezado">

          {usuarioActivo && (
            <>
              <div className="icono-usuario">
                {usuarioActivo.nombre
                  ?.charAt(0)
                  .toUpperCase()}
              </div>

              <div className="datos-usuario-encabezado">
                <span>SESIÓN INICIADA</span>

                <strong>
                  {usuarioActivo.nombre}{' '}
                  {usuarioActivo.apellido}
                </strong>

                <small>
                  {usuarioActivo.rol}
                </small>
              </div>

                {usuarioActivo?.rol === 'Administrador' && (
                  <button
                    type="button"
                    className="boton-cerrar-sesion-cliente"
                    onClick={() => cambiarVentana('panelAdministrador')}
                  >
                    PANEL ADMINISTRADOR
                  </button>
                )}

              <button
                className="boton-cerrar-sesion-cliente"
                type="button"
                onClick={salir}
              >
                CERRAR SESIÓN
              </button>
            </>
          )}

        </div>

        <button
          className="boton-tema"
          type="button"
          onClick={cambiarTema}
        >
          {modoOscuro
            ? '☀️ MODO CLARO'
            : '🌙 MODO OSCURO'}
        </button>

      </div>

      {/* LOGO */}

      <img
        src="/imagenes/logo_pcolor.png"
        alt="Logo Punto Color"
        className="logo"
      />

      {/* MENÚ PRINCIPAL */}

      <nav className="menu">

        <button
          type="button"
          onClick={() => cambiarVentana('inicio')}
        >
          INICIO
        </button>

        <button
          type="button"
          onClick={() => cambiarVentana('catalogo')}
        >
          CATÁLOGO
        </button>

        <button
          type="button"
          onClick={() => cambiarVentana('personalizacion')}
        >
          PERSONALIZACIÓN
        </button>

        <button
          type="button"
          onClick={() => cambiarVentana('carrito')}
        >
          CARRITO ({cantidadCarrito})
        </button>

        {/* Opciones para usuarios registrados */}

        {usuarioActivo && (
          <button
            type="button"
            onClick={() => cambiarVentana('misPedidos')}
          >
            MIS PEDIDOS
          </button>
        )}

        {/* Opciones exclusivas para invitados */}

        {!usuarioActivo && (
          <>
            <button
              type="button"
              onClick={() => cambiarVentana('inicioSesion')}
            >
              INICIAR SESIÓN
            </button>

            <button
              type="button"
              onClick={() => cambiarVentana('pedidoInvitado')}
            >
              PEDIDO INVITADO
            </button>

            <button
              type="button"
              onClick={() => cambiarVentana('seguimientoInvitado')}
            >
              SEGUIR PEDIDO
            </button>
          </>
        )}

      </nav>

    </header>
  )
}

export default Encabezado