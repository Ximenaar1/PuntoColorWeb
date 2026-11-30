import { useEffect, useState } from 'react' // Importa herramientas para controlar las opciones del producto.

import Encabezado from '../comunes/Encabezado.jsx' // Importa el encabezado.

import {
  usarCarrito
} from '../../contexto/CarritoContexto.jsx' // Importa las funciones del carrito.


function DetalleProducto({
  cambiarVentana,
  producto,
  variantes
}) { // Crea la pantalla donde el cliente configura el producto.

  const {
    agregarAlCarrito
  } = usarCarrito() // Obtiene la función para agregar productos.


  const variantesProducto = variantes.filter(
    (variante) =>
      variante.id_producto === producto?.id_producto
  ) // Obtiene solamente las variantes del producto seleccionado.


  const tallas = [
    ...new Set(
      variantesProducto.map(
        (variante) => variante.talla
      )
    )
  ] // Obtiene las tallas disponibles sin repetir.


  const colores = [
    ...new Set(
      variantesProducto.map(
        (variante) => variante.color
      )
    )
  ] // Obtiene los colores disponibles sin repetir.


  const [tallaSeleccionada, cambiarTallaSeleccionada] = useState('')

  const [colorSeleccionado, cambiarColorSeleccionado] = useState('')

  const [cantidad, cambiarCantidad] = useState(1)


  useEffect(() => { // Selecciona automáticamente las primeras opciones disponibles.

    if (variantesProducto.length > 0) {

      cambiarTallaSeleccionada(
        variantesProducto[0].talla
      )

      cambiarColorSeleccionado(
        variantesProducto[0].color
      )

    }

  }, [producto])


  if (!producto) { // Evita errores si se intenta abrir sin seleccionar producto.

    return (

      <div className="pagina">

        <Encabezado cambiarVentana={cambiarVentana} />

        <main className="detalle-producto">

          <div className="sin-producto">

            <h1>
              Producto no seleccionado
            </h1>

            <button
              type="button"
              onClick={() =>
                cambiarVentana('catalogo')
              }
            >
              VOLVER AL CATÁLOGO
            </button>

          </div>

        </main>

      </div>

    )

  }


  const varianteSeleccionada = variantesProducto.find(
    (variante) =>
      variante.talla === tallaSeleccionada &&
      variante.color === colorSeleccionado
  ) // Busca la variante exacta según talla y color.


  const stockDisponible = varianteSeleccionada
    ? Number(varianteSeleccionada.stock)
    : 0


  const precioFinal = varianteSeleccionada
    ? Number(producto.precio_base) +
      Number(varianteSeleccionada.precio_adicional)
    : Number(producto.precio_base)


  function seleccionarTalla(talla) { // Cambia la talla y busca un color compatible.

    cambiarTallaSeleccionada(talla)

    const varianteCompatible = variantesProducto.find(
      (variante) =>
        variante.talla === talla &&
        variante.color === colorSeleccionado
    )


    if (!varianteCompatible) {

      const primeraCompatible = variantesProducto.find(
        (variante) =>
          variante.talla === talla
      )


      if (primeraCompatible) {

        cambiarColorSeleccionado(
          primeraCompatible.color
        )

      }

    }


    cambiarCantidad(1)

  }


  function seleccionarColor(color) { // Cambia el color y busca una talla compatible.

    cambiarColorSeleccionado(color)

    const varianteCompatible = variantesProducto.find(
      (variante) =>
        variante.color === color &&
        variante.talla === tallaSeleccionada
    )


    if (!varianteCompatible) {

      const primeraCompatible = variantesProducto.find(
        (variante) =>
          variante.color === color
      )


      if (primeraCompatible) {

        cambiarTallaSeleccionada(
          primeraCompatible.talla
        )

      }

    }


    cambiarCantidad(1)

  }


  function aumentarCantidad() { // Suma una pieza sin superar el inventario.

    if (cantidad < stockDisponible) {

      cambiarCantidad(cantidad + 1)

    }

  }


  function disminuirCantidad() { // Resta una pieza sin bajar de uno.

    if (cantidad > 1) {

      cambiarCantidad(cantidad - 1)

    }

  }


  function agregar() { // Agrega la configuración exacta al carrito.

    if (!varianteSeleccionada) {

      alert(
        'La combinación de talla y color seleccionada no está disponible.'
      )

      return

    }


    if (stockDisponible <= 0) {

      alert(
        'Esta combinación se encuentra agotada.'
      )

      return

    }


    if (
      cantidad < 1 ||
      cantidad > stockDisponible
    ) {

      alert(
        `La cantidad disponible es de ${stockDisponible} piezas.`
      )

      return

    }


    agregarAlCarrito(
      {

        id: varianteSeleccionada.id_variante,

        id_producto: producto.id_producto,

        id_variante:
          varianteSeleccionada.id_variante,

        nombre: producto.nombre,

        talla: varianteSeleccionada.talla,

        color: varianteSeleccionada.color,

        sku: varianteSeleccionada.sku,

        stock: stockDisponible,

        precio: precioFinal

      },

      cantidad

    )


    alert(
      `${cantidad} producto(s) agregado(s) al carrito.`
    )


    cambiarVentana('carrito')

  }


  return (

    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />


      <main className="detalle-producto">

        <button
          className="regresar-catalogo"
          type="button"
          onClick={() =>
            cambiarVentana('catalogo')
          }
        >
          ← VOLVER AL CATÁLOGO
        </button>


        <section className="detalle-producto-contenido">


          {/* ==================== INFORMACIÓN ==================== */}

          <div className="informacion-detalle-producto">

            <span className="categoria-detalle-producto">

              {producto.categoria}

            </span>


            <h1>

              {producto.nombre}

            </h1>


            <p className="descripcion-detalle-producto">

              {producto.descripcion ||
                'Producto personalizado de Punto Color.'}

            </p>


            <div className="precio-detalle-producto">

              <span>
                PRECIO
              </span>

              <strong>
                ${precioFinal.toFixed(2)}
              </strong>

              <small>
                por pieza
              </small>

            </div>

          </div>


          {/* ==================== CONFIGURADOR ==================== */}

          <div className="configurador-producto">

            <span className="subtitulo-configurador">
              CONFIGURA TU PRODUCTO
            </span>


            {/* TALLAS */}

            <div className="grupo-opciones-producto">

              <label>
                Talla
              </label>

              <div className="opciones-botones-producto">

                {tallas.map((talla) => {

                  const tieneDisponible = variantesProducto.some(
                    (variante) =>
                      variante.talla === talla &&
                      Number(variante.stock) > 0
                  )


                  return (

                    <button
                      key={talla}
                      type="button"
                      disabled={!tieneDisponible}
                      className={
                        tallaSeleccionada === talla
                          ? 'opcion-producto-seleccionada'
                          : ''
                      }
                      onClick={() =>
                        seleccionarTalla(talla)
                      }
                    >

                      {talla}

                    </button>

                  )

                })}

              </div>

            </div>


            {/* COLORES */}

            <div className="grupo-opciones-producto">

              <label>
                Color
              </label>

              <div className="opciones-botones-producto">

                {colores.map((color) => {

                  const disponible = variantesProducto.some(
                    (variante) =>
                      variante.color === color &&
                      variante.talla === tallaSeleccionada &&
                      Number(variante.stock) > 0
                  )


                  return (

                    <button
                      key={color}
                      type="button"
                      disabled={!disponible}
                      className={
                        colorSeleccionado === color
                          ? 'opcion-producto-seleccionada'
                          : ''
                      }
                      onClick={() =>
                        seleccionarColor(color)
                      }
                    >

                      {color}

                    </button>

                  )

                })}

              </div>

            </div>


            {/* CANTIDAD */}

            <div className="grupo-opciones-producto">

              <label>
                Cantidad
              </label>


              <div className="selector-cantidad-producto">

                <button
                  type="button"
                  onClick={disminuirCantidad}
                >
                  −
                </button>


                <input
                  type="number"
                  min="1"
                  max={stockDisponible}
                  value={cantidad}
                  onChange={(evento) => {

                    const nuevaCantidad =
                      Number(evento.target.value)


                    if (
                      nuevaCantidad >= 1 &&
                      nuevaCantidad <= stockDisponible
                    ) {

                      cambiarCantidad(
                        nuevaCantidad
                      )

                    }

                  }}
                />


                <button
                  type="button"
                  onClick={aumentarCantidad}
                >
                  +
                </button>

              </div>

            </div>


            {/* DISPONIBILIDAD */}

            <div className="disponibilidad-producto">

              {varianteSeleccionada &&
              stockDisponible > 0 ? (

                <>

                  <span className="punto-disponible"></span>

                  <strong>
                    Disponible
                  </strong>

                </>

              ) : (

                <>

                  <span className="punto-agotado"></span>

                  <strong>
                    Combinación no disponible
                  </strong>

                </>

              )}

            </div>


            {/* RESUMEN */}

            {varianteSeleccionada && (

              <div className="resumen-configuracion-producto">

                <span>
                  TU SELECCIÓN
                </span>

                <p>
                  <strong>Producto:</strong>{' '}
                  {producto.nombre}
                </p>

                <p>
                  <strong>Talla:</strong>{' '}
                  {varianteSeleccionada.talla}
                </p>

                <p>
                  <strong>Color:</strong>{' '}
                  {varianteSeleccionada.color}
                </p>

                <p>
                  <strong>Cantidad:</strong>{' '}
                  {cantidad}
                </p>

                <p>
                  <strong>Total:</strong>{' '}
                  ${(precioFinal * cantidad).toFixed(2)}
                </p>

              </div>

            )}


            <button
              className="boton-agregar-detalle"
              type="button"
              disabled={
                !varianteSeleccionada ||
                stockDisponible <= 0
              }
              onClick={agregar}
            >
              AGREGAR AL CARRITO
            </button>

          </div>

        </section>

      </main>

    </div>

  )

}


export default DetalleProducto