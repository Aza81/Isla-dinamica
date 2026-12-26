// del lunes 1 de enero de 2024 en adelante, para sacar la inicial de cada día
document.querySelector('.cal-semana').replaceChildren(...Array.from({ length: 7 }, (_, i) => {
  const dia = document.createElement('span')
  dia.textContent = new Date(2024, 0, 1 + i).toLocaleDateString(region(), { weekday: 'narrow' })
  return dia
}))
const gridDias = document.getElementById('cal-dias')
const campoNota = document.getElementById('cal-nota')
let mesVisto = new Date()
mesVisto.setDate(1)
let diaElegido = new Date()

todos('.v-calendario > *').forEach((el, i) => el.style.setProperty('--i', i))

function claveDia(fecha) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}

function mismoDia(a, b) {
  return claveDia(a) === claveDia(b)
}

function pascua(anio) {
  const a = anio % 19
  const b = Math.floor(anio / 100)
  const c = anio % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(anio, mes - 1, dia)
}

function festivos(anio) {
  // son los de España: en inglés no se enseñan
  if (region() !== 'es-ES') return {}
  const lista = {
    [`${anio}-01-01`]: 'Año Nuevo',
    [`${anio}-01-06`]: 'Reyes',
    [`${anio}-05-01`]: 'Día del Trabajo',
    [`${anio}-08-15`]: 'Asunción',
    [`${anio}-10-12`]: 'Fiesta Nacional',
    [`${anio}-11-01`]: 'Todos los Santos',
    [`${anio}-12-06`]: 'Día de la Constitución',
    [`${anio}-12-08`]: 'Inmaculada Concepción',
    [`${anio}-12-25`]: 'Navidad'
  }
  const viernesSanto = pascua(anio)
  viernesSanto.setDate(viernesSanto.getDate() - 2)
  lista[claveDia(viernesSanto)] = 'Viernes Santo'
  return lista
}

function leerMetas() {
  try {
    return JSON.parse(localStorage.getItem('metas')) || []
  } catch {
    return []
  }
}

function guardarMetas(lista) {
  localStorage.setItem('metas', JSON.stringify(lista))
}

function diasHasta(clave) {
  const [a, m, d] = clave.split('-').map(Number)
  const objetivo = new Date(a, m - 1, d)
  const hoy = new Date()
  objetivo.setHours(0, 0, 0, 0)
  hoy.setHours(0, 0, 0, 0)
  return Math.round((objetivo - hoy) / 86400000)
}

function leerNotas() {
  try {
    return JSON.parse(localStorage.getItem('notas')) || {}
  } catch {
    return {}
  }
}

function guardarNota(clave, texto) {
  const notas = leerNotas()
  if (texto.trim()) notas[clave] = texto.trim()
  else delete notas[clave]
  localStorage.setItem('notas', JSON.stringify(notas))
}

function pintarCalendario() {
  const anio = mesVisto.getFullYear()
  const mes = mesVisto.getMonth()
  const hoy = new Date()
  const libres = { ...festivos(anio - 1), ...festivos(anio), ...festivos(anio + 1) }
  const notas = leerNotas()
  const metas = leerMetas()
  document.getElementById('cal-mes').textContent = `${new Date(anio, mes).toLocaleDateString(region(), { month: 'long' })} ${anio}`
  const primero = new Date(anio, mes, 1)
  const hueco = (primero.getDay() + 6) % 7
  const celdas = []
  for (let i = 0; i < 42; i++) {
    const fecha = new Date(anio, mes, 1 - hueco + i)
    const clave = claveDia(fecha)
    const clases = ['dia']
    if (fecha.getMonth() !== mes) clases.push('fuera')
    if (mismoDia(fecha, hoy)) clases.push('hoy')
    if (mismoDia(fecha, diaElegido)) clases.push('elegido')
    if (libres[clave] || fecha.getDay() === 0) clases.push('festivo')
    if (notas[clave]) clases.push('con-nota')
    if (metas.includes(clave)) clases.push('objetivo')
    celdas.push(`<button class="${clases.join(' ')}" data-fecha="${clave}">${fecha.getDate()}</button>`)
  }
  gridDias.innerHTML = celdas.join('')
  pintarDetalle()
  pintarCuenta()
}

