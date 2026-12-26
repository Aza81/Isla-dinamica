const NUBE = 'M7.5 18h9.5a4 4 0 0 0 .5-7.97 5.5 5.5 0 0 0-10.6-1A4.5 4.5 0 0 0 7.5 18z'
const RAYOS = 'M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4'

const dibujosTiempo = {
  sol: `<circle cx="12" cy="12" r="4.3" fill="#ffd60a"/><path stroke="#ffd60a" d="${RAYOS}"/>`,
  luna: '<path fill="#e5e5ea" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  solNube: `<g transform="translate(-3 -3) scale(.75)"><circle cx="12" cy="12" r="4.3" fill="#ffd60a"/><path stroke="#ffd60a" d="${RAYOS}"/></g><path fill="#e5e5ea" transform="translate(2 2) scale(.92)" d="${NUBE}"/>`,
  lunaNube: `<path fill="#aeaeb2" transform="translate(-2 -2) scale(.7)" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path fill="#e5e5ea" transform="translate(2 2) scale(.92)" d="${NUBE}"/>`,
  nube: `<path fill="#d1d1d6" d="${NUBE}"/>`,
  niebla: '<path stroke="#aeaeb2" d="M4 9h16M6 13h12M4 17h16"/>',
  llovizna: `<path fill="#d1d1d6" transform="translate(0 -3)" d="${NUBE}"/><path stroke="#64d2ff" d="M9 18.5v1.5M13 18.5v1.5M17 18.5v1.5"/>`,
  lluvia: `<path fill="#d1d1d6" transform="translate(0 -3)" d="${NUBE}"/><path stroke="#64d2ff" d="m9 18-1 3M13 18l-1 3M17 18l-1 3"/>`,
  nieve: `<path fill="#d1d1d6" transform="translate(0 -3)" d="${NUBE}"/><path stroke="#fff" stroke-width="2.4" d="M9 19.5h.01M13 21h.01M17 19.5h.01"/>`,
  tormenta: `<path fill="#aeaeb2" transform="translate(0 -3)" d="${NUBE}"/><path stroke="#ffd60a" d="m13 15-2.5 3.5h3L11 22"/>`
}

const textosTiempo = {
  sol: T('Despejado'),
  luna: T('Despejado'),
  solNube: T('Poco nuboso'),
  lunaNube: T('Poco nuboso'),
  nube: T('Nublado'),
  niebla: T('Niebla'),
  llovizna: T('Llovizna'),
  lluvia: T('Lluvia'),
  nieve: T('Nieve'),
  tormenta: T('Tormenta')
}

function tipoTiempo(codigo, dia = 1) {
  if (codigo === 0) return dia ? 'sol' : 'luna'
  if (codigo <= 2) return dia ? 'solNube' : 'lunaNube'
  if (codigo === 3) return 'nube'
  if (codigo <= 48) return 'niebla'
  if (codigo <= 57) return 'llovizna'
  if (codigo <= 67 || (codigo >= 80 && codigo <= 82)) return 'lluvia'
  if (codigo <= 77 || codigo === 85 || codigo === 86) return 'nieve'
  return 'tormenta'
}

