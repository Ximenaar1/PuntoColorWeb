import {
  useState
} from 'react'

import Encabezado from '../comunes/Encabezado.jsx'

import {
  usarCarrito
} from '../../contexto/CarritoContexto.jsx'

import {
  usarSesion
} from '../../contexto/SesionContexto.jsx'

import {
  crearPedido
} from '../../servicios/api.js'

import './Pago.css'


function Pago({
  cambiarVentana,
  datosEntrega,
  cargarVariantes
}) {

  const {
    carrito,
    vaciarCarrito
  } = usarCarrito()


  const {
    usuarioActivo
  } = usarSesion()


  const [
    metodoPago,
    cambiarMetodoPago
  ] = useState('Transferencia')


  const [
    procesando,
    cambiarProcesando
  ] = useState(false)


  /* =========================================================
     PRECIO DE UN PRODUCTO
     ========================================================= */

  function obtenerPrecio(item) {

    return Number(
      item.precio_unitario ??
      item.precio ??
      item.precio_base ??
      0
    )

  }


  /* =========================================================
     SUBTOTAL
     ========================================================= */

  const subtotal =
    carrito.reduce(
      (total, item) => {

        return (
          total +
          obtenerPrecio(item) *
          Number(item.cantidad || 1)
        )

      },
      0
    )


  /*
    Por ahora el costo de envío todavía
    no está implementado.

    Lo conectaremos posteriormente.
  */

  const costoEnvio = 0


  const total =
    subtotal + costoEnvio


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
     DIRECCIÓN
     ========================================================= */

  /*
    Entrega.jsx guarda los datos con estos nombres:
    tipo, nombre, telefono, direccion (calle y número),
    colonia, ciudad, estado, codigoPostal, referencias.
  */

  function obtenerDireccion() {

    if (
      !datosEntrega ||
      datosEntrega.tipo !==
        'envio'
    ) {

      return null

    }


    const partes = [

      datosEntrega.direccion,

      datosEntrega.colonia,

      datosEntrega.ciudad,

      datosEntrega.estado,

      datosEntrega.codigoPostal
        ? `C.P. ${datosEntrega.codigoPostal}`
        : '',

      'México'

    ]


    let direccionCompleta =
      partes
        .filter(Boolean)
        .join(', ')


    /* Quién recibe y cómo localizarlo */

    if (datosEntrega.nombre) {

      direccionCompleta +=
        `. Recibe: ${datosEntrega.nombre}`

    }


    if (datosEntrega.telefono) {

      direccionCompleta +=
        ` (Tel. ${datosEntrega.telefono})`

    }


    if (datosEntrega.referencias) {

      direccionCompleta +=
        `. Referencias: ${datosEntrega.referencias}`

    }


    return direccionCompleta

  }


  /* =========================================================
     CONFIRMAR PEDIDO
     ========================================================= */

  async function confirmarPedido() {

    if (!usuarioActivo) {

      alert(
        'Debes iniciar sesión para confirmar tu pedido.'
      )

      cambiarVentana(
        'inicioSesion'
      )

      return

    }


    if (carrito.length === 0) {

      alert(
        'Tu carrito está vacío.'
      )

      cambiarVentana(
        'catalogo'
      )

      return

    }


    /*
      Revisamos que todos los productos
      tengan una variante real.
    */

    const productoSinVariante =
      carrito.find(
        (item) =>
          !(
            item.id_variante ||
            item.variante?.id_variante
          )
      )


    if (productoSinVariante) {

      alert(
        `El producto "${productoSinVariante.nombre}" no tiene una variante válida.`
      )

      return

    }


    try {

      cambiarProcesando(true)


      /* ==================== DETALLES ==================== */

      const detalles =
        carrito.map(
          (item) => {

            const idVariante =
              item.id_variante ||
              item.variante
                ?.id_variante


            return {

              id_variante:
                Number(
                  idVariante
                ),

              cantidad:
                Number(
                  item.cantidad || 1
                ),

              precio_unitario:
                obtenerPrecio(item)

            }

          }
        )


      /* ==================== ENTREGA ==================== */

      /*
        Entrega.jsx guarda el tipo en
        datosEntrega.tipo ('recoger' o 'envio').
      */

      const tipoEntrega =
        datosEntrega?.tipo ||
        'recoger'


      /* ==================== PEDIDO ==================== */

      const datosPedido = {

        id_usuario:
          Number(
            usuarioActivo.id_usuario
          ),

        tipo_entrega:
          tipoEntrega,

        direccion_entrega:
          obtenerDireccion(),

        fecha_requerida:
          datosEntrega?.fechaRequerida ||
          null,

        observaciones:
          `Método de pago seleccionado: ${metodoPago}`,

        detalles:
          detalles

      }


      /*
        Esta función llama al POST /api/pedidos.

        El backend:
        - crea el pedido,
        - crea sus detalles,
        - valida stock,
        - descuenta inventario,
        - usa una transacción MySQL.
      */

      const resultado =
        await crearPedido(
          datosPedido
        )


      /*
        Refrescamos variantes para que
        el catálogo e inventario reciban
        el stock actualizado.
      */

      if (cargarVariantes) {

        await cargarVariantes()

      }


      /* ==================== LIMPIAR CARRITO ==================== */

      vaciarCarrito()


      const folio =
        resultado.folio ||
        resultado.pedido?.folio ||
        'registrado'


      alert(
        `Pedido ${folio} creado correctamente.`
      )


      /*
        Después de registrar el pedido
        mandamos al cliente a Mis Pedidos.
      */

      cambiarVentana(
        'misPedidos'
      )

    } catch (error) {

      console.error(error)

      alert(
        error.message ||
        'No fue posible registrar el pedido.'
      )

    } finally {

      cambiarProcesando(false)

    }

  }


  return (

    <div className="pagina">

      <Encabezado
        cambiarVentana={
          cambiarVentana
        }
      />


      <main className="pagina-pago">


        {/* ==================== ENCABEZADO ==================== */}

        <section className="encabezado-pago">

          <span>
            FINALIZA TU PEDIDO
          </span>

          <h1>
            Pago
          </h1>

          <p>
            Selecciona el método de pago y confirma tu pedido.
          </p>

        </section>


        <div className="contenido-pago">


          {/* ==================== MÉTODO ==================== */}

          <section className="metodos-pago">

            <h2>
              Método de pago
            </h2>


            {/* TRANSFERENCIA */}

            <label
              className={
                metodoPago ===
                'Transferencia'
                  ? 'metodo-pago seleccionado'
                  : 'metodo-pago'
              }
            >

              <input
                type="radio"
                name="metodoPago"
                value="Transferencia"
                checked={
                  metodoPago ===
                  'Transferencia'
                }
                onChange={(evento) =>
                  cambiarMetodoPago(
                    evento.target.value
                  )
                }
              />


              <div>

                <strong>
                  Transferencia bancaria
                </strong>

                <p>
                  Realiza una transferencia por el total de tu pedido.
                </p>

              </div>

            </label>


            {/* DEPÓSITO */}

            <label
              className={
                metodoPago ===
                'Depósito'
                  ? 'metodo-pago seleccionado'
                  : 'metodo-pago'
              }
            >

              <input
                type="radio"
                name="metodoPago"
                value="Depósito"
                checked={
                  metodoPago ===
                  'Depósito'
                }
                onChange={(evento) =>
                  cambiarMetodoPago(
                    evento.target.value
                  )
                }
              />


              <div>

                <strong>
                  Depósito
                </strong>

                <p>
                  Registra tu pedido y posteriormente confirma el depósito.
                </p>

              </div>

            </label>


            {/* EFECTIVO */}

            <label
              className={
                metodoPago ===
                'Efectivo'
                  ? 'metodo-pago seleccionado'
                  : 'metodo-pago'
              }
            >

              <input
                type="radio"
                name="metodoPago"
                value="Efectivo"
                checked={
                  metodoPago ===
                  'Efectivo'
                }
                onChange={(evento) =>
                  cambiarMetodoPago(
                    evento.target.value
                  )
                }
              />


              <div>

                <strong>
                  Efectivo
                </strong>

                <p>
                  Disponible para pedidos con recolección en local.
                </p>

              </div>

            </label>


            {/* PAYPAL FUTURO */}

            <div className="metodo-pago paypal-deshabilitado">

              <input
                type="radio"
                disabled
              />

              <div>

                <strong>
                  PayPal
                </strong>

                <p>
                  Próximamente disponible.
                </p>

              </div>

              <span>
                PRÓXIMAMENTE
              </span>

            </div>


            {/* AVISO */}

            <div className="aviso-pago">

              <strong>
                Pago requerido al 100%
              </strong>

              <p>
                El pedido permanecerá pendiente hasta que el pago sea confirmado.
              </p>

            </div>

          </section>


          {/* ==================== RESUMEN ==================== */}

          <aside className="resumen-pago">

            <span className="etiqueta-resumen-pago">
              RESUMEN
            </span>

            <h2>
              Tu pedido
            </h2>


            <div className="productos-pago">

              {carrito.map(
                (item, indice) => (

                  <article
                    key={
                      item.id_variante ||
                      item.variante
                        ?.id_variante ||
                      indice
                    }
                  >

                    <div>

                      <strong>
                        {item.nombre}
                      </strong>

                      <small>
                        Cantidad:{' '}
                        {item.cantidad || 1}
                      </small>

                    </div>


                    <strong>

                      {formatearDinero(
                        obtenerPrecio(item) *
                        Number(
                          item.cantidad || 1
                        )
                      )}

                    </strong>

                  </article>

                )
              )}

            </div>


            <div className="linea-resumen-pago">

              <span>
                Subtotal
              </span>

              <strong>
                {formatearDinero(
                  subtotal
                )}
              </strong>

            </div>


            <div className="linea-resumen-pago">

              <span>
                Envío
              </span>

              <strong>
                {datosEntrega
                  ?.tipo ===
                'envio'
                  ? 'Por calcular'
                  : '$0.00'}
              </strong>

            </div>


            <div className="total-pago">

              <span>
                Total actual
              </span>

              <strong>
                {formatearDinero(
                  total
                )}
              </strong>

            </div>


            <button
              type="button"
              className="boton-confirmar-pedido"
              onClick={
                confirmarPedido
              }
              disabled={
                procesando
              }
            >

              {procesando
                ? 'REGISTRANDO PEDIDO...'
                : 'CONFIRMAR PEDIDO'}

            </button>


            <button
              type="button"
              className="boton-volver-resumen"
              onClick={() =>
                cambiarVentana(
                  'resumenCompra'
                )
              }
              disabled={
                procesando
              }
            >
              VOLVER AL RESUMEN
            </button>

          </aside>

        </div>

      </main>

    </div>

  )

}


export default Pago