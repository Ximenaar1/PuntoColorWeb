const express = require('express')
const db = require('./db')
const path = require('node:path')
const fs = require('node:fs/promises')
const { autenticar } = require('./sesionFirmada')
const router = express.Router()

async function cuentaActiva(req,res,next) {
  try {
    const [[u]] = await db.query(`SELECT u.id_usuario,r.nombre AS rol FROM usuario u JOIN rol r ON r.id_rol=u.id_rol WHERE u.id_usuario=? AND u.activo=1`, [req.idUsuario])
    if (!u) return res.status(403).json({mensaje:'Cuenta no disponible.'})
    req.usuarioActual=u
    next()
  } catch (e) { console.error(e.message); res.status(500).json({mensaje:'No fue posible verificar la sesión.'}) }
}
function administrador(req,res,next) {
  if(req.usuarioActual.rol !== 'Administrador') return res.status(403).json({mensaje:'Acceso exclusivo de administración.'})
  next()
}
router.use((req,res,next)=>{
  const ruta=req.path.toLowerCase().replace(/\/+$/, '')
  const metodo=req.method
  if(metodo==='OPTIONS') return next()
  const admin = /^\/(usuarios|pagos|disenos|estadisticas)(\/|$)/.test(ruta) ||
    (ruta==='/pedidos' && ['GET','HEAD'].includes(metodo)) ||
    /^\/pedidos\/[^/]+\/estado$/.test(ruta) ||
    (!['GET','HEAD'].includes(metodo) && /^\/(categorias|productos|variantes|tallas|colores|publicos|cortes)(\/|$)/.test(ruta))
  const propio = (ruta==='/pedidos' && metodo==='POST') || /^\/pedidos\/(usuario\/[^/]+|[^/]+\/detalle)$/.test(ruta) || /^\/registrados\/personalizados(\/|$)/.test(ruta)
  if(!admin && !propio) return next()
  autenticar(req,res,()=>cuentaActiva(req,res,()=>{
    if(admin) return administrador(req,res,next)
    if(ruta==='/pedidos' && metodo==='POST') {
      if(!req.body || Number(req.body.id_usuario)!==req.idUsuario) return res.status(403).json({mensaje:'Usuario del pedido inválido.'})
      req.body.id_usuario=req.idUsuario
    }
    if(ruta.startsWith('/pedidos/usuario/') && Number(ruta.split('/').pop())!==req.idUsuario && req.usuarioActual.rol!=='Administrador') return res.status(403).json({mensaje:'No puedes consultar pedidos ajenos.'})
    next()
  }))
})
router.get('/disenos/:id',async(req,res)=>{
  try {
    const id=Number(req.params.id)
    if(!Number.isSafeInteger(id)||id<1) return res.status(400).json({mensaje:'Diseño inválido.'})
    const [[d]]=await db.query(`SELECT d.archivo,d.posicion,dp.id_pedido FROM diseno_pedido d JOIN detalle_pedido dp ON dp.id_detalle=d.id_detalle WHERE d.id_diseno=?`,[id])
    if(!d) return res.status(404).json({mensaje:'Diseño no encontrado.'})
    const match=/^pedidos\/(\d+)\/([a-f0-9-]{36}\.(png|jpg|webp))$/i.exec(d.archivo)
    if(!match || Number(match[1])!==Number(d.id_pedido)) return res.status(404).json({mensaje:'Archivo no disponible.'})
    const raiz=await fs.realpath(path.join(__dirname,'archivos_privados'))
    const archivo=await fs.realpath(path.join(raiz,d.archivo))
    if(!archivo.startsWith(raiz+path.sep)) return res.status(404).json({mensaje:'Archivo no disponible.'})
    res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.download(archivo,`pedido-${d.id_pedido}-${d.posicion}.${match[3]}`,err=>{if(err&&!res.headersSent) res.status(404).json({mensaje:'Archivo no disponible.'})})
  } catch(e){ if(!res.headersSent) res.status(e.code==='ENOENT'?404:500).json({mensaje:'Archivo no disponible.'}) }
})
module.exports=router
