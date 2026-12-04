const URL_API = 'http://localhost:3000/api'


/* =========================================================
   FUNCIÓN GENERAL PARA PETICIONES
   ========================================================= */


async function hacerPeticion(ruta, opciones = {}) {
  const token = sessionStorage.getItem('tokenPuntoColor')

  const {
    headers: encabezados = {},
    ...otrasOpciones
  } = opciones

  const respuesta = await fetch(`${URL_API}${ruta}`, {
    ...otrasOpciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...encabezados
    }
  })

  const datos = await respuesta.json()

  if (!respuesta.ok) {
    throw new Error(
      datos.mensaje || 'Ocurrió un error.'
    )
  }

  return datos
}
 {

  const respuesta = await fetch(
    `${URL_API}${ruta}`,
    {
      headers: {
        'Content-Type': 'application/json',
        ...opciones.headers
      },

      ...opciones
    }
  )


  const datos =
    await respuesta.json()


  if (!respuesta.ok) {

    throw new Error(
      datos.mensaje ||
      'Ocurrió un error.'
    )

  }


  return datos

}


/* =========================================================
   USUARIOS Y SESIÓN
   ========================================================= */

export async function registrarUsuario(
  usuario
) {

  return hacerPeticion(
    '/registro',
    {
      method: 'POST',
      body: JSON.stringify(usuario)
    }
  )

}


export async function iniciarSesion(
  datos
) {

  return hacerPeticion(
    '/iniciar-sesion',
    {
      method: 'POST',
      body: JSON.stringify(datos)
    }
  )

}


export async function obtenerUsuarios() {

  return hacerPeticion(
    '/usuarios'
  )

}


export async function crearUsuario(
  datos
) {

  return hacerPeticion(
    '/usuarios',
    {
      method: 'POST',
      body: JSON.stringify(datos)
    }
  )

}


export async function obtenerRoles() {

  return hacerPeticion(
    '/roles'
  )

}


export async function editarUsuario(
  idUsuario,
  datos
) {

  return hacerPeticion(
    `/usuarios/${idUsuario}`,
    {
      method: 'PUT',
      body: JSON.stringify(datos)
    }
  )

}


export async function cambiarEstadoUsuario(
  idUsuario,
  activo
) {

  return hacerPeticion(
    `/usuarios/${idUsuario}/estado`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        activo
      })
    }
  )

}


/* =========================================================
   CATEGORÍAS
   ========================================================= */

export async function obtenerCategorias() {

  return hacerPeticion(
    '/categorias'
  )

}


export async function agregarCategoria(
  datos
) {

  return hacerPeticion(
    '/categorias',
    {
      method: 'POST',
      body: JSON.stringify(datos)
    }
  )

}


export async function editarCategoria(
  idCategoria,
  datos
) {

  return hacerPeticion(
    `/categorias/${idCategoria}`,
    {
      method: 'PUT',
      body: JSON.stringify(datos)
    }
  )

}


export async function eliminarCategoria(
  idCategoria
) {

  return hacerPeticion(
    `/categorias/${idCategoria}`,
    {
      method: 'DELETE'
    }
  )

}


/* =========================================================
   PRODUCTOS
   ========================================================= */

export async function obtenerProductos() {

  return hacerPeticion(
    '/productos'
  )

}


export async function agregarProducto(
  datos
) {

  return hacerPeticion(
    '/productos',
    {
      method: 'POST',
      body: JSON.stringify(datos)
    }
  )

}


export async function editarProducto(
  idProducto,
  datos
) {

  return hacerPeticion(
    `/productos/${idProducto}`,
    {
      method: 'PUT',
      body: JSON.stringify(datos)
    }
  )

}


export async function cambiarEstadoProducto(
  idProducto,
  activo
) {

  return hacerPeticion(
    `/productos/${idProducto}/estado`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        activo
      })
    }
  )

}


/* =========================================================
   VARIANTES
   ========================================================= */

export async function obtenerVariantes() {

  return hacerPeticion(
    '/variantes'
  )

}


/* CREA UNA NUEVA VARIANTE */

export async function agregarVariante(
  datos
) {

  return hacerPeticion(
    '/variantes',
    {
      method: 'POST',
      body: JSON.stringify(datos)
    }
  )

}


/* EDITA UNA VARIANTE EXISTENTE */

export async function editarVariante(
  idVariante,
  datos
) {

  return hacerPeticion(
    `/variantes/${idVariante}`,
    {
      method: 'PUT',
      body: JSON.stringify(datos)
    }
  )

}


/* MODIFICA ÚNICAMENTE EL STOCK */

