const avisoActivo = clave => typeof ajustes === 'undefined' || ajustes[clave] !== false

// ---------- cola de avisos temporales (notificaciones, batería, temporizador, recordatorios) ----------
const colaAvisos = []
let mostrandoAviso = false
let reintento = null

// urgente: se cuela delante y no se pierde aunque lleguen muchos avisos a la vez
function encolarAviso(vista, pintar, ms, vidaMax = 20000, urgente = false) {
  colaAvisos[urgente ? 'unshift' : 'push']({ vista, pintar, ms, urgente, caduca: Date.now() + vidaMax })
  while (colaAvisos.length > 5) {
    const sobra = colaAvisos.findIndex(aviso => !aviso.urgente)
    colaAvisos.splice(sobra < 0 ? 0 : sobra, 1)
  }
  sacarAviso()
}

function sacarAviso() {
  clearTimeout(reintento)
  while (colaAvisos.length && Date.now() > colaAvisos[0].caduca) colaAvisos.shift()
  if (mostrandoAviso || !colaAvisos.length) return
  if (!['reposo', 'hover', 'aviso', 'vol'].includes(estado)) {
    reintento = setTimeout(sacarAviso, 1500)
    return
  }
  const siguiente = colaAvisos.shift()
  mostrandoAviso = true
  siguiente.pintar()
  poner(siguiente.vista)
  setTimeout(() => {
    mostrandoAviso = false
    if (estado === siguiente.vista) poner(cerca ? 'hover' : 'reposo')
    reintento = setTimeout(sacarAviso, 400)
  }, siguiente.ms)
}

// ---------- notificaciones de Windows ----------
const notifTitulo = document.querySelector('.n-titulo')
const notifTexto = document.querySelector('.n-texto')
const notifIco = document.querySelector('.notif-ico')
const notisNota = document.getElementById('notis-nota')
let notisFallos = 0
let notisSiguiente = 0

// lo que pasa al pulsar la notificación que se está viendo
let accionNotif = null

function pintarNotif(n) {
  accionNotif = n.accion || null
  const app = (n.app || '').trim()
  const titulo = (n.titulo || '').trim()
  const texto = (n.texto || '').trim()
  notifTitulo.textContent = titulo || app || T('Notificación')
  notifTexto.textContent = [titulo ? app : '', texto].filter(Boolean).join(' · ') || app
  let hash = 0
  for (const letra of app || '?') hash = (hash * 31 + letra.charCodeAt(0)) % 360
  notifIco.classList.toggle('con-dibujo', Boolean(n.dibujo || n.logo))
  notifIco.classList.toggle('con-foto', Boolean(n.foto))
  if (n.foto) {
    // la persona o el grupo, y en la esquina la app por la que escribe
    notifIco.classList.remove('con-imagen', 'con-dibujo')
    notifIco.replaceChildren()
    notifIco.style.background = `center / cover no-repeat url("${n.foto}"), #2c2c2e`
    const chapa = n.logo ? `logos/${n.logo}.svg` : n.icono
    if (chapa) {
      const img = document.createElement('img')
      img.src = chapa
      if (n.logo) img.style.background = n.color
      img.classList.toggle('logo', Boolean(n.logo))
      notifIco.append(img)
    }
  } else if (n.logo) {
    const img = document.createElement('img')
    img.src = `logos/${n.logo}.svg`
    notifIco.classList.remove('con-imagen')
    notifIco.replaceChildren(img)
    notifIco.style.background = n.color
  } else if (n.dibujo) {
    notifIco.classList.remove('con-imagen')
    notifIco.innerHTML = icono(n.dibujo)
    notifIco.style.background = n.color
  } else if (n.icono) {
    notifIco.textContent = ''
    notifIco.classList.add('con-imagen')
    notifIco.style.background = `center / cover no-repeat url("${n.icono}"), #2c2c2e`
  } else {
    notifIco.classList.remove('con-imagen')
    notifIco.textContent = (app || '?').charAt(0).toUpperCase()
    notifIco.style.background = `linear-gradient(145deg, hsl(${hash} 70% 58%), hsl(${(hash + 40) % 360} 70% 42%))`
  }
}

let silencioPedido = null

function silencio(activo) {
  if (silencioPedido === activo) return
  silencioPedido = activo
  sistema.silenciarWindows(activo)
}

let mirando = false
let tapadaAntes = false

async function mirarNotificaciones() {
  if (mirando) return
  mirando = true
  try {
    await revisarNotificaciones()
  } finally {
    mirando = false
  }
}

