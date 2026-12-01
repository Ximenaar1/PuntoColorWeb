import {
  createContext,
  useContext,
  useState
} from 'react' // Importa herramientas para compartir la sesión.


const SesionContexto = createContext() // Crea el contexto de sesión.


function obtenerUsuarioGuardado() { // Busca si ya existe una sesión abierta.

  try {

    const usuarioGuardado =
      sessionStorage.getItem('usuarioPuntoColor')


    if (usuarioGuardado) {

      return JSON.parse(usuarioGuardado)

    }

  } catch (error) {

    console.error(
      'No fue posible recuperar la sesión:',
      error
    )

  }


  return null

}


export function ProveedorSesion({
  children
}) { // Comparte la sesión con toda la aplicación.

  const [usuarioActivo, cambiarUsuarioActivo] = useState(
    obtenerUsuarioGuardado
  )


  function abrirSesion(usuario, token) { // Guarda al usuario que inició sesión.

    if (token) sessionStorage.setItem('tokenPuntoColor', token)
    cambiarUsuarioActivo(usuario)


    sessionStorage.setItem(
      'usuarioPuntoColor',
      JSON.stringify(usuario)
    )

  }


  function cerrarSesion() { // Cierra la sesión actual.

    cambiarUsuarioActivo(null)


    sessionStorage.removeItem(
      'usuarioPuntoColor'
    )
    sessionStorage.removeItem('tokenPuntoColor')

  }


  return (

    <SesionContexto.Provider
      value={{
        usuarioActivo,
        abrirSesion,
        cerrarSesion
      }}
    >

      {children}

    </SesionContexto.Provider>

  )

}


export function usarSesion() { // Permite utilizar la sesión desde cualquier componente.

  return useContext(
    SesionContexto
  )

}   