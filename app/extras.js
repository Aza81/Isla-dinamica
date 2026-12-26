// ---------- no molestar ----------
const botonMolestar = document.getElementById('btn-molestar')
let molestarHasta = Number(localStorage.getItem('molestarHasta')) || 0

function noMolestar() {
  return Date.now() < molestarHasta
}

function pintarMolestar() {
  const activo = noMolestar()
  botonMolestar.classList.toggle('on', activo)
  botonMolestar.title = activo
    ? T`No molestar hasta las ${new Date(molestarHasta).toLocaleTimeString(region(), { hour: '2-digit', minute: '2-digit' })}`
    : T('No molestar durante 1 hora')
}

botonMolestar.addEventListener('click', () => {
  molestarHasta = noMolestar() ? 0 : Date.now() + 3600000
  localStorage.setItem('molestarHasta', molestarHasta)
  pintarMolestar()
})

pintarMolestar()
setInterval(pintarMolestar, 20000)

// ---------- recordatorios: notas del calendario que llevan hora ("17:30 dentista") ----------
const HORA_NOTA = /\b([01]?\d|2[0-3])[:h]([0-5]\d)\b/g
let recordados = []
try {
  recordados = JSON.parse(localStorage.getItem('recordados')) || []
} catch {}

function citasDe(nota) {
  const horas = [...nota.matchAll(HORA_NOTA)]
  return horas.map((h, i) => {
    // cada hora se queda con el texto que la sigue; si no hay, con el que la precede
    const detras = nota.slice(h.index + h[0].length, horas[i + 1] ? horas[i + 1].index : undefined)
    const limpiar = t => t.replace(/^[\s,;.\-–·]+|[\s,;.\-–·]+$/g, '')
    return { minuto: h[1] * 60 + Number(h[2]), hora: `${h[1].padStart(2, '0')}:${h[2]}`, texto: limpiar(detras) || (i === 0 && limpiar(nota.slice(0, h.index))) || T('Recordatorio') }
  })
}

function mirarRecordatorios() {
  if (!ajustes.recordatorios) return
  const ahora = new Date()
  const clave = claveDia(ahora)
  const nota = leerNotas()[clave]
  if (!nota) return
  const minuto = ahora.getHours() * 60 + ahora.getMinutes()
  recordados = recordados.filter(r => r.startsWith(clave))
  citasDe(nota).forEach(cita => {
    const falta = cita.minuto - minuto
    const tipo = falta > 0 && falta <= 10 ? 'antes' : falta <= 0 && falta > -3 ? 'ya' : ''
    const marca = `${clave}|${cita.hora}|${cita.texto}|${tipo}`
    if (!tipo || recordados.includes(marca)) return
    recordados.push(marca)
    localStorage.setItem('recordados', JSON.stringify(recordados))
    sistema.asomar(9000)
    encolarAviso('notif', () => pintarNotif({
      titulo: cita.texto,
      texto: tipo === 'ya' ? T`Es la hora · ${cita.hora}` : T`Dentro de ${falta} min · ${cita.hora}`,
      dibujo: 'crono',
      color: '#ff375f'
    }), 7000, 10 * 60 * 1000, true)
  })
}

// espera a que se termine de escribir la nota antes de avisar por ella
setInterval(() => {
  if (!escribiendo) mirarRecordatorios()
}, 15000)
setTimeout(mirarRecordatorios, 3000)

// ---------- punto de micrófono y cámara en uso ----------
const puntoUso = document.getElementById('punto-uso')

async function mirarPrivacidad() {
  const p = ajustes.privacidad ? await sistema.privacidad() : null
  const micro = p ? [].concat(p.micro || []) : []
  const camaras = p ? [].concat(p.camara || []) : []
  puntoUso.className = 'punto-uso' + (camaras.length ? ' camara' : micro.length ? ' micro' : '')
  puntoUso.title = [camaras.length && T`Cámara: ${camaras.join(', ')}`, micro.length && T`Micrófono: ${micro.join(', ')}`].filter(Boolean).join(' · ')
}

cada(5000, mirarPrivacidad)

// ---------- comprobaciones ----------
sistema.hayBateria().then(hay => isla.classList.toggle('sin-bateria', hay === false))

const NOMBRES_SALUD = { volumen: T('el volumen'), ventanas: T('detectar ventanas'), teclas: T('las teclas de música'), musica: T('la música') }

async function revisarSalud() {
  const s = await sistema.salud()
  const mal = s ? Object.keys(NOMBRES_SALUD).filter(k => !s[k]).map(k => NOMBRES_SALUD[k]) : [T('el ayudante de Windows')]
  document.getElementById('aj-salud').textContent = mal.length ? T('No funciona en este PC: ') + mal.join(', ') : ''
}
