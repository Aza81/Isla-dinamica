const isla = document.getElementById('isla')
const todos = selector => document.querySelectorAll(selector)
const VACIA = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

const iconos = {
  wifi: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>',
  bluetooth: '<path d="m7 7 10 10-5 5V2l5 5L7 17"/>',
  camara: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
  musica: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  derecha: '<path d="m9 18 6-6-6-6"/>',
  izquierda: '<path d="m15 18-6-6 6-6"/>',
  volumen: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  silencio: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6M16 9l6 6"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  tijeras: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
  carpeta: '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/>',
  calculadora: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  ajustes: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  candado: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  imagen: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  cerrar: '<path d="M18 6 6 18M6 6l12 12"/>',
  lapiz: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  apagar: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.77.04"/>',
  reducir: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
  movil: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',
  ordenador: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  tele: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="m8 2 4 4 4-4"/>',
  router: '<rect x="2" y="14" width="20" height="7" rx="2"/><path d="M6 17.5h.01M10 17.5h.01M12 14V9"/><path d="M8.5 6.5a5 5 0 0 1 7 0"/><path d="M6 4a8.5 8.5 0 0 1 12 0"/>',
  impresora: '<path d="M6 9V2h12v7"/><rect x="2" y="9" width="20" height="9" rx="2"/><path d="M6 14h12v8H6z"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  recargar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  bloquear: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  cafe: '<path d="M17 8h1a4 4 0 0 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/>',
  arena: '<path d="M5 2h14M5 22h14M17 2v4.2a2 2 0 0 1-.6 1.4L12 12l-4.4-4.4A2 2 0 0 1 7 6.2V2M7 22v-4.2a2 2 0 0 1 .6-1.4L12 12l4.4 4.4a2 2 0 0 1 .6 1.4V22"/>',
  play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/>',
  pausa: '<rect x="5.5" y="4" width="4.5" height="16" rx="1.3"/><rect x="14" y="4" width="4.5" height="16" rx="1.3"/>',
  anterior: '<path d="M11.5 6v12L3 12zM21 6v12l-8.5-6z"/>',
  siguiente: '<path d="M12.5 6v12l8.5-6zM3 6v12l8.5-6z"/>',
  lunita: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  crono: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5V6"/>',
  parar: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
  bandera: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
  bajar: '<path d="M12 4v15M6 13l6 6 6-6"/>',
  subir: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  rayo: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  portapapeles: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>',
  bandeja: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  micro: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
  microNo: '<path d="M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.7"/><path d="M5 11a7 7 0 0 0 11.3 5.5M19 11a7 7 0 0 1-.6 2.8M12 18v4M3 3l18 18"/>',
  auriculares: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
  auricularesNo: '<path d="M3 18v-6a9 9 0 0 1 2.6-6.3M9 3.500a9 9 0 0 1 12 8.500v4"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3zM3 3l18 18"/>',
  colgar: '<path d="M12 9c-3.200 0-6.200.8-8.600 2.200A2.800 2.800 0 0 0 2 13.700V15a1.500 1.500 0 0 0 1.900 1.400l3-.8A1.500 1.500 0 0 0 8 14.200v-1.700a14 14 0 0 1 8 0v1.700a1.500 1.500 0 0 0 1.100 1.400l3 .8A1.500 1.500 0 0 0 22 15v-1.300a2.800 2.800 0 0 0-1.400-2.500A17 17 0 0 0 12 9z"/>',
  papelera: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>'
}

const rellenos = ['play', 'pausa', 'anterior', 'siguiente', 'rayo', 'parar', 'colgar']

function icono(nombre) {
  const relleno = rellenos.includes(nombre)
  return `<svg viewBox="0 0 24 24" fill="${relleno ? 'currentColor' : 'none'}" stroke="${relleno ? 'none' : 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${iconos[nombre]}</svg>`
}

todos('[data-ico]').forEach(el => el.innerHTML = icono(el.dataset.ico))
todos('.portada-img').forEach(img => img.src = VACIA)

