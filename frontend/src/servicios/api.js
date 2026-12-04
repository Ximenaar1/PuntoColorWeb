const URL_API = 'http://localhost:3000/api'


/* =========================================================
   FUNCIÓN GENERAL PARA PETICIONES
   ========================================================= */

async function hacerPeticion(
  ruta,
  opciones = {}
) {

  const token = sessionStorage.getItem('tokenPuntoColor')
  const respuesta = await fetch(`${URL_API}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...opciones.headers
    }
  })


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


/* =========================================================
   ESTADÍSTICAS
   ========================================================= */

export async function obtenerEstadisticasAdmin(
  mes
) {

  return hacerPeticion(
    `/estadisticas?mes=${encodeURIComponent(mes)}`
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

// Catálogos de variantes textiles

export async function obtenerPublicos() {
  return hacerPeticion('/publicos')
}

export async function obtenerCortes() {
  return hacerPeticion('/cortes')
}

// Generación masiva de variantes

export async function agregarVariantesMasivas(datos) {
  return hacerPeticion('/variantes/masivas', {
    method: 'POST',
    body: JSON.stringify(datos)
  })
}


export async function descargarDiseno(id, nombre) {
  const token = sessionStorage.getItem('tokenPuntoColor')
  const res = await fetch(`${URL_API}/disenos/${id}`, {headers: {Authorization: `Bearer ${token || ''}`}})
  if (!res.ok) { const datos = await res.json().catch(()=>({})); throw new Error(datos.mensaje || 'No se pudo descargar el diseño.') }
  const url = URL.createObjectURL(await res.blob())
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre || 'diseno'
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(()=>URL.revokeObjectURL(url), 1000)
}
