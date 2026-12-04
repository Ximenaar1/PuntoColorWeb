import {
  usarTema
} from '../../contexto/TemaContexto.jsx'


function MenuAdministrador({
  cambiarVentana,
  cerrarSesion
}) {

  const {
    modoOscuro,
    cambiarTema
  } = usarTema()


  return (

    <aside className="menu-administrador">


      {/* ==================== LOGO ==================== */}

      <img
        src="/imagenes/logo_pcolor.png"
        alt="Punto Color"
        className="logo-administrador"
      />


      {/* ==================== TÍTULO ==================== */}

      <div className="titulo-menu-administrador">

        <span>
          ÁREA
        </span>

        <strong>
          ADMINISTRADOR
        </strong>

      </div>


      {/* ==================== NAVEGACIÓN ==================== */}

      <nav className="navegacion-administrador">


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'panelAdministrador'
            )
          }
        >
          INICIO
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'productosAdmin'
            )
          }
        >
          PRODUCTOS
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'categoriasAdmin'
            )
          }
        >
          CATEGORÍAS
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'inventarioAdmin'
            )
          }
        >
          INVENTARIO
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'pedidosAdmin'
            )
          }
        >
          PEDIDOS
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'pagosAdmin'
            )
          }
        >
          PAGOS
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'estadisticasAdmin'
            )
          }
        >
          ESTADÍSTICAS
        </button>


        <button
          type="button"
          onClick={() =>
            cambiarVentana(
              'usuariosAdmin'
            )
          }
        >
          USUARIOS
        </button>

      </nav>


      {/* ==================== PARTE INFERIOR ==================== */}

      <div className="acciones-menu-administrador">


        <button
          type="button"
          className="boton-tema-administrador"
          onClick={cambiarTema}
        >

          {modoOscuro
            ? '☀️ MODO CLARO'
            : '🌙 MODO OSCURO'}

        </button>


        <button
          type="button"
          className="boton-cerrar-administrador"
          onClick={cerrarSesion}
        >
          CERRAR SESIÓN
        </button>

      </div>

    </aside>

  )

}


export default MenuAdministrador