import { StrictMode } from 'react' // Importa StrictMode.

import {
  createRoot
} from 'react-dom/client' // Importa la función para iniciar React.

import App from './App.jsx' // Importa la aplicación principal.

import {
  ProveedorCarrito
} from './contexto/CarritoContexto.jsx' // Importa el carrito.

import {
  ProveedorTema
} from './contexto/TemaContexto.jsx' // Importa el modo claro y oscuro.

import {
  ProveedorSesion
} from './contexto/SesionContexto.jsx' // Importa el proveedor de sesión.

import './estilos/general.css' // Importa los estilos generales.

import './estilos/cliente.css' // Importa los estilos del cliente.

import './estilos/detalle-producto.css' // Importa los estilos del detalle.

import './estilos/sesion.css' // Importa los estilos de sesión.

import './estilos/administrador.css' // Importa los estilos del administrador.

import './estilos/tema.css' // Importa los estilos del modo oscuro.


createRoot(
  document.getElementById('root')
).render(

  <StrictMode>

    <ProveedorTema>

      <ProveedorSesion>

        <ProveedorCarrito>

          <App />

        </ProveedorCarrito>

      </ProveedorSesion>

    </ProveedorTema>

  </StrictMode>

)