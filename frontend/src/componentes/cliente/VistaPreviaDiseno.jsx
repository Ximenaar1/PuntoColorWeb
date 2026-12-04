/* ============================================
   PUNTO COLOR - VISTA PREVIA DEL DISEÑO
   Muestra el diseño del cliente impreso sobre la prenda (2D, con canvas).
   Es solo visual: no cambia lo que se envía al servidor.
   ============================================ */

import { useEffect, useRef, useState } from 'react'
import {
  claveProducto, soloLlevaFrente, MENSAJE_SOLO_FRENTE, fotosVistaPrevia, rutaFotoCatalogo
} from '../../servicios/imagenesProductos.js'
import '../../estilos/vista-previa-diseno.css'

/* ============================================
   1. CONFIGURACIÓN
   ============================================ */

const LADO_MAX = 1000          // resolución de trabajo de las fotos
const DISENO_MAX = 1200        // los diseños grandes se reducen a esto
const ZOOMS = [1, 1.5, 2, 3]
const AJUSTE_INICIAL = { escala: 0.85, x: 0.5, y: 0.5 }
const OPACIDAD_TINTA = 0.97    // deja asomar un poco la tela
const FUERZA_SOMBRA = 0.9      // cuánto oscurecen las arrugas al diseño
const DESPLAZAMIENTO = 0.12    // cuánto "siguen" las arrugas al diseño (máx. 2 px)

/* Zonas de impresión en fracciones de la foto (0 a 1).
   foto: foto actual del catálogo (solo frente).
   frente / espalda: fotos base en blanco de vista-previa/.
   espaldaAproximada: 'reflejo' = mientras no exista la foto de espalda, se usa la del
     frente en espejo (prendas que por detrás se ven casi iguales).
   Los productos que solo llevan frente (gorras, hoodies) no tienen zona de espalda;
   esa lista vive en el servidor (backend/reglasProductos.js).
   Si cambias una foto, ajusta aquí su zona. */
const ZONA_PLAYERA = {
  frente: { x: 0.34, y: 0.24, w: 0.32, h: 0.38 },
  espalda: { x: 0.32, y: 0.18, w: 0.36, h: 0.45 },
  espaldaAproximada: 'reflejo'
}

const ZONAS = {
  'playera-peso-completo': { ...ZONA_PLAYERA, foto: { x: 0.335, y: 0.25, w: 0.33, h: 0.36 } },
  'playera-peso-medio': { ...ZONA_PLAYERA, foto: { x: 0.30, y: 0.22, w: 0.33, h: 0.36 } },
  hoodie: {
    foto: { x: 0.33, y: 0.30, w: 0.34, h: 0.26 },
    frente: { x: 0.34, y: 0.30, w: 0.32, h: 0.26 }
  },
  sudadera: {
    foto: { x: 0.34, y: 0.23, w: 0.33, h: 0.38 },
    frente: { x: 0.34, y: 0.24, w: 0.32, h: 0.38 },
    espalda: { x: 0.32, y: 0.20, w: 0.36, h: 0.44 },
    espaldaAproximada: 'reflejo'
  },
  gorra: {
    foto: { x: 0.33, y: 0.30, w: 0.34, h: 0.26, forma: 'gorra' },
    frente: { x: 0.33, y: 0.30, w: 0.34, h: 0.26, forma: 'gorra' }
  }
}

/* Productos sin zona configurada (taza, termo...): zona genérica centrada sobre su foto. */
const ZONA_GENERICA = { x: 0.3, y: 0.3, w: 0.4, h: 0.4 }
const CONFIG_GENERICA = { foto: ZONA_GENERICA, frente: ZONA_GENERICA, espalda: ZONA_GENERICA, espaldaAproximada: null }

const AVISO_SIN_FOTO = 'Vista aproximada: aún no hay foto de este producto. Se muestra tu diseño sobre el color elegido.'
const AVISO_REFLEJO = 'Vista aproximada de la espalda, hecha con la foto del frente.'
/* Respaldo cuando la variante no trae codigo_hex. */
const COLORES = {
  negro: '#111111', blanco: '#ffffff', rojo: '#c8102e', azul: '#1f4fa3',
  'azul marino': '#1f2a44', marino: '#1f2a44', gris: '#8a8d93', verde: '#2e7d32',
  amarillo: '#f2c500', rosa: '#e985b5', morado: '#6a3d9a', naranja: '#f07c1b',
  beige: '#d8c8a8', arena: '#d8c8a8', vino: '#6d1a2b', cafe: '#6b4a2f'
}

