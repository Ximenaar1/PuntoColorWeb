import {
  useEffect,
  useState
} from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  obtenerPedidosAdmin,
  obtenerDetallePedido,
  obtenerDisenosPedidoAdmin,
  obtenerArchivoDisenoAdmin,
  cambiarEstadoPedido
} from '../../servicios/api.js'

import './PedidosAdminDetalle.css'


// Cada miniatura se carga con autorización, sin publicar la carpeta privada.
function DisenoAdjuntoAdmin({ idPedido, diseno }) {
  const [url, cambiarUrl] = useState('')
  const [error, cambiarError] = useState('')
  const [extension, cambiarExtension] = useState('jpg')

  useEffect(() => {
    let activo = true
    let urlTemporal = ''
    obtenerArchivoDisenoAdmin(idPedido, diseno.id_diseno)
      .then(archivo => {
        if (!activo) return
        cambiarExtension(archivo.type === 'image/png' ? 'png' : archivo.type === 'image/webp' ? 'webp' : 'jpg')
        urlTemporal = URL.createObjectURL(archivo)
        cambiarUrl(urlTemporal)
      })
      .catch(errorArchivo => { if (activo) cambiarError(errorArchivo.message) })
    return () => {
      activo = false
      if (urlTemporal) URL.revokeObjectURL(urlTemporal)
    }
  }, [idPedido, diseno.id_diseno])

  return (
    <div className="diseno-adjunto-admin">
      <strong>Diseño {diseno.posicion === 'frente' ? 'frontal' : 'trasero'}</strong>
      {url ? (
        <>
          <a href={url} target="_blank" rel="noreferrer" title="Ver diseño en tamaño completo">
            <img src={url} alt={`Diseño ${diseno.posicion} del pedido`} />
          </a>
          <a className="boton-descargar-diseno-admin" href={url}
            download={`pedido-${idPedido}-${diseno.posicion}-${diseno.id_diseno}.${extension}`}>
            Descargar diseño
          </a>
        </>
      ) : (
        <small>{error || 'Cargando imagen...'}</small>
      )}
    </div>
  )
}

