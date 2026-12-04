const base = `${import.meta.env.BASE_URL}imagenes/productos/`

const sinAcentos = texto => String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/* Clave de las prendas que tienen foto en el catálogo (o null si no se reconoce). */
export function clavePrenda(nombreProducto) {
  const nombre = sinAcentos(nombreProducto)
  if (nombre.includes('peso completo')) return 'playera-peso-completo'
  if (nombre.includes('peso medio')) return 'playera-peso-medio'
  if (nombre.includes('hoodie') || nombre.includes('capucha')) return 'hoodie'
  if (nombre.includes('sudadera')) return 'sudadera'
  if (nombre.includes('gorra')) return 'gorra'
  return null
}

/* Clave para cualquier producto: la de su prenda o su nombre en minúsculas con guiones
   ("Taza 11 oz" → "taza-11-oz"). Se usa para buscar sus fotos de vista previa. */
export function claveProducto(nombreProducto) {
  return clavePrenda(nombreProducto) ||
    sinAcentos(nombreProducto).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') ||
    null
}

/* Productos que solo llevan diseño al frente (gorras, hoodies...).
   La lista vive en el servidor (backend/reglasProductos.js) y llega como solo_frente. */
export const MENSAJE_SOLO_FRENTE = 'Este producto solo lleva diseño al frente.'

export function soloLlevaFrente(variante) {
  return Boolean(variante?.solo_frente)
}

export function imagenProducto(producto) {
  const clave = clavePrenda(producto?.nombre)
  return base + (clave ? `${clave}.jpg` : 'sin-imagen.svg')
}

/* Foto del catálogo según la clave (puede no existir en productos nuevos). */
export function rutaFotoCatalogo(clave) {
  return `${base}${clave}.jpg`
}

/* Fotos base en blanco para la vista previa (pueden no existir todavía). */
export function fotosVistaPrevia(clave) {
  return {
    frente: `${base}vista-previa/${clave}-frente.png`,
    espalda: `${base}vista-previa/${clave}-espalda.png`
  }
}
