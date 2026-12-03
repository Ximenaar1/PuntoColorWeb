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

import TarjetaDatosBancarios from './TarjetaDatosBancarios.jsx'


/* =========================================================
   MÉTODOS DE PAGO
   - entregas: tipos de entrega en los que se puede usar.
   ========================================================= */

const METODOS_PAGO = [
  {
    valor: 'Transferencia',
    titulo: 'Transferencia bancaria',
    descripcion: 'Realiza una transferencia por el total de tu pedido.',
    entregas: ['recoger', 'envio']
  },
  {
    valor: 'Depósito',
    titulo: 'Depósito',
    descripcion: 'Registra tu pedido y posteriormente confirma el depósito.',
    entregas: ['recoger', 'envio']
  },
  {
    valor: 'Efectivo',
    titulo: 'Efectivo',
    descripcion: 'Paga en el local al recoger tu pedido.',
    entregas: ['recoger']
  }
]


function Pago({
  cambiarVentana,
  datosEntrega,
  cargarVariantes,
  mostrarPedidoNuevo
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


  /* =========================================================
     MÉTODOS DISPONIBLES SEGÚN LA ENTREGA
     ========================================================= */

  const tipoEntregaActual =
    datosEntrega?.tipo === 'envio'
      ? 'envio'
      : 'recoger'


  const metodosDisponibles =
    METODOS_PAGO.filter(
      (metodo) =>
        metodo.entregas.includes(
          tipoEntregaActual
        )
    )


  /*
    Si el método guardado ya no aplica a la entrega
    actual (por ejemplo, Efectivo con envío),
    se trata como si no hubiera ninguno elegido.
  */

  const metodoElegido =
    metodosDisponibles.some(
      (metodo) =>
        metodo.valor === metodoPago
    )
      ? metodoPago
      : ''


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


    if (!metodoElegido) {

      alert(
        'Selecciona un método de pago.'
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

        metodo_pago:
          metodoElegido,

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
        Al llegar a Mis pedidos se abre el detalle
        de este pedido, que funciona como confirmación.
      */

      if (
        mostrarPedidoNuevo &&
        resultado.id_pedido
      ) {

        mostrarPedidoNuevo(
          resultado.id_pedido
        )

      }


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


            {/* MÉTODOS SEGÚN LA ENTREGA */}

            {metodosDisponibles.map(
              (metodo) => (

                <label
                  key={metodo.valor}
                  className={
                    metodoElegido ===
                    metodo.valor
                      ? 'metodo-pago seleccionado'
                      : 'metodo-pago'
                  }
                >

                  <input
                    type="radio"
                    name="metodoPago"
                    value={metodo.valor}
                    checked={
                      metodoElegido ===
                      metodo.valor
                    }
                    onChange={(evento) =>
                      cambiarMetodoPago(
                        evento.target.value
                      )
                    }
                  />


                  <div>

                    <strong>
                      {metodo.titulo}
                    </strong>

                    <p>
                      {metodo.descripcion}
                    </p>

                  </div>

                </label>

              )
            )}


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
                {metodoElegido === 'Efectivo'
                  ? 'Se requiere el 100 % del pago en el local para iniciar tu pedido.'
                  : metodoElegido
                    ? 'Se requiere el 100 % del pago por transferencia o depósito para iniciar tu pedido.'
                    : 'Selecciona un método de pago para continuar.'}
              </p>

            </div>


            {/* DATOS BANCARIOS */}

            {['Transferencia', 'Depósito'].includes(
              metodoElegido
            ) && (

              <TarjetaDatosBancarios />

            )}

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