function PedidosAdmin({
  cambiarVentana,
  cerrarSesion
}) {

  /* =========================================================
     ESTADOS
     ========================================================= */

  const [pedidos, cambiarPedidos] = useState([])
  const [disenosPedido, cambiarDisenosPedido] = useState([])
  const [cargandoDisenos, cambiarCargandoDisenos] = useState(false)
  const [errorDisenos, cambiarErrorDisenos] = useState('')


  const [busqueda, cambiarBusqueda] = useState('')

  const [cargando, cambiarCargando] = useState(false)

  const [
    cargandoDetalle,
    cambiarCargandoDetalle
  ] = useState(false)

  const [
    detallePedido,
    cambiarDetallePedido
  ] = useState(null)

  const [
  cambiandoEstado,
  cambiarCambiandoEstado
] = useState(false)

async function actualizarEstado(
  pedido,
  nuevoEstado
) {

  if (
    pedido.estado ===
    nuevoEstado
  ) {

    return

  }


  const confirmar =
    window.confirm(
      `¿Deseas cambiar el pedido ${pedido.folio} de "${pedido.estado}" a "${nuevoEstado}"?`
    )


  if (!confirmar) {

    return

  }


  try {

    cambiarCambiandoEstado(
      true
    )


    const resultado =
      await cambiarEstadoPedido(
        pedido.id_pedido,
        nuevoEstado
      )


    alert(
      resultado.mensaje ||
      'Estado actualizado correctamente.'
    )


    await cargarPedidos()

  } catch (error) {

    console.error(error)

    alert(
      error.message ||
      'No fue posible cambiar el estado.'
    )

  } finally {

    cambiarCambiandoEstado(
      false
    )

  }

}
  /* =========================================================
     CARGAR PEDIDOS
     ========================================================= */

  async function cargarPedidos() {

    try {

      cambiarCargando(true)

      const datos =
        await obtenerPedidosAdmin()

      cambiarPedidos(datos)

    } catch (error) {

      console.error(error)

      alert(
        error.message ||
        'No fue posible obtener los pedidos.'
      )

    } finally {

      cambiarCargando(false)

    }

  }


  useEffect(() => {

    cargarPedidos()

  }, [])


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

      cambiarDisenosPedido([])
      cambiarErrorDisenos('')
      cambiarCargandoDisenos(true)
      try {
        const disenos = await obtenerDisenosPedidoAdmin(idPedido)
        cambiarDisenosPedido(disenos)
      } catch (errorDiseno) {
        cambiarErrorDisenos(errorDiseno.message)
      } finally {
        cambiarCargandoDisenos(false)
      }


    } catch (error) {

      console.error(error)

      alert(
        error.message ||
        'No fue posible obtener el detalle del pedido.'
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
    cambiarDisenosPedido([])
    cambiarErrorDisenos('')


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
     FILTRO DE BÚSQUEDA
     ========================================================= */

  const pedidosFiltrados =
    pedidos.filter((pedido) => {

      const textoBusqueda =
        busqueda
          .toLowerCase()
          .trim()


      if (!textoBusqueda) {

        return true

      }


      const datosPedido = `
        ${pedido.folio || ''}
        ${pedido.nombre || ''}
        ${pedido.apellido || ''}
        ${pedido.correo || ''}
        ${pedido.telefono || ''}
        ${pedido.estado || ''}
      `.toLowerCase()


      return datosPedido.includes(
        textoBusqueda
      )

    })


  /* =========================================================
     CONTADORES
     ========================================================= */

  const cantidadPendientes =
    pedidos.filter(
      (pedido) =>
        pedido.estado === 'Pendiente'
    ).length


  const cantidadProduccion =
    pedidos.filter(
      (pedido) =>
        pedido.estado === 'En producción'
    ).length


  const cantidadEntregados =
    pedidos.filter(
      (pedido) =>
        pedido.estado === 'Entregado'
    ).length


  return (

    <div className="administrador">


      {/* ==================== MENÚ ==================== */}

      <MenuAdministrador
        cambiarVentana={cambiarVentana}
        cerrarSesion={cerrarSesion}
      />


      {/* ==================== CONTENIDO ==================== */}

      <main className="contenido-administrador">


        {/* ENCABEZADO */}

        <section className="encabezado-pedidos-admin">

          <div>

            <span>
              ADMINISTRACIÓN
            </span>

            <h1>
              Pedidos
            </h1>

            <p>
              Consulta los pedidos realizados por los clientes.
            </p>

          </div>


          <button
            type="button"
            className="boton-actualizar-pedidos"
            onClick={cargarPedidos}
          >
            ACTUALIZAR
          </button>

        </section>


        {/* ==================== RESUMEN ==================== */}

        <section className="resumen-pedidos-admin">

          <article>

            <span>
              TOTAL
            </span>

            <strong>
              {pedidos.length}
            </strong>

          </article>


          <article>

            <span>
              PENDIENTES
            </span>

            <strong>
              {cantidadPendientes}
            </strong>

          </article>


          <article>

            <span>
              EN PRODUCCIÓN
            </span>

            <strong>
              {cantidadProduccion}
            </strong>

          </article>


          <article>

            <span>
              ENTREGADOS
            </span>

            <strong>
              {cantidadEntregados}
            </strong>

          </article>

        </section>


        {/* ==================== BÚSQUEDA ==================== */}

        <section className="busqueda-pedidos-admin">

          <input
            type="text"
            placeholder="Buscar por folio, cliente, correo, teléfono o estado..."
            value={busqueda}
            onChange={(evento) =>
              cambiarBusqueda(
                evento.target.value
              )
            }
          />

        </section>


        {/* ==================== CARGANDO ==================== */}

        {cargando && (

          <div className="mensaje-pedidos-admin">

            Cargando pedidos...

          </div>

        )}


        {/* ==================== SIN PEDIDOS ==================== */}

        {!cargando &&
          pedidosFiltrados.length === 0 && (

          <div className="mensaje-pedidos-admin">

            No se encontraron pedidos.

          </div>

        )}


        {/* ==================== LISTA ==================== */}

        {!cargando &&
          pedidosFiltrados.length > 0 && (

          <section className="lista-pedidos-admin">

            {pedidosFiltrados.map(
              (pedido) => (

                <article
                  key={pedido.id_pedido}
                  className="tarjeta-pedido-admin"
                >


                  {/* FOLIO */}

                  <div className="pedido-admin-folio">

                    <span>
                      PEDIDO
                    </span>

                    <strong>
                      {pedido.folio}
                    </strong>

                    <small>
                      {formatearFecha(
                        pedido.fecha
                      )}
                    </small>

                  </div>


                  {/* CLIENTE */}

                  <div className="pedido-admin-cliente">

                    <span>
                      CLIENTE
                    </span>

                    <strong>

                      {pedido.nombre}{' '}
                      {pedido.apellido}

                    </strong>

                    <small>
                      {pedido.correo}
                    </small>

                  </div>


                  {/* ENTREGA */}

                  <div className="pedido-admin-entrega">

                    <span>
                      ENTREGA
                    </span>

                    <strong>

                      {pedido.tipo_entrega ===
                      'envio'
                        ? 'Envío a domicilio'
                        : pedido.tipo_entrega ===
                          'recoger'
                        ? 'Recoger en local'
                        : 'No especificada'}

                    </strong>

                  </div>


                  {/* TOTAL */}

                  <div className="pedido-admin-total">

                    <span>
                      TOTAL
                    </span>

                    <strong>

                      {formatearDinero(
                        pedido.total
                      )}

                    </strong>

                  </div>


                  {/* ESTADO */}

                  <div className="pedido-admin-estado">

                    <span
                      className={`estado-admin estado-${pedido.estado
                        ?.toLowerCase()
                        .replaceAll(
                          ' ',
                          '-'
                        )}`}
                    >

                      {pedido.estado}

                    </span>

                  </div>


                  {/* ACCIÓN */}

                  <div className="pedido-admin-acciones">

  <button
    type="button"
    onClick={() =>
      verDetalle(
        pedido.id_pedido
      )
    }
  >
    VER DETALLE
  </button>


  {pedido.estado ===
    'Pendiente' && (

    <button
      type="button"
      disabled={
        cambiandoEstado
      }
      onClick={() =>
        actualizarEstado(
          pedido,
          'En producción'
        )
      }
    >
      A PRODUCCIÓN
    </button>

  )}



{/* EN PRODUCCIÓN → LISTO PARA ENTREGAR */}
{pedido.estado === 'En producción' && (
  <button
    type="button"
    disabled={cambiandoEstado}
    onClick={() =>
      actualizarEstado(pedido, 'Listo para entregar')
    }
  >
    MARCAR COMO LISTO
  </button>
)}

{/* LISTO PARA ENTREGAR → ENTREGADO */}
{pedido.estado === 'Listo para entregar' && (
  <button
    type="button"
    disabled={cambiandoEstado}
    onClick={() =>
      actualizarEstado(pedido, 'Entregado')
    }
  >
    ENTREGAR
  </button>
)}


</div>

                </article>

              )
            )}

          </section>

        )}

      </main>


      {/* =====================================================
          MODAL DEL DETALLE
          ===================================================== */}

      {(detallePedido ||
        cargandoDetalle) && (

        <div className="fondo-detalle-admin">

          <section className="ventana-detalle-admin">


            {/* CABECERA */}

            <div className="cabecera-detalle-admin">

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
                onClick={cerrarDetalle}
              >
                ×
              </button>

            </div>


            {/* CARGANDO */}

            {cargandoDetalle && (

              <div className="cargando-detalle-admin">

                Cargando detalle...

              </div>

            )}


            {/* CONTENIDO */}

            {!cargandoDetalle &&
              detallePedido && (

              <>


                {/* ==================== RESUMEN ==================== */}

                <section className="resumen-detalle-admin">

                  <article>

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

                  </article>


                  <article>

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

                  </article>


                  <article>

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

                  </article>

                </section>


                {/* ==================== CLIENTE ==================== */}

                <section className="seccion-detalle-admin">

                  <h3>
                    Cliente
                  </h3>


                  <div className="datos-cliente-admin">

                    <div>

                      <span>
                        NOMBRE
                      </span>

                      <strong>

                        {
                          detallePedido
                            .pedido
                            .nombre
                        }{' '}

                        {
                          detallePedido
                            .pedido
                            .apellido
                        }

                      </strong>

                    </div>


                    <div>

                      <span>
                        CORREO
                      </span>

                      <strong>

                        {
                          detallePedido
                            .pedido
                            .correo
                        }

                      </strong>

                    </div>


                    <div>

                      <span>
                        TELÉFONO
                      </span>

                      <strong>

                        {
                          detallePedido
                            .pedido
                            .telefono ||
                          'No registrado'
                        }

                      </strong>

                    </div>

                  </div>

                </section>


                {/* ==================== PRODUCTOS ==================== */}

                <section className="seccion-detalle-admin">

                  <h3>
                    Productos
                  </h3>


                  {cargandoDisenos && <p className="estado-disenos-admin">Cargando diseños adjuntos...</p>}
                  {errorDisenos && <p className="estado-disenos-admin">{errorDisenos}</p>}

                  <div className="productos-detalle-admin">

                    {detallePedido.detalles.map(
                      (detalle) => (

                        <article
                          key={
                            detalle.id_detalle
                          }
                          className="producto-detalle-admin"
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

                            {disenosPedido.filter(diseno => Number(diseno.id_detalle) === Number(detalle.id_detalle)).length > 0 && (
                              <div className="disenos-adjuntos-admin">
                                {disenosPedido.filter(diseno => Number(diseno.id_detalle) === Number(detalle.id_detalle)).map(diseno => (
                                  <DisenoAdjuntoAdmin
                                    key={diseno.id_diseno}
                                    idPedido={detallePedido.pedido.id_pedido}
                                    diseno={diseno}
                                  />
                                ))}
                              </div>
                            )}


                          </div>


                          <div>

                            <span>
                              CANTIDAD
                            </span>

                            <strong className="cantidad-producto-admin">

                              {detalle.cantidad}

                            </strong>

                          </div>


                          <div className="precio-producto-admin">

                            <span>
                              PRECIO UNITARIO
                            </span>

                            <strong>

                              {formatearDinero(
                                detalle.precio_unitario
                              )}

                            </strong>

                            <small>

                              Subtotal:{' '}

                              {formatearDinero(
                                detalle.subtotal
                              )}

                            </small>

                          </div>

                        </article>

                      )
                    )}

                  </div>

                </section>


                {/* ==================== ENTREGA ==================== */}

                <section className="seccion-detalle-admin">

                  <h3>
                    Entrega
                  </h3>


                  <div className="entrega-detalle-admin">

                    <p>

                      <strong>
                        Tipo de entrega:
                      </strong>{' '}

                      {detallePedido
                        .pedido
                        .tipo_entrega ===
                      'envio'
                        ? 'Envío a domicilio'
                        : detallePedido
                            .pedido
                            .tipo_entrega ===
                          'recoger'
                        ? 'Recoger en local'
                        : 'No especificada'}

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

                </section>


                {/* ==================== TOTAL ==================== */}

                <div className="total-detalle-admin">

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


                {/* ==================== CERRAR ==================== */}

                <button
                  type="button"
                  className="boton-cerrar-detalle-admin"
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


export default PedidosAdmin