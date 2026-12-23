let guardado = {}
try {
  guardado = JSON.parse(localStorage.getItem('ajustes')) || {}
} catch {}
const FORMAS = ['pildora', 'circulo', 'iphone']
const EMOJIS = ['😎', '😴', '🔥', '🎧', '☕', '🌙', '✨', '😊']
const TEMAS = { azul: '#0a84ff', verde: '#30d158', naranja: '#ff9f0a', rojo: '#ff453a', rosa: '#ff375f', morado: '#bf5af2', cielo: '#64d2ff', blanco: '#f2f2f7' }
const ajustes = { forma: guardado.circulo ? 'circulo' : 'pildora', aura: true, ambiente: true, dibujo: 'reloj', emoji: '😎', tema: 'azul', borde: false, notis: true, bateria: true, portapapeles: true, claudeCopia: false, notisTapada: true, soloEscritorio: false, ocultarWindows: true, recordatorios: true, privacidad: true, ...guardado }
delete ajustes.circulo
if (!FORMAS.includes(ajustes.forma)) ajustes.forma = 'pildora'
if (ajustes.emoji !== '' && !EMOJIS.includes(ajustes.emoji)) ajustes.emoji = EMOJIS[0]
if (!TEMAS[ajustes.tema]) ajustes.tema = 'azul'
let clipAplicado = null
let escritorioAplicado = null
if (!dibujos[ajustes.dibujo]) ajustes.dibujo = 'reloj'
const cajaInicio = document.getElementById('aj-inicio')
const esfera = document.querySelector('.esfera')
const fondoPildora = document.querySelector('.fondo-pildora')
const listaDibujos = document.getElementById('disenos')
const listaEmojis = document.getElementById('emojis')
const listaColores = document.getElementById('colores')

Object.entries(TEMAS).forEach(([nombre, color]) => {
  const boton = document.createElement('button')
  boton.className = 'color-op'
  boton.dataset.tema = nombre
  boton.title = nombre[0].toUpperCase() + nombre.slice(1)
  boton.innerHTML = `<span style="background:${color}"></span>`
  boton.addEventListener('click', () => {
    ajustes.tema = nombre
    guardarAjustes()
  })
  listaColores.append(boton)
})

function hexARgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`
}

;[...EMOJIS, ''].forEach(emoji => {
  const boton = document.createElement('button')
  boton.className = 'emoji-op'
  boton.dataset.emoji = emoji
  boton.textContent = emoji || '✕'
  if (!emoji) {
    boton.classList.add('sin')
    boton.title = 'Sin emoji'
  }
  boton.addEventListener('click', () => {
    ajustes.emoji = emoji
    guardarAjustes()
  })
  listaEmojis.append(boton)
})

Object.keys(dibujos).forEach((nombre, i) => {
  const boton = document.createElement('button')
  boton.className = 'diseno'
  boton.dataset.dibujo = nombre
  boton.title = dibujos[nombre].nombre
  boton.innerHTML = '<span class="dibujo"></span>'
  pintarDibujo(boton.firstChild, nombre, 'p' + i)
  boton.addEventListener('click', () => {
    ajustes.dibujo = nombre
    guardarAjustes()
  })
  listaDibujos.append(boton)
})

function aplicarAjustes() {
  isla.classList.toggle('modo-circulo', ajustes.forma === 'circulo')
  isla.classList.toggle('modo-iphone', ajustes.forma === 'iphone')
  isla.classList.toggle('con-borde', ajustes.borde)
  isla.style.setProperty('--acento', TEMAS[ajustes.tema])
  isla.style.setProperty('--acento-rgb', hexARgb(TEMAS[ajustes.tema]))
  todos('.color-op').forEach(boton => boton.classList.toggle('elegido', boton.dataset.tema === ajustes.tema))
  if (clipAplicado !== ajustes.portapapeles) {
    clipAplicado = ajustes.portapapeles
    sistema.portapapelesActivo(ajustes.portapapeles)
  }
  if (escritorioAplicado !== ajustes.soloEscritorio) {
    escritorioAplicado = ajustes.soloEscritorio
    sistema.ocultarSiTapada(ajustes.soloEscritorio)
  }
  isla.classList.toggle('sin-aura', !ajustes.aura)
  isla.classList.toggle('sin-ambiente', !ajustes.ambiente)
  todos('[data-forma]').forEach(boton => boton.classList.toggle('elegida', boton.dataset.forma === ajustes.forma))
  todos('.emoji-op').forEach(boton => boton.classList.toggle('elegido', boton.dataset.emoji === ajustes.emoji))
  todos('.emoji-isla').forEach(el => el.textContent = ajustes.emoji)
  todos('[data-ajuste]').forEach(caja => caja.checked = ajustes[caja.dataset.ajuste])
  todos('.diseno').forEach(boton => boton.classList.toggle('elegido', boton.dataset.dibujo === ajustes.dibujo))
  if (esfera.dataset.dibujo !== ajustes.dibujo) {
    pintarDibujo(esfera, ajustes.dibujo, 'isla')
    isla.classList.toggle('con-fondo', pintarFondo(fondoPildora, ajustes.dibujo))
  }
}

function guardarAjustes() {
  localStorage.setItem('ajustes', JSON.stringify(ajustes))
  aplicarAjustes()
}

todos('[data-forma]').forEach(boton => boton.addEventListener('click', () => {
  ajustes.forma = boton.dataset.forma
  guardarAjustes()
}))

todos('[data-ajuste]').forEach(caja => caja.addEventListener('change', () => {
  ajustes[caja.dataset.ajuste] = caja.checked
  guardarAjustes()
}))

cajaInicio.addEventListener('change', async () => {
  const activo = await sistema.inicio(cajaInicio.checked)
  if (activo !== null) cajaInicio.checked = activo
})

isla.addEventListener('contextmenu', evento => {
  evento.preventDefault()
  if (estado === 'ajustes') return poner(musica.activo ? 'musica' : 'panel')
  poner('ajustes')
  revisarSalud()
  sistema.inicio().then(activo => cajaInicio.checked = Boolean(activo))
})

aplicarAjustes()
