// Presentación: se elige todo mirando una isla de muestra que cambia al momento.
const $ = id => document.getElementById(id)
const panel = $('panel')
const demo = $('demo')
const texto = $('texto')
const escena = document.querySelector('.escena')
const ventana = document.querySelector('.ventana')
const cursor = document.querySelector('.cursor')
const espera = ms => new Promise(r => setTimeout(r, ms))

let guardado = {}
try {
  guardado = JSON.parse(localStorage.getItem('ajustes')) || {}
} catch {}
const a = { forma: 'pildora', tema: 'azul', tono: 210, fondo: 'negro', tamano: 100, transparencia: 0, letra: true, letraReposo: true, notis: true, ocultarWindows: true, bateria: true, recordatorios: true, privacidad: true, juego: true, ventana: 'aparta', ...guardado }

function cambiar(nuevos) {
  Object.assign(a, nuevos)
  sistema.bienvenidaAjustes(nuevos)
  vestir()
}

// ---------- la isla de muestra ----------
// ancho, alto, separación de arriba y esquinas de cada cara, según la forma
const MEDIDAS = {
  pildora: { reposo: [172, 32], hover: [280, 36], musica: [240, 32], letra: [380, 32], aviso: [360, 66], bateria: [360, 66], tiempo: [330, 66], recogida: [72, 4] },
  circulo: { reposo: [46, 46, 4], hover: [252, 46, 4], musica: [48, 48, 4], letra: [380, 46, 4], aviso: [360, 66, 4], bateria: [360, 66, 4], tiempo: [330, 66, 4], recogida: [72, 4] },
  iphone: { reposo: [124, 34, 7], hover: [292, 40, 7], musica: [216, 34, 7], letra: [380, 38, 7], aviso: [352, 72, 7], bateria: [352, 72, 7], tiempo: [330, 72, 7], recogida: [72, 4] }
}
let cara = 'reposo'

function mostrar(nueva, datos = {}) {
  cara = nueva
  const [w, h, arriba = 0] = MEDIDAS[a.forma][nueva]
  demo.dataset.cara = nueva
  demo.classList.toggle('recogida', nueva === 'recogida')
  demo.style.setProperty('--w', w + 'px')
  demo.style.setProperty('--h', h + 'px')
  demo.style.setProperty('--arriba', arriba + 'px')
  const r = Math.min(h / 2, 36)
  demo.style.setProperty('--r', arriba ? `${r}px` : `0 0 ${Math.min(r, 26)}px ${Math.min(r, 26)}px`)
  if (nueva === 'letra') {
    const frase = $('d-frase')
    frase.classList.remove('canta')
    frase.textContent = datos.frase || T('Y la isla canta contigo')
    void frase.offsetWidth
    frase.classList.add('canta')
  }
  if (nueva === 'aviso') {
    $('d-titulo').textContent = datos.titulo
    $('d-texto').textContent = datos.texto
    $('d-foto').textContent = datos.cita ? '' : datos.titulo[0]
    $('d-foto').classList.toggle('cita', Boolean(datos.cita))
  }
}

function vestir() {
  const acento = a.tema === 'propio' ? tonoAHex(a.tono) : TEMAS[a.tema] || TEMAS.azul
  document.documentElement.style.setProperty('--acento', acento)
  document.documentElement.style.setProperty('--fondo-isla', `rgba(${FONDOS[a.fondo] || FONDOS.negro}, ${1 - a.transparencia / 100})`)
  demo.className = `demo ${a.forma}` + (demo.classList.contains('micro') ? ' micro' : '') + (demo.classList.contains('fuera') ? ' fuera' : '')
  demo.style.zoom = a.tamano / 100
  mostrar(cara, { titulo: $('d-titulo').textContent || 'Ana', texto: $('d-texto').textContent, cita: $('d-foto').classList.contains('cita'), frase: $('d-frase').textContent })
}

function hora() {
  const t = new Date().toLocaleTimeString(region(), { hour: '2-digit', minute: '2-digit' })
  document.querySelectorAll('.d-hora').forEach(el => el.textContent = t)
}
hora()
setInterval(hora, 5000)

