import {
  useEffect,
  useState
} from 'react'

import Inicio from './componentes/cliente/Inicio.jsx'

import Catalogo from './componentes/cliente/Catalogo.jsx'

import DetalleProducto from './componentes/cliente/DetalleProducto.jsx'

import Personalizacion from './componentes/cliente/Personalizacion.jsx'

import Carrito from './componentes/cliente/Carrito.jsx'

import Entrega from './componentes/cliente/Entrega.jsx'

import ResumenCompra from './componentes/cliente/ResumenCompra.jsx'

import MisPedidos from './componentes/cliente/MisPedidos.jsx'

import InicioSesion from './componentes/sesion/InicioSesion.jsx'

import Registro from './componentes/sesion/Registro.jsx'

import PanelAdministrador from './componentes/administrador/PanelAdministrador.jsx'

import ProductosAdmin from './componentes/administrador/ProductosAdmin.jsx'

import CategoriasAdmin from './componentes/administrador/CategoriasAdmin.jsx'

import InventarioAdmin from './componentes/administrador/InventarioAdmin.jsx'

import PedidosAdmin from './componentes/administrador/PedidosAdmin.jsx'

import PagosAdmin from './componentes/administrador/PagosAdmin.jsx'

import ReportesAdmin from './componentes/administrador/ReportesAdmin.jsx'

import Pago from './componentes/cliente/Pago.jsx'

import UsuariosAdmin from './componentes/administrador/UsuariosAdmin.jsx'

import pedidosIniciales from './datos/pedidos.js'

import {
  obtenerCategorias,
  obtenerProductos,
  obtenerVariantes
} from './servicios/api.js'

import {
  usarSesion
} from './contexto/SesionContexto.jsx'


import PedidoInvitado from './componentes/cliente/PedidoInvitado.jsx'
import SeguimientoInvitado from './componentes/cliente/SeguimientoInvitado.jsx'

