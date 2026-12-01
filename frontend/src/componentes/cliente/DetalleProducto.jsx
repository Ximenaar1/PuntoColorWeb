import { imagenProducto } from '../../servicios/imagenesProductos.js'
import { useState } from 'react'
import Encabezado from '../comunes/Encabezado.jsx'
import { usarCarrito } from '../../contexto/CarritoContexto.jsx'

function DetalleProducto({
  cambiarVentana,
  producto,
  variantes
}) {

  const { agregarAlCarrito } = usarCarrito()

  const [idSeleccionado, cambiarIdSeleccionado] = useState(null)
  const [cantidad, cambiarCantidad] = useState(1)

  const variantesProducto = variantes.filter(
    v => Number(v.id_producto) === Number(producto?.id_producto)
  )

  const varianteSeleccionada =
    variantesProducto.find(
      v => v.id_variante === idSeleccionado
    ) ||
    variantesProducto.find(
      v => Number(v.stock) > 0
    ) ||
    variantesProducto[0]

  const atributos = [
    { campo: 'publico', etiqueta: 'Público' },
    { campo: 'corte', etiqueta: 'Corte' },
    { campo: 'talla', etiqueta: 'Talla' },
    { campo: 'color', etiqueta: 'Color' }
  ]

  function compatibles(indice, valor) {

    const campo = atributos[indice].campo

    return variantesProducto.filter(v =>
      v[campo] === valor &&
      atributos.slice(0, indice).every(
        a => v[a.campo] === varianteSeleccionada?.[a.campo]
      )
    )
  }

  function seleccionar(indice, valor) {

    const candidatas = compatibles(indice, valor)
      .filter(v => Number(v.stock) > 0)

    if (!candidatas.length) return

    const campo = atributos[indice].campo

    const exacta = candidatas.find(v =>
      atributos.every(a =>
        a.campo === campo ||
        v[a.campo] === varianteSeleccionada?.[a.campo]
      )
    )

    const siguiente = exacta || candidatas[0]

    cambiarIdSeleccionado(siguiente.id_variante)
    cambiarCantidad(1)
  }

  if (!producto) {
    return (
      <div className="pagina">
        <Encabezado cambiarVentana={cambiarVentana} />

        <main className="detalle-producto">
          <div className="sin-producto">
            <h1>Producto no seleccionado</h1>

            <button
              type="button"
              onClick={() => cambiarVentana('catalogo')}
            >
              VOLVER AL CATÁLOGO
            </button>
          </div>
        </main>
      </div>
    )
  }

  const stockDisponible =
    Number(varianteSeleccionada?.stock || 0)

  const precioFinal =
    Number(producto.precio_base) +
    Number(varianteSeleccionada?.precio_adicional || 0)

  function agregar() {

    if (
      !varianteSeleccionada ||
      stockDisponible <= 0
    ) {
      alert('Esta variante no está disponible.')
      return
    }

    if (
      !Number.isInteger(cantidad) ||
      cantidad < 1 ||
      cantidad > stockDisponible
    ) {
      alert(`Hay ${stockDisponible} piezas disponibles.`)
      return
    }

    agregarAlCarrito(
      {
        id: varianteSeleccionada.id_variante,
        id_producto: producto.id_producto,
        id_variante: varianteSeleccionada.id_variante,
        nombre: producto.nombre,

        publico: varianteSeleccionada.publico,
        corte: varianteSeleccionada.corte,
        talla: varianteSeleccionada.talla,
        color: varianteSeleccionada.color,

        sku: varianteSeleccionada.sku,
        stock: stockDisponible,
        precio: precioFinal
      },
      cantidad
    )

    alert(`${cantidad} producto(s) agregado(s) al carrito.`)

    cambiarVentana('carrito')
  }

  return (

    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />

      <main className="detalle-producto">

        <button
          className="regresar-catalogo"
          type="button"
          onClick={() => cambiarVentana('catalogo')}
        >
          ← VOLVER AL CATÁLOGO
        </button>

        <section className="detalle-producto-contenido">

          <div className="informacion-detalle-producto">
            <img className="pc-foto-detalle" src={imagenProducto(producto)} alt={`Referencia visual de ${producto.nombre}`} />
            <p className="pc-nota-imagen">Imagen ilustrativa; el color corresponde a la selección indicada.</p>

            <span className="categoria-detalle-producto">
              {producto.categoria}
            </span>

            <h1>{producto.nombre}</h1>

            <p className="descripcion-detalle-producto">
              {producto.descripcion ||
                'Producto personalizado de Punto Color.'}
            </p>

            <div className="precio-detalle-producto">
              <span>PRECIO</span>
              <strong>${precioFinal.toFixed(2)}</strong>
              <small>por pieza</small>
            </div>

          </div>

          <div className="configurador-producto">

            <span className="subtitulo-configurador">
              CONFIGURA TU PRODUCTO
            </span>

            {atributos.map((atributo, indice) => {

              const opciones = [
                ...new Set(
                  variantesProducto
                    .filter(v =>
                      atributos.slice(0, indice).every(
                        a => v[a.campo] ===
                          varianteSeleccionada?.[a.campo]
                      )
                    )
                    .map(v => v[atributo.campo])
                    .filter(Boolean)
                )
              ]

              if (
                atributo.campo === 'corte' &&
                opciones.length === 1 &&
                opciones[0] === 'No aplica'
              ) {
                return null
              }

              return (

                <div
                  className="grupo-opciones-producto"
                  key={atributo.campo}
                >

                  <label>{atributo.etiqueta}</label>

                  <div className="opciones-botones-producto">

                    {opciones.map(valor => {

                      const disponible =
                        compatibles(indice, valor)
                          .some(v => Number(v.stock) > 0)

                      return (

                        <button
                          key={valor}
                          type="button"
                          disabled={!disponible}
                          className={
                            varianteSeleccionada?.[atributo.campo]
                              === valor
                              ? 'opcion-producto-seleccionada'
                              : ''
                          }
                          onClick={() =>
                            seleccionar(indice, valor)
                          }
                        >
                          {valor}
                        </button>

                      )
                    })}

                  </div>

                </div>

              )
            })}

            <div className="grupo-opciones-producto">

              <label>Cantidad</label>

              <div className="selector-cantidad-producto">

                <button
                  type="button"
                  disabled={cantidad <= 1}
                  onClick={() =>
                    cambiarCantidad(cantidad - 1)
                  }
                >
                  −
                </button>

                <input
                  type="number"
                  min="1"
                  max={stockDisponible || 1}
                  value={cantidad}
                  onChange={evento => {

                    const valor = Number(evento.target.value)

                    if (
                      Number.isInteger(valor) &&
                      valor >= 1 &&
                      valor <= stockDisponible
                    ) {
                      cambiarCantidad(valor)
                    }
                  }}
                />

                <button
                  type="button"
                  disabled={cantidad >= stockDisponible}
                  onClick={() =>
                    cambiarCantidad(cantidad + 1)
                  }
                >
                  +
                </button>

              </div>

            </div>

            <div className="disponibilidad-producto">

              {stockDisponible > 0 ? (

                <>
                  <span className="punto-disponible"></span>

                  <strong>
                    {stockDisponible} piezas disponibles
                  </strong>
                </>

              ) : (

                <>
                  <span className="punto-agotado"></span>
                  <strong>Combinación no disponible</strong>
                </>

              )}

            </div>

            {varianteSeleccionada && (

              <div className="resumen-configuracion-producto">

                <span>TU SELECCIÓN</span>

                <p>
                  <strong>Producto:</strong>{' '}
                  {producto.nombre}
                </p>

                {atributos
                  .filter(a =>
                    varianteSeleccionada[a.campo] &&
                    varianteSeleccionada[a.campo] !== 'No aplica'
                  )
                  .map(a => (

                    <p key={a.campo}>
                      <strong>{a.etiqueta}:</strong>{' '}
                      {varianteSeleccionada[a.campo]}
                    </p>

                  ))}

                <p>
                  <strong>Cantidad:</strong> {cantidad}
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
                stockDisponible <= 0 ||
                cantidad > stockDisponible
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
