/* ============================================================
   REGLAS DE PRODUCTO
   Única lista de productos que solo llevan diseño al frente.
   Solo se revisa el NOMBRE del producto (no la categoría), para que
   renombrar una categoría no cambie la regla sin querer.
   Para agregar otro, añade aquí una palabra de su nombre
   (en minúsculas y sin acentos) y reinicia el backend.
   La pantalla la recibe como "solo_frente" en GET /variantes.
   ============================================================ */

const PRODUCTOS_SOLO_FRENTE = ['gorra', 'hoodie', 'capucha']

const MENSAJE_SOLO_FRENTE = 'Este producto solo lleva diseño al frente.'

const normalizar = texto =>
  String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function soloLlevaFrente(nombreProducto) {
  const nombre = normalizar(nombreProducto)
  return PRODUCTOS_SOLO_FRENTE.some(palabra => nombre.includes(palabra))
}

module.exports = { PRODUCTOS_SOLO_FRENTE, MENSAJE_SOLO_FRENTE, soloLlevaFrente }
