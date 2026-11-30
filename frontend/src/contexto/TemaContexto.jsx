import { createContext, useContext, useEffect, useState } from 'react' // Importa herramientas para compartir el tema.

const TemaContexto = createContext() // Crea el contexto del tema.

export function ProveedorTema({ children }) { // Crea el proveedor del modo claro y oscuro.

  const [modoOscuro, cambiarModoOscuro] = useState(false) // Guarda si el modo oscuro está activado.

  useEffect(() => { // Se ejecuta cada vez que cambia el tema.

    if (modoOscuro) {

      document.body.classList.add('modo-oscuro') // Agrega la clase oscura al body.

    } else {

      document.body.classList.remove('modo-oscuro') // Quita la clase oscura.

    }

  }, [modoOscuro])

  function cambiarTema() { // Cambia entre modo claro y oscuro.

    cambiarModoOscuro(!modoOscuro)

  }

  return (

    <TemaContexto.Provider
      value={{
        modoOscuro,
        cambiarTema
      }}
    >

      {children}

    </TemaContexto.Provider>

  )

}

export function usarTema() { // Permite utilizar el tema desde cualquier componente.

  return useContext(TemaContexto)

}