// Una función corre a la vez: al empezar otra, la anterior se para sola en su siguiente pausa.
let turno = 0
async function funcion(guion) {
  const mio = ++turno
  const pausa = async ms => {
    await espera(ms)
    if (mio !== turno) throw 0
  }
  demo.classList.remove('micro', 'fuera')
  ventana.classList.remove('abierta')
  cursor.classList.remove('se-ve')
  try {
    await guion(pausa)
  } catch (e) {
    if (e) throw e
  }
}
const raton = (x, y) => cursor.style.transform = `translate(${x}px, ${y}px)`

const EJEMPLOS = {
  letraReposo: async p => {
    mostrar('letra', { frase: T('Y la isla canta contigo') })
    await p(2600)
    mostrar('letra', { frase: T('línea a línea, a su tiempo') })
    await p(2600)
  },
  notis: async p => {
    mostrar('aviso', { titulo: 'Ana', texto: T('WhatsApp · ¿Quedamos a las ocho?') })
    await p(3000)
  },
  bateria: async p => {
    mostrar('bateria')
    await p(2800)
  },
  recordatorios: async p => {
    mostrar('aviso', { titulo: T('Dentista'), texto: T('Dentro de 10 min · 17:30'), cita: true })
    await p(2800)
  },
  privacidad: async p => {
    mostrar('reposo')
    await p(400)
    demo.classList.add('micro')
    await p(2200)
    demo.classList.remove('micro')
  },
  juego: async p => {
    mostrar('reposo')
    await p(300)
    ventana.classList.add('abierta')
    await p(450)
    demo.classList.add('fuera')
    await p(1700)
    ventana.classList.remove('abierta')
    await p(350)
    demo.classList.remove('fuera')
    await p(700)
  }
}

// ---------- los pasos ----------
const crear = (html, i) => {
  const t = document.createElement('template')
  t.innerHTML = html.trim()
  const el = t.content.firstChild
  if (i != null) {
    el.classList.add('entra')
    el.style.setProperty('--i', i)
  }
  return el
}

function elegir(opciones, clave, alElegir) {
  const caja = crear('<div class="formas" role="radiogroup"></div>')
  opciones.forEach(([valor, nombre, nota, dibujo], i) => {
    const b = crear(`<button class="forma" role="radio"><span class="dibujito ${valor}">${dibujo || ''}<i></i></span><b>${nombre}</b><small>${nota}</small></button>`, i + 2)
    const marcar = () => {
      ;[...caja.children].forEach(x => {
        x.classList.toggle('elegida', x === b)
        x.setAttribute('aria-checked', x === b)
      })
    }
    b.addEventListener('click', () => {
      marcar()
      cambiar({ [clave]: valor })
      alElegir(valor)
    })
    caja.append(b)
    if (a[clave] === valor) queueMicrotask(marcar)
  })
  return caja
}

function llave(nombre, nota, activa, alCambiar, i) {
  const b = crear(`<button class="carta" role="switch" aria-checked="${activa}"><span><b>${nombre}</b><small>${nota}</small></span><i class="llave"></i></button>`, i)
  b.addEventListener('click', () => {
    const si = b.getAttribute('aria-checked') !== 'true'
    b.setAttribute('aria-checked', si)
    alCambiar(si)
  })
  return b
}

function bolas(titulo, colores, clave, i) {
  const caja = crear(`<div class="grupo"><span>${titulo}</span><div class="bolas"></div></div>`, i)
  Object.entries(colores).forEach(([nombre, color]) => {
    const b = crear(`<button class="bola" title="${T(nombre[0].toUpperCase() + nombre.slice(1))}" aria-label="${T(nombre[0].toUpperCase() + nombre.slice(1)).toLowerCase()}" style="--c:${color.includes(',') ? `rgb(${color})` : color}"></button>`)
    b.classList.toggle('elegida', a[clave] === nombre)
    b.addEventListener('click', () => {
      caja.querySelectorAll('.bola').forEach(x => x.classList.toggle('elegida', x === b))
      cambiar({ [clave]: nombre })
    })
    caja.lastChild.append(b)
  })
  return caja
}

