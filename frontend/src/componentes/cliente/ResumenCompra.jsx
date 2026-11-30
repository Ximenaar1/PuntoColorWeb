import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado.

import {
  usarCarrito
} from '../../contexto/CarritoContexto.jsx' // Importa la información del carrito.


function ResumenCompra({
  cambiarVentana,
  datosEntrega
}) { // Crea la pantalla de resumen.


  const {
    carrito,
    totalCarrito
  } = usarCarrito() // Obtiene los productos y el total.


  return ( // Devuelve el contenido visual.

    <div className="pagina">

      <Encabezado
        cambiarVentana={cambiarVentana}
      />


      <main className="resumen-compra">


        {/* =====================================================
            TÍTULO
            ===================================================== */}

        <section className="titulo-resumen">

          <span>
            REVISA TU COMPRA
          </span>

          <h1>
            Resumen de compra
          </h1>

          <p>
            Confirma que todos los datos sean correctos antes de continuar al pago.
          </p>

        </section>


        <div className="contenido-resumen">


          {/* =====================================================
              PRODUCTOS
              ===================================================== */}

          <section className="resumen-productos">

            <h2>
              Productos
            </h2>


            {carrito.map(
              (producto) => (

                <article
                  className="producto-resumen"
                  key={
                    producto.id ||
                    producto.id_variante
                  }
                >

                  <div>

                    <strong>
                      {producto.nombre}
                    </strong>

                    <span>
                      Cantidad: {producto.cantidad}
                    </span>

                  </div>


                  <strong>

                    $
                    {
                      Number(
                        producto.precio
                      ) *
                      Number(
                        producto.cantidad
                      )
                    }

                  </strong>

                </article>

              )
            )}

          </section>


          {/* =====================================================
              ENTREGA
              ===================================================== */}

          <section className="resumen-entrega">

            <h2>
              Entrega
            </h2>


            <strong>

              {datosEntrega.tipo ===
              'recoger'
                ? 'Recoger en local'
                : 'Envío a domicilio'}

            </strong>


            {datosEntrega.tipo ===
              'recoger' && (

              <p>
                Te avisaremos cuando tu pedido esté listo para recoger.
              </p>

            )}


            {datosEntrega.tipo ===
              'envio' && (

              <div className="datos-direccion">

                <p>

                  <strong>
                    Recibe:
                  </strong>{' '}

                  {datosEntrega.nombre}

                </p>


                <p>

                  <strong>
                    Teléfono:
                  </strong>{' '}

                  {datosEntrega.telefono}

                </p>


                <p>

                  {datosEntrega.direccion},
                  {' '}
                  {datosEntrega.colonia}

                </p>


                <p>

                  {datosEntrega.ciudad},
                  {' '}
                  {datosEntrega.estado},
                  {' '}
                  C.P.
                  {' '}
                  {datosEntrega.codigoPostal}

                </p>


                {datosEntrega.referencias && (

                  <p>

                    <strong>
                      Referencias:
                    </strong>{' '}

                    {datosEntrega.referencias}

                  </p>

                )}

              </div>

            )}

          </section>


          {/* =====================================================
              TOTAL
              ===================================================== */}

          <section className="resumen-total">


            <div>

              <span>
                Subtotal
              </span>

              <strong>
                ${totalCarrito}
              </strong>

            </div>


            <div>

              <span>
                Envío
              </span>

              <strong>

                {datosEntrega.tipo ===
                'recoger'
                  ? '$0'
                  : 'Por calcular'}

              </strong>

            </div>


            <hr />


            <div className="total-final">

              <span>
                Total actual
              </span>

              <strong>
                ${totalCarrito}
              </strong>

            </div>


            {/* =================================================
                AVISO
                ================================================= */}

            <div className="aviso-pago">

              <strong>
                Pago requerido al 100%
              </strong>

              <p>
                Tu pedido comenzará a producirse únicamente después de confirmar el pago total.
              </p>

            </div>


            {/* =================================================
                CONTINUAR AL PAGO
                ================================================= */}

            <button
              className="boton-pago"
              type="button"
              onClick={() =>
                cambiarVentana(
                  'pago'
                )
              }
            >
              CONTINUAR AL PAGO
            </button>


            {/* =================================================
                EDITAR ENTREGA
                ================================================= */}

            <button
              className="boton-editar-entrega"
              type="button"
              onClick={() =>
                cambiarVentana(
                  'entrega'
                )
              }
            >
              EDITAR ENTREGA
            </button>

          </section>

        </div>

      </main>

    </div>

  )

}


export default ResumenCompra