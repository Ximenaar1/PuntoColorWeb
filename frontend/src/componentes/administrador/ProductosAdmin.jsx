import {
  useState
} from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  agregarProducto,
  editarProducto,
  cambiarEstadoProducto,
  obtenerVariantes,
  agregarVariante,
  editarVariante
} from '../../servicios/api.js'

import './ProductosAdminVariantes.css'


function ProductosAdmin({
  cambiarVentana,
  productos,
  categorias,
  cargarProductos,
  cargarVariantes,
  cerrarSesion
}) {

  /* =========================================================
     PRODUCTO
     ========================================================= */

  const [buscar, cambiarBuscar] =
    useState('')

  const [
    productoEditar,
    cambiarProductoEditar
  ] = useState(null)

  const [nombre, cambiarNombre] =
    useState('')

  const [
    descripcion,
    cambiarDescripcion
  ] = useState('')

  const [
    idCategoria,
    cambiarIdCategoria
  ] = useState('')

  const [precio, cambiarPrecio] =
    useState('')


  /* =========================================================
     VARIANTES
     ========================================================= */

  const [
    productoVariantes,
    cambiarProductoVariantes
  ] = useState(null)

  const [
    variantesProducto,
    cambiarVariantesProducto
  ] = useState([])

  const [
    varianteEditar,
    cambiarVarianteEditar
  ] = useState(null)


  const [talla, cambiarTalla] =
    useState('')

  const [color, cambiarColor] =
    useState('')

  const [sku, cambiarSku] =
    useState('')

  const [stock, cambiarStock] =
    useState('')

  const [
    precioAdicional,
    cambiarPrecioAdicional
  ] = useState('0')


  /* =========================================================
     FILTRAR PRODUCTOS
     ========================================================= */

  const productosFiltrados =
    productos.filter((producto) =>

      producto.nombre
        .toLowerCase()
        .includes(
          buscar.toLowerCase()
        )

    )


  /* =========================================================
     LIMPIAR PRODUCTO
     ========================================================= */

  function limpiarFormulario() {

    cambiarProductoEditar(null)

    cambiarNombre('')

    cambiarDescripcion('')

    cambiarIdCategoria('')

    cambiarPrecio('')

  }


  /* =========================================================
     EDITAR PRODUCTO
     ========================================================= */

  function prepararEdicion(producto) {

    cambiarProductoEditar(
      producto
    )

    cambiarNombre(
      producto.nombre
    )

    cambiarDescripcion(
      producto.descripcion || ''
    )

    cambiarIdCategoria(
      String(
        producto.id_categoria
      )
    )

    cambiarPrecio(
      producto.precio_base
    )

  }


  /* =========================================================
     GUARDAR PRODUCTO
     ========================================================= */

  async function guardarProducto(
    evento
  ) {

    evento.preventDefault()


    if (!idCategoria) {

      alert(
        'Selecciona una categoría.'
      )

      return

    }


    try {

      const datos = {

        id_categoria:
          Number(idCategoria),

        nombre:
          nombre,

        descripcion:
          descripcion,

        precio_base:
          Number(precio)

      }


      if (productoEditar) {

        await editarProducto(
          productoEditar.id_producto,
          datos
        )

        alert(
          'Producto actualizado correctamente.'
        )

      } else {

        await agregarProducto(
          datos
        )

        alert(
          'Producto agregado correctamente.'
        )

      }


      limpiarFormulario()

      await cargarProductos()

    } catch (error) {

      alert(error.message)

    }

  }


  /* =========================================================
     ACTIVAR / DESACTIVAR
     ========================================================= */

  async function cambiarEstado(
    producto
  ) {

    try {

      const nuevoEstado =
        !Boolean(
          producto.activo
        )


      await cambiarEstadoProducto(
        producto.id_producto,
        nuevoEstado
      )


      await cargarProductos()

    } catch (error) {

      alert(error.message)

    }

  }


  /* =========================================================
     CARGAR VARIANTES DE UN PRODUCTO
     ========================================================= */

  async function cargarVariantesProducto(
    producto
  ) {

    try {

      const todasVariantes =
        await obtenerVariantes()


      const lista =
        todasVariantes.filter(
          (variante) =>
            Number(
              variante.id_producto
            ) ===
            Number(
              producto.id_producto
            )
        )


      cambiarVariantesProducto(
        lista
      )

    } catch (error) {

      alert(error.message)

    }

  }


  /* =========================================================
     ABRIR VARIANTES
     ========================================================= */

  async function abrirVariantes(
    producto
  ) {

    cambiarProductoVariantes(
      producto
    )

    limpiarFormularioVariante()

    await cargarVariantesProducto(
      producto
    )

  }


  /* =========================================================
     CERRAR VARIANTES
     ========================================================= */

  function cerrarVariantes() {

    cambiarProductoVariantes(
      null
    )

    cambiarVariantesProducto(
      []
    )

    limpiarFormularioVariante()

  }


  /* =========================================================
     LIMPIAR FORMULARIO DE VARIANTE
     ========================================================= */

  function limpiarFormularioVariante() {

    cambiarVarianteEditar(
      null
    )

    cambiarTalla('')

    cambiarColor('')

    cambiarSku('')

    cambiarStock('')

    cambiarPrecioAdicional(
      '0'
    )

  }


  /* =========================================================
     PREPARAR EDICIÓN DE VARIANTE
     ========================================================= */

  function prepararVarianteEdicion(
    variante
  ) {

    cambiarVarianteEditar(
      variante
    )

    cambiarTalla(
      variante.talla
    )

    cambiarColor(
      variante.color
    )

    cambiarSku(
      variante.sku
    )

    cambiarStock(
      String(variante.stock)
    )

    cambiarPrecioAdicional(
      String(
        variante.precio_adicional ||
        0
      )
    )

  }


  /* =========================================================
     GUARDAR VARIANTE
     ========================================================= */

  async function guardarVariante(
    evento
  ) {

    evento.preventDefault()


    if (!productoVariantes) {

      return

    }


    if (
      !talla.trim() ||
      !color.trim() ||
      !sku.trim()
    ) {

      alert(
        'Completa talla/medida, color y SKU.'
      )

      return

    }


    if (
      stock === '' ||
      Number(stock) < 0
    ) {

      alert(
        'Indica un stock válido.'
      )

      return

    }


    try {

      const datos = {

        id_producto:
          productoVariantes.id_producto,

        talla:
          talla.trim(),

        color:
          color.trim(),

        sku:
          sku.trim(),

        stock:
          Number(stock),

        precio_adicional:
          Number(
            precioAdicional || 0
          )

      }


      if (varianteEditar) {

        await editarVariante(
          varianteEditar.id_variante,
          datos
        )

        alert(
          'Variante actualizada correctamente.'
        )

      } else {

        await agregarVariante(
          datos
        )

        alert(
          'Variante agregada correctamente.'
        )

      }


      limpiarFormularioVariante()


      await cargarVariantesProducto(
        productoVariantes
      )


      /*
        Actualiza también las variantes
        generales utilizadas por catálogo
        e inventario.
      */

      if (cargarVariantes) {

        await cargarVariantes()

      }

    } catch (error) {

      alert(error.message)

    }

  }


  return (

    <div className="administrador">

      <MenuAdministrador
        cambiarVentana={
          cambiarVentana
        }
        cerrarSesion={
          cerrarSesion
        }
      />


      <main className="contenido-administrador">

        <section className="encabezado-admin">

          <span>
            ADMINISTRACIÓN
          </span>

          <h1>
            Productos
          </h1>

          <p>
            Administra productos y sus variantes disponibles.
          </p>

        </section>


        <div className="productos-admin-contenido">


          {/* ==================== PRODUCTOS ==================== */}

          <section className="lista-productos-admin">

            <div className="buscador-admin">

              <input
                type="text"
                placeholder="Buscar producto..."
                value={buscar}
                onChange={(evento) =>
                  cambiarBuscar(
                    evento.target.value
                  )
                }
              />

            </div>


            <div className="tabla-productos-admin">

              <div className="fila-producto-admin encabezado-productos-admin">

                <span>
                  PRODUCTO
                </span>

                <span>
                  CATEGORÍA
                </span>

                <span>
                  PRECIO
                </span>

                <span>
                  ESTADO
                </span>

                <span>
                  ACCIONES
                </span>

              </div>


              {productosFiltrados.map(
                (producto) => (

                  <div
                    className="fila-producto-admin"
                    key={
                      producto.id_producto
                    }
                  >

                    <strong>
                      {producto.nombre}
                    </strong>


                    <span>
                      {producto.categoria}
                    </span>


                    <span>
                      $
                      {Number(
                        producto.precio_base
                      ).toFixed(2)}
                    </span>


                    <span
                      className={
                        producto.activo
                          ? 'estado-activo'
                          : 'estado-inactivo'
                      }
                    >
                      {producto.activo
                        ? 'Activo'
                        : 'Inactivo'}
                    </span>


                    <div className="acciones-producto-admin">

                      <button
                        type="button"
                        onClick={() =>
                          prepararEdicion(
                            producto
                          )
                        }
                      >
                        EDITAR
                      </button>


                      <button
                        type="button"
                        className="boton-variantes-admin"
                        onClick={() =>
                          abrirVariantes(
                            producto
                          )
                        }
                      >
                        VARIANTES
                      </button>


                      <button
                        type="button"
                        onClick={() =>
                          cambiarEstado(
                            producto
                          )
                        }
                      >
                        {producto.activo
                          ? 'DESACTIVAR'
                          : 'ACTIVAR'}
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          </section>


          {/* ==================== FORMULARIO PRODUCTO ==================== */}

          <section className="formulario-producto-admin">

            <h2>
              {productoEditar
                ? 'Editar producto'
                : 'Nuevo producto'}
            </h2>


            <form
              onSubmit={
                guardarProducto
              }
            >

              <label htmlFor="nombreProducto">
                Nombre
              </label>

              <input
                id="nombreProducto"
                type="text"
                value={nombre}
                onChange={(evento) =>
                  cambiarNombre(
                    evento.target.value
                  )
                }
                required
              />


              <label htmlFor="descripcionProducto">
                Descripción
              </label>

              <textarea
                id="descripcionProducto"
                value={descripcion}
                onChange={(evento) =>
                  cambiarDescripcion(
                    evento.target.value
                  )
                }
              />


              <label htmlFor="categoriaProducto">
                Categoría
              </label>

              <select
                id="categoriaProducto"
                value={idCategoria}
                onChange={(evento) =>
                  cambiarIdCategoria(
                    evento.target.value
                  )
                }
                required
              >

                <option value="">
                  Selecciona una categoría
                </option>


                {categorias.map(
                  (categoria) => (

                    <option
                      key={
                        categoria.id_categoria
                      }
                      value={
                        categoria.id_categoria
                      }
                    >
                      {categoria.nombre}
                    </option>

                  )
                )}

              </select>


              <label htmlFor="precioProducto">
                Precio base
              </label>

              <input
                id="precioProducto"
                type="number"
                min="0"
                step="0.01"
                value={precio}
                onChange={(evento) =>
                  cambiarPrecio(
                    evento.target.value
                  )
                }
                required
              />


              <button
                className="boton-guardar-admin"
                type="submit"
              >
                {productoEditar
                  ? 'GUARDAR CAMBIOS'
                  : 'AGREGAR PRODUCTO'}
              </button>


              {productoEditar && (

                <button
                  className="boton-cancelar-admin"
                  type="button"
                  onClick={
                    limpiarFormulario
                  }
                >
                  CANCELAR
                </button>

              )}

            </form>

          </section>

        </div>

      </main>


      {/* =====================================================
          VENTANA DE VARIANTES
          ===================================================== */}

      {productoVariantes && (

        <div className="fondo-variantes-admin">

          <section className="ventana-variantes-admin">


            {/* CABECERA */}

            <div className="cabecera-variantes-admin">

              <div>

                <span>
                  VARIANTES DEL PRODUCTO
                </span>

                <h2>
                  {
                    productoVariantes.nombre
                  }
                </h2>

                <p>
                  Configura talla, medida, color, stock y SKU.
                </p>

              </div>


              <button
                type="button"
                onClick={
                  cerrarVariantes
                }
              >
                ×
              </button>

            </div>


            <div className="contenido-variantes-admin">


              {/* ==================== LISTA ==================== */}

              <section className="lista-variantes-producto">

                <h3>
                  Variantes registradas
                </h3>


                {variantesProducto.length === 0 ? (

                  <div className="sin-variantes-admin">

                    Este producto todavía no tiene variantes.

                  </div>

                ) : (

                  variantesProducto.map(
                    (variante) => (

                      <article
                        key={
                          variante.id_variante
                        }
                        className="tarjeta-variante-admin"
                      >

                        <div>

                          <strong>
                            {variante.talla}
                          </strong>

                          <span>
                            {variante.color}
                          </span>

                        </div>


                        <div>

                          <small>
                            SKU
                          </small>

                          <strong>
                            {variante.sku}
                          </strong>

                        </div>


                        <div>

                          <small>
                            STOCK
                          </small>

                          <strong>
                            {variante.stock}
                          </strong>

                        </div>


                        <div>

                          <small>
                            ADICIONAL
                          </small>

                          <strong>
                            $
                            {Number(
                              variante.precio_adicional ||
                              0
                            ).toFixed(2)}
                          </strong>

                        </div>


                        <button
                          type="button"
                          onClick={() =>
                            prepararVarianteEdicion(
                              variante
                            )
                          }
                        >
                          EDITAR
                        </button>

                      </article>

                    )
                  )

                )}

              </section>


              {/* ==================== FORMULARIO ==================== */}

              <section className="formulario-variante-admin">

                <h3>
                  {varianteEditar
                    ? 'Editar variante'
                    : 'Nueva variante'}
                </h3>


                <form
                  onSubmit={
                    guardarVariante
                  }
                >

                  <label htmlFor="tallaVariante">
                    Talla / medida / opción
                  </label>

                  <input
                    id="tallaVariante"
                    type="text"
                    placeholder="Ej. M, 11 oz, Única"
                    value={talla}
                    onChange={(evento) =>
                      cambiarTalla(
                        evento.target.value
                      )
                    }
                    required
                  />


                  <label htmlFor="colorVariante">
                    Color
                  </label>

                  <input
                    id="colorVariante"
                    type="text"
                    placeholder="Ej. Negro, Blanco"
                    value={color}
                    onChange={(evento) =>
                      cambiarColor(
                        evento.target.value
                      )
                    }
                    required
                  />


                  <label htmlFor="skuVariante">
                    SKU
                  </label>

                  <input
                    id="skuVariante"
                    type="text"
                    placeholder="Ej. TAZ-001"
                    value={sku}
                    onChange={(evento) =>
                      cambiarSku(
                        evento.target.value
                      )
                    }
                    required
                  />


                  <label htmlFor="stockVariante">
                    Stock
                  </label>

                  <input
                    id="stockVariante"
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(evento) =>
                      cambiarStock(
                        evento.target.value
                      )
                    }
                    required
                  />


                  <label htmlFor="precioAdicionalVariante">
                    Precio adicional
                  </label>

                  <input
                    id="precioAdicionalVariante"
                    type="number"
                    min="0"
                    step="0.01"
                    value={
                      precioAdicional
                    }
                    onChange={(evento) =>
                      cambiarPrecioAdicional(
                        evento.target.value
                      )
                    }
                  />


                  <button
                    className="boton-guardar-variante"
                    type="submit"
                  >
                    {varianteEditar
                      ? 'GUARDAR CAMBIOS'
                      : 'AGREGAR VARIANTE'}
                  </button>


                  {varianteEditar && (

                    <button
                      type="button"
                      className="boton-cancelar-variante"
                      onClick={
                        limpiarFormularioVariante
                      }
                    >
                      CANCELAR EDICIÓN
                    </button>

                  )}

                </form>

              </section>

            </div>

          </section>

        </div>

      )}

    </div>

  )

}


export default ProductosAdmin