function regla(titulo, clave, min, max, i) {
  const caja = crear(`<div class="grupo"><label for="r-${clave}">${titulo}<em></em></label><input type="range" id="r-${clave}" min="${min}" max="${max}" step="5" value="${a[clave]}"></div>`, i)
  const input = caja.querySelector('input')
  const pintar = () => {
    caja.querySelector('em').textContent = input.value + ' %'
    input.style.setProperty('--p', (input.value - min) / (max - min) * 100 + '%')
  }
  input.addEventListener('input', () => {
    pintar()
    cambiar({ [clave]: Number(input.value) })
  })
  pintar()
  return caja
}

const titulo = (h, p) => [crear(`<h1>${h}</h1>`, 0), crear(`<p>${p}</p>`, 1)]

const lucirForma = async p => {
  for (;;) {
    mostrar('reposo')
    await p(1300)
    mostrar('hover')
    await p(1700)
    mostrar('musica')
    await p(2300)
  }
}

const ENCIMA = {
  aparta: async p => {
    for (;;) {
      mostrar('reposo')
      raton(150, 190)
      await p(700)
      ventana.classList.add('abierta')
      await p(420)
      mostrar('recogida')
      cursor.classList.add('se-ve')
      await p(900)
      raton(-6, 0)
      await p(1150)
      mostrar('hover')
      await p(1500)
      raton(110, 130)
      await p(700)
      mostrar('recogida')
      await p(1400)
      cursor.classList.remove('se-ve')
      ventana.classList.remove('abierta')
      await p(500)
    }
  },
  esconde: async p => {
    for (;;) {
      mostrar('reposo')
      await p(1000)
      ventana.classList.add('abierta')
      await p(420)
      demo.classList.add('fuera')
      await p(2300)
      ventana.classList.remove('abierta')
      await p(500)
      demo.classList.remove('fuera')
      await p(800)
    }
  },
  quieta: async p => {
    for (;;) {
      mostrar('reposo')
      await p(1000)
      ventana.classList.add('abierta')
      await p(2800)
      ventana.classList.remove('abierta')
      await p(900)
    }
  }
}

