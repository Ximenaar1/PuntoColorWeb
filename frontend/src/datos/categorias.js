const categoriasIniciales = [ // Crea las categorías temporales del sistema.

  {
    id: 1, // Identificador temporal de la categoría.
    nombre: 'Playeras', // Nombre de la categoría.
    descripcion: 'Playeras personalizadas para negocios, equipos y eventos.',
    activa: true // Indica si la categoría se encuentra disponible.
  },

  {
    id: 2,
    nombre: 'Uniformes',
    descripcion: 'Prendas para uniformes empresariales y de trabajo.',
    activa: true
  },

  {
    id: 3,
    nombre: 'Termos',
    descripcion: 'Termos personalizados y grabados.',
    activa: true
  },

  {
    id: 4,
    nombre: 'Vasos',
    descripcion: 'Vasos personalizados para negocios y eventos.',
    activa: true
  },

  {
    id: 5,
    nombre: 'Promocionales',
    descripcion: 'Artículos promocionales personalizados.',
    activa: true
  }

] // Termina la lista de categorías.

export default categoriasIniciales // Permite utilizar las categorías desde App.jsx.