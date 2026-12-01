import {
  usarCarrito
} from '../../contexto/CarritoContexto.jsx' // Importa el carrito.

import {
  usarTema
} from '../../contexto/TemaContexto.jsx' // Importa el tema.

import {
  usarSesion
} from '../../contexto/SesionContexto.jsx' // Importa la sesión.


function Encabezado({
  cambiarVentana
}) { // Crea el encabezado principal.

  const {
    cantidadCarrito
  } = usarCarrito() // Obtiene la cantidad del carrito.


  const {
    modoOscuro,
    cambiarTema
  } = usarTema() // Obtiene el tema.


  const {
    usuarioActivo,
    cerrarSesion
  } = usarSesion() // Obtiene el usuario conectado.


  function salir() { // Cierra la sesión y regresa al inicio.

    cerrarSesion()

    cambiarVentana('inicio')

  }


  return (

    <header className="encabezado">


      {/* ==================== BARRA SUPERIOR ==================== */}

      <div className="barra-superior-encabezado">


        {/* USUARIO ACTIVO */}

        <div className="zona-usuario-encabezado">

          {usuarioActivo && (

            <>

              <div className="icono-usuario">

                {usuarioActivo.nombre
                  ?.charAt(0)
                  .toUpperCase()}

              </div>


              <div className="datos-usuario-encabezado">

                <span>
                  SESIÓN INICIADA
                </span>

                <strong>
                  {usuarioActivo.nombre}{' '}
                  {usuarioActivo.apellido}
                </strong>

                <small>
                  {usuarioActivo.rol}
                </small>

              </div>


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


        {/* MODO OSCURO */}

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


      {/* ==================== LOGO ==================== */}

      <img
        src="/imagenes/logo_pcolor.png"
        alt="Logo Punto Color"
        className="logo"
      />


      {/* ==================== MENÚ ==================== */}

      <nav className="menu">

        <button
          type="button"
          onClick={() =>
            cambiarVentana('inicio')
          }
        >
          INICIO
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana('catalogo')
          }
        >
          CATÁLOGO
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana('personalizacion')
          }
        >
          PERSONALIZACIÓN
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana('carrito')
          }
        >
          CARRITO ({cantidadCarrito})
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana('misPedidos')
          }
        >
          MIS PEDIDOS
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana('inicioSesion')
          }
        >
          INICIAR SESIÓN
        </button>

        {/* Compra y seguimiento para invitados */}
        <button type="button" onClick={() => cambiarVentana('pedidoInvitado')}>
          PEDIDO INVITADO
        </button>
        <button type="button" onClick={() => cambiarVentana('seguimientoInvitado')}>
          SEGUIR PEDIDO
        </button>

      </nav>

    </header>

  )

}


export default Encabezado