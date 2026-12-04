/* Personalización web para clientes registrados: productos ilimitados, dos diseños por renglón. */
import { useEffect, useState } from 'react'
import { usarSesion } from '../../contexto/SesionContexto.jsx'
import { obtenerVariantes, crearPedidoPersonalizadoRegistrado, cargarDisenosRegistrado } from '../../servicios/api.js'
import VistaPreviaDiseno from './VistaPreviaDiseno.jsx'
import { soloLlevaFrente, MENSAJE_SOLO_FRENTE } from '../../servicios/imagenesProductos.js'
import '../../estilos/pedido-invitado.css'

const nuevo = () => ({ clave: crypto.randomUUID(), id_variante: '', cantidad: 1, frente: null, espalda: null })

export default function PersonalizacionWeb({ cambiarVentana }) {
  const { usuarioActivo } = usarSesion()
  const [variantes, setVariantes] = useState([])
  const [items, setItems] = useState([nuevo()])
  const [metodo, setMetodo] = useState('Efectivo')
  const [observaciones, setObservaciones] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')
  const [final, setFinal] = useState(null)

  useEffect(() => {
    let vivo = true
    obtenerVariantes().then(data => { if (vivo) setVariantes(data.filter(v => Number(v.stock) > 0)) })
      .catch(e => { if (vivo) setError(e.message) })
    return () => { vivo = false }
  }, [])

  const totalEstimado = items.reduce((total, item) => {
    const v = variantes.find(v => Number(v.id_variante) === Number(item.id_variante))
    const cantidad = Number(item.cantidad)
    return total + (v && Number.isSafeInteger(cantidad) && cantidad > 0
      ? cantidad * (Number(v.precio_base) + Number(v.precio_adicional || 0)) : 0)
  }, 0)

  const buscarVariante = id => variantes.find(v => Number(v.id_variante) === Number(id))

  function cambiar(clave, campo, valor) {
    setItems(lista => lista.map(i => {
      if (i.clave !== clave) return i
      const actualizado = { ...i, [campo]: valor }
      // Productos que solo llevan diseño al frente: se descarta la espalda elegida antes.
      if (campo === 'id_variante' && soloLlevaFrente(buscarVariante(valor))) actualizado.espalda = null
      return actualizado
    }))
  }

  async function enviar(e) {
    e.preventDefault()
    if (cargando || final) return
    setError('')
    if (!usuarioActivo) return setError('Inicia sesión para solicitar productos personalizados desde la web.')
    if (items.some(i => !i.id_variante || !Number.isInteger(Number(i.cantidad)) || Number(i.cantidad) <= 0)) {
      return setError('Selecciona una variante y una cantidad válida en cada producto.')
    }
    if (items.some(i => i.espalda && soloLlevaFrente(buscarVariante(i.id_variante)))) {
      return setError(MENSAJE_SOLO_FRENTE)
    }
    const cantidades = new Map()
    for (const item of items) {
      const id = Number(item.id_variante)
      const v = variantes.find(v => Number(v.id_variante) === id)
      const acumulado = (cantidades.get(id) || 0) + Number(item.cantidad)
      if (!v || acumulado > Number(v.stock)) return setError('La cantidad solicitada supera el stock disponible.')
      cantidades.set(id, acumulado)
      for (const archivo of [item.frente, item.espalda]) {
        if (
          archivo &&
          (
            archivo.size > 50 * 1024 * 1024 ||
            !['image/png', 'image/jpeg', 'image/webp'].includes(archivo.type)
          )
        ) {
          return setError(
            'Utiliza imágenes PNG, JPG o WEBP de máximo 50 MB.'
          )
        }
      }

    }
    setCargando(true)
    try {
      const pedido = await crearPedidoPersonalizadoRegistrado({
        items: items.map(i => ({ id_variante: Number(i.id_variante), cantidad: Number(i.cantidad) })),
        metodo, observaciones
      })
      // Pedido guardado: conservalo aunque alguna imagen no pudiera cargarse.
      setFinal({ ...pedido, pendientes: [] })
      const pendientes = []
      for (const detalle of pedido.detalles) {
        const item = items[detalle.indice]
        if (!item?.frente && !item?.espalda) continue
        const fd = new FormData()
        if (item.frente) fd.append('frente', item.frente)
        if (item.espalda) fd.append('espalda', item.espalda)
        try {
          await cargarDisenosRegistrado(pedido.id_pedido, detalle.id_detalle, fd)
        } catch (err) {
          pendientes.push({ indice: detalle.indice, id_detalle: detalle.id_detalle, mensaje: err.message })
        }
      }
      setFinal({ ...pedido, pendientes })
    } catch (err) {
      setError(err.message)
    } finally { setCargando(false) }
  }

  async function reintentar() {
    if (!final?.pendientes?.length || cargando) return
    setCargando(true)
    const fallos = []
    for (const pendiente of final.pendientes) {
      const item = items[pendiente.indice]
      const fd = new FormData()
      if (item?.frente) fd.append('frente', item.frente)
      if (item?.espalda) fd.append('espalda', item.espalda)
      try {
        await cargarDisenosRegistrado(final.id_pedido, pendiente.id_detalle, fd)
      } catch (error) {
        fallos.push({ ...pendiente, mensaje: error.message })
      }
    }
    setFinal(anterior => ({ ...anterior, pendientes: fallos }))
    setCargando(false)
  }

  return (
    <section className="invitado-contenedor" style={{ padding: '0 0 32px', maxWidth: '100%' }}>
      <div className="invitado-tarjeta">
        <h1>Personaliza y envía tus diseños aquí</h1>
        <p>Elige productos, tallas y colores, agrega la cantidad que necesites y sube tus imágenes. WhatsApp es opcional.</p>
        {!usuarioActivo ? (
          <>
            <p>Para utilizar este formulario debes iniciar sesión con tu cuenta.</p>
            <button type="button" onClick={() => cambiarVentana('inicioSesion')}>Iniciar sesión</button>
          </>
        ) : final ? (
          <>
            <h2>Pedido registrado</h2>
            <p>Folio: <strong>{final.folio}</strong></p>
            <p>Total: <strong>${Number(final.total).toFixed(2)}</strong></p>
            <p>Estado: {final.estado}. Confirma tu pago en el local antes de iniciar la producción.</p>
            {final.pendientes.length > 0 && (
              <div role="alert" className="invitado-error">
                <p>El pedido quedó registrado, pero algunas imágenes no pudieron guardarse:</p>
                {final.pendientes.map((p, i) => <p key={i}>Producto {p.indice + 1}: {p.mensaje}</p>)}
                <button type="button" onClick={reintentar} disabled={cargando}>Reintentar imágenes pendientes</button>
                <p>Conserva tu folio y comunícate con la tienda para completar esas imágenes.</p>
              </div>
            )}
            <button type="button" onClick={() => cambiarVentana('misPedidos')}>Ver mis pedidos</button>
          </>
        ) : (
          <form onSubmit={enviar} style={{ display: 'grid', gap: 18 }}>
            {items.map((item, indice) => (
              <fieldset className="invitado-item" key={item.clave}>
                <legend>Producto {indice + 1}</legend>
                <label>Producto, público, corte, talla y color
                  <select required value={item.id_variante} onChange={e => cambiar(item.clave, 'id_variante', e.target.value)}>
                    <option value="">Selecciona un producto</option>
                    {variantes.map(v => <option key={v.id_variante} value={v.id_variante}>
                      {v.producto} / {v.publico || 'Adulto'} / {v.corte || 'Unisex'} — {v.talla} — {v.color} — ${Number(v.precio_base) + Number(v.precio_adicional || 0)} (stock: {v.stock})
                    </option>)}
                  </select>
                </label>
                <label>Cantidad
                  <input type="number" min="1" step="1" required value={item.cantidad}
                    onChange={e => cambiar(item.clave, 'cantidad', e.target.value)} />
                </label>
                <label>Imagen frontal (opcional, máximo 50 MB)
                  <input type="file" accept="image/png,image/jpeg,image/webp"
                    onChange={e => cambiar(item.clave, 'frente', e.target.files?.[0] || null)} />
                </label>
                {soloLlevaFrente(buscarVariante(item.id_variante)) ? (
                  <small>{MENSAJE_SOLO_FRENTE}</small>
                ) : (
                  <label>Imagen posterior (opcional, máximo 50 MB)
                    <input type="file" accept="image/png,image/jpeg,image/webp"
                      onChange={e => cambiar(item.clave, 'espalda', e.target.files?.[0] || null)} />
                  </label>
                )}
                <VistaPreviaDiseno
                  variante={buscarVariante(item.id_variante)}
                  frente={item.frente}
                  espalda={item.espalda}
                />
                {items.length > 1 && <button type="button" onClick={() => setItems(lista => lista.filter(i => i.clave !== item.clave))}>Quitar producto</button>}
              </fieldset>
            ))}
            <button type="button" onClick={() => setItems(lista => [...lista, nuevo()])}>+ Agregar otro producto</button>
            <label>Método de pago presencial
              <select value={metodo} onChange={e => setMetodo(e.target.value)}><option>Efectivo</option><option>Tarjeta</option></select>
            </label>
            <label>Instrucciones para el diseño (opcional)
              <textarea maxLength={1000} value={observaciones} onChange={e => setObservaciones(e.target.value)} placeholder="Agrega observaciones sobre tus imágenes o diseños..." />
            </label>
            <div className="aviso-personalizacion">
  <strong>Importante:</strong>
  <p>
    Los pedidos en línea incluyen únicamente estampado DTF
    grande al frente y/o en la espalda. Las gorras y los hoodies
    solo llevan diseño al frente.
  </p>
  <p>
    Para estampados pequeños, mangas, nombres individuales,
    ubicaciones especiales u otras técnicas de personalización,
    solicita una cotización por WhatsApp.
  </p>
</div>
            <div aria-live="polite">
              <h2>Resumen del pedido</h2>
              <p>Entrega: recoger en el local.</p>
              <p>Total estimado: <strong>${totalEstimado.toFixed(2)}</strong></p>
              <p>El servidor confirma el precio al registrar el pedido. El pago completo se realiza en el local antes de iniciar la producción.</p>
            </div>
            {error && <p className="invitado-error" role="alert">{error}</p>}
            <button type="submit" disabled={cargando}>{cargando ? 'Guardando pedido y archivos...' : 'Confirmar pedido personalizado'}</button>
          </form>
        )}
      </div>
    </section>
  )
}
