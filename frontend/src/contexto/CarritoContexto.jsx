import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react' // Importa herramientas de React.

import {
  usarSesion
} from './SesionContexto.jsx' // Importa la sesión para saber de quién es el carrito.


const CarritoContexto = createContext() // Crea el contexto del carrito.


/* ==================== OBTENER CARRITOS GUARDADOS ==================== */

function obtenerCarritosGuardados() { // Recupera los carritos guardados en el navegador.

  try {

    const guardados = localStorage.getItem(
      'carritosPuntoColor'
    )


    if (guardados) {

      return JSON.parse(guardados)

    }

  } catch (error) {

    console.error(
      'No fue posible recuperar los carritos:',
      error
    )

  }


  return {}

}


/* =========================================================
   PROVEEDOR DEL CARRITO
   ========================================================= */

export function ProveedorCarrito({
  children
}) {

  const {
    usuarioActivo
  } = usarSesion() // Obtiene el usuario que tiene la sesión abierta.


  const [carritos, cambiarCarritos] = useState(
    obtenerCarritosGuardados
  ) // Guarda todos los carritos separados por usuario.


  /* ==================== IDENTIFICAR CARRITO ==================== */

  const claveCarrito = usuarioActivo
    ? `usuario-${usuarioActivo.id_usuario}`
    : 'invitado'
  // Cada usuario tiene una clave distinta.


  const carrito =
    carritos[claveCarrito] || []
  // Obtiene únicamente el carrito de la sesión actual.


  /* ==================== GUARDAR EN EL NAVEGADOR ==================== */

  useEffect(() => {

    localStorage.setItem(
      'carritosPuntoColor',
      JSON.stringify(carritos)
    )

  }, [carritos])


  /* ==================== ACTUALIZAR CARRITO ACTUAL ==================== */

  function actualizarCarrito(nuevoCarrito) {

    cambiarCarritos((carritosAnteriores) => ({

      ...carritosAnteriores,

      [claveCarrito]: nuevoCarrito

    }))

  }


  /* ==================== AGREGAR PRODUCTO ==================== */

  function agregarAlCarrito(
    producto,
    cantidad = 1
  ) {

    const productoExistente = carrito.find(
      (item) =>
        item.id === producto.id
    )


    if (productoExistente) {

      const nuevaCantidad =
        productoExistente.cantidad +
        cantidad


      if (
        producto.stock &&
        nuevaCantidad > producto.stock
      ) {

        alert(
          `Solo hay ${producto.stock} piezas disponibles.`
        )

        return

      }


      const carritoActualizado = carrito.map(
        (item) =>

          item.id === producto.id
            ? {
                ...item,
                cantidad: nuevaCantidad
              }
            : item

      )


      actualizarCarrito(
        carritoActualizado
      )


      return

    }


    const carritoActualizado = [

      ...carrito,

      {
        ...producto,
        cantidad: cantidad
      }

    ]


    actualizarCarrito(
      carritoActualizado
    )

  }


  /* ==================== ELIMINAR PRODUCTO ==================== */

  function eliminarDelCarrito(id) {

    const carritoActualizado =
      carrito.filter(
        (producto) =>
          producto.id !== id
      )


    actualizarCarrito(
      carritoActualizado
    )

  }


  /* ==================== CAMBIAR CANTIDAD ==================== */

  function cambiarCantidad(
    id,
    cantidad
  ) {

    if (cantidad < 1) {

      return

    }


    const carritoActualizado =
      carrito.map((producto) => {

        if (producto.id !== id) {

          return producto

        }


        if (
          producto.stock &&
          cantidad > producto.stock
        ) {

          alert(
            `Solo hay ${producto.stock} piezas disponibles.`
          )

          return producto

        }


        return {

          ...producto,

          cantidad: cantidad

        }

      })


    actualizarCarrito(
      carritoActualizado
    )

  }


  /* ==================== VACIAR CARRITO ==================== */

  function vaciarCarrito() {

    actualizarCarrito([])

  }


  /* ==================== CANTIDAD TOTAL ==================== */

  const cantidadCarrito =
    carrito.reduce(

      (total, producto) =>
        total + producto.cantidad,

      0

    )


  /* ==================== PRECIO TOTAL ==================== */

  const totalCarrito =
    carrito.reduce(

      (total, producto) =>
        total +
        producto.precio *
        producto.cantidad,

      0

    )


  return (

    <CarritoContexto.Provider
      value={{

        carrito,

        agregarAlCarrito,

        eliminarDelCarrito,

        cambiarCantidad,

        vaciarCarrito,

        cantidadCarrito,

        totalCarrito

      }}
    >

      {children}

    </CarritoContexto.Provider>

  )

}


/* ==================== UTILIZAR CARRITO ==================== */

export function usarCarrito() {

  return useContext(
    CarritoContexto
  )

}