const ambiente = document.querySelector('.ambiente')
const escalonar = selector => todos(selector).forEach((el, i) => el.style.setProperty('--i', i))
escalonar('.tile')
escalonar('.v-musica > *')
escalonar('.v-camara > *')
todos('.botones .redondo').forEach((el, i) => el.style.setProperty('--i', i + 4))
todos('.pildora').forEach((el, i) => el.style.setProperty('--i', i + 9))

const orden = ['panel', 'musica', 'tiempo', 'calendario', 'temporizador', 'red', 'portapapeles', 'bandeja', 'uso', 'camara']
let estado = 'reposo'
let raton = false
let cerca = false
let escribiendo = false
let salida
let espera
let avisoTimer
let musica = { activo: false }
let recibido = Date.now()
let ultimaClave = ''
let primeraVez = true
let numeroPortada = -1
let portadaActual = null

// ---- recogida: con una ventana debajo queda en una línea y deja pasar los clics ----
let hayVentana = false
let bajada = false
let bajarTimer = null
const recogida = () => isla.classList.contains('recogida')

function revisarRecogida() {
  const si = hayVentana && !bajada && estado === 'reposo'
  if (si === recogida()) return
  isla.classList.toggle('recogida', si)
  clearTimeout(bajarTimer)
  bajarTimer = null
  if (si) {
    cerca = raton = pulsando = false
    recibirClics(false)
  }
  moverBarras()
  if (typeof seguirLetra === 'function') seguirLetra()
}

// hay que parar un momento en el borde: así no baja al ir hacia una pestaña
function mirarBorde(x, y) {
  const mitad = 70 * (isla.currentCSSZoom || 1)
  if (y > 3 || Math.abs(x - innerWidth / 2) > mitad) {
    clearTimeout(bajarTimer)
    bajarTimer = null
  } else if (!bajarTimer) {
    bajarTimer = setTimeout(() => {
      bajarTimer = null
      bajada = true
      poner('hover')
      comprobarRaton(...ultimoRaton)
      if (!cerca) salida = setTimeout(() => poner('reposo'), 450)
    }, 350)
  }
}

function poner(nuevo) {
  if (nuevo === estado) return
  if (escribiendo && document.activeElement) document.activeElement.blur()
  if (estado === 'camara') apagarCamara()
  estado = nuevo
  isla.dataset.estado = nuevo
  if (nuevo === 'reposo') bajada = false
  revisarRecogida()
  if (nuevo === 'camara') {
    sistema.camaraIsla()
    setTimeout(encenderCamara, 150)
  }
  // al encoger, la isla puede dejar fuera un ratón que no se ha movido
  setTimeout(() => ultimoRaton && (raton || cerca) && comprobarRaton(...ultimoRaton), 750)
  if (nuevo === 'panel') cargarEstado()
  if (nuevo === 'tiempo') cargarTiempo()
  if (nuevo === 'red') cargarRed()
  if (nuevo === 'portapapeles') cargarPortapapeles()
  if (nuevo === 'uso') cargarUso()
  if (nuevo === 'bandeja') cargarBandeja()
  moverBarras()
  if (nuevo === 'temporizador') abrirTemporizador()
  if (typeof seguirLetra === 'function') seguirLetra()
}

function sobreCirculo(x, y, caja) {
  const radio = caja.width / 2
  const centroX = caja.left + radio
  if (y < caja.top) return Math.abs(x - centroX) <= radio / 2
  return Math.hypot(x - centroX, y - (caja.top + radio)) <= radio
}

let ultimoRaton = null

// ---- quién recibe los clics: la isla o lo que hay debajo ----
// Un solo sitio lo decide y recuerda lo último que dijo, para que nunca quede una zona invisible que se los coma.
let recibeClics = false
let pulsando = false
let ultimoMovimiento = 0

function recibirClics(si) {
  // con el botón apretado no se suelta la ventana: Windows creería que sigue pulsado
  if (!si && pulsando) return
  if (si === recibeClics) return
  recibeClics = si
  sistema.raton(si)
}

