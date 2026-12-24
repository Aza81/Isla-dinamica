let guardado = {}
try {
  guardado = JSON.parse(localStorage.getItem('ajustes')) || {}
} catch {}
const FORMAS = ['pildora', 'circulo', 'iphone']
const EMOJIS = ['😎', '😴', '🔥', '🎧', '☕', '🌙', '✨', '😊']
const TEMAS = { azul: '#0a84ff', verde: '#30d158', naranja: '#ff9f0a', rojo: '#ff453a', rosa: '#ff375f', morado: '#bf5af2', cielo: '#64d2ff', blanco: '#f2f2f7' }
const FONDOS = { negro: '0, 0, 0', grafito: '30, 30, 33', noche: '9, 18, 44', bosque: '6, 34, 26', ciruela: '36, 12, 44', vino: '48, 10, 20' }
const ajustes = { letra: true, letraReposo: false, tono: 210, fondo: 'negro', tamano: 100, transparencia: 0, forma: guardado.circulo ? 'circulo' : 'pildora', aura: true, ambiente: true, dibujo: 'reloj', emoji: '😎', tema: 'azul', borde: false, notis: true, bateria: true, portapapeles: true, iaCopia: guardado.claudeCopia === true, notisTapada: true, ventana: guardado.soloEscritorio ? 'esconde' : 'aparta', ocultarWindows: true, recordatorios: true, privacidad: true, juego: true, ...guardado }
delete ajustes.circulo
delete ajustes.claudeCopia
delete ajustes.soloEscritorio
const VENTANA = {
  aparta: 'Deja solo una línea. Para bajarla, deja el ratón en el borde de arriba',
  esconde: 'Desaparece y vuelve al quedar libre su sitio',
  quieta: 'Siempre a la vista, por delante de todo'
}
if (!VENTANA[ajustes.ventana]) ajustes.ventana = 'aparta'
if (!FORMAS.includes(ajustes.forma)) ajustes.forma = 'pildora'
if (ajustes.emoji !== '' && !EMOJIS.includes(ajustes.emoji)) ajustes.emoji = EMOJIS[0]
if (ajustes.tema !== 'propio' && !TEMAS[ajustes.tema]) ajustes.tema = 'azul'
if (!FONDOS[ajustes.fondo]) ajustes.fondo = 'negro'
let clipAplicado = null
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

// tu color: se elige el tono y el brillo se mantiene para que siempre se lea
function tonoAHex(tono) {
  const canal = n => {
    const k = (n + tono / 30) % 12
    return Math.round(255 * (.6 - .38 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0')
  }
  return '#' + canal(0) + canal(8) + canal(4)
}
const colorAcento = () => ajustes.tema === 'propio' ? tonoAHex(ajustes.tono) : TEMAS[ajustes.tema]

const botonPropio = document.createElement('button')
botonPropio.className = 'color-op propio'
botonPropio.dataset.tema = 'propio'
botonPropio.title = 'Tu color'
botonPropio.innerHTML = '<span></span>'
botonPropio.addEventListener('click', () => {
  ajustes.tema = 'propio'
  guardarAjustes()
})
listaColores.append(botonPropio)

const reglaTono = document.getElementById('tono')
reglaTono.addEventListener('input', () => {
  ajustes.tono = Number(reglaTono.value)
  guardarAjustes()
})

Object.entries(FONDOS).forEach(([nombre, color]) => {
  const boton = document.createElement('button')
  boton.className = 'color-op'
  boton.dataset.fondo = nombre
  boton.title = nombre[0].toUpperCase() + nombre.slice(1)
  boton.innerHTML = `<span style="background:rgb(${color});box-shadow:inset 0 0 0 1px rgba(255,255,255,.2)"></span>`
  boton.addEventListener('click', () => {
    ajustes.fondo = nombre
    guardarAjustes()
  })
  document.getElementById('fondos').append(boton)
})

// El tamaño se aplica al soltar: si creciera mientras se arrastra, la regla se iría de debajo del ratón.
;['tamano', 'transparencia'].forEach(clave => {
  const regla = document.getElementById(clave)
  const cifra = document.getElementById(clave + '-txt')
  regla.addEventListener('input', () => {
    cifra.textContent = regla.value + ' %'
    if (clave === 'tamano') return
    ajustes[clave] = Number(regla.value)
    guardarAjustes()
  })
  regla.addEventListener('change', () => {
    ajustes[clave] = Number(regla.value)
    guardarAjustes()
  })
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
  isla.style.setProperty('--acento', colorAcento())
  isla.style.setProperty('--acento-rgb', hexARgb(colorAcento()))
  isla.style.setProperty('--fondo-isla', `rgba(${FONDOS[ajustes.fondo]}, ${1 - ajustes.transparencia / 100})`)
  isla.style.zoom = ajustes.tamano / 100
  sistema.escala(ajustes.tamano / 100)
  document.getElementById('fila-tono').hidden = ajustes.tema !== 'propio'
  reglaTono.value = ajustes.tono
  botonPropio.firstChild.style.background = ajustes.tema === 'propio' ? colorAcento() : ''
  todos('[data-fondo]').forEach(boton => boton.classList.toggle('elegido', boton.dataset.fondo === ajustes.fondo))
  ;['tamano', 'transparencia'].forEach(clave => {
    document.getElementById(clave).value = ajustes[clave]
    document.getElementById(clave + '-txt').textContent = ajustes[clave] + ' %'
  })
  if (typeof seguirLetra === 'function') seguirLetra()
  todos('[data-tema]').forEach(boton => boton.classList.toggle('elegido', boton.dataset.tema === ajustes.tema))
  if (clipAplicado !== ajustes.portapapeles) {
    clipAplicado = ajustes.portapapeles
    sistema.portapapelesActivo(ajustes.portapapeles)
  }
  sistema.esconder({ tapada: ajustes.ventana === 'esconde', aparta: ajustes.ventana === 'aparta', completa: ajustes.juego })
  todos('[data-ventana]').forEach(boton => boton.classList.toggle('activa', boton.dataset.ventana === ajustes.ventana))
  document.getElementById('aj-ventana').textContent = VENTANA[ajustes.ventana]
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

todos('[data-ventana]').forEach(boton => boton.addEventListener('click', () => {
  ajustes.ventana = boton.dataset.ventana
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
