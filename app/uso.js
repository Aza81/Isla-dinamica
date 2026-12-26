// Pantalla "Tu PC": procesador, memoria, disco y velocidad de la red. Solo mide mientras se está viendo.
const gigas = b => (b / 1073741824).toLocaleString(region(), { maximumFractionDigits: b < 107374182400 ? 1 : 0 })
let midiendo = false

function velocidad(b) {
  if (b >= 1048576) return (b / 1048576).toLocaleString(region(), { maximumFractionDigits: 1 }) + ' MB/s'
  return Math.round(b / 1024) + ' KB/s'
}

function medidor(id, parte, texto) {
  const el = document.getElementById(id)
  el.style.setProperty('--p', Math.round(parte) + '%')
  el.classList.toggle('alto', parte >= 90)
  el.querySelector('b').textContent = Math.round(parte) + '%'
  el.querySelector('small').textContent = texto
}

async function cargarUso() {
  if (midiendo) return
  midiendo = true
  const u = await sistema.uso()
  midiendo = false
  if (!u) return
  if (u.cpu != null) medidor('uso-cpu', u.cpu, T('en uso'))
  else setTimeout(cargarUso, 500)
  medidor('uso-ram', u.ram.usada / u.ram.total * 100, T`${gigas(u.ram.usada)} de ${gigas(u.ram.total)} GB`)
  if (u.disco) medidor('uso-disco', u.disco.usada / u.disco.total * 100, T`${gigas(u.disco.total - u.disco.usada)} GB libres`)
  if (u.red) {
    document.getElementById('uso-baja').textContent = velocidad(u.red.baja)
    document.getElementById('uso-sube').textContent = velocidad(u.red.sube)
  }
  const h = Math.floor(u.encendido / 3600)
  const m = Math.floor(u.encendido / 60) % 60
  document.getElementById('uso-encendido').textContent = T('Encendido desde hace ') + (h >= 48 ? T`${Math.floor(h / 24)} días` : h ? `${h} h ${m} min` : `${m} min`)
}

setInterval(() => {
  if (estado === 'uso') cargarUso()
}, 2000)
