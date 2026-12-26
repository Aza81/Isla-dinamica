// ---------- Discord: quién habla, silenciarte y llamadas ----------
const dc = Object.fromEntries(['titulo', 'sub', 'gente', 'cliente', 'secreto', 'conectar', 'mute', 'sordo', 'colgar'].map(n => [n, document.getElementById('dc-' + n)]))
const vozReposo = document.querySelector('.voz-reposo')
const caras = new Map()
let voz = { vinculado: false, conectado: false, gente: [], canal: null }
let hablaTimer = null

const enLlamada = () => Boolean(voz.conectado && voz.canal)

function pintarVoz(nueva) {
  const antes = voz
  voz = nueva
  isla.classList.toggle('sin-discord', !voz.vinculado)
  isla.classList.toggle('en-llamada', enLlamada())

  // la pantalla de Discord solo está entre las flechas si se usa
  const sitio = orden.indexOf('discord')
  if (voz.vinculado && sitio < 0) orden.splice(orden.indexOf('camara'), 0, 'discord')
  if (!voz.vinculado && sitio >= 0) orden.splice(sitio, 1)
  document.querySelector('[data-v="discord"]').hidden = !voz.vinculado

  document.getElementById('aj-discord-txt').textContent = !voz.vinculado ? T('Quién habla, llamadas y silenciarte desde aquí') : voz.conectado ? T('Conectado') : T('Discord está cerrado')
  dc.titulo.textContent = enLlamada() ? voz.canal.nombre : 'Discord'
  dc.sub.textContent = voz.vinculando ? T('Acepta el permiso en la ventana de Discord')
    : voz.error || (!voz.vinculado ? T('Se hace una sola vez') : !voz.conectado ? T('Discord está cerrado') : enLlamada() ? (voz.gente.length === 1 ? T('Solo estás tú') : T`${voz.gente.length} personas`) : T('Conectado'))
  dc.sub.classList.toggle('mal', Boolean(voz.error))
  dc.conectar.disabled = voz.vinculando
  dc.conectar.textContent = voz.vinculando ? T('Esperando…') : T('Conectar')
  if (/Client Secret/.test(voz.error || '')) dc.secreto.hidden = false
  if (!escribiendo && !dc.cliente.value) dc.cliente.value = voz.cliente || ''

  dc.mute.innerHTML = icono(voz.mute ? 'microNo' : 'micro')
  dc.mute.classList.toggle('callado', Boolean(voz.mute))
  dc.sordo.innerHTML = icono(voz.sordo ? 'auricularesNo' : 'auriculares')
  dc.sordo.classList.toggle('callado', Boolean(voz.sordo))

  pintarGente()
  pintarQuienHabla()
  if (!antes.vinculado && voz.vinculado && voz.conectado) encolarAviso('notif', () => pintarNotif({ titulo: T('Discord conectado'), texto: T('Entra en un canal de voz y pruébalo'), logo: 'discord', color: '#5865f2' }), 4000)
}

let firmaGente = ''

function pintarGente() {
  if (!enLlamada()) {
    firmaGente = ''
    const p = document.createElement('p')
    p.textContent = voz.conectado ? T('No estás en ningún canal de voz') : T('Abre Discord y se conecta solo')
    return dc.gente.replaceChildren(p)
  }
  // si solo cambia quién habla, no se rehace la lista
  const firma = JSON.stringify([voz.gente.map(p => [p.id, p.nombre, p.mute, p.sordo, caras.has(p.id)])])
  if (firma !== firmaGente) {
    firmaGente = firma
    dc.gente.replaceChildren(...voz.gente.map(p => {
      const caja = document.createElement('div')
      caja.className = 'dc-persona'
      const cara = document.createElement('span')
      if (caras.has(p.id)) cara.style.backgroundImage = `url("${caras.get(p.id)}")`
      else cara.textContent = (p.nombre || '?').charAt(0).toUpperCase()
      const nombre = document.createElement('b')
      nombre.textContent = p.yo ? T('Tú') : p.nombre
      caja.append(cara, nombre)
      if (p.mute || p.sordo) {
        const marca = document.createElement('i')
        marca.innerHTML = icono(p.sordo ? 'auricularesNo' : 'microNo')
        caja.append(marca)
      }
      return caja
    }))
  }
  voz.gente.forEach((p, i) => dc.gente.children[i].classList.toggle('habla', p.habla))
}

function pintarQuienHabla() {
  const quien = enLlamada() && !tiempoActivo.modo && voz.gente.find(p => p.habla && !p.yo)
  if (quien) {
    clearTimeout(hablaTimer)
    hablaTimer = null
    vozReposo.firstChild.src = caras.get(quien.id) || 'logos/discord.svg'
    vozReposo.firstChild.classList.toggle('sin-cara', !caras.has(quien.id))
    vozReposo.lastChild.textContent = quien.nombre
    isla.classList.add('con-voz')
  } else if (!enLlamada()) isla.classList.remove('con-voz')
  // entre frase y frase se queda un momento, para que no parpadee
  else if (!hablaTimer) hablaTimer = setTimeout(() => {
    hablaTimer = null
    isla.classList.remove('con-voz')
  }, 1200)
}

// ---------- llamadas ----------
let ultimaLlamada = 0

// también valen las notificaciones de Windows, así que funciona sin conectar Discord
const esLlamada = n => /discord/i.test(n.app || '') && /llamada entrante|te está llamando|incoming call|is calling|started a call|ha iniciado una llamada/i.test(`${n.titulo} ${n.texto}`)

function avisarLlamada(nombre, foto) {
  if (Date.now() - ultimaLlamada < 15000 || noMolestar()) return
  ultimaLlamada = Date.now()
  sistema.asomar(12000)
  encolarAviso('notif', () => pintarNotif({
    app: 'Discord',
    titulo: nombre || T('Llamada de Discord'),
    texto: T('Te está llamando · pulsa para abrir'),
    foto,
    logo: 'discord',
    color: '#5865f2',
    accion: () => sistema.abrir('discordApp')
  }), 11000, 15000, true)
}

sistema.alDiscord(pintarVoz)
sistema.alDiscordCara((id, imagen) => {
  caras.set(id, imagen)
  pintarVoz(voz)
})
sistema.alDiscordLlamada(quien => avisarLlamada(quien.nombre, quien.foto))
sistema.discord().then(pintarVoz)

document.getElementById('aj-discord').addEventListener('click', () => poner('discord'))
document.getElementById('dc-abrir').addEventListener('click', () => sistema.abrir('discordDev'))
document.getElementById('dc-copiar').addEventListener('click', e => {
  sistema.copiar('http://127.0.0.1')
  e.target.textContent = T('Copiado')
  setTimeout(() => e.target.textContent = T('Copiar'), 1500)
})
dc.conectar.addEventListener('click', () => sistema.discordVincular(dc.cliente.value, dc.secreto.value))
dc.cliente.addEventListener('keydown', e => e.key === 'Enter' && dc.conectar.click())
dc.mute.addEventListener('click', () => sistema.discordMandar('mute'))
dc.sordo.addEventListener('click', () => sistema.discordMandar('sordo'))
dc.colgar.addEventListener('click', () => sistema.discordMandar('colgar'))
document.getElementById('dc-olvidar').addEventListener('click', () => sistema.discordOlvidar())
