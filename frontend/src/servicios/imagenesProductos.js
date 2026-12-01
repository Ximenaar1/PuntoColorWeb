const base = `${import.meta.env.BASE_URL}imagenes/productos/`
export function imagenProducto(producto) {
  const nombre = String(producto?.nombre || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (nombre.includes('peso completo')) return base + 'playera-peso-completo.jpg'
  if (nombre.includes('peso medio')) return base + 'playera-peso-medio.jpg'
  if (nombre.includes('hoodie') || nombre.includes('capucha')) return base + 'hoodie.jpg'
  if (nombre.includes('sudadera')) return base + 'sudadera.jpg'
  if (nombre.includes('gorra')) return base + 'gorra.jpg'
  return base + 'sin-imagen.svg'
}