/* ============================================
   2. UTILIDADES
   ============================================ */

const limitar = (valor, min, max) => Math.min(max, Math.max(min, valor))

function colorDeVariante(nombre, hex) {
  if (/^#[0-9a-f]{6}$/i.test(hex || '')) return hex.toLowerCase()
  const clave = String(nombre || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
  return COLORES[clave] || null
}

function aRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/* Desenfoque de caja separable (para que el desplazamiento siga arrugas, no el tejido). */
function desenfocar(valores, ancho, alto, radio) {
  const temporal = new Float32Array(valores.length)
  const salida = new Uint8ClampedArray(valores.length)
  const n = radio * 2 + 1
  for (let y = 0; y < alto; y++) {
    const fila = y * ancho
    let suma = 0
    for (let x = -radio; x <= radio; x++) suma += valores[fila + limitar(x, 0, ancho - 1)]
    for (let x = 0; x < ancho; x++) {
      temporal[fila + x] = suma / n
      suma += valores[fila + Math.min(ancho - 1, x + radio + 1)] - valores[fila + Math.max(0, x - radio)]
    }
  }
  for (let x = 0; x < ancho; x++) {
    let suma = 0
    for (let y = -radio; y <= radio; y++) suma += temporal[limitar(y, 0, alto - 1) * ancho + x]
    for (let y = 0; y < alto; y++) {
      salida[y * ancho + x] = suma / n
      suma += temporal[Math.min(alto - 1, y + radio + 1) * ancho + x] - temporal[Math.max(0, y - radio) * ancho + x]
    }
  }
  return salida
}

/* Brillo típico (mediana) de una región de la foto, de 0 a 1. */
function mediana(foto, x0, y0, x1, y1, soloOpacos) {
  const histograma = new Uint32Array(256)
  let total = 0
  for (let y = y0; y < y1; y += 2) {
    for (let x = x0; x < x1; x += 2) {
      const i = y * foto.ancho + x
      if (soloOpacos && foto.pixeles[i * 4 + 3] < 128) continue
      histograma[foto.lum[i]]++
      total++
    }
  }
  if (!total) return 0.5
  let acumulado = 0
  for (let v = 0; v < 256; v++) {
    acumulado += histograma[v]
    if (acumulado * 2 >= total) return v / 255
  }
  return 0.5
}

/* Mapa de sombras: 1 = tela plana, menos de 1 = arruga o sombra, más de 1 = brillo. */
function factorSombra(lum, med) {
  return limitar(1 + (lum / 255 - med) / Math.max(med, 0.3), 0.5, 1.3)
}

/* ============================================
   3. CARGA Y PREPARACIÓN DE FOTOS
   ============================================ */

function prepararFoto(fuente, anchoFuente, altoFuente, espejo = false) {
  const f = Math.min(1, LADO_MAX / Math.max(anchoFuente, altoFuente))
  const ancho = Math.max(1, Math.round(anchoFuente * f))
  const alto = Math.max(1, Math.round(altoFuente * f))
  const lienzo = document.createElement('canvas')
  lienzo.width = ancho
  lienzo.height = alto
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })
  if (espejo) {
    // Vista por detrás: la silueta del frente reflejada.
    ctx.translate(ancho, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(fuente, 0, 0, ancho, alto)
  const pixeles = ctx.getImageData(0, 0, ancho, alto).data
  const lum = new Uint8ClampedArray(ancho * alto)
  for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
    lum[i] = 0.2126 * pixeles[p] + 0.7152 * pixeles[p + 1] + 0.0722 * pixeles[p + 2]
  }
  return {
    ancho, alto, pixeles, lum,
    suave: desenfocar(lum, ancho, alto, 4),
    medianas: new Map(),
    tenidas: new Map()
  }
}

/* Cada foto se descarga y prepara una sola vez (aunque haya varios productos). */
const cacheFotos = new Map()

function cargarFoto(url, espejo = false) {
  const claveCache = espejo ? `${url}#espejo` : url
  if (!cacheFotos.has(claveCache)) {
    cacheFotos.set(claveCache, new Promise(resolver => {
      const img = new Image()
      img.onload = () => {
        try { resolver(prepararFoto(img, img.naturalWidth, img.naturalHeight, espejo)) } catch { resolver(null) }
      }
      img.onerror = () => resolver(null)
      img.src = url
    }))
  }
  return cacheFotos.get(claveCache)
}

/* Muestra de tela lisa en blanco que después se pinta con el color de la variante
   (para productos que todavía no tienen foto).
   Lleva un grano muy suave para que la tinta no parezca pegada sobre plástico. */
let muestraTela = null

function obtenerMuestraTela() {
  if (!muestraTela) {
    const lado = 800
    const lienzo = document.createElement('canvas')
    lienzo.width = lado
    lienzo.height = lado
    const ctx = lienzo.getContext('2d')
    const datos = ctx.createImageData(lado, lado)
    let semilla = 7
    for (let p = 0; p < datos.data.length; p += 4) {
      semilla = (Math.imul(semilla, 1103515245) + 12345) >>> 0
      const valor = 236 + ((semilla >>> 16) % 12)
      datos.data[p] = valor
      datos.data[p + 1] = valor
      datos.data[p + 2] = valor
      datos.data[p + 3] = 255
    }
    ctx.putImageData(datos, 0, 0)
    muestraTela = prepararFoto(lienzo, lado, lado)
  }
  return muestraTela
}

/* Pinta la foto blanca con el color de la variante conservando sombras y arrugas. */
function tenir(foto, hex) {
  if (foto.tenidas.has(hex)) return foto.tenidas.get(hex)
  // Ninguna tela es negro absoluto: sin esto el negro se vería plano.
  const [r, g, b] = aRgb(hex).map(c => 0.1 + 0.9 * c / 255)
  // En telas oscuras se refuerzan los relieves para que se sigan viendo.
  const realce = (1 - (0.2126 * r + 0.7152 * g + 0.0722 * b)) * 0.35
  const med = mediana(foto, 0, 0, foto.ancho, foto.alto, true)
  const salida = new Uint8ClampedArray(foto.pixeles)
  for (let i = 0, p = 0; i < foto.lum.length; i++, p += 4) {
    const s = factorSombra(foto.lum[i], med)
    const extra = realce * (s - 1)
    salida[p] = (r * s + extra) * 255
    salida[p + 1] = (g * s + extra) * 255
    salida[p + 2] = (b * s + extra) * 255
  }
  foto.tenidas.set(hex, salida)
  return salida
}

/* ============================================
   4. GEOMETRÍA DEL DISEÑO
   ============================================ */

function zonaEnPixeles(datos) {
  const { foto, zona } = datos
  return {
    x: zona.x * foto.ancho, y: zona.y * foto.alto,
    w: zona.w * foto.ancho, h: zona.h * foto.alto,
    forma: zona.forma
  }
}

function medidaDiseno(zona, diseno, escala) {
  const proporcion = diseno.ancho / diseno.alto
  const cabeAncho = zona.w / zona.h <= proporcion
  const w = (cabeAncho ? zona.w : zona.h * proporcion) * escala
  const h = (cabeAncho ? zona.w / proporcion : zona.h) * escala
  return { w, h }
}

/* Mantiene el diseño completo dentro de la zona de impresión. */
function limitarAjuste(ajuste, zona, diseno) {
  const { w, h } = medidaDiseno(zona, diseno, ajuste.escala)
  const mx = Math.min(0.5, w / 2 / zona.w)
  const my = Math.min(0.5, h / 2 / zona.h)
  return { escala: ajuste.escala, x: limitar(ajuste.x, mx, 1 - mx), y: limitar(ajuste.y, my, 1 - my) }
}

function rectanguloDiseno(zona, diseno, ajuste) {
  const a = limitarAjuste(ajuste, zona, diseno)
  const { w, h } = medidaDiseno(zona, diseno, a.escala)
  return { x: zona.x + a.x * zona.w - w / 2, y: zona.y + a.y * zona.h - h / 2, w, h }
}

function trazarZona(ctx, z) {
  ctx.beginPath()
  if (z.forma === 'gorra') {
    // Frente de la gorra: lados rectos y parte superior curva.
    ctx.moveTo(z.x, z.y + z.h)
    ctx.lineTo(z.x, z.y + z.h * 0.35)
    ctx.quadraticCurveTo(z.x + z.w / 2, z.y - z.h * 0.35, z.x + z.w, z.y + z.h * 0.35)
    ctx.lineTo(z.x + z.w, z.y + z.h)
    ctx.closePath()
  } else {
    ctx.rect(z.x, z.y, z.w, z.h)
  }
}

/* ============================================
   5. DIBUJO REALISTA
   ============================================ */

let capaTemporal = null

function dibujar(lienzo, { datos, diseno, ajuste, hex }) {
  const { foto } = datos
  const { ancho, alto } = foto
  if (lienzo.width !== ancho) lienzo.width = ancho
  if (lienzo.height !== alto) lienzo.height = alto
  const ctx = lienzo.getContext('2d', { willReadFrequently: true })

  // 1) Prenda: teñida si es foto base en blanco, o la foto del catálogo tal cual.
  const base = datos.tenible && hex ? tenir(foto, hex) : foto.pixeles
  ctx.putImageData(new ImageData(base, ancho, alto), 0, 0)
  if (!diseno?.lienzo) return

  // 2) Diseño recortado a la zona de impresión, en una capa aparte.
  const zona = zonaEnPixeles(datos)
  const r = rectanguloDiseno(zona, diseno, ajuste)
  if (!capaTemporal) capaTemporal = document.createElement('canvas')
  if (capaTemporal.width !== ancho) capaTemporal.width = ancho
  if (capaTemporal.height !== alto) capaTemporal.height = alto
  const capa = capaTemporal.getContext('2d', { willReadFrequently: true })
  capa.clearRect(0, 0, ancho, alto)
  capa.save()
  trazarZona(capa, zona)
  capa.clip()
  capa.drawImage(diseno.lienzo, r.x, r.y, r.w, r.h)
  capa.restore()

  // 3) Fusión con la tela, píxel por píxel, solo dentro de la zona.
  const bx = limitar(Math.floor(zona.x), 0, ancho - 1)
  const by = limitar(Math.floor(zona.y), 0, alto - 1)
  const bw = Math.min(ancho - bx, Math.ceil(zona.w) + 2)
  const bh = Math.min(alto - by, Math.ceil(zona.h) + 2)
  const tinta = capa.getImageData(bx, by, bw, bh).data
  const salida = ctx.getImageData(bx, by, bw, bh)
  const d = salida.data

  const claveZona = `${bx},${by},${bw},${bh}`
  if (!foto.medianas.has(claveZona)) foto.medianas.set(claveZona, mediana(foto, bx, by, bx + bw, by + bh, false))
  const med = foto.medianas.get(claveZona)
  const { lum, suave } = foto

  for (let yy = 0; yy < bh; yy++) {
    const gy = by + yy
    for (let xx = 0; xx < bw; xx++) {
      const gx = bx + xx
      const gi = gy * ancho + gx

      // El diseño se corre 1-2 px siguiendo las arrugas.
      const pendX = suave[gi + (gx < ancho - 1 ? 1 : 0)] - suave[gi - (gx > 0 ? 1 : 0)]
      const pendY = suave[gi + (gy < alto - 1 ? ancho : 0)] - suave[gi - (gy > 0 ? ancho : 0)]
      const sx = limitar(xx + Math.round(limitar(pendX * DESPLAZAMIENTO, -2, 2)), 0, bw - 1)
      const sy = limitar(yy + Math.round(limitar(pendY * DESPLAZAMIENTO, -2, 2)), 0, bh - 1)
      const ti = (sy * bw + sx) * 4
      const a = (tinta[ti + 3] / 255) * OPACIDAD_TINTA
      if (a === 0) continue

      // La tinta toma las sombras de la tela (no el color de la tela) y sus brillos.
      const s = factorSombra(lum[gi], med)
      const sombra = 1 + (s - 1) * FUERZA_SOMBRA
      const brillo = Math.max(0, s - 1) * 0.5
      const o = (yy * bw + xx) * 4
      for (let c = 0; c < 3; c++) {
        const ink = limitar((tinta[ti + c] / 255) * sombra + brillo, 0, 1) * 255
        d[o + c] = d[o + c] * (1 - a) + ink * a
      }
    }
  }
  ctx.putImageData(salida, bx, by)
}

/* ============================================
   6. HOOKS DE CARGA
   ============================================ */

/* Lee el archivo del cliente con una URL temporal y la libera al terminar. */
function useDiseno(archivo) {
  const [estado, setEstado] = useState(null)

  useEffect(() => {
    if (!archivo) return
    let vivo = true
    const url = URL.createObjectURL(archivo)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      if (!vivo) return
      const f = Math.min(1, DISENO_MAX / Math.max(img.naturalWidth, img.naturalHeight))
      const ancho = Math.max(1, Math.round(img.naturalWidth * f))
      const alto = Math.max(1, Math.round(img.naturalHeight * f))
      const lienzo = document.createElement('canvas')
      lienzo.width = ancho
      lienzo.height = alto
      lienzo.getContext('2d').drawImage(img, 0, 0, ancho, alto)
      setEstado({ archivo, lienzo, ancho, alto })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      if (vivo) setEstado({ archivo, error: true })
    }
    img.src = url
    return () => {
      vivo = false
      URL.revokeObjectURL(url)
    }
  }, [archivo])

  return archivo && estado?.archivo === archivo ? estado : null
}