const soltar = () => {
  if (!pulsando) return
  pulsando = false
  recibirClics(raton)
  if (!cerca && !escribiendo && !['reposo', 'camara'].includes(estado)) salida = setTimeout(() => poner('reposo'), 450)
}
window.addEventListener('pointerdown', () => {
  pulsando = true
  ultimoMovimiento = Date.now()
}, true)
window.addEventListener('pointermove', () => ultimoMovimiento = Date.now(), true)
;['pointerup', 'pointercancel', 'dragend', 'drop', 'blur'].forEach(tipo => window.addEventListener(tipo, () => setTimeout(soltar), true))

function comprobarRaton(x, y) {
  ultimoRaton = [x, y]
  // el ratón se mueve pero aquí no llega: el botón se soltó en otro sitio
  if (pulsando && Date.now() - ultimoMovimiento > 400) soltar()
  if (recogida()) return mirarBorde(x, y)
  const caja = isla.getBoundingClientRect()
  const circulo = isla.classList.contains('modo-circulo')
  const flotante = isla.classList.contains('modo-iphone')
  const estira = circulo || flotante
  const enReposo = estado === 'reposo'
  let dentro
  if (enReposo) dentro = circulo ? sobreCirculo(x, y, caja) : x >= caja.left && x <= caja.right && y <= caja.bottom
  else dentro = x >= caja.left - 14 && x <= caja.right + 14 && y >= caja.top - (flotante ? 10 : 0) && y <= caja.bottom
  if (dentro !== raton) {
    raton = dentro
  }
  recibirClics(dentro)
  const estirada = estira && ['hover', 'aviso'].includes(estado)
  const atento = dentro || (estirada && x >= caja.left - 10 && x <= caja.right + 10 && y <= caja.bottom + 4)
  if (atento === cerca) return
  cerca = atento
  clearTimeout(salida)
  clearTimeout(espera)
  if (atento) {
    if (enReposo && estira) espera = setTimeout(() => cerca && estado === 'reposo' && poner('hover'), 300)
    else if (estado === 'aviso') poner('hover')
  } else if (estado !== 'camara' && !escribiendo && !pulsando) {
    salida = setTimeout(() => poner('reposo'), 450)
  }
}

todos('.campo').forEach(campo => {
  campo.addEventListener('pointerdown', () => {
    sistema.teclado(true)
    setTimeout(() => campo.focus(), 60)
  })
  campo.addEventListener('focus', () => escribiendo = true)
  campo.addEventListener('blur', () => {
    escribiendo = false
    sistema.teclado(false)
    clearTimeout(salida)
    if (!cerca && estado !== 'camara') salida = setTimeout(() => poner('reposo'), 450)
  })
  campo.addEventListener('keydown', evento => {
    if (evento.key === 'Escape') campo.blur()
  })
})

todos('.cabecera .hora').forEach(el => el.addEventListener('click', () => poner('calendario')))

sistema.alCursor(comprobarRaton)

isla.addEventListener('click', () => {
  // soltar fuera algo que se arrastraba no es pulsar la isla
  if (!raton) return
  if (estado === 'notif' && accionNotif) {
    accionNotif()
    return poner('reposo')
  }
  if (estado === 'notif' || estado === 'bat') return poner(raton ? 'hover' : 'reposo')
  if (['hover', 'reposo', 'aviso', 'vol'].includes(estado)) {
    clearTimeout(espera)
    if (tiempoActivo.modo && estado !== 'aviso') return poner('temporizador')
    if (enLlamada() && estado !== 'aviso') return poner('discord')
    poner(musica.activo ? 'musica' : 'panel')
  }
})

todos('[data-ir]').forEach(boton => boton.addEventListener('click', () => {
  const actual = orden.indexOf(estado)
  if (actual < 0) return poner(Number(boton.dataset.ir) > 0 ? orden[0] : orden[orden.length - 1])
  poner(orden[(actual + Number(boton.dataset.ir) + orden.length) % orden.length])
}))

todos('[data-vista]').forEach(boton => boton.addEventListener('click', () => poner(boton.dataset.vista)))
todos('[data-abrir]').forEach(boton => boton.addEventListener('click', () => sistema.abrir(boton.dataset.abrir)))

todos('[data-tecla]').forEach(boton => boton.addEventListener('click', () => {
  sistema.tecla(boton.dataset.tecla)
  if (boton.dataset.tecla === 'play') {
    musica.reproduciendo = !musica.reproduciendo
    recibido = Date.now()
    pintarMusica()
  }
  setTimeout(actualizarMusica, 400)
}))

