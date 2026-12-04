import MenuAdministrador from './MenuAdministrador.jsx'


function PanelAdministrador({
  cambiarVentana,
  cerrarSesion
}) {

  return (

    <div className="administrador">


      {/* ==================== MENÚ LATERAL ==================== */}

      <MenuAdministrador
        cambiarVentana={cambiarVentana}
        cerrarSesion={cerrarSesion}
      />


      {/* ==================== CONTENIDO ==================== */}

      <main className="contenido-administrador">

        <section className="panel-administrador">


          {/* ENCABEZADO */}

          <div className="encabezado-panel-administrador">

            <span>
              PANEL DE CONTROL
            </span>

            <h1>
              Administración
            </h1>

            <p>
              Gestiona la información principal de Punto Color.
            </p>

          </div>


          {/* TARJETAS */}

          <section className="tarjetas-panel-administrador">


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('productosAdmin')}
            >

              <span>
                PRODUCTOS
              </span>

              <strong>
                Productos
              </strong>

              <p>
                Agrega, modifica y administra los productos disponibles.
              </p>

            </button>


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('inventarioAdmin')}
            >

              <span>
                INVENTARIO
              </span>

              <strong>
                Existencias
              </strong>

              <p>
                Consulta y actualiza el stock de cada variante.
              </p>

            </button>


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('pedidosAdmin')}
            >

              <span>
                PEDIDOS
              </span>

              <strong>
                Pedidos
              </strong>

              <p>
                Consulta los pedidos realizados por los clientes.
              </p>

            </button>


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('pagosAdmin')}
            >

              <span>
                PAGOS
              </span>

              <strong>
                Pagos
              </strong>

              <p>
                Administra los pagos relacionados con los pedidos.
              </p>

            </button>


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('estadisticasAdmin')}
            >

              <span>
                ESTADÍSTICAS
              </span>

              <strong>
                Estadísticas
              </strong>

              <p>
                Consulta ingresos, productos más vendidos y pedidos por cobrar.
              </p>

            </button>


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('usuariosAdmin')}
            >

              <span>
                USUARIOS
              </span>

              <strong>
                Usuarios
              </strong>

              <p>
                Consulta y administra las cuentas registradas.
              </p>

            </button>


            <button
              type="button"
              className="tarjeta-panel-administrador"
              onClick={() => cambiarVentana('categoriasAdmin')}
            >

              <span>
                CATEGORÍAS
              </span>

              <strong>
                Categorías
              </strong>

              <p>
                Organiza los productos por categorías.
              </p>

            </button>

          </section>

        </section>

      </main>

    </div>

  )

}


export default PanelAdministrador