/* Zona de espalda sobre la foto del frente reflejada: en espejo y un poco más alta y grande. */
function zonaReflejada(z) {
  return { x: 1 - z.x - z.w, y: Math.max(0, z.y - 0.03), w: z.w, h: z.h + 0.06 }
}

/* Elige qué foto usar en cada lado. Cuando existan las fotos reales, se usan solas. */
function useFotos(clave, soloFrente) {
  const [estado, setEstado] = useState(null)

  useEffect(() => {
    if (!clave) return
    let vivo = true
    const config = ZONAS[clave] || CONFIG_GENERICA
    const rutas = fotosVistaPrevia(clave)

    async function cargar() {
      // Frente: foto base en blanco → foto del catálogo → muestra de tela.
      let frente
      let urlFrente = null
      const base = await cargarFoto(rutas.frente)
      if (base) {
        frente = { foto: base, zona: config.frente, tenible: true }
        urlFrente = rutas.frente
      } else {
        const catalogo = await cargarFoto(rutaFotoCatalogo(clave))
        if (catalogo) {
          frente = { foto: catalogo, zona: config.foto, tenible: false }
          urlFrente = rutaFotoCatalogo(clave)
        } else {
          frente = { foto: obtenerMuestraTela(), zona: ZONA_GENERICA, tenible: true, aproximada: AVISO_SIN_FOTO }
        }
      }

      // Espalda: foto real → aproximación de esa prenda → nada ("próximamente").
      let espalda = null
      if (!soloFrente) {
        const real = await cargarFoto(rutas.espalda)
        if (real) {
          espalda = { foto: real, zona: config.espalda, tenible: true }
        } else if (config.espaldaAproximada === 'reflejo' && urlFrente) {
          const reflejo = await cargarFoto(urlFrente, true)
          if (reflejo) {
            espalda = { foto: reflejo, zona: zonaReflejada(frente.zona), tenible: frente.tenible, aproximada: AVISO_REFLEJO }
          }
        }
      }

      if (vivo) setEstado({ clave, soloFrente, frente, espalda })
    }

    cargar()
    return () => { vivo = false }
  }, [clave, soloFrente])

  return clave && estado?.clave === clave && estado.soloFrente === soloFrente ? estado : null
}

