import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado principal.

function Inicio({ cambiarVentana }) { // Crea la pantalla principal de Punto Color.

  return ( // Devuelve el contenido de Inicio.

    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} /> {/* Muestra el encabezado. */}

      <main className="inicio">

        {/* ==================== BIENVENIDA ==================== */}

        <section className="bienvenida">

          <div className="texto-bienvenida">

            <span>
              PERSONALIZACIÓN PARA NEGOCIOS
            </span>

            <h1>
              Dale identidad a tu negocio.
            </h1>

            <p>
              Playeras, uniformes, termos, vasos y productos personalizados
              para negocios, equipos y eventos.
            </p>

            <button
              type="button"
              onClick={() => cambiarVentana('catalogo')}
            >
              VER CATÁLOGO
            </button> {/* Abre el catálogo. */}

          </div>

        </section>


        {/* ==================== CATEGORÍAS ==================== */}

        <section className="categorias-inicio">

          <h2>
            ¿Qué estás buscando?
          </h2>

          <div className="lista-categorias">

            <article
              className="categoria"
              onClick={() => cambiarVentana('catalogo')}
            >

              <strong>
                PLAYERAS
              </strong>

              <p>
                Playeras personalizadas para negocios, equipos y eventos.
              </p>

            </article>

            <article
              className="categoria"
              onClick={() => cambiarVentana('catalogo')}
            >

              <strong>
                UNIFORMES
              </strong>

              <p>
                Opciones profesionales para empresas y equipos de trabajo.
              </p>

            </article>

            <article
              className="categoria"
              onClick={() => cambiarVentana('catalogo')}
            >

              <strong>
                TERMOS
              </strong>

              <p>
                Termos personalizados con nombres, logos y diseños.
              </p>

            </article>

            <article
              className="categoria"
              onClick={() => cambiarVentana('catalogo')}
            >

              <strong>
                VASOS
              </strong>

              <p>
                Vasos personalizados para eventos, negocios y regalos.
              </p>

            </article>

          </div>

        </section>

      </main>

    </div>

  )

} // Termina Inicio.

export default Inicio // Permite utilizar Inicio desde App.jsx.