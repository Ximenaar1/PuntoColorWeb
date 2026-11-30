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


            <article className="tarjeta-panel-administrador">

              <span>
                PRODUCTOS
              </span>

              <strong>
                Productos
              </strong>

              <p>
                Agrega, modifica y administra los productos disponibles.
              </p>

            </article>


            <article className="tarjeta-panel-administrador">

              <span>
                INVENTARIO
              </span>

              <strong>
                Existencias
              </strong>

              <p>
                Consulta y actualiza el stock de cada variante.
              </p>

            </article>


            <article className="tarjeta-panel-administrador">

              <span>
                PEDIDOS
              </span>

              <strong>
                Pedidos
              </strong>

              <p>
                Consulta los pedidos realizados por los clientes.
              </p>

            </article>


            <article className="tarjeta-panel-administrador">

              <span>
                PAGOS
              </span>

              <strong>
                Pagos
              </strong>

              <p>
                Administra los pagos relacionados con los pedidos.
              </p>

            </article>


            <article className="tarjeta-panel-administrador">

              <span>
                USUARIOS
              </span>

              <strong>
                Usuarios
              </strong>

              <p>
                Consulta y administra las cuentas registradas.
              </p>

            </article>


            <article className="tarjeta-panel-administrador">

              <span>
                CATEGORÍAS
              </span>

              <strong>
                Categorías
              </strong>

              <p>
                Organiza los productos por categorías.
              </p>

            </article>

          </section>

        </section>

      </main>

    </div>

  )

}


export default PanelAdministrador