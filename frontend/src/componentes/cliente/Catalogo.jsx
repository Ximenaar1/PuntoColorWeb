import { imagenProducto } from '../../servicios/imagenesProductos.js'
import Encabezado from '../comunes/Encabezado.jsx'


function Catalogo({
  cambiarVentana,
  productos,
  variantes,
  cambiarProductoSeleccionado
}) {

  /* =========================================================
     PRODUCTOS ACTIVOS
     ========================================================= */

  /*
    Antes el catálogo exigía:
    - producto activo
    - Y que tuviera una variante

    Ahora únicamente exigimos que el producto esté activo.

    De esta manera, si el administrador crea un producto nuevo,
    aparecerá inmediatamente en el catálogo.
  */

  const productosActivos = productos.filter(
    (producto) =>
      Number(producto.activo) === 1
  )


  /* =========================================================
     OBTENER VARIANTES DEL PRODUCTO
     ========================================================= */

  function obtenerVariantesProducto(idProducto) {

    return variantes.filter(
      (variante) =>
        Number(variante.id_producto) ===
        Number(idProducto)
    )

  }


  /* =========================================================
     VER PRODUCTO
     ========================================================= */

  function verProducto(producto) {

    const variantesProducto =
      obtenerVariantesProducto(
        producto.id_producto
      )


    /*
      Si todavía no tiene variantes, el producto sí aparece
      en catálogo, pero todavía no puede comprarse.
    */

    if (variantesProducto.length === 0) {

      alert(
        'Este producto está disponible en el catálogo, pero todavía no tiene opciones configuradas.'
      )

      return

    }


    /*
      Guarda el producto elegido para enviarlo
      a la pantalla DetalleProducto.
    */

    cambiarProductoSeleccionado(
      producto
    )


    cambiarVentana(
      'detalleProducto'
    )

  }


  /* =========================================================
     FORMATEAR PRECIO
     ========================================================= */

  function formatearPrecio(precio) {

    return Number(
      precio || 0
    ).toLocaleString(
      'es-MX',
      {
        style: 'currency',
        currency: 'MXN'
      }
    )

  }


  return (

    <div className="pagina">

      <Encabezado
        cambiarVentana={
          cambiarVentana
        }
      />


      <main className="catalogo">


        {/* ==================== TÍTULO ==================== */}

        <section className="titulo-catalogo">

          <span>
            CATÁLOGO
          </span>

          <h1>
            Catálogo
          </h1>

          <p>
            Elige un producto y configura las opciones disponibles según tus necesidades.
          </p>

        </section>


        {/* ==================== SIN PRODUCTOS ==================== */}

        {productosActivos.length === 0 && (

          <section className="catalogo-vacio">

            <h2>
              No hay productos disponibles
            </h2>

            <p>
              Actualmente no existen productos activos en el catálogo.
            </p>

          </section>

        )}


        {/* ==================== PRODUCTOS ==================== */}

        {productosActivos.length > 0 && (

          <section className="productos-catalogo">

            {productosActivos.map(
              (producto) => {

                const variantesProducto =
                  obtenerVariantesProducto(
                    producto.id_producto
                  )


                const tieneVariantes =
                  variantesProducto.length > 0


                return (

                  <article
                    className="producto-catalogo"
                    key={
                      producto.id_producto
                    }
                  >


                    <img className="pc-foto-catalogo" src={imagenProducto(producto)} alt={`Referencia visual de ${producto.nombre}`} loading="lazy" />
                    {/* CATEGORÍA */}

                    <span className="categoria-producto">

                      {producto.categoria}

                    </span>


                    {/* NOMBRE */}

                    <h2>
                      {producto.nombre}
                    </h2>


                    {/* DESCRIPCIÓN */}

                    <p className="descripcion-producto">

                      {producto.descripcion ||
                        'Producto disponible en Punto Color.'}

                    </p>


                    {/* PRECIO */}

                    <div className="precio-producto">

                      <span>
                        DESDE
                      </span>

                      <strong>

                        {formatearPrecio(
                          producto.precio_base
                        )}

                      </strong>

                    </div>


                    {/* ESTADO DE CONFIGURACIÓN */}

                    {!tieneVariantes && (

                      <div
                        style={{
                          marginBottom: '15px',
                          padding: '10px 12px',
                          background: '#fff4dc',
                          borderRadius: '9px',
                          color: '#946200',
                          fontSize: '11px',
                          fontWeight: 'bold'
                        }}
                      >
                        OPCIONES PENDIENTES DE CONFIGURAR
                      </div>

                    )}


                    {/* BOTÓN */}

                    <button
                      type="button"
                      className={
                        tieneVariantes
                          ? ''
                          : 'boton-producto-agotado'
                      }
                      onClick={() =>
                        verProducto(
                          producto
                        )
                      }
                    >

                      {tieneVariantes
                        ? 'VER OPCIONES'
                        : 'CONSULTAR PRODUCTO'}

                    </button>

                  </article>

                )

              }
            )}

          </section>

        )}

      </main>

    </div>

  )

}


export default Catalogo