/* ============================================
   7. UNA CARA DE LA PRENDA
   ============================================ */

function MiniDiseno({ diseno }) {
  const ref = useRef(null)
  useEffect(() => {
    const lienzo = ref.current
    if (!lienzo || !diseno?.lienzo) return
    lienzo.width = diseno.ancho
    lienzo.height = diseno.alto
    lienzo.getContext('2d').drawImage(diseno.lienzo, 0, 0)
  }, [diseno])
  return <canvas ref={ref} className="vpd-mini-diseno" role="img" aria-label="Diseño de espalda" />
}

function Cara({ lado, activa, datos, cargando, diseno, ajuste, hex, zoom, alAjustar, descripcion }) {
  const lienzoRef = useRef(null)
  const arrastre = useRef(null)
  const hayDiseno = Boolean(diseno?.lienzo)
  const titulo = lado === 'frente' ? 'Frente' : 'Espalda'

  useEffect(() => {
    if (!datos || !lienzoRef.current) return
    const id = requestAnimationFrame(() => dibujar(lienzoRef.current, { datos, diseno, ajuste, hex }))
    return () => cancelAnimationFrame(id)
  }, [datos, diseno, ajuste, hex])

  function puntoEnLienzo(evento) {
    const lienzo = lienzoRef.current
    const r = lienzo.getBoundingClientRect()
    return {
      x: (evento.clientX - r.left) * lienzo.width / r.width,
      y: (evento.clientY - r.top) * lienzo.height / r.height
    }
  }

  function iniciar(evento) {
    if (!hayDiseno || !activa) return
    evento.currentTarget.setPointerCapture(evento.pointerId)
    arrastre.current = { inicio: puntoEnLienzo(evento), ajuste }
  }

  function mover(evento) {
    if (!arrastre.current) return
    const zona = zonaEnPixeles(datos)
    const p = puntoEnLienzo(evento)
    const { inicio, ajuste: previo } = arrastre.current
    alAjustar(limitarAjuste({
      ...previo,
      x: previo.x + (p.x - inicio.x) / zona.w,
      y: previo.y + (p.y - inicio.y) / zona.h
    }, zona, diseno))
  }

  function terminar() {
    arrastre.current = null
  }

  function teclado(evento) {
    const pasos = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }
    const paso = pasos[evento.key]
    if (!paso || !hayDiseno) return
    evento.preventDefault()
    const factor = evento.shiftKey ? 0.05 : 0.01
    alAjustar(limitarAjuste({
      ...ajuste, x: ajuste.x + paso[0] * factor, y: ajuste.y + paso[1] * factor
    }, zonaEnPixeles(datos), diseno))
  }

  let contenido
  if (datos) {
    const z = datos.zona
    contenido = (
      <canvas
        ref={lienzoRef}
        className={`vpd-lienzo${hayDiseno ? ' vpd-arrastrable' : ''}`}
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: `${(z.x + z.w / 2) * 100}% ${(z.y + z.h / 2) * 100}%`
        }}
        role="img"
        aria-label={`${titulo}: ${descripcion}${hayDiseno ? '. Arrastra o usa las flechas para mover el diseño.' : ''}`}
        tabIndex={activa && hayDiseno ? 0 : -1}
        onPointerDown={iniciar}
        onPointerMove={mover}
        onPointerUp={terminar}
        onPointerCancel={terminar}
        onKeyDown={teclado}
      />
    )
  } else {
    contenido = (
      <div className="vpd-sin-foto">
        {hayDiseno && <MiniDiseno diseno={diseno} />}
        <p className="vpd-aviso-cara">
          {cargando ? 'Cargando vista previa...' : lado === 'espalda' ? 'Vista de espalda próximamente' : 'No hay foto de esta prenda.'}
        </p>
      </div>
    )
  }

  return (
    <div className={`vpd-cara vpd-cara-${lado}${activa ? '' : ' vpd-cara-inactiva'}`} aria-hidden={!activa}>
      <span className="vpd-etiqueta-cara">{titulo}</span>
      {datos?.aproximada && <span className="vpd-etiqueta-aproximada">Vista aproximada</span>}
      {contenido}
      {diseno?.error && (
        <p className="vpd-aviso-cara vpd-aviso-cara-error" style={{ position: 'absolute', bottom: 10 }}>
          No se pudo leer la imagen.
        </p>
      )}
    </div>
  )
}

