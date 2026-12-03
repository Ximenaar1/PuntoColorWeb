
/* ============================================
   SEGUIMIENTO DE PEDIDOS SIN CUENTA
   ============================================ */

import { useState } from 'react'
import Encabezado from '../comunes/Encabezado.jsx'
import {
  consultarPedidoInvitado
} from '../../servicios/api.js'

import '../../estilos/pedido-invitado.css'

function SeguimientoInvitado({ cambiarVentana }) {

  /* 1. Estados de consulta */

  const [codigo, setCodigo] = useState('')
  const [pedido, setPedido] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  /* 2. Consultar pedido mediante la API */

  async function consultar(evento) {
    evento.preventDefault()

    setError('')
    setPedido(null)
    setCargando(true)

    try {
      const resultado = await consultarPedidoInvitado(
        codigo.trim()
      )

      setPedido(resultado)

    } catch (error) {
      setError(error.message)

    } finally {
      setCargando(false)
    }
  }

  /* 3. Mostrar formulario y resultado */

  return (
    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />

      <main className="invitado-contenedor">

        <form
          className="invitado-tarjeta"
          onSubmit={consultar}
        >

          <h1>Seguimiento de pedido</h1>

          <p>
            Consulta el estado sin iniciar sesión.
          </p>

          <label>
            Código de seguimiento

            <input
              required
              value={codigo}
              onChange={e => setCodigo(e.target.value)}
              placeholder="PC-I-..."
            />
          </label>

          <button
            type="submit"
            disabled={cargando}
          >
            {cargando
              ? 'Consultando...'
              : 'Consultar estado'}
          </button>

          {error && (
            <p className="invitado-error">
              {error}
            </p>
          )}

          {pedido && (

            <section className="invitado-resultado">

              <h2>{pedido.folio}</h2>

              <p>
                <strong>Estado:</strong> {pedido.estado}
              </p>

              <p>
                <strong>Total:</strong> $
                {Number(pedido.total).toFixed(2)}
              </p>

              <p>
                <strong>Entrega:</strong> Recoger en el local
              </p>

            </section>
          )}

        </form>

      </main>
    </div>
  )
}

export default SeguimientoInvitado