function iconoTiempo(codigo, dia) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${dibujosTiempo[tipoTiempo(codigo, dia)]}</svg>`
}

const vistaTiempo = document.querySelector('.v-tiempo')
const inputCiudad = document.getElementById('input-ciudad')
const grados = valor => Math.round(valor) + '°'
let cargandoTiempo = false

todos('.v-tiempo > *').forEach((el, i) => el.style.setProperty('--i', i))

function pintarTiempo(datos) {
  if (datos.sinCiudad) {
    vistaTiempo.classList.add('editando')
    document.getElementById('clima-estado').textContent = T('¿De qué ciudad quieres el tiempo?')
    document.getElementById('clima-icono').innerHTML = iconoTiempo(2, 1)
    document.getElementById('clima-temp').textContent = ''
    return
  }
  if (document.activeElement !== inputCiudad) vistaTiempo.classList.remove('editando')
  if (datos.error || !datos.actual) {
    document.getElementById('clima-estado').textContent = T('Sin conexión')
    document.getElementById('clima-ciudad').textContent = datos.ciudad || ''
    return
  }
  const { actual, horas, dias } = datos
  const tipo = tipoTiempo(actual.weather_code, actual.is_day)
  isla.classList.add('con-clima')
  todos('.ico-clima').forEach(el => el.innerHTML = iconoTiempo(actual.weather_code, actual.is_day))
  todos('.temp').forEach(el => el.textContent = grados(actual.temperature_2m))
  document.getElementById('clima-icono').innerHTML = iconoTiempo(actual.weather_code, actual.is_day)
  document.getElementById('clima-temp').textContent = grados(actual.temperature_2m)
  document.getElementById('clima-estado').textContent = textosTiempo[tipo]
  document.getElementById('clima-ciudad').textContent = datos.ciudad
  document.getElementById('clima-extra').textContent = T`Sensación ${grados(actual.apparent_temperature)} · ${actual.relative_humidity_2m}% hum. · ${Math.round(actual.wind_speed_10m)} ${datos.unidadViento || 'km/h'}`
  document.getElementById('clima-max').textContent = T('Máx ') + grados(dias.temperature_2m_max[0])
  document.getElementById('clima-min').textContent = T('Mín ') + grados(dias.temperature_2m_min[0])

  const ahora = actual.time.slice(0, 13)
  let inicio = horas.time.findIndex(hora => hora.slice(0, 13) >= ahora)
  if (inicio < 0) inicio = 0
  const columnasHoras = []
  for (let i = 0; i < 6; i++) {
    const indice = inicio + i * 2
    if (indice >= horas.time.length) break
    const etiqueta = i === 0 ? T('Ahora') : horas.time[indice].slice(11, 13) + 'h'
    columnasHoras.push(`<div class="col-clima"><small>${etiqueta}</small><span class="mini-icono">${iconoTiempo(horas.weather_code[indice], horas.is_day[indice])}</span><b>${grados(horas.temperature_2m[indice])}</b></div>`)
  }
  document.getElementById('clima-horas').innerHTML = columnasHoras.join('')

  document.getElementById('clima-dias').innerHTML = dias.time.map((fecha, i) => {
    const etiqueta = i === 0 ? T('Hoy') : new Date(fecha + 'T12:00').toLocaleDateString(region(), { weekday: 'short' }).replace(/^./, l => l.toUpperCase()).replace('.', '')
    const lluvia = dias.precipitation_probability_max[i]
    return `<div class="col-clima"><small>${etiqueta}</small><span class="mini-icono">${iconoTiempo(dias.weather_code[i], 1)}</span><b>${grados(dias.temperature_2m_max[i])}<em>${grados(dias.temperature_2m_min[i])}</em></b>${lluvia >= 30 ? `<i class="prob">${lluvia}%</i>` : ''}</div>`
  }).join('')
}

async function cargarTiempo(forzar = false) {
  if (cargandoTiempo) return
  cargandoTiempo = true
  const datos = await sistema.tiempo(forzar)
  cargandoTiempo = false
  if (datos) pintarTiempo(datos)
}

document.getElementById('btn-ciudad').addEventListener('click', () => {
  vistaTiempo.classList.add('editando')
  inputCiudad.value = ''
  sistema.teclado(true)
  setTimeout(() => inputCiudad.focus(), 60)
})

inputCiudad.addEventListener('keydown', async evento => {
  if (evento.key !== 'Enter' || !inputCiudad.value.trim()) return
  inputCiudad.disabled = true
  const ciudad = await sistema.buscarCiudad(inputCiudad.value.trim())
  inputCiudad.disabled = false
  if (!ciudad) {
    inputCiudad.value = ''
    inputCiudad.placeholder = T('No la encuentro, prueba otra')
    inputCiudad.focus()
    return
  }
  inputCiudad.placeholder = T('Escribe tu ciudad y pulsa Enter')
  vistaTiempo.classList.remove('editando')
  inputCiudad.blur()
  cargarTiempo(true)
})

inputCiudad.addEventListener('blur', () => {
  if (isla.classList.contains('con-clima')) vistaTiempo.classList.remove('editando')
})

cargarTiempo()
setInterval(cargarTiempo, 10 * 60 * 1000)