const HOJA = '<span class="hoja"></span>'
const PASOS = [
  {
    boton: T('Empezar'),
    pintar: () => [
      crear(`<h1 aria-label="${T(T('Hola'))}">${[...T('Hola')].map((l, i) => `<span class="letra-suelta" style="--i:${i}" aria-hidden="true">${l}</span>`).join('')}</h1>`),
      crear(T('<p>Esta es tu isla. Vamos a dejarla a tu gusto.</p>'), 22)
    ],
    escena: async p => {
      mostrar('reposo')
      await p(1900)
      for (;;) {
        mostrar('musica')
        await p(2100)
        mostrar('aviso', { titulo: 'Ana', texto: T('Discord · Te está llamando') })
        await p(2500)
        mostrar('letra', { frase: T('Y la isla canta contigo') })
        await p(2700)
        mostrar('tiempo')
        await p(2400)
        mostrar('reposo')
        await p(1100)
      }
    }
  },
  {
    boton: T('Siguiente'),
    pintar: () => [...titulo(T('Elige su forma'), T('Mírala arriba: así se abre y así suena la música.')),
      elegir([
        ['pildora', T('Píldora'), T('Pegada al borde. Se abre con un clic')],
        ['circulo', T('Círculo'), T('Muy pequeña. Se estira al acercarte')],
        ['iphone', 'iPhone', T('Flotando, como en el móvil')]
      ], 'forma', () => funcion(lucirForma))],
    escena: lucirForma
  },
  {
    boton: T('Siguiente'),
    pintar: () => {
      const caja = crear('<div class="controles"></div>')
      caja.append(bolas(T('Color de acento'), TEMAS, 'tema', 2), bolas(T('Color de la isla'), FONDOS, 'fondo', 3), regla(T('Tamaño'), 'tamano', 80, 140, 4), regla(T('Transparencia'), 'transparencia', 0, 60, 5))
      return [...titulo(T('Ponle tu color'), T('Todo cambia al momento.')), caja]
    },
    escena: async p => {
      for (;;) {
        mostrar('musica')
        await p(3200)
        mostrar('aviso', { titulo: 'Ana', texto: T('WhatsApp · ¡Qué chula te ha quedado!') })
        await p(3200)
      }
    }
  },
  {
    boton: T('Siguiente'),
    pintar: () => {
      const caja = crear('<div class="cartas"></div>')
      ;[
        ['letraReposo', T('Letra'), T('Lo que suena, línea a línea')],
        ['notis', T('Avisos con foto'), T('En la isla, no en Windows')],
        ['bateria', T('Batería'), T('Al cargar o si se acaba')],
        ['recordatorios', T('Recordatorios'), T('De las notas con hora')],
        ['privacidad', T('Micro y cámara'), T('Un punto si alguien los usa')],
        ['juego', T('Modo juego'), T('No estorba mientras juegas')]
      ].forEach(([clave, nombre, nota], i) => {
        const b = llave(nombre, nota, a[clave], si => {
          cambiar(clave === 'letraReposo' ? { letra: si || a.letra, letraReposo: si } : clave === 'notis' ? { notis: si, ocultarWindows: si } : { [clave]: si })
          if (si) ensenar(clave)
        }, i + 2)
        b.dataset.clave = clave
        b.addEventListener('pointerenter', () => ensenar(clave))
        caja.append(b)
      })
      return [...titulo(T('¿Qué quieres que haga?'), T('Pasa por encima para verlo. Lo que apagues se puede encender luego.')), caja]
    },
    escena: p => recorrer(p)
  },
  {
    boton: T('Siguiente'),
    pintar: () => [...titulo(T('¿Y cuando abras una ventana?'), T('La isla vive arriba del todo, donde están las pestañas.')),
      elegir([
        ['aparta', T('Se recoge'), T('Queda una línea. Baja si paras el ratón arriba'), HOJA],
        ['esconde', T('Se esconde'), T('Desaparece hasta que quede sitio'), HOJA],
        ['quieta', T('Se queda'), T('Siempre a la vista, por delante'), HOJA]
      ], 'ventana', v => funcion(ENCIMA[v]))],
    escena: p => ENCIMA[a.ventana](p)
  },
  {
    boton: T('Estrenar la isla'),
    pintar: () => {
      const inicio = llave(T('Abrir Isla al encender el PC'), T('Para que esté siempre ahí'), false, si => sistema.inicio(si), 5)
      inicio.classList.add('ancha')
      sistema.inicio().then(si => inicio.setAttribute('aria-checked', Boolean(si)))
      return [...titulo(T('Lista para estrenar'), T('Tres trucos y es toda tuya.')),
        crear(T('<div class="trucos"><div><kbd>Ctrl 0</kbd>La abre y la cierra</div><div><kbd>Clic derecho</kbd>Ajustes</div><div><kbd>Rueda</kbd>Volumen</div></div>'), 3), inicio]
    },
    escena: async p => {
      mostrar('reposo')
      escena.classList.add('fiesta')
      await p(500)
      mostrar('hover')
      await p(1800)
      for (;;) {
        mostrar('musica')
        await p(3000)
        mostrar('reposo')
        await p(1500)
      }
    }
  }
]

// enseña una función; al acabar sigue con las demás que estén encendidas
let desde = 'letraReposo'
function ensenar(clave) {
  desde = clave
  funcion(p => recorrer(p))
}
async function recorrer(p) {
  const claves = Object.keys(EJEMPLOS)
  for (let i = claves.indexOf(desde), primera = true; ; i++) {
    const clave = claves[i % claves.length]
    if (!primera && !claves.some(c => a[c])) return mostrar('reposo')
    if (!primera && !a[clave]) continue
    primera = false
    desde = clave
    document.querySelectorAll('.carta').forEach(c => c.classList.toggle('suena', c.dataset.clave === clave))
    await EJEMPLOS[clave](p)
  }
}

