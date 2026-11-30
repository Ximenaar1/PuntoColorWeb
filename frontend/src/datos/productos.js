const productosIniciales = [ // Crea los productos temporales del sistema.

  {
    id: 1, // Identificador temporal.
    nombre: 'Playera básica', // Nombre del producto.
    categoria: 'Playeras', // Categoría.
    precio: 165, // Precio base.
    activo: true // Indica si el producto está disponible.
  },

  {
    id: 2,
    nombre: 'Playera Polo',
    categoria: 'Playeras',
    precio: 230,
    activo: true
  },

  {
    id: 3,
    nombre: 'Camisa',
    categoria: 'Uniformes',
    precio: 280,
    activo: true
  },

  {
    id: 4,
    nombre: 'Termo',
    categoria: 'Termos',
    precio: 250,
    activo: true
  },

  {
    id: 5,
    nombre: 'Vaso',
    categoria: 'Vasos',
    precio: 120,
    activo: false
  }

] // Termina la lista de productos.

export default productosIniciales // Permite utilizar los productos desde App.jsx.