async function revisarNotificaciones() {
  if (!avisoActivo('notis')) return silencio(false)
  if (Date.now() < notisSiguiente) return
  const r = await sistema.notificaciones()
  if (!r || r.acceso !== 'Allowed') {
    if (r) silencio(false)
    if (++notisFallos >= 3) {
      silencio(false)
      notisSiguiente = Date.now() + 5 * 60 * 1000
      notisNota.textContent = T('Windows no deja leerlas: Configuración > Privacidad > Notificaciones')
    }
    return
  }
  notisFallos = 0
  notisNota.textContent = ''

  // Con la isla tapada avisa Windows; con la isla a la vista, avisa ella. Así nunca se pierde un aviso ni sale dos veces.
  const tapada = ajustes.notisTapada !== false ? await sistema.islaTapada() : false
  if (tapada === tapadaAntes) silencio(ajustes.ocultarWindows !== false && !tapada)
  tapadaAntes = tapada

  ;[].concat(r.nuevas || []).forEach(n => {
    if (ajustes.iaCopia && /\b(claude|chatgpt)\b/i.test(n.app || '')) {
      const texto = (n.texto || n.titulo || '').trim()
      if (texto) {
        sistema.copiar(texto)
        n = { ...n, texto: T('Copiado al portapapeles · ') + texto }
      }
    }
    if (esLlamada(n)) return avisarLlamada(n.titulo, n.foto)
    if (!tapada && !noMolestar()) encolarAviso('notif', () => pintarNotif(n), 5200)
  })
}

setInterval(mirarNotificaciones, 3000)

// ---------- avisos de batería y carga ----------
const iconoBat = document.querySelector('.bat-ico')
const batTitulo = document.querySelector('.b-titulo')
const batTexto = document.querySelector('.b-texto')
const batPct = document.querySelector('.b-pct')

function duracion(segundos) {
  if (!Number.isFinite(segundos) || segundos <= 0) return ''
  const total = Math.round(segundos / 60)
  const h = Math.floor(total / 60)
  const m = total % 60
  return h ? `${h} h ${m} min` : `${m} min`
}

function avisarBateria(bateria, tipo) {
  if (isla.classList.contains('sin-bateria')) return
  const nivel = Math.round(bateria.level * 100)
  const colores = { enchufe: '#30d158', desenchufe: '#ffffff', baja: '#ff453a', llena: '#30d158' }
  const textos = {
    enchufe: [T('Cargando'), duracion(bateria.chargingTime) ? T`Completa en ${duracion(bateria.chargingTime)}` : T('Conectado a la corriente')],
    desenchufe: [T('Desconectado'), duracion(bateria.dischargingTime) ? T`Te quedan unas ${duracion(bateria.dischargingTime)}` : T('Funcionando con batería')],
    baja: [nivel <= 10 ? T('Batería muy baja') : T('Batería baja'), T('Conecta el cargador')],
    llena: [T('Batería completa'), T('Ya puedes desenchufar')]
  }
  encolarAviso('bat', () => {
    batTitulo.textContent = textos[tipo][0]
    batTexto.textContent = textos[tipo][1]
    batPct.textContent = nivel + '%'
    batPct.style.color = colores[tipo]
    iconoBat.style.setProperty('--bat-color', colores[tipo])
    iconoBat.style.setProperty('--nivel', nivel + '%')
    iconoBat.classList.toggle('cargando', tipo === 'enchufe' || tipo === 'llena')
  }, tipo === 'baja' ? 6000 : 3800, 8000)
}

navigator.getBattery().then(bateria => {
  const avisados = { 20: false, 10: false, llena: false }
  let cargaAntes = bateria.charging

  bateria.addEventListener('chargingchange', () => {
    if (bateria.charging === cargaAntes) return
    cargaAntes = bateria.charging
    if (bateria.charging) {
      avisados[20] = avisados[10] = false
    } else {
      avisados.llena = false
    }
    if (!avisoActivo('bateria')) return
    setTimeout(() => avisarBateria(bateria, bateria.charging ? 'enchufe' : 'desenchufe'), 700)
  })

  bateria.addEventListener('levelchange', () => {
    const nivel = Math.round(bateria.level * 100)
    if (!avisoActivo('bateria')) return
    if (bateria.charging) {
      if (nivel >= 100 && !avisados.llena) {
        avisados.llena = true
        avisarBateria(bateria, 'llena')
      }
      return
    }
    avisados.llena = false
    if (nivel > 20) avisados[20] = avisados[10] = false
    if (nivel <= 10 && !avisados[10]) {
      avisados[10] = avisados[20] = true
      avisarBateria(bateria, 'baja')
    } else if (nivel <= 20 && !avisados[20]) {
      avisados[20] = true
      avisarBateria(bateria, 'baja')
    }
  })
})