let paso = 0
let moviendo = false
$('puntos').append(...PASOS.map(() => document.createElement('i')))

function pintarPaso() {
  const este = PASOS[paso]
  panel.dataset.paso = paso
  escena.classList.remove('fiesta')
  texto.replaceChildren(...este.pintar())
  ;[...$('puntos').children].forEach((p, i) => p.classList.toggle('ahora', i === paso))
  $('atras').hidden = paso === 0
  $('idioma').hidden = paso !== 0
  $('saltar').hidden = paso === PASOS.length - 1
  $('sigue').textContent = este.boton
  funcion(este.escena)
}

async function ir(nuevo) {
  if (moviendo || nuevo < 0) return
  if (nuevo >= PASOS.length) return terminar(true)
  moviendo = true
  texto.style.setProperty('--hacia', nuevo > paso ? '-22px' : '22px')
  texto.classList.add('sale')
  await espera(170)
  paso = nuevo
  pintarPaso()
  texto.classList.remove('sale')
  moviendo = false
}

// se encoge hasta quedarse justo donde está la isla de verdad, con su forma
async function terminar(conTodo) {
  if (moviendo) return
  moviendo = true
  turno++
  if (conTodo) {
    const { forma, tema, tono, fondo, tamano, transparencia, letra, letraReposo, notis, ocultarWindows, bateria, recordatorios, privacidad, juego, ventana } = a
    sistema.bienvenidaAjustes({ forma, tema, tono, fondo, tamano, transparencia, letra, letraReposo, notis, ocultarWindows, bateria, recordatorios, privacidad, juego, ventana })
  }
  const [w, h, arriba = 0] = MEDIDAS[a.forma].reposo.map(n => n * a.tamano / 100)
  panel.classList.add('pildora')
  Object.assign(panel.style, { width: w + 'px', height: h + 'px', top: arriba + 'px', borderRadius: arriba ? h / 2 + 'px' : `0 0 ${h / 2}px ${h / 2}px`, background: getComputedStyle(document.documentElement).getPropertyValue('--fondo-isla') })
  // la hora ya puesta, para que no se note el cambio a la isla de verdad
  if (a.forma !== 'circulo') {
    const s = $('saludo')
    s.textContent = document.querySelector('.d-hora').textContent
    Object.assign(s.style, { height: h + 'px', lineHeight: h + 'px', fontSize: (a.forma === 'iphone' ? 14 : 13) * a.tamano / 100 + 'px' })
    setTimeout(() => panel.classList.add('hora'), 520)
  }
  await espera(1050)
  sistema.bienvenidaFin()
}

$('idioma').textContent = idioma === 'es' ? IDIOMAS.en : IDIOMAS.es
$('idioma').addEventListener('click', () => sistema.ponerIdioma(idioma === 'es' ? 'en' : 'es'))
$('sigue').addEventListener('click', () => ir(paso + 1))
$('atras').addEventListener('click', () => ir(paso - 1))
$('saltar').addEventListener('click', () => terminar(false))
document.addEventListener('keydown', e => {
  if (e.target.type === 'range') return
  if (e.key === 'Enter' && e.target === document.body && !panel.classList.contains('pildora')) $('sigue').click()
  if (e.key === 'ArrowRight') ir(Math.min(paso + 1, PASOS.length - 1))
  if (e.key === 'ArrowLeft') ir(paso - 1)
})
let segundos = 299
setInterval(() => {
  segundos = segundos > 1 ? segundos - 1 : 299
  $('d-cuenta').textContent = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`
}, 1000)

// ---------- nace, saluda y crece ----------
;(async () => {
  panel.classList.add('nace')
  await sistema.bienvenida()
  vestir()
  await document.fonts.ready
  await espera(350)
  panel.classList.remove('nace')
  await espera(650)
  panel.classList.add('saluda')
  await espera(1250)
  panel.classList.remove('saluda')
  pintarPaso()
  await espera(140)
  panel.classList.remove('pildora')
})()
