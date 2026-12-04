import {
  useEffect,
  useState
} from 'react'

import Encabezado from '../comunes/Encabezado.jsx'

import {
  obtenerPedidosUsuario,
  obtenerDetallePedido
} from '../../servicios/api.js'

import './MisPedidosDetalle.css'

import TarjetaDatosBancarios from './TarjetaDatosBancarios.jsx'


function MisPedidos({
  cambiarVentana,
  usuarioActivo,
  idPedidoNuevo,
  limpiarPedidoNuevo
}) {

  const [pedidos, cambiarPedidos] = useState([])

  const [
    detallePedido,
    cambiarDetallePedido
  ] = useState(null)

  const [
    cargandoDetalle,
    cambiarCargandoDetalle
  ] = useState(false)

  const [
    cargandoPedidos,
    cambiarCargandoPedidos
  ] = useState(false)


  /* =========================================================
     CARGAR PEDIDOS DEL USUARIO
     ========================================================= */

  useEffect(() => {

    async function cargarPedidos() {

      if (!usuarioActivo) {

        return

      }


      try {

        cambiarCargandoPedidos(true)

        const datos =
          await obtenerPedidosUsuario(
            usuarioActivo.id_usuario
          )

        cambiarPedidos(datos)

      } catch (error) {

        console.error(error)

        alert(
          'No fue posible cargar tus pedidos.'
        )

      } finally {

        cambiarCargandoPedidos(false)

      }

    }


    cargarPedidos()

  }, [usuarioActivo])


  /* =========================================================
     ABRIR EL PEDIDO RECIÉN CREADO
     ========================================================= */

  /*
    Si venimos de confirmar un pedido en Pago,
    abrimos su detalle como confirmación.
  */

  useEffect(() => {

    if (
      !idPedidoNuevo ||
      !usuarioActivo
    ) {

      return

    }


    limpiarPedidoNuevo(null)

    verDetalle(idPedidoNuevo)

  }, [idPedidoNuevo, usuarioActivo, limpiarPedidoNuevo])


  /* =========================================================
     VER DETALLE
     ========================================================= */

  async function verDetalle(idPedido) {

    try {

      cambiarCargandoDetalle(true)

      const datos =
        await obtenerDetallePedido(
          idPedido
        )

      cambiarDetallePedido(datos)

    } catch (error) {

      console.error(error)

      alert(
        error.message ||
        'No fue posible cargar el detalle del pedido.'
      )

    } finally {

      cambiarCargandoDetalle(false)

    }

  }


  /* =========================================================
     CERRAR DETALLE
     ========================================================= */

  function cerrarDetalle() {

    cambiarDetallePedido(null)

  }


  /* =========================================================
     FORMATEAR FECHA
     ========================================================= */

  function formatearFecha(fecha) {

    if (!fecha) {

      return 'No especificada'

    }


    const fechaConvertida =
      new Date(fecha)


    return fechaConvertida.toLocaleDateString(
      'es-MX',
      {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }
    )

  }


  /* =========================================================
     FORMATEAR DINERO
     ========================================================= */

  function formatearDinero(cantidad) {

    return Number(
      cantidad || 0
    ).toLocaleString(
      'es-MX',
      {
        style: 'currency',
        currency: 'MXN'
      }
    )

  }


  /* =========================================================
     ¿MOSTRAR DATOS BANCARIOS?
     ========================================================= */

  /*
    Solo si el pedido se paga por transferencia
    o depósito y todavía le falta saldo
    (total - pagado > 0).
  */

  function mostrarDatosBancarios(pedido) {

    const observaciones =
      String(
        pedido.observaciones || ''
      ).normalize('NFC')


    const pagaPorBanco =
      /Método de pago seleccionado: (Transferencia|Depósito)/
        .test(observaciones)


    const saldoEnCentavos =
      Math.round(
        (
          Number(pedido.total || 0) -
          Number(pedido.pagado || 0)
        ) * 100
      )


    return (
      pagaPorBanco &&
      saldoEnCentavos > 0
    )

  }


  /* =========================================================
     SI NO HAY SESIÓN
     ========================================================= */

  if (!usuarioActivo) {

    return (

      <div className="pagina">

        <Encabezado
          cambiarVentana={cambiarVentana}
        />


        <main className="mis-pedidos">

          <section className="sin-sesion-pedidos">

            <span>
              MIS PEDIDOS
            </span>

            <h1>
              Inicia sesión
            </h1>

            <p>
              Debes iniciar sesión para consultar tus pedidos.
            </p>

            <button
              type="button"
              onClick={() =>
                cambiarVentana(
                  'inicioSesion'
                )
              }
            >
              INICIAR SESIÓN
            </button>

          </section>

        </main>

      </div>

    )

  }


  return (

    <div className="pagina">

      <Encabezado
        cambiarVentana={cambiarVentana}
      />


      <main className="mis-pedidos">


        {/* ==================== ENCABEZADO ==================== */}

        <section className="titulo-pedidos">

          <span>
            MI CUENTA
          </span>

          <h1>
            Mis pedidos
          </h1>

          <p>
            Consulta el estado y los detalles de tus compras.
          </p>

        </section>


        {/* ==================== CARGANDO ==================== */}

        {cargandoPedidos && (

          <div className="mensaje-pedidos">

            Cargando pedidos...

          </div>

        )}


        {/* ==================== SIN PEDIDOS ==================== */}

        {!cargandoPedidos &&
          pedidos.length === 0 && (

          <section className="sin-pedidos">

            <h2>
              Todavía no tienes pedidos
            </h2>

            <p>
              Cuando realices una compra aparecerá aquí.
            </p>

            <button
              type="button"
              onClick={() =>
                cambiarVentana(
                  'catalogo'
                )
              }
            >
              VER CATÁLOGO
            </button>

          </section>

        )}


        {/* ==================== LISTA DE PEDIDOS ==================== */}

        {!cargandoPedidos &&
          pedidos.length > 0 && (

          <section className="lista-pedidos">

            {pedidos.map(
              (pedido) => (

                <article
                  className="pedido"
                  key={pedido.id_pedido}
                >

                  <div className="pedido-datos">

                    <span className="folio-pedido">

                      {pedido.folio}

                    </span>


                    <h2>

                      {formatearDinero(
                        pedido.total
                      )}

                    </h2>


                    <p>

                      <strong>
                        Fecha:
                      </strong>{' '}

                      {formatearFecha(
                        pedido.fecha
                      )}

                    </p>


                    <p>

                      <strong>
                        Entrega:
                      </strong>{' '}

                      {pedido.tipo_entrega ===
                      'envio'
                        ? 'Envío a domicilio'
                        : 'Recoger en local'}

                    </p>

                  </div>


                  <div className="acciones-pedido">

                    <span
                      className={`pedido-estado estado-${pedido.estado
                        ?.toLowerCase()
                        .replaceAll(
                          ' ',
                          '-'
                        )}`}
                    >

                      {pedido.estado}

                    </span>


                    <button
                      type="button"
                      className="boton-ver-detalle"
                      onClick={() =>
                        verDetalle(
                          pedido.id_pedido
                        )
                      }
                    >
                      VER DETALLE
                    </button>

                  </div>

                </article>

              )
            )}

          </section>

        )}

      </main>


      {/* =========================================================
          MODAL DEL DETALLE
          ========================================================= */}

      {(detallePedido ||
        cargandoDetalle) && (

        <div className="fondo-detalle-pedido">

          <section className="ventana-detalle-pedido">


            {/* CABECERA */}

            <div className="cabecera-detalle-pedido">

              <div>

                <span>
                  DETALLE DEL PEDIDO
                </span>

                {detallePedido && (

                  <h2>
                    {
                      detallePedido
                        .pedido
                        .folio
                    }
                  </h2>

                )}

              </div>


              <button
                type="button"
                className="cerrar-detalle-pedido"
                onClick={cerrarDetalle}
              >
                ×
              </button>

            </div>


            {/* CARGANDO */}

            {cargandoDetalle && (

              <div className="cargando-detalle">

                Cargando detalle...

              </div>

            )}


            {/* CONTENIDO */}

            {!cargandoDetalle &&
              detallePedido && (

              <>

                {/* INFORMACIÓN GENERAL */}

                <div className="resumen-detalle-pedido">

                  <div>

                    <span>
                      ESTADO
                    </span>

                    <strong>
                      {
                        detallePedido
                          .pedido
                          .estado
                      }
                    </strong>

                  </div>


                  <div>

                    <span>
                      FECHA
                    </span>

                    <strong>

                      {formatearFecha(
                        detallePedido
                          .pedido
                          .fecha
                      )}

                    </strong>

                  </div>


                  <div>

                    <span>
                      TOTAL
                    </span>

                    <strong>

                      {formatearDinero(
                        detallePedido
                          .pedido
                          .total
                      )}

                    </strong>

                  </div>

                </div>


                {/* PRODUCTOS */}

                <div className="seccion-detalle-pedido">

                  <h3>
                    Productos
                  </h3>


                  <div className="productos-detalle-pedido">

                    {detallePedido.detalles.map(
                      (detalle) => (

                        <article
                          key={
                            detalle.id_detalle
                          }
                          className="producto-detalle-pedido"
                        >

                          <div>

                            <h4>
                              {detalle.producto}
                            </h4>


                            <p>
                              Talla:{' '}
                              <strong>
                                {detalle.talla}
                              </strong>
                            </p>


                            <p>
                              Color:{' '}
                              <strong>
                                {detalle.color}
                              </strong>
                            </p>


                            <p>
                              SKU:{' '}
                              <strong>
                                {detalle.sku}
                              </strong>
                            </p>

                          </div>


                          <div className="cantidades-detalle-pedido">

                            <p>
                              Cantidad
                            </p>

                            <strong>
                              {detalle.cantidad}
                            </strong>

                          </div>


                          <div className="precio-linea-pedido">

                            <p>
                              Precio unitario
                            </p>

                            <strong>

                              {formatearDinero(
                                detalle.precio_unitario
                              )}

                            </strong>


                            <span>

                              Subtotal:{' '}

                              {formatearDinero(
                                detalle.subtotal
                              )}

                            </span>

                          </div>

                        </article>

                      )
                    )}

                  </div>

                </div>


                {/* ENTREGA */}

                <div className="seccion-detalle-pedido">

                  <h3>
                    Entrega
                  </h3>


                  <div className="informacion-entrega-detalle">

                    <p>

                      <strong>
                        Tipo:
                      </strong>{' '}

                      {detallePedido
                        .pedido
                        .tipo_entrega ===
                      'envio'
                        ? 'Envío a domicilio'
                        : 'Recoger en local'}

                    </p>


                    {detallePedido
                      .pedido
                      .direccion_entrega && (

                      <p>

                        <strong>
                          Dirección:
                        </strong>{' '}

                        {
                          detallePedido
                            .pedido
                            .direccion_entrega
                        }

                      </p>

                    )}


                    {detallePedido
                      .pedido
                      .fecha_requerida && (

                      <p>

                        <strong>
                          Fecha requerida:
                        </strong>{' '}

                        {formatearFecha(
                          detallePedido
                            .pedido
                            .fecha_requerida
                        )}

                      </p>

                    )}


                    {detallePedido
                      .pedido
                      .observaciones && (

                      <p>

                        <strong>
                          Observaciones:
                        </strong>{' '}

                        {
                          detallePedido
                            .pedido
                            .observaciones
                        }

                      </p>

                    )}

                  </div>

                </div>


                {/* DATOS PARA PAGAR */}

                {mostrarDatosBancarios(
                  detallePedido.pedido
                ) && (

                  <div className="seccion-detalle-pedido">

                    <h3>
                      Datos para tu pago
                    </h3>

                    <TarjetaDatosBancarios
                      folio={
                        detallePedido
                          .pedido
                          .folio
                      }
                    />

                  </div>

                )}


                {/* TOTAL */}

                <div className="total-detalle-pedido">

                  <span>
                    TOTAL DEL PEDIDO
                  </span>

                  <strong>

                    {formatearDinero(
                      detallePedido
                        .pedido
                        .total
                    )}

                  </strong>

                </div>


                <button
                  type="button"
                  className="boton-cerrar-detalle-inferior"
                  onClick={cerrarDetalle}
                >
                  CERRAR
                </button>

              </>

            )}

          </section>

        </div>

      )}

    </div>

  )

}


export default MisPedidos