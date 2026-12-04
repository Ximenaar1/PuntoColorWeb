/* ============================================
   PUNTO COLOR - PEDIDO COMO INVITADO
   ============================================ */

import { useEffect, useState } from 'react'
import Encabezado from '../comunes/Encabezado.jsx'
import VistaPreviaDiseno from './VistaPreviaDiseno.jsx'
import {
  obtenerVariantes,
  crearPedidoInvitado
} from '../../servicios/api.js'

import '../../estilos/pedido-invitado.css'

/* Crear una playera vacía */

const nuevaPlayera = () => ({
  id_variante: '',
  frente: null,
  espalda: null
})

function PedidoInvitado({ cambiarVentana }) {

  /* ============================================
     1. ESTADOS DEL FORMULARIO
     ============================================ */

  const [variantes, setVariantes] = useState([])
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [metodo, setMetodo] = useState('Efectivo')

  const [playeras, setPlayeras] = useState([
    nuevaPlayera()
  ])

  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')
  const [confirmacion, setConfirmacion] = useState(null)

  /* ============================================
     2. CARGAR PLAYERAS DESDE MYSQL
     ============================================ */

  useEffect(() => {
    let activo = true

    obtenerVariantes()
      .then(datos => {
        if (!activo) return

        setVariantes(
          datos.filter(v =>
            Number(v.stock) > 0 &&
            /playera/i.test(v.producto || '')
          )
        )
      })
      .catch(error => {
        if (activo) setError(error.message)
      })

    return () => {
      activo = false
    }
  }, [])

  /* ============================================
     3. CAMBIAR DATOS DE UNA PLAYERA
     ============================================ */

  function modificarPlayera(indice, campo, valor) {
    setPlayeras(actuales =>
      actuales.map((playera, i) =>
        i === indice
          ? { ...playera, [campo]: valor }
          : playera
      )
    )
  }

  /* ============================================
     4. AGREGAR UNA SEGUNDA PLAYERA
     ============================================ */

  function agregarPlayera() {
    if (playeras.length < 2) {
      setPlayeras(actuales => [
        ...actuales,
        nuevaPlayera()
      ])
    }
  }

  /* ============================================
     5. ENVIAR PEDIDO AL BACKEND
     ============================================ */

  async function registrarPedido(evento) {
    evento.preventDefault()
    setError('')

    if (!/^\d{10}$/.test(telefono)) {
      setError('Escribe un teléfono mexicano de 10 dígitos.')
      return
    }

    if (playeras.some(p => !p.id_variante)) {
      setError('Selecciona las playeras')
      return
    }

    const MAX_IMAGEN = 50 * 1024 * 1024
    const TIPOS_VALIDOS = [
      'image/png',
      'image/jpeg',
      'image/webp'
    ]

    for (const playera of playeras) {
      for (const archivo of [playera.frente, playera.espalda]) {
        if (!archivo) continue

        if (
          archivo.size > MAX_IMAGEN ||
          !TIPOS_VALIDOS.includes(archivo.type)
        ) {
          setError(
            'Las imágenes deben ser PNG, JPG o WEBP y pesar máximo 50 MB cada una.'
          )
          return
        }
      }
    }


    const formulario = new FormData()

    formulario.append('datos', JSON.stringify({
      nombre,
      telefono,
      metodo,
      items: playeras.map(p => ({
        id_variante: Number(p.id_variante),
        cantidad: 1
      }))
    }))

    /* Adjuntar imágenes del frente y espalda */

    playeras.forEach((playera, indice) => {
      if (playera.frente) {
        formulario.append(
          `frente_${indice}`,
          playera.frente
        )
      }

      if (playera.espalda) {
        formulario.append(
          `espalda_${indice}`,
          playera.espalda
        )
      }
    })

    setGuardando(true)

    try {
      const resultado = await crearPedidoInvitado(
        formulario
      )

      setConfirmacion(resultado)

    } catch (error) {
      setError(error.message)

    } finally {
      setGuardando(false)
    }
  }

  /* ============================================
     6. INTERFAZ VISUAL
     ============================================ */

  return (
    <div className="pagina">

      <Encabezado cambiarVentana={cambiarVentana} />

      <main className="invitado-contenedor">

        {confirmacion ? (

          /* PEDIDO CONFIRMADO */

          <section className="invitado-tarjeta">

            <h1>Pedido registrado correctamente</h1>

            <p>
              Folio: <strong>{confirmacion.folio}</strong>
            </p>

            <p>Estado: {confirmacion.estado}</p>

            <p>
              Total: $
              {Number(confirmacion.total).toFixed(2)}
            </p>

            <p>
              Pago: {confirmacion.metodo}. Pago presencial antes de producción.
            </p>

            <label>Código de seguimiento</label>

            <output className="invitado-codigo">
              {confirmacion.codigo_seguimiento}
            </output>

            <button
              type="button"
              onClick={() =>
                navigator.clipboard?.writeText(
                  confirmacion.codigo_seguimiento
                )
              }
            >
              Copiar código
            </button>

            <p>
              Guarda este código para consultar
              el estado de tu pedido.
            </p>

            <button
              type="button"
              onClick={() =>
                cambiarVentana('seguimientoInvitado')
              }
            >
              Consultar mi pedido
            </button>

          </section>

        ) : (

          /* FORMULARIO DE COMPRA */

          <form
            className="invitado-tarjeta"
            onSubmit={registrarPedido}
          >

            <h1>Comprar como invitado</h1>

            <div className="invitado-aviso">
              <p>
                Como invitado puedes pedir hasta 2 playeras.
                Para sudaderas, hoodies o gorras, regístrate.
              </p>
              <button
                type="button"
                onClick={() => cambiarVentana('registro')}
              >
                Registrarme
              </button>
            </div>

            <p>
              Máximo dos playeras personalizadas.
              Únicamente entrega en el local.
            </p>

            <label>
              Nombre del cliente

              <input
                required
                minLength={2}
                maxLength={120}
                value={nombre}
                onChange={e => setNombre(e.target.value)}
              />
            </label>

            <label>
              Teléfono

              <input
                required
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                minLength={10}
                maxLength={10}
                pattern="[0-9]{10}"
                title="Escribe 10 dígitos"
                value={telefono}
                onChange={e => setTelefono(e.target.value.replace(/\D/g, '').slice(0, 10))}
              />
            </label>

            {/* PLAYERAS SELECCIONADAS */}

            {playeras.map((playera, indice) => (

              <fieldset
                key={indice}
                className="invitado-item"
              >

                <legend>
                  Playera {indice + 1}
                </legend>

                <label>
                  Modelo, público, corte, talla y color

                  <select
                    required
                    value={playera.id_variante}
                    onChange={e =>
                      modificarPlayera(
                        indice,
                        'id_variante',
                        e.target.value
                      )
                    }
                  >

                    <option value="">
                      Selecciona una playera
                    </option>

                    {variantes.map(v => (

                      <option
                        key={v.id_variante}
                        value={v.id_variante}
                      >
                        {v.producto} / {v.publico || 'Adulto'} / {v.corte || 'Unisex'} - {v.talla} -
                        {v.color} - $
                        {Number(v.precio_base) +
                          Number(v.precio_adicional || 0)}
                      </option>

                    ))}

                  </select>
                </label>

                <label>
                  Imagen grande al frente

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={e =>
                      modificarPlayera(
                        indice,
                        'frente',
                        e.target.files?.[0] || null
                      )
                    }
                  />
                </label>

                <label>
                  Imagen grande en la espalda

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={e =>
                      modificarPlayera(
                        indice,
                        'espalda',
                        e.target.files?.[0] || null
                      )
                    }
                  />
                </label>

                <small>
                  Máximo 50 MB por imagen.
                  Formatos PNG, JPG y WEBP.
                </small>

                <VistaPreviaDiseno
                  variante={variantes.find(v => Number(v.id_variante) === Number(playera.id_variante))}
                  frente={playera.frente}
                  espalda={playera.espalda}
                />

                {playeras.length === 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      setPlayeras(actuales =>
                        actuales.filter(
                          (_, i) => i !== indice
                        )
                      )
                    }
                  >
                    Quitar playera
                  </button>
                )}

              </fieldset>
            ))}

            {playeras.length < 2 && (
              <button
                type="button"
                onClick={agregarPlayera}
              >
                + Agregar segunda playera
              </button>
            )}

            {/* FORMA DE PAGO */}

            <label>
              Método de pago presencial

              <select
                value={metodo}
                onChange={e => setMetodo(e.target.value)}
              >
                <option>Efectivo</option>
                <option>Tarjeta</option>
              </select>
            </label>

            <p>
              El pago completo se realizará en el local antes de iniciar la producción.
              No se cobran tarjetas por internet.
            </p>

            <div aria-live="polite">
              <h2>Resumen del pedido</h2>
              <p>Entrega: recoger en el local.</p>
              <p>Total estimado: <strong>${playeras.reduce((total, p) => {
                const v = variantes.find(v => Number(v.id_variante) === Number(p.id_variante))
                return total + (v ? Number(v.precio_base) + Number(v.precio_adicional || 0) : 0)
              }, 0).toFixed(2)}</strong></p>
              <p>El servidor confirma el precio al registrar el pedido.</p>
            </div>

            {error && (
              <p className="invitado-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={guardando}
            >
              {guardando
                ? 'Registrando pedido...'
                : 'Confirmar pedido'}
            </button>

          </form>
        )}

      </main>
    </div>
  )
}

export default PedidoInvitado
