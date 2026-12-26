// Temporizador, Pomodoro y cronómetro. Todo se guarda con horas absolutas:
// así no se atrasa y sigue contando aunque Isla se cierre y se vuelva a abrir.
const VACIO = { modo: null, fin: 0, total: 0, resta: 0, inicio: 0, acumulado: 0, vueltas: [], corre: false, fase: 'trabajo', ronda: 1 }
const FASES = {
  trabajo: { nombre: T('Concentración'), minutos: 25 },
  descanso: { nombre: T('Descanso'), minutos: 5 },
  largo: { nombre: T('Descanso largo'), minutos: 15 }
}

const tpNumero = document.getElementById('tp-numero')
const tpFase = document.getElementById('tp-fase')
const tpPlay = document.getElementById('tp-play')
const tpParar = document.getElementById('tp-parar')
const tpVuelta = document.getElementById('tp-vuelta')
const tpRapidos = document.getElementById('tp-rapidos')
const tpVueltas = document.getElementById('tp-vueltas')
const tpAnillo = document.querySelector('.tp-anillo')
const tpReposo = document.querySelector('.tp-reposo')

let tiempoActivo = leerCrono()
let pestanaTp = tiempoActivo.modo || 'temporizador'
let minutosElegidos = 10

function leerCrono() {
  try {
    return { ...VACIO, ...JSON.parse(localStorage.getItem('crono')) }
  } catch {
    return { ...VACIO }
  }
}

function guardarCrono() {
  localStorage.setItem('crono', JSON.stringify(tiempoActivo))
}

function reloj2(ms, arriba) {
  const s = Math.max(0, arriba ? Math.ceil(ms / 1000) : Math.floor(ms / 1000))
  const dos = n => String(n).padStart(2, '0')
  const h = Math.floor(s / 3600)
  return `${h ? h + ':' + dos(Math.floor(s / 60) % 60) : Math.floor(s / 60)}:${dos(s % 60)}`
}

function medir() {
  const t = tiempoActivo
  if (t.modo === 'cronometro') return t.acumulado + (t.corre ? Date.now() - t.inicio : 0)
  return t.corre ? Math.max(0, t.fin - Date.now()) : t.resta
}

function pitar() {
  try {
    const audio = new AudioContext()
    ;[0, .22, .44, 1, 1.22, 1.44].forEach(cuando => {
      const nota = audio.createOscillator()
      const fuerza = audio.createGain()
      const t = audio.currentTime + cuando
      nota.frequency.value = 988
      fuerza.gain.setValueAtTime(.0001, t)
      fuerza.gain.exponentialRampToValueAtTime(.22, t + .02)
      fuerza.gain.exponentialRampToValueAtTime(.0001, t + .18)
      nota.connect(fuerza).connect(audio.destination)
      nota.start(t)
      nota.stop(t + .2)
    })
    setTimeout(() => audio.close(), 2200)
  } catch {}
}

function empezar(modo, ms, extra = {}) {
  tiempoActivo = { ...VACIO, modo, corre: true, total: ms, fin: Date.now() + ms, inicio: Date.now(), ...extra }
  guardarCrono()
  pintarTp()
}

function pararTp() {
  tiempoActivo = { ...VACIO }
  guardarCrono()
  pintarTp()
}

function pausarTp() {
  const t = tiempoActivo
  const ahora = medir()
  if (t.modo === 'cronometro') {
    t.acumulado = ahora
    t.inicio = Date.now()
  } else if (t.corre) t.resta = ahora
  else t.fin = Date.now() + t.resta
  t.corre = !t.corre
  guardarCrono()
  pintarTp()
}

function avisoTiempo(titulo, texto) {
  pitar()
  sistema.asomar(9000)
  encolarAviso('notif', () => pintarNotif({ titulo, texto, dibujo: 'arena', color: '#ff9f0a' }), 7000, 10 * 60 * 1000, true)
}

function terminarTp() {
  const t = tiempoActivo
  // si Isla estaba cerrada cuando terminó hace rato, no tiene sentido avisar ni encadenar otra fase
  const tarde = Date.now() - t.fin > 5 * 60 * 1000
  if (t.modo === 'temporizador') {
    pararTp()
    if (!tarde) avisoTiempo(T('Tiempo cumplido'), T`Han pasado ${reloj2(t.total)}`)
    return
  }
  if (tarde) return pararTp()
  const trabajaba = t.fase === 'trabajo'
  const fase = trabajaba ? (t.ronda % 4 === 0 ? 'largo' : 'descanso') : 'trabajo'
  empezar('pomodoro', FASES[fase].minutos * 60000, { fase, ronda: trabajaba ? t.ronda : t.ronda + 1 })
  avisoTiempo(trabajaba ? T('Toca descansar') : T('A concentrarse'), T`${FASES[fase].minutos} minutos · ronda ${tiempoActivo.ronda}`)
}