function pintarCuenta() {
  const banner = document.getElementById('cal-cuenta')
  const notas = leerNotas()
  const proxima = leerMetas()
    .map(clave => ({ clave, dias: diasHasta(clave) }))
    .filter(meta => meta.dias >= 0)
    .sort((a, b) => a.dias - b.dias)[0]
  banner.replaceChildren()
  isla.classList.toggle('con-cuenta', Boolean(proxima))
  if (!proxima) {
    banner.classList.remove('visible')
    delete banner.dataset.fecha
    return
  }
  const cuando = proxima.dias === 0 ? T('¡hoy!') : proxima.dias === 1 ? T('mañana') : T`faltan ${proxima.dias} días`
  const ico = document.createElement('span')
  ico.className = 'ct-ico'
  ico.innerHTML = icono('arena')
  const texto = document.createElement('span')
  texto.className = 'ct-txt'
  texto.textContent = notas[proxima.clave] || T('Cuenta atrás')
  const fuerte = document.createElement('strong')
  fuerte.textContent = cuando
  banner.append(ico, texto, fuerte)
  banner.dataset.fecha = proxima.clave
  banner.classList.add('visible')
}

function pintarDetalle() {
  const clave = claveDia(diaElegido)
  const texto = diaElegido.toLocaleDateString(region(), { weekday: 'long', day: 'numeric', month: 'long' })
  document.getElementById('cal-sel').textContent = texto.charAt(0).toUpperCase() + texto.slice(1)
  document.getElementById('cal-festivo').textContent = festivos(diaElegido.getFullYear())[clave] || ''
  if (document.activeElement !== campoNota) campoNota.value = leerNotas()[clave] || ''
  document.getElementById('cal-meta').classList.toggle('on', leerMetas().includes(clave))
}

gridDias.addEventListener('click', evento => {
  const boton = evento.target.closest('.dia')
  if (!boton) return
  const [anio, mes, dia] = boton.dataset.fecha.split('-').map(Number)
  diaElegido = new Date(anio, mes - 1, dia)
  if (mes - 1 !== mesVisto.getMonth()) mesVisto = new Date(anio, mes - 1, 1)
  campoNota.blur()
  pintarCalendario()
})

document.getElementById('cal-meta').addEventListener('click', () => {
  const clave = claveDia(diaElegido)
  const metas = leerMetas()
  const i = metas.indexOf(clave)
  if (i >= 0) metas.splice(i, 1)
  else metas.push(clave)
  guardarMetas(metas)
  pintarCalendario()
})

document.getElementById('cal-cuenta').addEventListener('click', function () {
  if (!this.dataset.fecha) return
  const [anio, mes, dia] = this.dataset.fecha.split('-').map(Number)
  diaElegido = new Date(anio, mes - 1, dia)
  mesVisto = new Date(anio, mes - 1, 1)
  pintarCalendario()
})

document.getElementById('cal-ant').addEventListener('click', () => {
  mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() - 1, 1)
  pintarCalendario()
})

document.getElementById('cal-sig').addEventListener('click', () => {
  mesVisto = new Date(mesVisto.getFullYear(), mesVisto.getMonth() + 1, 1)
  pintarCalendario()
})

document.getElementById('cal-hoy').addEventListener('click', () => {
  diaElegido = new Date()
  mesVisto = new Date(diaElegido.getFullYear(), diaElegido.getMonth(), 1)
  pintarCalendario()
})

campoNota.addEventListener('input', () => {
  guardarNota(claveDia(diaElegido), campoNota.value)
  const celda = gridDias.querySelector(`[data-fecha="${claveDia(diaElegido)}"]`)
  if (celda) celda.classList.toggle('con-nota', Boolean(campoNota.value.trim()))
})

campoNota.addEventListener('keydown', evento => {
  if (evento.key === 'Enter') campoNota.blur()
})

pintarCalendario()
setInterval(() => {
  if (estado !== 'calendario') pintarCalendario()
}, 60 * 1000)