/* ============================================
   8. COMPONENTE PRINCIPAL
   ============================================ */

export default function VistaPreviaDiseno({ variante, frente = null, espalda = null }) {
  const nombreProducto = variante?.producto || ''
  const clave = claveProducto(nombreProducto)
  const soloFrente = soloLlevaFrente(variante)
  const fotos = useFotos(clave, soloFrente)
  const disenos = { frente: useDiseno(frente), espalda: useDiseno(soloFrente ? null : espalda) }
  const archivos = { frente, espalda }
  const [ladoElegido, setLado] = useState('frente')
  const [zoom, setZoom] = useState(1)
  // Productos que solo llevan diseño al frente (gorras, hoodies): sin espalda ni botón Voltear.
  const lado = soloFrente ? 'frente' : ladoElegido
  const lados = soloFrente ? ['frente'] : ['frente', 'espalda']
  const [ajustes, setAjustes] = useState({})

  if (!variante) return null

  const hex = colorDeVariante(variante.color, variante.codigo_hex)
  const datos = fotos?.[lado] || null
  const diseno = disenos[lado]
  const hayDiseno = Boolean(diseno?.lienzo)
  const puedeAjustar = Boolean(datos && hayDiseno)
  const descripcion = `${nombreProducto} color ${variante.color || 'sin especificar'}`

  /* El ajuste se reinicia cuando el cliente cambia el archivo de ese lado. */
  const ajusteDe = l => (ajustes[l]?.archivo === archivos[l] ? ajustes[l].valor : AJUSTE_INICIAL)
  const ajuste = ajusteDe(lado)

  function guardarAjuste(valor) {
    setAjustes(previos => ({ ...previos, [lado]: { archivo: archivos[lado], valor } }))
  }

  function cambiarEscala(evento) {
    guardarAjuste(limitarAjuste({ ...ajuste, escala: Number(evento.target.value) / 100 }, zonaEnPixeles(datos), diseno))
  }

  const indiceZoom = ZOOMS.indexOf(zoom)
  const nombreLado = lado === 'frente' ? 'frontal' : 'posterior'

  return (
    <section className="vpd" aria-label={`Vista previa de ${descripcion}`}>
      <div className="vpd-encabezado">
        <h3>Vista previa</h3>
        <span>{nombreProducto} · {variante.color}</span>
      </div>

      {!clave ? (
        <p className="vpd-nota">No hay foto de esta prenda para mostrar la vista previa.</p>
      ) : (
        <>
          <div className="vpd-escena">
            <div className={`vpd-tarjeta${lado === 'espalda' ? ' vpd-volteada' : ''}`}>
              {lados.map(l => (
                <Cara
                  key={l}
                  lado={l}
                  activa={lado === l}
                  datos={fotos?.[l] || null}
                  cargando={!fotos}
                  diseno={disenos[l]}
                  ajuste={ajusteDe(l)}
                  hex={hex}
                  zoom={zoom}
                  alAjustar={guardarAjuste}
                  descripcion={descripcion}
                />
              ))}
            </div>
          </div>

          <div className="vpd-controles">
            <label className="vpd-control">
              Tamaño
              <input
                type="range"
                className="vpd-deslizante"
                min="20"
                max="100"
                step="1"
                value={Math.round(ajuste.escala * 100)}
                onChange={cambiarEscala}
                disabled={!puedeAjustar}
                aria-valuetext={`${Math.round(ajuste.escala * 100)} % de la zona de impresión`}
              />
            </label>
            <button type="button" className="vpd-boton" disabled={!puedeAjustar}
              onClick={() => guardarAjuste({ ...ajuste, x: 0.5, y: 0.5 })}>
              Centrar
            </button>
            <div className="vpd-zoom" role="group" aria-label="Zoom">
              <button type="button" className="vpd-boton" aria-label="Alejar"
                disabled={indiceZoom <= 0 || !datos} onClick={() => setZoom(ZOOMS[indiceZoom - 1])}>−</button>
              <output aria-live="polite">{zoom}×</output>
              <button type="button" className="vpd-boton" aria-label="Acercar"
                disabled={indiceZoom >= ZOOMS.length - 1 || !datos} onClick={() => setZoom(ZOOMS[indiceZoom + 1])}>+</button>
            </div>
            {!soloFrente && (
              <button type="button" className="vpd-boton vpd-boton-principal"
                onClick={() => setLado(l => (l === 'frente' ? 'espalda' : 'frente'))}>
                Voltear ({lado === 'frente' ? 'ver espalda' : 'ver frente'})
              </button>
            )}
          </div>

          <div aria-live="polite">
            {soloFrente && (
              <p className="vpd-nota">{MENSAJE_SOLO_FRENTE}</p>
            )}
            {datos?.aproximada && (
              <p className="vpd-nota">{datos.aproximada}</p>
            )}
            {datos && !datos.tenible && (
              <p className="vpd-nota">Foto de referencia: tu prenda será color {variante.color}.</p>
            )}
            {!diseno && (
              <p className="vpd-nota">Sube una imagen {nombreLado} para verla sobre la prenda.</p>
            )}
            {puedeAjustar && (
              <p className="vpd-nota">Arrastra el diseño para moverlo dentro de la zona de impresión. Es solo una vista previa: el resultado final puede variar un poco.</p>
            )}
          </div>
        </>
      )}
    </section>
  )
}