function pintarTp() {
  const t = tiempoActivo
  const mia = t.modo === pestanaTp
  const ms = medir()
  const cuenta = t.modo !== 'cronometro'

  isla.classList.toggle('con-crono', Boolean(t.modo))
  isla.classList.toggle('crono-pausa', Boolean(t.modo) && !t.corre)
  const texto = t.modo ? reloj2(ms, cuenta) : ''
  if (tpReposo.lastElementChild.textContent !== texto) tpReposo.lastElementChild.textContent = texto
  if (estado !== 'temporizador') return

  todos('[data-tp]').forEach(b => {
    b.classList.toggle('activa', b.dataset.tp === pestanaTp)
    b.classList.toggle('corriendo', b.dataset.tp === t.modo)
  })
  const inicial = { temporizador: minutosElegidos * 60000, pomodoro: FASES.trabajo.minutos * 60000, cronometro: 0 }[pestanaTp]
  tpNumero.textContent = mia ? reloj2(ms, cuenta) : reloj2(inicial)
  tpAnillo.style.setProperty('--p', mia && cuenta && t.total ? (ms / t.total) * 100 + '%' : pestanaTp === 'cronometro' ? '0%' : '100%')
  tpFase.textContent = pestanaTp === 'pomodoro'
    ? mia ? T`${FASES[t.fase].nombre} · ronda ${t.ronda}` : T('25 min de trabajo, 5 de descanso')
    : mia ? (t.corre ? T('En marcha') : T('En pausa')) : t.modo ? T('Al empezar se para el otro') : T('Listo')
  const dibujo = mia && t.corre ? 'pausa' : 'play'
  if (tpPlay.dataset.ico !== dibujo) {
    tpPlay.dataset.ico = dibujo
    tpPlay.innerHTML = icono(dibujo)
  }
  tpParar.disabled = !mia
  tpVuelta.hidden = pestanaTp !== 'cronometro'
  tpVuelta.disabled = !(mia && t.corre)
  tpRapidos.hidden = pestanaTp !== 'temporizador'
  tpVueltas.hidden = pestanaTp !== 'cronometro'
  todos('[data-min]').forEach(b => b.classList.toggle('elegido', Number(b.dataset.min) === minutosElegidos))
  if (pestanaTp === 'cronometro') {
    const lista = mia ? t.vueltas : []
    const firma = lista.join()
    if (tpVueltas.dataset.firma !== firma) {
      tpVueltas.dataset.firma = firma
      tpVueltas.replaceChildren(...lista.map((v, i) => {
        const fila = crear('span')
        fila.append(crear('small', '', T`Vuelta ${i + 1}`), crear('b', '', reloj2(v - (lista[i - 1] || 0))))
        return fila
      }).reverse())
    }
  }
}

function ponerMinutos(n) {
  minutosElegidos = Math.max(1, Math.min(600, n))
  pintarTp()
}

todos('[data-tp]').forEach(b => b.addEventListener('click', () => {
  pestanaTp = b.dataset.tp
  pintarTp()
}))

todos('[data-min]').forEach(b => b.addEventListener('click', () => {
  ponerMinutos(Number(b.dataset.min))
  empezar('temporizador', minutosElegidos * 60000)
}))

todos('[data-suma]').forEach(b => b.addEventListener('click', () => {
  const suma = Number(b.dataset.suma)
  const t = tiempoActivo
  if (t.modo !== 'temporizador') return ponerMinutos(minutosElegidos + suma)
  const nuevo = Math.max(1000, medir() + suma * 60000)
  t.total = Math.max(t.total, nuevo)
  if (t.corre) t.fin = Date.now() + nuevo
  else t.resta = nuevo
  guardarCrono()
  pintarTp()
}))

tpPlay.addEventListener('click', () => {
  if (tiempoActivo.modo === pestanaTp) return pausarTp()
  if (pestanaTp === 'temporizador') empezar('temporizador', minutosElegidos * 60000)
  else if (pestanaTp === 'pomodoro') empezar('pomodoro', FASES.trabajo.minutos * 60000)
  else empezar('cronometro', 0)
})
tpParar.addEventListener('click', pararTp)
tpVuelta.addEventListener('click', () => {
  tiempoActivo.vueltas.push(medir())
  guardarCrono()
  pintarTp()
})

function abrirTemporizador() {
  if (tiempoActivo.modo) pestanaTp = tiempoActivo.modo
  pintarTp()
}

setInterval(() => {
  if (!tiempoActivo.modo || !tiempoActivo.corre) return
  if (tiempoActivo.modo !== 'cronometro' && Date.now() >= tiempoActivo.fin) terminarTp()
  else if (visible) pintarTp()
}, 250)

pintarTp()