// Con la isla escondida (juego a pantalla completa, ventana encima) casi todo se para.
let visible = true
const cada = (ms, funcion) => setInterval(() => visible && funcion(), ms)

let minutoPintado = ''

function reloj() {
  const ahora = new Date()
  const minuto = `${ahora.toDateString()} ${ahora.getHours()}:${ahora.getMinutes()}`
  if (minuto === minutoPintado) return
  minutoPintado = minuto
  const hora = ahora.toLocaleTimeString(region(), { hour: '2-digit', minute: '2-digit' })
  const fecha = ahora.toLocaleDateString(region(), { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '')
  todos('.hora').forEach(el => el.textContent = hora)
  todos('.fecha').forEach(el => el.textContent = fecha)
}

function agujas() {
  // solo el dibujo del reloj tiene agujas, y solo se ve en reposo
  if (estado !== 'reposo' || document.querySelector('.esfera').dataset.dibujo !== 'reloj' || isla.classList.contains('modo-iphone')) return
  const ahora = new Date()
  const segundos = ahora.getHours() * 3600 + ahora.getMinutes() * 60 + ahora.getSeconds()
  isla.style.setProperty('--h', (segundos % 43200) / 120 + 'deg')
  isla.style.setProperty('--m', (segundos % 3600) / 10 + 'deg')
  isla.style.setProperty('--s', segundos * 6 + 'deg')
}

// las ondas de la música: fluidas, pero solo se mueven las que se ven
let barrasTimer = null
let barrasVistas = []
let turnoBarras = 0

function pasoDeBarras(ahora) {
  barrasTimer = requestAnimationFrame(pasoDeBarras)
  // en reposo, un fotograma de cada dos: a ese tamaño no se nota y gasta la mitad
  if (estado === 'reposo' && ++turnoBarras % 2) return
  const t = ahora / 1000
  barrasVistas.forEach((barra, i) => {
    const alto = .24 + .76 * Math.abs(Math.sin(t * (2.5 + i * .66) + i * 1.7) * Math.cos(t * (1.1 + i * .23) + i))
    barra.style.transform = `scaleY(${alto.toFixed(3)})`
  })
}

function moverBarras() {
  const anda = visible && !recogida() && musica.activo && musica.reproduciendo && ['reposo', 'aviso', 'musica'].includes(estado)
  cancelAnimationFrame(barrasTimer)
  barrasTimer = null
  if (!anda) return
  barrasVistas = [...document.querySelectorAll(`.v-${estado} .barras i`)]
  barrasTimer = requestAnimationFrame(pasoDeBarras)
}

sistema.alApartar(si => {
  hayVentana = si
  revisarRecogida()
})

sistema.alCambiarVisible(ahora => {
  visible = ahora
  if (!visible) {
    raton = cerca = pulsando = false
    recibirClics(false)
    if (!['reposo', 'camara'].includes(estado) && !escribiendo) poner('reposo')
  } else {
    reloj()
    actualizarMusica()
  }
  moverBarras()
})

reloj()
agujas()
cada(1000, () => {
  reloj()
  agujas()
})

navigator.getBattery().then(bateria => {
  const pintar = () => {
    const nivel = Math.round(bateria.level * 100)
    todos('.bateria-txt').forEach(el => el.textContent = nivel + '%')
    todos('.bateria').forEach(el => {
      el.style.setProperty('--nivel', nivel + '%')
      el.classList.toggle('cargando', bateria.charging)
      el.classList.toggle('baja', nivel <= 20 && !bateria.charging)
    })
  }
  pintar()
  bateria.addEventListener('levelchange', pintar)
  bateria.addEventListener('chargingchange', pintar)
})

function minutos(segundos) {
  segundos = Math.max(0, Math.floor(segundos || 0))
  return Math.floor(segundos / 60) + ':' + String(segundos % 60).padStart(2, '0')
}

function sacarTinte(img) {
  try {
    const lienzo = document.createElement('canvas')
    lienzo.width = lienzo.height = 10
    const ctx = lienzo.getContext('2d')
    ctx.drawImage(img, 0, 0, 10, 10)
    const datos = ctx.getImageData(0, 0, 10, 10).data
    let r = 0, g = 0, b = 0, total = 0
    for (let i = 0; i < datos.length; i += 4) {
      const brillo = Math.max(datos[i], datos[i + 1], datos[i + 2])
      const peso = brillo < 40 ? 0.2 : 1 + (brillo - Math.min(datos[i], datos[i + 1], datos[i + 2])) / 60
      r += datos[i] * peso
      g += datos[i + 1] * peso
      b += datos[i + 2] * peso
      total += peso
    }
    r /= total
    g /= total
    b /= total
    const escala = 230 / Math.max(r, g, b, 1)
    isla.style.setProperty('--tinte', `rgb(${Math.min(255, r * escala)}, ${Math.min(255, g * escala)}, ${Math.min(255, b * escala)})`)
  } catch {
    isla.style.removeProperty('--tinte')
  }
}

const portadaGrande = document.querySelector('.portada')
portadaGrande.addEventListener('load', () => {
  if (portadaGrande.src === VACIA) isla.style.removeProperty('--tinte')
  else sacarTinte(portadaGrande)
})

let firmaMusica = ''

function pintarMusica() {
  const m = musica
  const firma = [m.activo, m.reproduciendo, m.titulo, m.artista, numeroPortada].join('|')
  if (firma === firmaMusica) {
    if (estado === 'musica') pintarProgreso()
    return
  }
  firmaMusica = firma
  moverBarras()
  isla.dataset.sonando = m.activo ? '1' : '0'
  isla.dataset.reproduciendo = m.activo && m.reproduciendo ? '1' : '0'
  todos('.titulo').forEach(el => el.textContent = m.titulo || '')
  todos('.artista').forEach(el => el.textContent = m.artista || '')
  const portada = m.portada || VACIA
  todos('.portada-img').forEach(img => {
    if (img.src !== portada) img.src = portada
  })
  if (ambiente.dataset.src !== portada) {
    ambiente.dataset.src = portada
    ambiente.style.backgroundImage = m.portada ? `url("${m.portada}")` : 'none'
  }
  todos('[data-tecla="play"]').forEach(boton => boton.innerHTML = icono(m.reproduciendo ? 'pausa' : 'play'))
  document.getElementById('tile-musica').textContent = m.activo ? `${m.titulo}${m.artista ? ' · ' + m.artista : ''}` : T('Nada sonando')
  pintarProgreso()
}

// el icono del programa que suena, sobre la carátula
let appPintada = ''
const iconoDeApp = document.getElementById('icono-app')

async function pintarApp() {
  const nombre = musica.activo ? musica.app || '' : ''
  if (nombre === appPintada) return
  appPintada = nombre
  iconoDeApp.hidden = true
  const imagen = nombre && await sistema.iconoApp(nombre)
  if (!imagen || nombre !== appPintada) return
  iconoDeApp.src = imagen
  iconoDeApp.hidden = false
}

function pintarAvance() {
  // en reposo solo lo usa el anillo del círculo
  if (isla.classList.contains('modo-circulo') && estado === 'reposo') pintarProgreso()
}

// segundos de canción, contando lo que ha pasado desde la última respuesta de Windows
function dondeVa() {
  const m = musica
  const posicion = (m.posicion || 0) + (m.reproduciendo ? (Date.now() - recibido) / 1000 : 0)
  return m.duracion ? Math.min(posicion, m.duracion) : posicion
}

function pintarProgreso() {
  const m = musica
  const duracion = m.duracion || 0
  const posicion = dondeVa()
  document.getElementById('t-actual').textContent = minutos(posicion)
  document.getElementById('t-total').textContent = duracion ? '-' + minutos(duracion - posicion) : '0:00'
  const avance = duracion ? (posicion / duracion * 100) + '%' : '0%'
  document.querySelector('.barra').style.setProperty('--p', avance)
  isla.style.setProperty('--avance', avance)
}

cada(500, () => estado === 'musica' && pintarProgreso())
cada(2000, pintarAvance)

let pidiendoMusica = false

async function actualizarMusica() {
  if (pidiendoMusica) return
  pidiendoMusica = true
  const datos = await sistema.media(numeroPortada)
  pidiendoMusica = false
  if (!datos) return
  if (datos.activo) {
    if (!('portada' in datos)) datos.portada = musica.portada || portadaActual
    portadaActual = datos.portada
    numeroPortada = datos.numeroPortada
  }
  const clave = datos.activo ? `${datos.titulo}|${datos.artista}` : ''
  const nueva = clave && clave !== ultimaClave
  ultimaClave = clave
  musica = datos
  recibido = Date.now()
  pintarMusica()
  pintarApp()
  if (typeof seguirLetra === 'function') seguirLetra()
  if (nueva && !primeraVez && datos.reproduciendo && estado === 'reposo' && !recogida()) mostrarAviso()
  primeraVez = false
}

function mostrarAviso() {
  poner('aviso')
  clearTimeout(avisoTimer)
  avisoTimer = setTimeout(() => {
    if (estado === 'aviso') poner(cerca ? 'hover' : 'reposo')
  }, 3800)
}

// sonando se pregunta a menudo; en silencio o con la isla escondida, mucho menos
async function seguirMusica() {
  await actualizarMusica().catch(() => {})
  setTimeout(seguirMusica, !visible ? 8000 : musica.activo && musica.reproduciendo ? 1300 : 2500)
}
seguirMusica()

const volumen = document.getElementById('volumen')
const brillo = document.getElementById('brillo')
const botonMute = document.getElementById('btn-mute')
let tocandoVolumen = false
let tocandoBrillo = false

function pintarDeslizador(input) {
  input.parentElement.style.setProperty('--p', input.value + '%')
  document.getElementById(input.id + '-txt').textContent = input.value + '%'
}

function limitar(funcion, espera) {
  let ultimo = 0
  let pendiente
  return valor => {
    clearTimeout(pendiente)
    const ahora = Date.now()
    if (ahora - ultimo >= espera) {
      ultimo = ahora
      funcion(valor)
    } else {
      pendiente = setTimeout(() => {
        ultimo = Date.now()
        funcion(valor)
      }, espera)
    }
  }
}

const enviarVolumen = limitar(valor => sistema.volumen(valor), 60)
const enviarBrillo = limitar(valor => sistema.brillo(valor), 180)

volumen.addEventListener('input', () => {
  pintarDeslizador(volumen)
  enviarVolumen(Number(volumen.value))
})

brillo.addEventListener('input', () => {
  pintarDeslizador(brillo)
  enviarBrillo(Number(brillo.value))
})

volumen.addEventListener('pointerdown', () => tocandoVolumen = true)
brillo.addEventListener('pointerdown', () => tocandoBrillo = true)
window.addEventListener('pointerup', () => {
  tocandoVolumen = false
  tocandoBrillo = false
})

function pintarMute(silenciado) {
  botonMute.classList.toggle('on', silenciado)
  botonMute.innerHTML = icono(silenciado ? 'silencio' : 'volumen')
  document.querySelector('#pildora-volumen .ico-p').innerHTML = icono(silenciado ? 'silencio' : 'volumen')
}

botonMute.addEventListener('click', async () => {
  const silenciado = await sistema.mute()
  if (silenciado !== null) pintarMute(silenciado)
})

const botonMicro = document.getElementById('btn-micro')

function pintarMicro(callado) {
  // sin micrófono no hay nada que silenciar
  botonMicro.disabled = callado == null
  botonMicro.classList.toggle('callado', Boolean(callado))
  botonMicro.innerHTML = icono(callado ? 'microNo' : 'micro')
  botonMicro.title = callado == null ? T('No hay micrófono') : callado ? T('Activar el micrófono del PC') : T('Silenciar el micrófono del PC')
}

botonMicro.addEventListener('click', async () => {
  const callado = await sistema.micro()
  if (callado !== null) pintarMicro(callado)
})

const botonCafe = document.getElementById('btn-cafe')
botonCafe.addEventListener('click', async () => {
  const activo = await sistema.cafe(!botonCafe.classList.contains('on'))
  botonCafe.classList.toggle('on', activo)
})
sistema.cafe().then(activo => botonCafe.classList.toggle('on', activo))

async function cargarEstado() {
  const datos = await sistema.estado()
  if (!datos) return
  if (!tocandoVolumen && datos.volumen != null) {
    volumen.value = datos.volumen
    pintarDeslizador(volumen)
  }
  pintarMute(datos.mute)
  pintarMicro(datos.micro)
  const filaBrillo = document.getElementById('fila-brillo')
  filaBrillo.classList.toggle('apagado', datos.brillo == null)
  if (!tocandoBrillo && datos.brillo != null) {
    brillo.value = datos.brillo
    pintarDeslizador(brillo)
  }
  document.getElementById('wifi-txt').textContent = datos.wifi || T('Desconectado')
  document.getElementById('tile-wifi').classList.toggle('conectado', Boolean(datos.wifi))
}

cada(4000, () => estado === 'panel' && cargarEstado())

const volNumero = document.querySelector('.vol-num')
const volIcono = document.querySelector('.vol-ico')
const volBarra = document.querySelector('.vol-barra')
let volTimer

isla.addEventListener('wheel', evento => {
  if (!['reposo', 'hover', 'vol'].includes(estado) || !evento.deltaY) return
  const nuevo = Math.max(0, Math.min(100, Number(volumen.value) + (evento.deltaY < 0 ? 4 : -4)))
  volumen.value = nuevo
  pintarDeslizador(volumen)
  enviarVolumen(nuevo)
  volNumero.textContent = nuevo + '%'
  volBarra.style.setProperty('--p', nuevo + '%')
  volIcono.innerHTML = icono(nuevo ? 'volumen' : 'silencio')
  clearTimeout(espera)
  poner('vol')
  clearTimeout(volTimer)
  volTimer = setTimeout(() => estado === 'vol' && poner('reposo'), 1300)
}, { passive: true })

// sin esto, la rueda partía siempre de 50% hasta que abrías el panel
cargarEstado()
cada(10000, () => raton && estado === 'reposo' && cargarEstado())

const video = document.querySelector('.visor video')
const flash = document.querySelector('.flash')
const avisoCamara = document.querySelector('.aviso-cam')
let camara = null
let avisoCamaraTimer

function avisarCamara(texto) {
  avisoCamara.textContent = texto
  avisoCamara.classList.add('visible')
  clearTimeout(avisoCamaraTimer)
  avisoCamaraTimer = setTimeout(() => avisoCamara.classList.remove('visible'), 2200)
}

async function encenderCamara() {
  if (camara) return
  try {
    camara = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
    if (estado !== 'camara') return apagarCamara()
    video.srcObject = camara
  } catch {
    avisarCamara(T('No se ha podido abrir la cámara'))
  }
}

function apagarCamara() {
  if (!camara) return
  camara.getTracks().forEach(pista => pista.stop())
  camara = null
  video.srcObject = null
}

document.getElementById('btn-foto').addEventListener('click', async () => {
  if (!camara || !video.videoWidth) return
  const lienzo = document.createElement('canvas')
  lienzo.width = video.videoWidth
  lienzo.height = video.videoHeight
  const ctx = lienzo.getContext('2d')
  ctx.translate(lienzo.width, 0)
  ctx.scale(-1, 1)
  ctx.drawImage(video, 0, 0)
  flash.classList.remove('disparo')
  void flash.offsetWidth
  flash.classList.add('disparo')
  await sistema.foto(lienzo.toDataURL('image/jpeg', 0.92))
  avisarCamara(T('Guardada en Imágenes › Isla'))
})

document.getElementById('btn-carpeta').addEventListener('click', () => sistema.carpetaFotos())

document.getElementById('btn-tamano').addEventListener('click', () => sistema.abrirMini())

sistema.alAbrirCamara(() => poner('camara'))
sistema.alSalirCamara(() => {
  if (estado === 'camara') poner(cerca ? 'hover' : 'reposo')
})

document.getElementById('btn-apagar').addEventListener('click', () => {
  isla.dataset.estado = 'reposo'
  isla.classList.add('apagando')
  setTimeout(() => sistema.apagar(), 450)
})
document.getElementById('btn-cerrar').addEventListener('click', () => poner(raton ? 'panel' : 'reposo'))
