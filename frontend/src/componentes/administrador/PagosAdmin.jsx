import {
  useEffect,
  useState
} from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  obtenerPagosAdmin,
  registrarPagoAdmin
} from '../../servicios/api.js'

import './PagosAdmin.css'


function PagosAdmin({
  cambiarVentana,
  cerrarSesion
}) {

  /* =========================================================
     ESTADOS
     ========================================================= */

  const [
    pedidos,
    cambiarPedidos
  ] = useState([])

  const [
    buscar,
    cambiarBuscar
  ] = useState('')

  const [
    pedidoSeleccionado,
    cambiarPedidoSeleccionado
  ] = useState(null)

  const [
    metodoPago,
    cambiarMetodoPago
  ] = useState('Transferencia')

  const [
    referencia,
    cambiarReferencia
  ] = useState('')

  const [
    cargando,
    cambiarCargando
  ] = useState(false)

  const [
    guardando,
    cambiarGuardando
  ] = useState(false)


  /* =========================================================
     CARGAR PAGOS DESDE MYSQL
     ========================================================= */

  async function cargarPagos() {

    try {

      cambiarCargando(true)

      const datos =
        await obtenerPagosAdmin()

      cambiarPedidos(
        Array.isArray(datos)
          ? datos
          : []
      )

    } catch (error) {

      console.error(error)

      alert(
        error.message ||
        'No fue posible obtener los pagos.'
      )

    } finally {

      cambiarCargando(false)

    }

  }


  useEffect(() => {

    cargarPagos()

  }, [])


  /* =========================================================
     FORMATEAR DINERO
     ========================================================= */

  function formatearDinero(
    cantidad
  ) {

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
     FORMATEAR FECHA
     ========================================================= */

  function formatearFecha(
    fecha
  ) {

    if (!fecha) {

      return '-'

    }


    const fechaConvertida =
      new Date(fecha)


    return fechaConvertida
      .toLocaleDateString(
        'es-MX',
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric'
        }
      )

  }


  /* =========================================================
     SABER SI ESTÁ PAGADO
     ========================================================= */

  function estaPagado(
    pedido
  ) {

    const total =
      Number(
        pedido.total || 0
      )

    const saldo =
      Number(
        pedido.saldo || 0
      )


    return (
      total > 0 &&
      saldo <= 0
    )

  }


  /* =========================================================
     PORCENTAJE PAGADO
     ========================================================= */

  function obtenerPorcentaje(
    pedido
  ) {

    const total =
      Number(
        pedido.total || 0
      )

    const pagado =
      Number(
        pedido.pagado || 0
      )


    if (total <= 0) {

      return 0

    }


    const porcentaje =
      Math.round(
        (
          pagado /
          total
        ) *
        100
      )


    return Math.min(
      porcentaje,
      100
    )

  }


  /* =========================================================
     ABRIR REGISTRO DE PAGO
     ========================================================= */

  function abrirRegistro(
    pedido
  ) {

    cambiarPedidoSeleccionado(
      pedido
    )

    cambiarMetodoPago(pedido.metodo_pago || 'Transferencia')

    cambiarReferencia('')

  }


  /* =========================================================
     CERRAR REGISTRO
     ========================================================= */

  function cerrarRegistro() {

    if (guardando) {

      return

    }


    cambiarPedidoSeleccionado(
      null
    )

    cambiarMetodoPago(
      'Transferencia'
    )

    cambiarReferencia('')

  }


  /* =========================================================
     CONFIRMAR PAGO
     ========================================================= */

  async function registrarPago(
    evento
  ) {

    evento.preventDefault()


    if (
      !pedidoSeleccionado
    ) {

      return

    }


    if (
      metodoPago ===
        'Transferencia' &&
      !referencia.trim()
    ) {

      const continuar =
        window.confirm(
          'No agregaste una referencia de transferencia. ¿Deseas continuar de todas formas?'
        )


      if (!continuar) {

        return

      }

    }


    const confirmar =
      window.confirm(
        `¿Confirmas que Punto Color recibió ${formatearDinero(
          pedidoSeleccionado.saldo
        )} del pedido ${pedidoSeleccionado.folio}?`
      )


    if (!confirmar) {

      return

    }


    try {

      cambiarGuardando(true)


      const resultado =
        await registrarPagoAdmin({
          id_pedido:
            pedidoSeleccionado
              .id_pedido,

          metodo:
            metodoPago,

          referencia:
            referencia.trim()
        })


      alert(
        resultado.mensaje ||
        'Pago registrado correctamente.'
      )


      cambiarPedidoSeleccionado(
        null
      )

      cambiarMetodoPago(
        'Transferencia'
      )

      cambiarReferencia('')


      await cargarPagos()

    } catch (error) {

      console.error(error)

      alert(
        error.message ||
        'No fue posible registrar el pago.'
      )

    } finally {

      cambiarGuardando(false)

    }

  }


  /* =========================================================
     BUSCADOR
     ========================================================= */

  const pedidosFiltrados =
    pedidos.filter(
      (pedido) => {

        const texto =
          buscar
            .trim()
            .toLowerCase()


        if (!texto) {

          return true

        }


        const informacion = `
          ${pedido.folio || ''}
          ${pedido.nombre || ''}
          ${pedido.apellido || ''}
          ${pedido.correo || ''}
          ${pedido.metodo_pago || ''}
          ${pedido.estado_pago || ''}
        `
          .toLowerCase()


        return informacion.includes(
          texto
        )

      }
    )


  /* =========================================================
     RESUMEN
     ========================================================= */

  const pagosCompletos =
    pedidos.filter(
      (pedido) =>
        estaPagado(pedido)
    )


  const pagosPendientes =
    pedidos.filter(
      (pedido) =>
        !estaPagado(pedido)
    )


  const totalPagado =
    pedidos.reduce(
      (
        acumulado,
        pedido
      ) => {

        return (
          acumulado +
          Number(
            pedido.pagado || 0
          )
        )

      },
      0
    )


  const totalPendiente =
    pedidos.reduce(
      (
        acumulado,
        pedido
      ) => {

        return (
          acumulado +
          Number(
            pedido.saldo || 0
          )
        )

      },
      0
    )


  return (

    <div className="administrador">


      {/* =====================================================
          MENÚ
          ===================================================== */}

      <MenuAdministrador
        cambiarVentana={
          cambiarVentana
        }
        cerrarSesion={
          cerrarSesion
        }
      />


      {/* =====================================================
          CONTENIDO
          ===================================================== */}

      <main className="contenido-administrador">


        {/* ENCABEZADO */}

        <section className="encabezado-admin">

          <span>
            ADMINISTRACIÓN
          </span>

          <h1>
            Pagos
          </h1>

          <p>
            Consulta los pagos de los pedidos y confirma únicamente los pagos realmente recibidos.
          </p>

        </section>


        {/* =====================================================
            TARJETAS
            ===================================================== */}

        <section className="resumen-pagos-admin">

          <article>

            <span>
              PAGOS COMPLETOS
            </span>

            <strong>
              {pagosCompletos.length}
            </strong>

            <p>
              Pedidos pagados al 100%
            </p>

          </article>


          <article>

            <span>
              PENDIENTES
            </span>

            <strong>
              {pagosPendientes.length}
            </strong>

            <p>
              Pedidos pendientes
            </p>

          </article>


          <article>

            <span>
              TOTAL PAGADO
            </span>

            <strong>
              {formatearDinero(
                totalPagado
              )}
            </strong>

            <p>
              Dinero confirmado
            </p>

          </article>


          <article>

            <span>
              TOTAL PENDIENTE
            </span>

            <strong>
              {formatearDinero(
                totalPendiente
              )}
            </strong>

            <p>
              Pendiente por cobrar
            </p>

          </article>

        </section>


        {/* =====================================================
            TABLA
            ===================================================== */}

        <section className="pagos-admin">


          <div className="buscador-admin buscador-pagos-admin">

            <input
              type="text"
              placeholder="Buscar por folio, cliente o método..."
              value={buscar}
              onChange={(evento) =>
                cambiarBuscar(
                  evento.target.value
                )
              }
            />


            <button
              type="button"
              className="boton-actualizar-pagos"
              onClick={
                cargarPagos
              }
              disabled={
                cargando
              }
            >

              {cargando
                ? 'ACTUALIZANDO...'
                : 'ACTUALIZAR'}

            </button>

          </div>


          {/* CABECERA */}

          <div className="fila-pago-admin encabezado-pagos-admin">

            <span>
              FOLIO
            </span>

            <span>
              CLIENTE
            </span>

            <span>
              TOTAL
            </span>

            <span>
              PAGADO
            </span>

            <span>
              MÉTODO
            </span>

            <span>
              FECHA
            </span>

            <span>
              ACCIÓN
            </span>

          </div>


          {/* CARGANDO */}

          {cargando && (

            <div className="mensaje-pagos-admin">

              Cargando pagos...

            </div>

          )}


          {/* SIN RESULTADOS */}

          {!cargando &&
            pedidosFiltrados.length ===
              0 && (

            <div className="mensaje-pagos-admin">

              No se encontraron pagos.

            </div>

          )}


          {/* FILAS */}

          {!cargando &&
            pedidosFiltrados.map(
              (pedido) => {

                const pagado =
                  estaPagado(
                    pedido
                  )

                const porcentaje =
                  obtenerPorcentaje(
                    pedido
                  )


                return (

                  <div
                    className="fila-pago-admin"
                    key={
                      pedido.id_pedido
                    }
                  >

                    <strong>
                      {pedido.folio}
                    </strong>


                    <span>

                      {pedido.nombre}
                      {' '}
                      {pedido.apellido}

                    </span>


                    <span>

                      {formatearDinero(
                        pedido.total
                      )}

                    </span>


                    <span
                      className={
                        pagado
                          ? 'pago-completo-admin'
                          : 'pago-pendiente-admin'
                      }
                    >

                      {porcentaje}%

                    </span>


                    <span>

                      {pedido
                        .metodo_pago ||
                        '-'}

                    </span>


                    <span>

                      {formatearFecha(
                        pedido.fecha_pago
                      )}

                    </span>


                    <div>

                      {pagado ? (

                        <button
                          type="button"
                          className="boton-pagado-admin"
                          disabled
                        >
                          PAGADO
                        </button>

                      ) : (

                        <button
                          type="button"
                          className="boton-registrar-pago"
                          onClick={() =>
                            abrirRegistro(
                              pedido
                            )
                          }
                        >
                          REGISTRAR
                        </button>

                      )}

                    </div>

                  </div>

                )

              }
            )}

        </section>

      </main>


      {/* =====================================================
          MODAL REGISTRAR PAGO
          ===================================================== */}

      {pedidoSeleccionado && (

        <div
          className="fondo-pago-admin"
          onClick={
            cerrarRegistro
          }
        >

          <section
            className="modal-pago-admin"
            onClick={(evento) =>
              evento.stopPropagation()
            }
          >


            {/* CABECERA */}

            <div className="titulo-formulario-pago">

              <div>

                <span>
                  REGISTRAR PAGO
                </span>

                <h2>

                  {
                    pedidoSeleccionado
                      .folio
                  }

                </h2>

              </div>


              <button
                type="button"
                className="boton-cerrar-pago-admin"
                onClick={
                  cerrarRegistro
                }
                disabled={
                  guardando
                }
              >
                ✕
              </button>

            </div>


            {/* INFORMACIÓN */}

            <div className="informacion-pago-admin">


              <article>

                <span>
                  CLIENTE
                </span>

                <strong>

                  {
                    pedidoSeleccionado
                      .nombre
                  }
                  {' '}
                  {
                    pedidoSeleccionado
                      .apellido
                  }

                </strong>

              </article>


              <article>

                <span>
                  TOTAL
                </span>

                <strong>

                  {formatearDinero(
                    pedidoSeleccionado
                      .total
                  )}

                </strong>

              </article>


              <article>

                <span>
                  PAGADO
                </span>

                <strong>

                  {formatearDinero(
                    pedidoSeleccionado
                      .pagado
                  )}

                </strong>

              </article>


              <article>

                <span>
                  SALDO
                </span>

                <strong className="saldo-pago-admin">

                  {formatearDinero(
                    pedidoSeleccionado
                      .saldo
                  )}

                </strong>

              </article>

            </div>


            {/* FORMULARIO */}

            <form
              className="formulario-registro-pago"
              onSubmit={
                registrarPago
              }
            >


              <label
                htmlFor="metodoPago"
              >
                Método de pago
              </label>


              <select
                id="metodoPago"
                value={
                  metodoPago
                }
                onChange={(evento) =>
                  cambiarMetodoPago(
                    evento.target.value
                  )
                }
                disabled={
                  guardando
                }
              >

                <option
                  value="Transferencia"
                >
                  Transferencia
                </option>

                <option
                  value="Efectivo"
                >
                  Efectivo
                </option>

                <option value="Tarjeta">Tarjeta</option>
              </select>


              <label
                htmlFor="referenciaPago"
              >
                Referencia
              </label>


              <input
                id="referenciaPago"
                type="text"
                placeholder="Ej. folio o referencia bancaria"
                value={
                  referencia
                }
                onChange={(evento) =>
                  cambiarReferencia(
                    evento.target.value
                  )
                }
                disabled={
                  guardando
                }
              />


              <small>

                Para transferencia es recomendable guardar el folio o referencia bancaria.

              </small>


              {/* AVISO */}

              <div className="aviso-pago-admin">

                <strong>
                  Pago al 100%
                </strong>

                <p>
                  Confirma este pago únicamente después de verificar que el dinero realmente fue recibido.
                </p>

                <p>

                  Monto a registrar:

                  {' '}

                  <strong>

                    {formatearDinero(
                      pedidoSeleccionado
                        .saldo
                    )}

                  </strong>

                </p>

              </div>


              {/* BOTÓN */}

              <button
                className="boton-confirmar-pago"
                type="submit"
                disabled={
                  guardando
                }
              >

                {guardando
                  ? 'REGISTRANDO...'
                  : 'CONFIRMAR PAGO COMPLETO'}

              </button>

            </form>

          </section>

        </div>

      )}

    </div>

  )

}


export default PagosAdmin
