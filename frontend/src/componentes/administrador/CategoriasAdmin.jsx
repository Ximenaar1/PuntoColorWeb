import { useState } from 'react'

import MenuAdministrador from './MenuAdministrador.jsx'

import {
  agregarCategoria,
  editarCategoria,
  eliminarCategoria
} from '../../servicios/api.js'


function CategoriasAdmin({
  cambiarVentana,
  categorias,
  cargarCategorias,
  cargarProductos,
  cerrarSesion
}) {

  const [buscar, cambiarBuscar] = useState('')

  const [
    categoriaEditar,
    cambiarCategoriaEditar
  ] = useState(null)

  const [nombre, cambiarNombre] = useState('')

  const [
    descripcion,
    cambiarDescripcion
  ] = useState('')


  const categoriasFiltradas =
    categorias.filter((categoria) =>

      categoria.nombre
        .toLowerCase()
        .includes(
          buscar.toLowerCase()
        )

    )


  function limpiarFormulario() {

    cambiarCategoriaEditar(null)

    cambiarNombre('')

    cambiarDescripcion('')

  }


  function prepararEdicion(categoria) {

    cambiarCategoriaEditar(categoria)

    cambiarNombre(categoria.nombre)

    cambiarDescripcion(
      categoria.descripcion || ''
    )

  }


  async function guardarCategoria(evento) {

    evento.preventDefault()


    try {

      const datos = {

        nombre: nombre,

        descripcion: descripcion

      }


      if (categoriaEditar) {

        await editarCategoria(
          categoriaEditar.id_categoria,
          datos
        )

        alert(
          'Categoría actualizada correctamente.'
        )

      } else {

        await agregarCategoria(datos)

        alert(
          'Categoría agregada correctamente.'
        )

      }


      limpiarFormulario()

      await cargarCategorias()

      await cargarProductos()

    } catch (error) {

      alert(error.message)

    }

  }


  async function borrarCategoria(categoria) {

    const confirmar =
      window.confirm(
        `¿Deseas eliminar la categoría "${categoria.nombre}"?`
      )


    if (!confirmar) {

      return

    }


    try {

      await eliminarCategoria(
        categoria.id_categoria
      )

      alert(
        'Categoría eliminada correctamente.'
      )

      await cargarCategorias()

    } catch (error) {

      alert(error.message)

    }

  }


  return (

    <div className="administrador">

      <MenuAdministrador
        cambiarVentana={cambiarVentana}
        cerrarSesion={cerrarSesion}
      />


      <main className="contenido-administrador">

        <section className="encabezado-admin">

          <span>
            ADMINISTRACIÓN
          </span>

          <h1>
            Categorías
          </h1>

          <p>
            Las categorías mostradas aquí se encuentran guardadas en MySQL.
          </p>

        </section>


        <div className="categorias-admin-contenido">

          <section className="lista-categorias-admin">

            <div className="buscador-admin">

              <input
                type="text"
                placeholder="Buscar categoría..."
                value={buscar}
                onChange={(evento) =>
                  cambiarBuscar(
                    evento.target.value
                  )
                }
              />

            </div>


            <div className="tabla-categorias-admin">

              <div className="fila-categoria-admin encabezado-categorias-admin">

                <span>
                  CATEGORÍA
                </span>

                <span>
                  DESCRIPCIÓN
                </span>

                <span>
                  ACCIONES
                </span>

              </div>


              {categoriasFiltradas.map(
                (categoria) => (

                  <div
                    className="fila-categoria-admin"
                    key={
                      categoria.id_categoria
                    }
                  >

                    <strong>
                      {categoria.nombre}
                    </strong>


                    <span>
                      {categoria.descripcion ||
                        'Sin descripción'}
                    </span>


                    <div className="acciones-producto-admin">

                      <button
                        type="button"
                        onClick={() =>
                          prepararEdicion(
                            categoria
                          )
                        }
                      >
                        EDITAR
                      </button>


                      <button
                        type="button"
                        onClick={() =>
                          borrarCategoria(
                            categoria
                          )
                        }
                      >
                        ELIMINAR
                      </button>

                    </div>

                  </div>

                )
              )}

            </div>

          </section>


          <section className="formulario-producto-admin">

            <h2>
              {categoriaEditar
                ? 'Editar categoría'
                : 'Nueva categoría'}
            </h2>


            <form onSubmit={guardarCategoria}>

              <label htmlFor="nombreCategoria">
                Nombre
              </label>

              <input
                id="nombreCategoria"
                type="text"
                value={nombre}
                onChange={(evento) =>
                  cambiarNombre(
                    evento.target.value
                  )
                }
                required
              />


              <label htmlFor="descripcionCategoria">
                Descripción
              </label>

              <textarea
                id="descripcionCategoria"
                value={descripcion}
                onChange={(evento) =>
                  cambiarDescripcion(
                    evento.target.value
                  )
                }
              />


              <button
                className="boton-guardar-admin"
                type="submit"
              >
                {categoriaEditar
                  ? 'GUARDAR CAMBIOS'
                  : 'AGREGAR CATEGORÍA'}
              </button>


              {categoriaEditar && (

                <button
                  className="boton-cancelar-admin"
                  type="button"
                  onClick={limpiarFormulario}
                >
                  CANCELAR
                </button>

              )}

            </form>

          </section>

        </div>

      </main>

    </div>

  )

}


export default CategoriasAdmin