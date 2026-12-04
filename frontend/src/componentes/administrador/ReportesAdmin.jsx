import { useEffect, useState } from 'react'
import MenuAdministrador from './MenuAdministrador.jsx'
import './ReportesAdmin.css'

const API = 'http://localhost:3000/api'
const hoyLocal = () => {
  const fecha = new Date()
  const y = fecha.getFullYear()
  const m = String(fecha.getMonth() + 1).padStart(2, '0')
  const d = String(fecha.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
const dinero = valor => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(Number(valor) || 0)

function ReportesAdmin({ cambiarVentana, cerrarSesion }) {
  const [desde, setDesde] = useState(hoyLocal)
  const [hasta, setHasta] = useState(hoyLocal)
  const [reporte, setReporte] = useState(null)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  async function consultar(inicio = desde, fin = hasta) {
    setError('')
    if (!inicio || !fin || inicio > fin) {
      setError('Selecciona fechas válidas; la fecha inicial no puede ser posterior a la final.')
      return
    }
    setCargando(true)
    try {
      const token = sessionStorage.getItem('tokenPuntoColor')
      if (!token) throw new Error('Inicia sesión nuevamente como administrador.')
      const parametros = new URLSearchParams({ desde: inicio, hasta: fin })
      const respuesta = await fetch(`${API}/admin/reportes/ventas?${parametros}`, {
        headers: { Authorization: `Bearer ${token}` }, cache: 'no-store'
      })
      const datos = await respuesta.json().catch(() => ({}))
      if (!respuesta.ok) throw new Error(datos.mensaje || 'No fue posible consultar el reporte.')
      setReporte(datos)
    } catch (e) {
      setReporte(null)
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => { consultar(hoyLocal(), hoyLocal()) }, [])

  function descargarCSV() {
    if (!reporte) return
    const filas = [
      ['REPORTE DE VENTAS PUNTO COLOR'],
      ['Desde', reporte.periodo.desde, 'Hasta', reporte.periodo.hasta],
      ['Pedidos', reporte.resumen.cantidadPedidos],
      ['Ventas de pedidos', reporte.resumen.totalVentas],
      ['Cobros recibidos', reporte.resumen.totalCobrado],
      [],
      ['COBROS POR METODO'], ['Metodo', 'Operaciones', 'Monto'],
      ...reporte.porMetodo.map(x => [x.metodo, x.operaciones, x.monto]),
      [],
      ['PRODUCTOS VENDIDOS'], ['Producto', 'Unidades', 'Importe'],
      ...reporte.porProducto.map(x => [x.producto, x.unidades, x.importe]),
      [],
      ['VENTAS POR DIA'], ['Fecha', 'Pedidos', 'Importe'],
      ...reporte.porDia.map(x => [x.fecha, x.pedidos, x.ventas]),
      [],
      ['TIPO DE CLIENTE'], ['Tipo', 'Pedidos', 'Importe'],
      ...reporte.porCliente.map(x => [x.tipo, x.pedidos, x.importe])
    ]
    const csv = '\uFEFF' + filas.map(fila => fila.map(celda => `"${String(celda ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const enlace = document.createElement('a')
    enlace.href = url
    enlace.download = `PuntoColor_reporte_${reporte.periodo.desde}_${reporte.periodo.hasta}.csv`
    document.body.appendChild(enlace)
    enlace.click()
    enlace.remove()
    URL.revokeObjectURL(url)
  }

  const maxVentas = Math.max(1, ...(reporte?.porDia || []).map(d => Number(d.ventas)))

  return (
    <div className="administrador">
      <MenuAdministrador cambiarVentana={cambiarVentana} cerrarSesion={cerrarSesion} />
      <main className="contenido-administrador">
        <section className="reportes-admin">
          <header className="reportes-cabecera">
            <span>ADMINISTRACIÓN · FINANZAS</span>
            <h1>Reportes y estadísticas</h1>
            <p>Consulta las ventas y los cobros registrados en Punto Color.</p>
          </header>

          <form className="reportes-filtros" onSubmit={e => { e.preventDefault(); consultar() }}>
            <label>Desde<input type="date" value={desde} onChange={e => setDesde(e.target.value)} required /></label>
            <label>Hasta<input type="date" value={hasta} onChange={e => setHasta(e.target.value)} required /></label>
            <button type="submit" disabled={cargando}>{cargando ? 'Consultando...' : 'Generar reporte'}</button>
            <button type="button" className="reportes-secundario" onClick={() => { const h = hoyLocal(); setDesde(h); setHasta(h); consultar(h, h) }}>Hoy</button>
            <button type="button" className="reportes-secundario" disabled={!reporte} onClick={descargarCSV}>Exportar CSV</button>
          </form>

          {error && <p className="reportes-error" role="alert">{error}</p>}
          {reporte && <>
            <div className="reportes-tarjetas">
              <article><span>Pedidos realizados</span><strong>{reporte.resumen.cantidadPedidos}</strong></article>
              <article><span>Valor de ventas</span><strong>{dinero(reporte.resumen.totalVentas)}</strong></article>
              <article><span>Ingresos cobrados</span><strong>{dinero(reporte.resumen.totalCobrado)}</strong></article>
              <article><span>Pagos recibidos</span><strong>{reporte.resumen.cantidadPagos}</strong></article>
            </div>
            <p className="reportes-aclaracion">Las ventas se agrupan por fecha de creación del pedido; los ingresos cobrados se agrupan por fecha de pago. No representan ganancia neta porque todavía no se registran costos y gastos.</p>
            <div className="reportes-columnas">
              <section className="reportes-panel">
                <h2>¿Cómo se cobró el dinero?</h2>
                <table><thead><tr><th>Método</th><th>Operaciones</th><th>Monto</th></tr></thead>
                  <tbody>{reporte.porMetodo.length ? reporte.porMetodo.map(x => <tr key={x.metodo}><td>{x.metodo}</td><td>{x.operaciones}</td><td>{dinero(x.monto)}</td></tr>) : <tr><td colSpan="3">Sin cobros en el período</td></tr>}</tbody>
                </table>
              </section>
              <section className="reportes-panel">
                <h2>Ventas por tipo de cliente</h2>
                <table><thead><tr><th>Cliente</th><th>Pedidos</th><th>Importe</th></tr></thead>
                  <tbody>{reporte.porCliente.length ? reporte.porCliente.map(x => <tr key={x.tipo}><td>{x.tipo}</td><td>{x.pedidos}</td><td>{dinero(x.importe)}</td></tr>) : <tr><td colSpan="3">Sin ventas en el período</td></tr>}</tbody>
                </table>
              </section>
            </div>
            <section className="reportes-panel">
              <h2>Evolución de ventas por día</h2>
              {reporte.porDia.length ? <div className="reportes-barras">{reporte.porDia.map(d => <div className="reportes-barra-fila" key={d.fecha}><span>{d.fecha}</span><div className="reportes-barra-fondo"><div className="reportes-barra-valor" style={{ width: `${100 * Number(d.ventas) / maxVentas}%` }} /></div><strong>{dinero(d.ventas)}</strong></div>)}</div> : <p>No se registraron ventas en el período.</p>}
            </section>
            <section className="reportes-panel">
              <h2>Productos más vendidos</h2>
              <table><thead><tr><th>Producto</th><th>Unidades</th><th>Importe vendido</th></tr></thead>
                <tbody>{reporte.porProducto.length ? reporte.porProducto.map(x => <tr key={x.producto}><td>{x.producto}</td><td>{x.unidades}</td><td>{dinero(x.importe)}</td></tr>) : <tr><td colSpan="3">Sin productos vendidos en el período</td></tr>}</tbody>
              </table>
            </section>
          </>}
        </section>
      </main>
    </div>
  )
}

export default ReportesAdmin
