// Habla con la app de Discord que ya está abierta en este PC, por su canal local (RPC).
// Discord solo lo permite a las apps que crea cada uno, por eso hay que pegar un Application ID una vez.
const net = require('net')
const path = require('path')
const os = require('os')
const crypto = require('crypto')
const { T } = require('./idiomas')

const PERMISOS = ['identify', 'rpc', 'rpc.voice.read', 'rpc.voice.write', 'rpc.notifications.read']
const VUELTA = 'http://127.0.0.1'
const DEL_CANAL = ['SPEAKING_START', 'SPEAKING_STOP', 'VOICE_STATE_CREATE', 'VOICE_STATE_UPDATE', 'VOICE_STATE_DELETE']
const LLAMADA = /llamada|llamando|started a call|calling you|incoming call/i

const tubo = n => process.platform === 'win32'
  ? `\\\\?\\pipe\\discord-ipc-${n}`
  : path.join(process.env.XDG_RUNTIME_DIR || os.tmpdir(), `discord-ipc-${n}`)

module.exports = function crearDiscord({ leer, guardar, avisar, cara, llamada }) {
  let enchufe = null
  let recibido = Buffer.alloc(0)
  let listo = false
  let dentro = false
  let reintento = null
  let parado = false
  let turno = 0
  let yo = null
  let canal = null
  let gente = new Map()
  let voz = { mute: false, deaf: false }
  let error = ''
  let vinculando = false
  const esperas = new Map()
  const caras = new Map()

  let pendiente = null
  function cambio() {
    if (pendiente) return
    pendiente = setTimeout(() => {
      pendiente = null
      avisar(estado())
    }, 60)
  }

  function estado() {
    return {
      vinculado: Boolean(leer().ficha),
      cliente: leer().cliente || '',
      conectado: dentro,
      vinculando,
      error,
      mute: voz.mute || voz.deaf,
      sordo: voz.deaf,
      canal: canal && { nombre: canal.nombre },
      gente: [...gente.values()].map(({ avatar, ...p }) => ({ ...p, yo: p.id === yo }))
    }
  }

  function enviar(op, datos) {
    if (!enchufe || enchufe.destroyed) return
    const cuerpo = Buffer.from(JSON.stringify(datos))
    const cabeza = Buffer.alloc(8)
    cabeza.writeInt32LE(op, 0)
    cabeza.writeInt32LE(cuerpo.length, 4)
    enchufe.write(Buffer.concat([cabeza, cuerpo]))
  }

  function orden(cmd, args, evt, limite = 10000) {
    return new Promise((bien, mal) => {
      if (!listo) return mal(new Error(T('sin conexión')))
      const nonce = crypto.randomUUID()
      const reloj = setTimeout(() => {
        esperas.delete(nonce)
        mal(new Error(T('Discord no contesta')))
      }, limite)
      esperas.set(nonce, m => {
        clearTimeout(reloj)
        if (m.evt === 'ERROR') mal(Object.assign(new Error(m.data && m.data.message || 'error'), { codigo: m.data && m.data.code }))
        else bien(m.data)
      })
      enviar(1, { cmd, args: args || {}, nonce, ...(evt && { evt }) })
    })
  }

  // ---- conexión ----
  function conectar(n = 0) {
    clearTimeout(reintento)
    if (parado || enchufe || !leer().cliente) return
    const intento = net.createConnection(tubo(n))
    enchufe = intento
    recibido = Buffer.alloc(0)
    let abierto = false
    intento.on('connect', () => {
      abierto = true
      enviar(0, { v: 1, client_id: leer().cliente })
    })
    intento.on('data', trozo => enchufe === intento && llega(trozo))
    intento.on('error', () => {})
    intento.on('close', () => {
      if (enchufe !== intento) return
      enchufe = null
      caido()
      if (!abierto && n < 9) return conectar(n + 1)
      // Discord cerrado: se prueba de vez en cuando, sin gastar
      if (leer().ficha) reintento = setTimeout(conectar, 20000)
    })
  }

  function caido() {
    listo = dentro = false
    canal = null
    gente.clear()
    turno++
    esperas.forEach(f => f({ evt: 'ERROR', data: { message: T('Discord se ha cerrado') } }))
    esperas.clear()
    cambio()
  }

  function llega(trozo) {
    recibido = Buffer.concat([recibido, trozo])
    while (recibido.length >= 8) {
      const op = recibido.readInt32LE(0)
      const largo = recibido.readInt32LE(4)
      if (largo < 0 || largo > 8e6) return enchufe.destroy()
      if (recibido.length < 8 + largo) return
      const cuerpo = recibido.subarray(8, 8 + largo)
      recibido = recibido.subarray(8 + largo)
      let m
      try {
        m = JSON.parse(cuerpo.toString('utf8'))
      } catch {
        continue
      }
      if (op === 3) enviar(4, m)
      else if (op === 2) {
        error = m.code === 4000 ? T('Ese Application ID no existe') : (m.message || T('Discord ha cortado la conexión'))
        cambio()
      } else if (op === 1) mensaje(m)
    }
  }

  function mensaje(m) {
    if (m.nonce && esperas.has(m.nonce)) {
      const f = esperas.get(m.nonce)
      esperas.delete(m.nonce)
      return f(m)
    }
    if (m.cmd !== 'DISPATCH') return
    const d = m.data || {}
    if (m.evt === 'READY') {
      listo = true
      if (alListo) alListo()
      else if (leer().ficha) entrar().catch(() => {})
    } else if (m.evt === 'VOICE_CHANNEL_SELECT') mirarCanal()
    else if (m.evt === 'VOICE_SETTINGS_UPDATE') ponerVoz(d)
    else if (m.evt === 'SPEAKING_START' || m.evt === 'SPEAKING_STOP') {
      const p = gente.get(d.user_id)
      if (p) p.habla = m.evt === 'SPEAKING_START'
      cambio()
    } else if (m.evt === 'VOICE_STATE_DELETE') {
      if (d.user) gente.delete(d.user.id)
      cambio()
    } else if (m.evt === 'VOICE_STATE_CREATE' || m.evt === 'VOICE_STATE_UPDATE') {
      apuntar(d)
      cambio()
    } else if (m.evt === 'NOTIFICATION_CREATE') {
      // tipo 3 = alguien ha empezado una llamada
      if ((d.message && d.message.type === 3) || LLAMADA.test(d.body || '')) llamada({ nombre: d.title || T('Alguien'), foto: d.icon_url })
    }
  }

  let alListo = null

  // ---- permiso ----
  async function cambiarPorFicha(datos) {
    const { cliente, secreto } = leer()
    const cuerpo = new URLSearchParams({ client_id: cliente, ...(secreto && { client_secret: secreto }), ...datos })
    const r = await fetch('https://discord.com/api/oauth2/token', { method: 'POST', body: cuerpo, signal: AbortSignal.timeout(15000) })
    const j = await r.json().catch(() => ({}))
    if (!r.ok || !j.access_token) throw Object.assign(new Error(j.error_description || j.error || 'error ' + r.status), { oauth: j.error || 'error' })
    guardar({ ...leer(), ficha: { acceso: j.access_token, refresco: j.refresh_token } })
  }

  async function entrar() {
    const { ficha } = leer()
    if (!ficha) return
    try {
      await autentificar(ficha.acceso)
    } catch (e) {
      // el permiso dura una semana: se renueva solo
      if (e.codigo !== 4009 || !ficha.refresco) return falla(e)
      try {
        await cambiarPorFicha({ grant_type: 'refresh_token', refresh_token: ficha.refresco })
        await autentificar(leer().ficha.acceso)
      } catch (e2) {
        if (e2.oauth === 'invalid_grant') guardar({ ...leer(), ficha: null })
        return falla(e2)
      }
    }
  }

  function falla(e) {
    error = e.oauth === 'invalid_client' || e.oauth === 'unauthorized_client'
      ? T('Activa «Public Client» en OAuth2, o pega aquí el Client Secret')
      : e.codigo === 5000 || /denied|cancel/i.test(e.message) ? T('No has dado permiso en Discord') : e.message
    cambio()
    throw e
  }

  async function autentificar(acceso) {
    const d = await orden('AUTHENTICATE', { access_token: acceso })
    yo = d.user && d.user.id
    dentro = true
    error = ''
    for (const evt of ['VOICE_CHANNEL_SELECT', 'VOICE_SETTINGS_UPDATE', 'NOTIFICATION_CREATE']) await orden('SUBSCRIBE', {}, evt).catch(() => {})
    await orden('GET_VOICE_SETTINGS').then(ponerVoz).catch(() => {})
    await mirarCanal()
    cambio()
  }

  async function vincular(cliente, secreto) {
    cliente = String(cliente || '').trim()
    if (!/^\d{15,22}$/.test(cliente)) {
      error = T('El Application ID son solo números (unos 18 o 19)')
      return cambio()
    }
    if (vinculando) return
    olvidar()
    guardar({ cliente, secreto: String(secreto || '').trim() || undefined })
    parado = false
    vinculando = true
    error = ''
    cambio()
    try {
      await new Promise((bien, mal) => {
        const reloj = setTimeout(() => mal(new Error(error || T('Abre Discord en este PC y vuelve a intentarlo'))), 6000)
        alListo = () => {
          clearTimeout(reloj)
          bien()
        }
        conectar()
      }).finally(() => alListo = null)
      const secretoPkce = crypto.randomBytes(48).toString('base64url')
      const reto = crypto.createHash('sha256').update(secretoPkce).digest('base64url')
      const { code } = await orden('AUTHORIZE', { client_id: cliente, scopes: PERMISOS, code_challenge: reto, code_challenge_method: 'S256' }, null, 120000)
      await cambiarPorFicha({ grant_type: 'authorization_code', code, redirect_uri: VUELTA, code_verifier: secretoPkce })
      await entrar()
    } catch (e) {
      if (!error) await Promise.resolve().then(() => falla(e)).catch(() => {})
      cortar()
    } finally {
      vinculando = false
      cambio()
    }
  }

  function cortar() {
    clearTimeout(reintento)
    const viejo = enchufe
    enchufe = null
    if (viejo) viejo.destroy()
    caido()
  }

  function olvidar() {
    cortar()
    guardar({})
    voz = { mute: false, deaf: false }
    yo = null
  }

  // ---- canal de voz ----
  function ponerVoz(d) {
    voz = { mute: Boolean(d.mute), deaf: Boolean(d.deaf) }
    cambio()
  }

  function apuntar(d) {
    const u = d.user
    if (!u) return
    const v = d.voice_state || {}
    const antes = gente.get(u.id)
    gente.set(u.id, {
      id: u.id,
      nombre: d.nick || u.global_name || u.username,
      mute: Boolean(v.mute || v.self_mute),
      sordo: Boolean(v.deaf || v.self_deaf),
      habla: antes ? antes.habla : false
    })
    traerCara(u)
  }

  async function traerCara(u) {
    if (caras.get(u.id) === u.avatar || !/^\d+$/.test(u.id) || !/^(a_)?[0-9a-f]{32}$/.test(u.avatar || '')) return
    caras.set(u.id, u.avatar)
    try {
      const r = await fetch(`https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png?size=64`, { signal: AbortSignal.timeout(10000) })
      if (!r.ok) throw new Error(r.status)
      cara(u.id, 'data:image/png;base64,' + Buffer.from(await r.arrayBuffer()).toString('base64'))
    } catch {
      caras.delete(u.id)
    }
  }

  async function mirarCanal() {
    const mio = ++turno
    const anterior = canal
    const d = await orden('GET_SELECTED_VOICE_CHANNEL').catch(() => null)
    if (mio !== turno) return
    const mismo = anterior && d && anterior.id === d.id
    if (anterior && !mismo) DEL_CANAL.forEach(evt => orden('UNSUBSCRIBE', { channel_id: anterior.id }, evt).catch(() => {}))
    gente = new Map()
    canal = d ? { id: d.id, nombre: d.name || T('Llamada') } : null
    if (d) {
      ;(d.voice_states || []).forEach(apuntar)
      if (!mismo) DEL_CANAL.forEach(evt => orden('SUBSCRIBE', { channel_id: d.id }, evt).catch(() => {}))
    }
    cambio()
  }

  async function mandar(que) {
    try {
      if (que === 'mute') ponerVoz(await orden('SET_VOICE_SETTINGS', voz.deaf ? { deaf: false, mute: false } : { mute: !voz.mute }))
      if (que === 'sordo') ponerVoz(await orden('SET_VOICE_SETTINGS', { deaf: !voz.deaf }))
      if (que === 'colgar') {
        await orden('SELECT_VOICE_CHANNEL', { channel_id: null })
        await mirarCanal()
      }
      return true
    } catch {
      return false
    }
  }

  return {
    empezar: () => leer().ficha && conectar(),
    parar: () => {
      parado = true
      cortar()
    },
    estado,
    vincular,
    olvidar,
    mandar
  }
}
