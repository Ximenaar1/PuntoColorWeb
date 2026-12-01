// Solo para nuevas rutas autenticadas de personalización.
// Los tokens se firman y caducan; nunca se confía en un id_usuario enviado por el navegador.
const crypto = require('node:crypto')

function clave() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32 || process.env.SESSION_SECRET.includes('REEMPLAZAR')) {
    throw new Error('Configura SESSION_SECRET (mínimo 32 caracteres) en backend/.env')
  }
  return process.env.SESSION_SECRET
}

function firma(datos) {
  return crypto.createHmac('sha256', clave()).update(datos).digest('base64url')
}

function crearToken(usuario) {
  const datos = Buffer.from(JSON.stringify({
    sub: Number(usuario.id_usuario),
    exp: Math.floor(Date.now() / 1000) + 12 * 60 * 60
  })).toString('base64url')
  return `${datos}.${firma(datos)}`
}

function autenticar(req, res, next) {
  try {
    const token = /^Bearer (\S+)$/i.exec(req.get('authorization') || '')?.[1] || ''
    const [datos, mac, ...sobrantes] = token.split('.')
    if (!datos || !mac || sobrantes.length) throw Error('Token inválido')
    const esperada = Buffer.from(firma(datos))
    const recibida = Buffer.from(mac)
    if (esperada.length !== recibida.length || !crypto.timingSafeEqual(esperada, recibida)) throw Error('Firma inválida')
    const { sub, exp } = JSON.parse(Buffer.from(datos, 'base64url').toString('utf8'))
    if (!Number.isInteger(sub) || sub <= 0 || !Number.isInteger(exp) || exp <= Date.now() / 1000) throw Error('Token vencido')
    req.idUsuario = sub
    next()
  } catch {
    res.status(401).json({ mensaje: 'Inicia sesión nuevamente para continuar.' })
  }
}

module.exports = { crearToken, autenticar }