function App() {


  const [ventana, cambiarVentana] = useState(() => {
    try {
      const usuarioGuardado = JSON.parse(
        sessionStorage.getItem('usuarioPuntoColor') || 'null'
      )

      if (usuarioGuardado?.rol === 'Administrador') {
        return 'panelAdministrador'
      }
    } catch (error) {
      console.error('Error al recuperar la sesión:', error)
    }

    return 'inicio'
  })



  const {
    usuarioActivo,
    cerrarSesion
  } = usarSesion() // Obtiene la sesión global.


  const administradorActivo =
    usuarioActivo?.rol === 'Administrador'


  const [
    productoSeleccionado,
    cambiarProductoSeleccionado
  ] = useState(null)


  const [productos, cambiarProductos] =
    useState([])


  const [categorias, cambiarCategorias] =
    useState([])


  const [variantes, cambiarVariantes] =
    useState([])


  const [
    pedidosPago,
    cambiarPedidosPago
  ] = useState(

    pedidosIniciales.map((pedido) => ({

      ...pedido,

      metodoPago: pedido.pagado
        ? 'Transferencia'
        : '',

      fechaPago: pedido.pagado
        ? pedido.fecha
        : '',

      montoPagado: pedido.pagado
        ? pedido.total
        : 0

    }))

  )


  const [
    datosEntrega,
    cambiarDatosEntrega
  ] = useState({

    tipo: 'recoger',

    nombre: '',

    telefono: '',

    direccion: '',

    colonia: '',

    codigoPostal: '',

    ciudad: '',

    estado: '',

    referencias: ''

  })


  /*
    Id del pedido recién creado.
    Mis pedidos lo usa para abrir su detalle
    como confirmación, y luego lo limpia.
  */

  const [
    idPedidoNuevo,
    cambiarIdPedidoNuevo
  ] = useState(null)


  async function cargarCategorias() {

    try {

      const datos =
        await obtenerCategorias()

      cambiarCategorias(datos)

    } catch (error) {

      console.error(error)

    }

  }


  async function cargarProductos() {

    try {

      const datos =
        await obtenerProductos()

      cambiarProductos(datos)

    } catch (error) {

      console.error(error)

    }

  }


  async function cargarVariantes() {

    try {

      const datos =
        await obtenerVariantes()

      cambiarVariantes(datos)

    } catch (error) {

      console.error(error)

    }

  }


  useEffect(() => {

    cargarCategorias()

    cargarProductos()

    cargarVariantes()

  }, [])


  useEffect(() => {
  if (
    usuarioActivo &&
    (
      ventana === 'pedidoInvitado' ||
      ventana === 'seguimientoInvitado'
    )
  ) {
    cambiarVentana('inicio')
  }
}, [usuarioActivo, ventana])

  function cerrarSesionAdministrador() {

    cerrarSesion()

    cambiarVentana('inicio')

  }


  return (

    <>

      {ventana === 'inicio' && (

        <Inicio
          cambiarVentana={cambiarVentana}
        />

      )}


      {ventana === 'catalogo' && (

        <Catalogo
          cambiarVentana={cambiarVentana}
          productos={productos}
          variantes={variantes}
          cambiarProductoSeleccionado={
            cambiarProductoSeleccionado
          }
        />

      )}


      {ventana === 'detalleProducto' && (

        <DetalleProducto
          cambiarVentana={cambiarVentana}
          producto={productoSeleccionado}
          variantes={variantes}
        />

      )}


      {ventana === 'personalizacion' && (

        <Personalizacion
          cambiarVentana={cambiarVentana}
        />

      )}


      {ventana === 'carrito' && (

        <Carrito
          cambiarVentana={cambiarVentana}
        />

      )}


      {ventana === 'entrega' && (

        <Entrega
          cambiarVentana={cambiarVentana}
          cambiarDatosEntrega={
            cambiarDatosEntrega
          }
        />

      )}


      {ventana === 'resumenCompra' && (

        <ResumenCompra
          cambiarVentana={cambiarVentana}
          datosEntrega={datosEntrega}
          usuarioActivo={usuarioActivo}
          cargarVariantes={cargarVariantes}
        />

      )}


      {ventana === 'misPedidos' && (

        <MisPedidos
          cambiarVentana={cambiarVentana}
          usuarioActivo={usuarioActivo}
          idPedidoNuevo={idPedidoNuevo}
          limpiarPedidoNuevo={cambiarIdPedidoNuevo}
        />

      )}


      {ventana === 'inicioSesion' && (

        <InicioSesion
          cambiarVentana={cambiarVentana}
        />

      )}


      {ventana === 'registro' && (

        <Registro
          cambiarVentana={cambiarVentana}
        />

      )}


      {ventana === 'panelAdministrador' &&
        administradorActivo && (

        <PanelAdministrador
          cambiarVentana={cambiarVentana}
          cerrarSesion={
            cerrarSesionAdministrador
          }
        />

      )}


      {ventana === 'productosAdmin' &&
        administradorActivo && (

        <ProductosAdmin
          cambiarVentana={cambiarVentana}
          productos={productos}
          categorias={categorias}
          cargarProductos={cargarProductos}
          cargarVariantes={cargarVariantes}
          cerrarSesion={cerrarSesionAdministrador}
        />

      )}


      {ventana === 'categoriasAdmin' &&
        administradorActivo && (

        <CategoriasAdmin
          cambiarVentana={cambiarVentana}
          categorias={categorias}
          cargarCategorias={
            cargarCategorias
          }
          cargarProductos={
            cargarProductos
          }
          cerrarSesion={
            cerrarSesionAdministrador
          }
        />

      )}


      {ventana === 'inventarioAdmin' &&
        administradorActivo && (

        <InventarioAdmin
          cambiarVentana={cambiarVentana}
          variantes={variantes}
          cargarVariantes={
            cargarVariantes
          }
          cerrarSesion={
            cerrarSesionAdministrador
          }
        />

      )}


      {ventana === 'pedidosAdmin' &&
        administradorActivo && (

        <PedidosAdmin
          cambiarVentana={cambiarVentana}
          cerrarSesion={
            cerrarSesionAdministrador
          }
        />

      )}


      {ventana === 'pagosAdmin' &&
        administradorActivo && (

        <PagosAdmin
          cambiarVentana={cambiarVentana}
          cerrarSesion={cerrarSesionAdministrador}
        />

      )}


      {ventana === 'reportesAdmin' &&
        administradorActivo && (

        <ReportesAdmin
          cambiarVentana={cambiarVentana}
          cerrarSesion={cerrarSesionAdministrador}
        />

      )}


      {ventana === 'usuariosAdmin' &&
        administradorActivo && (

        <UsuariosAdmin
          cambiarVentana={cambiarVentana}
          cerrarSesion={
            cerrarSesionAdministrador
          }
          usuarioActivo={usuarioActivo}
        />

      )}


      {ventana === 'pago' && (
        <Pago
          cambiarVentana={cambiarVentana}
          datosEntrega={datosEntrega}
          cargarVariantes={cargarVariantes}
          mostrarPedidoNuevo={cambiarIdPedidoNuevo}
        />
      )}

      {/* Pedidos exclusivos para clientes invitados */}

        {ventana === 'pedidoInvitado' && !usuarioActivo && (
          <PedidoInvitado cambiarVentana={cambiarVentana} />
      )}

      {ventana === 'seguimientoInvitado' && !usuarioActivo && (
        <SeguimientoInvitado cambiarVentana={cambiarVentana} />
      )}

    </>

  )

}


export default App