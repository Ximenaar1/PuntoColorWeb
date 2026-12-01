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
              Playeras, sudaderas, gorras y productos textiles personalizados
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

              <img className="pc-foto-inicio" src={`${import.meta.env.BASE_URL}imagenes/productos/playera-peso-completo.jpg`} alt="" loading="lazy" />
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

              <img className="pc-foto-inicio" src={`${import.meta.env.BASE_URL}imagenes/productos/sudadera.jpg`} alt="" loading="lazy" />
              <strong>
                SUDADERAS
              </strong>

              <p>
                Sudaderas de cuello redondo para empresas y equipos de trabajo.
              </p>

            </article>

            <article
              className="categoria"
              onClick={() => cambiarVentana('catalogo')}
            >

              <img className="pc-foto-inicio" src={`${import.meta.env.BASE_URL}imagenes/productos/hoodie.jpg`} alt="" loading="lazy" />
              <strong>
                HOODIES
              </strong>

              <p>
                Sudaderas con capucha para personalizar.
              </p>

            </article>

            <article
              className="categoria"
              onClick={() => cambiarVentana('catalogo')}
            >

              <img className="pc-foto-inicio" src={`${import.meta.env.BASE_URL}imagenes/productos/gorra.jpg`} alt="" loading="lazy" />
              <strong>
                GORRAS
              </strong>

              <p>
                Gorras personalizadas para eventos y negocios.
              </p>

            </article>

          </div>

        </section>

      </main>

    </div>

  )

} // Termina Inicio.

export default Inicio // Permite utilizar Inicio desde App.jsx.
