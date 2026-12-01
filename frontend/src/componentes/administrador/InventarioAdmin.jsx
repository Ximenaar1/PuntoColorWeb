import { useState } from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  actualizarStockVariante
} from '../../servicios/api.js'


function InventarioAdmin({
  cambiarVentana,
  variantes,
  cargarVariantes,
  cerrarSesion
}) {

  const [buscar, cambiarBuscar] =
    useState('')


  const variantesFiltradas =
    variantes.filter((variante) => {

      const texto =
        buscar.toLowerCase()


      return (

        variante.producto
          .toLowerCase()
          .includes(texto) ||

        variante.sku
          .toLowerCase()
          .includes(texto) ||

        variante.talla
          .toLowerCase()
          .includes(texto) ||

        variante.color
  .toLowerCase()
  .includes(texto) ||

(variante.publico || '')
  .toLowerCase()
  .includes(texto) ||

(variante.corte || '')
  .toLowerCase()
  .includes(texto)

      )

    })


  async function guardarStock(
    id,
    stock
  ) {

    try {

      await actualizarStockVariante(
        id,
        Number(stock)
      )


      await cargarVariantes()

    } catch (error) {

      alert(error.message)

    }

  }


  async function aumentar(variante) {

    await guardarStock(
      variante.id_variante,
      Number(variante.stock) + 1
    )

  }


  async function disminuir(variante) {

    const stockActual =
      Number(variante.stock)


    if (stockActual <= 0) {

      return

    }


    await guardarStock(
      variante.id_variante,
      stockActual - 1
    )

  }


  return (

    <div className="administrador">

      <MenuAdministrador
        cambiarVentana={cambiarVentana}
        cerrarSesion={cerrarSesion}
      />


      <main className="contenido-administrador">

        <section className="encabezado-admin">

          <span>
            ADMINISTRACIÓN
          </span>

          <h1>
            Inventario
          </h1>

          <p>
            Consulta y modifica las existencias reales por talla y color.
          </p>

        </section>


        <section className="resumen-inventario">

          <article>

            <span>
              VARIANTES
            </span>

            <strong>
              {variantes.length}
            </strong>

            <p>
              Variantes registradas
            </p>

          </article>


          <article>

            <span>
              STOCK BAJO
            </span>

            <strong>
              {
                variantes.filter(
                  (variante) =>
                    Number(
                      variante.stock
                    ) > 0 &&
                    Number(
                      variante.stock
                    ) <= 5
                ).length
              }
            </strong>

            <p>
              Variantes con 5 piezas o menos
            </p>

          </article>


          <article>

            <span>
              AGOTADAS
            </span>

            <strong>
              {
                variantes.filter(
                  (variante) =>
                    Number(
                      variante.stock
                    ) === 0
                ).length
              }
            </strong>

            <p>
              Variantes sin existencia
            </p>

          </article>

        </section>


        <section className="inventario-admin">

          <div className="buscador-admin">

            <input
              type="text"
              placeholder="Buscar producto, SKU, talla o color..."
              value={buscar}
              onChange={(evento) =>
                cambiarBuscar(
                  evento.target.value
                )
              }
            />

          </div>


          <div className="fila-inventario encabezado-inventario">

            <span>
              PRODUCTO
            </span>

            <span>
              VARIANTE
            </span>

            <span>
              EXISTENCIA
            </span>

            <span>
              ESTADO
            </span>

            <span>
              MODIFICAR
            </span>

          </div>


          {variantesFiltradas.map(
            (variante) => {

              const stock =
                Number(variante.stock)


              let estado =
                'Disponible'


              let claseEstado =
                'inventario-disponible'


              if (stock === 0) {

                estado =
                  'Agotado'

                claseEstado =
                  'inventario-agotado'

              } else if (
                stock <= 5
              ) {

                estado =
                  'Stock bajo'

                claseEstado =
                  'inventario-bajo'

              }


              return (

                <div
                  className="fila-inventario"
                  key={
                    variante.id_variante
                  }
                >

                  <div>

                    <strong>
                      {variante.producto}
                    </strong>

                    <br />

                    <small>
                      {variante.sku}
                    </small>

                  </div>


                  <span>
{variante.publico} / {variante.corte} /{' '}
{variante.talla} / {variante.color}
                  </span>


                  <input
                    className="campo-existencia"
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(evento) =>
                      guardarStock(
                        variante.id_variante,
                        evento.target.value
                      )
                    }
                  />


                  <span
                    className={
                      claseEstado
                    }
                  >
                    {estado}
                  </span>


                  <div className="botones-existencia">

                    <button
                      type="button"
                      onClick={() =>
                        disminuir(
                          variante
                        )
                      }
                    >
                      -
                    </button>


                    <button
                      type="button"
                      onClick={() =>
                        aumentar(
                          variante
                        )
                      }
                    >
                      +
                    </button>

                  </div>

                </div>

              )

            }
          )}

        </section>

      </main>

    </div>

  )

}


export default InventarioAdmin