export async function actualizarStockVariante(
  idVariante,
  stock
) {

  return hacerPeticion(
    `/variantes/${idVariante}/stock`,
    {
      method: 'PATCH',
      body: JSON.stringify({
        stock
      })
    }
  )

}


/* =========================================================
   TALLAS / MEDIDAS
   ========================================================= */

export async function obtenerTallas() {

  return hacerPeticion(
    '/tallas'
  )

}


/* =========================================================
   COLORES
   ========================================================= */

export async function obtenerColores() {

  return hacerPeticion(
    '/colores'
  )

}


/* =========================================================
   PEDIDOS
   ========================================================= */

export async function crearPedido(
  datos
) {

  return hacerPeticion(
    '/pedidos',
    {
      method: 'POST',
      body: JSON.stringify(datos)
    }
  )

}


export async function obtenerPedidosUsuario(
  idUsuario
) {

  return hacerPeticion(
    `/pedidos/usuario/${idUsuario}`
  )

}


export async function obtenerPedidosAdmin() {

  return hacerPeticion(
    '/pedidos'
  )

}


/* =========================================================
   DETALLE DEL PEDIDO
   ========================================================= */

export async function obtenerDetallePedido(
  idPedido
) {

  return hacerPeticion(
    `/pedidos/${idPedido}/detalle`
  )

}

/* Diseños privados: consultar y descargar solo con token de administrador. */
export async function obtenerDisenosPedidoAdmin(idPedido) {
  const token = sessionStorage.getItem('tokenPuntoColor')
  if (!token) throw new Error('Vuelve a iniciar sesión como administrador.')
  const respuesta = await fetch(`${URL_API}/admin/pedidos/${idPedido}/disenos`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw new Error(datos.mensaje || 'No se pudieron cargar los diseños.')
  return datos
}

export async function obtenerArchivoDisenoAdmin(idPedido, idDiseno) {
  const token = sessionStorage.getItem('tokenPuntoColor')
  if (!token) throw new Error('Vuelve a iniciar sesión como administrador.')
  const respuesta = await fetch(`${URL_API}/admin/pedidos/${idPedido}/disenos/${idDiseno}/archivo`, {
    headers: { Authorization: `Bearer ${token}` }
  })
  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => ({}))
    throw new Error(datos.mensaje || 'No se pudo abrir el archivo.')
  }
  return respuesta.blob()
}

/* =========================================================
   PAGOS
   ========================================================= */

export async function obtenerPagosAdmin() {

  return hacerPeticion(
    '/pagos'
  )

}


export async function obtenerMetodosPago() {

  return hacerPeticion(
    '/metodos-pago'
  )

}


export async function registrarPagoAdmin(
  datos
) {

  return hacerPeticion(
    '/pagos',
    {
      method: 'POST',

      body:
        JSON.stringify(
          datos
        )
    }
  )

}

export async function cambiarEstadoPedido(
  idPedido,
  estado
) {

  return hacerPeticion(
    `/pedidos/${idPedido}/estado`,
    {
      method: 'PATCH',

      body:
        JSON.stringify({
          estado: estado
        })
    }
  )

}

// Invitados: usar FormData sin fijar manualmente Content-Type.
export async function crearPedidoInvitado(formulario) {
  const respuesta = await fetch(`${URL_API}/invitados/pedidos`, {
    method: 'POST', body: formulario
  })
  const datos = await respuesta.json().catch(() => ({}))
  if (!respuesta.ok) throw new Error(datos.mensaje || 'Error al crear el pedido de invitado.')
  return datos
}

export async function consultarPedidoInvitado(codigo) {
  return hacerPeticion('/invitados/seguimiento', {
    method: 'POST', body: JSON.stringify({ codigo })
  })
}


// Pedidos personalizados de clientes registrados (requiere sesión firmada).
export async function crearPedidoPersonalizadoRegistrado(datos) {
  return peticionRegistrado('/registrados/personalizados', datos)
}

export async function cargarDisenosRegistrado(idPedido, idDetalle, datos) {
  return peticionRegistrado(`/registrados/personalizados/${idPedido}/${idDetalle}/disenos`, datos)
}

async function peticionRegistrado(ruta, datos) {
  const token = sessionStorage.getItem('tokenPuntoColor')
  if (!token) throw new Error('Vuelve a iniciar sesión para realizar el pedido.')
  const archivo = datos instanceof FormData
  const res = await fetch(`${URL_API}${ruta}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, ...(!archivo && { 'Content-Type': 'application/json' }) },
    body: archivo ? datos : JSON.stringify(datos)
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.mensaje || 'Error al guardar el pedido.')
  return json
}

