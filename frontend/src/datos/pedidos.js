const pedidosIniciales = [ // Crea pedidos temporales para probar el sistema.

  {
    id: 1, // Identificador del pedido.
    folio: 'PC-0001', // Folio del pedido.
    cliente: 'Ana López', // Nombre del cliente.
    fecha: '20/11/2026', // Fecha del pedido.
    total: 2376, // Total del pedido.
    entrega: 'Recoger en local', // Tipo de entrega.
    pagado: true, // Indica si el pedido está pagado al 100%.
    estado: 'En producción' // Estado actual.
  },

  {
    id: 2,
    folio: 'PC-0002',
    cliente: 'Carlos Pérez',
    fecha: '21/11/2026',
    total: 980,
    entrega: 'Envío a domicilio',
    pagado: true,
    estado: 'Pagado'
  },

  {
    id: 3,
    folio: 'PC-0003',
    cliente: 'María García',
    fecha: '22/11/2026',
    total: 1850,
    entrega: 'Recoger en local',
    pagado: false,
    estado: 'Pendiente de pago'
  },

  {
    id: 4,
    folio: 'PC-0004',
    cliente: 'José Martínez',
    fecha: '23/11/2026',
    total: 3200,
    entrega: 'Envío a domicilio',
    pagado: true,
    estado: 'Listo'
  }

] // Termina la lista.

export default pedidosIniciales // Permite utilizar los pedidos desde App.jsx.