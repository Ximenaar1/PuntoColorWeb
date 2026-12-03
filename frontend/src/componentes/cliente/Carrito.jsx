import { imagenProducto } from '../../servicios/imagenesProductos.js'
import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado.

import {
  usarCarrito
} from '../../contexto/CarritoContexto.jsx' // Importa la información del carrito.


function Carrito({ cambiarVentana }) {

  const {
    carrito,
    eliminarDelCarrito,
    cambiarCantidad,
    vaciarCarrito,
    totalCarrito
  } = usarCarrito()


  return (

    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />


      <main className="carrito">

        <section className="titulo-carrito">

          <span>TU COMPRA</span>

          <h1>Carrito de compras</h1>

          <p>
            Revisa tus productos antes de continuar con la entrega.
          </p>

        </section>


        {carrito.length === 0 ? (

          <section className="carrito-vacio">

            <h2>
              Tu carrito está vacío
            </h2>

            <p>
              Agrega productos desde nuestro catálogo.
            </p>

            <button
              type="button"
              onClick={() =>
                cambiarVentana('catalogo')
              }
            >
              IR AL CATÁLOGO
            </button>

          </section>

        ) : (

          <>

            <section className="lista-carrito">

              {carrito.map((producto) => (

                <article
                  className="producto-carrito"
                  key={producto.id}
                >

                  <div className="datos-carrito">
                    <img className="pc-foto-carrito" src={imagenProducto(producto)} alt={`Referencia visual de ${producto.nombre}`} loading="lazy" />

                    <h2>
                      {producto.nombre}
                    </h2>

                    {producto.publico && <span>Público: {producto.publico}</span>}
                    {producto.corte && producto.corte !== "No aplica" && <span>Corte: {producto.corte}</span>}

                    {producto.talla && (

                      <span>
                        Talla: {producto.talla}
                      </span>

                    )}


                    {producto.color && (

                      <span>
                        Color: {producto.color}
                      </span>

                    )}


                    {producto.sku && (

                      <span>
                        SKU: {producto.sku}
                      </span>

                    )}


                    <span>
                      ${producto.precio.toFixed(2)} por pieza
                    </span>

                  </div>


                  <div className="cantidad-carrito">

                    <label>
                      Cantidad
                    </label>

                    <input
                      type="number"
                      min="1"
                      max={producto.stock || undefined}
                      value={producto.cantidad}
                      onChange={(evento) => {

                        const cantidadNueva =
                          Number(evento.target.value)


                        if (
                          producto.stock &&
                          cantidadNueva > producto.stock
                        ) {

                          alert(
                            `Solo hay ${producto.stock} piezas disponibles.`
                          )

                          return

                        }


                        cambiarCantidad(
                          producto.id,
                          cantidadNueva
                        )

                      }}
                    />

                  </div>


                  <strong className="subtotal-carrito">

                    $
                    {(
                      producto.precio *
                      producto.cantidad
                    ).toFixed(2)}

                  </strong>


                  <button
                    className="boton-eliminar"
                    type="button"
                    onClick={() =>
                      eliminarDelCarrito(producto.id)
                    }
                  >
                    ELIMINAR
                  </button>

                </article>

              ))}

            </section>


            <section className="resumen-carrito">

              <div>

                <span>TOTAL</span>

                <strong>
                  ${totalCarrito.toFixed(2)}
                </strong>

              </div>


              <p>
                El costo de envío se definirá según el tipo de entrega.
              </p>


              <button
                className="boton-continuar"
                type="button"
                onClick={() =>
                  cambiarVentana('entrega')
                }
              >
                CONTINUAR COMPRA
              </button>


              <button
                className="boton-vaciar"
                type="button"
                onClick={vaciarCarrito}
              >
                VACIAR CARRITO
              </button>

            </section>

          </>

        )}

      </main>

    </div>

  )

}


export default Carrito
