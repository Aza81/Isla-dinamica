const marco = document.getElementById('marco')
const video = document.querySelector('video')
const flash = document.querySelector('.flash')
const aviso = document.querySelector('.aviso')
let avisoTimer
let arrastre = null

function avisar(texto) {
  aviso.textContent = texto
  aviso.classList.add('visible')
  clearTimeout(avisoTimer)
  avisoTimer = setTimeout(() => aviso.classList.remove('visible'), 2000)
}

navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
  .then(flujo => video.srcObject = flujo)
  .catch(() => avisar(T('No se ha podido abrir la cámara')))

marco.addEventListener('pointerdown', evento => {
  if (evento.button !== 0 || evento.target.closest('button')) return
  arrastre = { x: evento.screenX - window.screenX, y: evento.screenY - window.screenY }
  marco.setPointerCapture(evento.pointerId)
  marco.classList.add('arrastrando')
})

marco.addEventListener('pointermove', evento => {
  if (arrastre) sistema.moverMini(evento.screenX - arrastre.x, evento.screenY - arrastre.y)
})

function soltar() {
  if (!arrastre) return
  arrastre = null
  marco.classList.remove('arrastrando')
  sistema.soltarMini()
}

marco.addEventListener('pointerup', soltar)
marco.addEventListener('pointercancel', soltar)

document.getElementById('btn-foto').addEventListener('click', async () => {
  if (!video.videoWidth) return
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
  avisar(T('Guardada en Imágenes › Isla'))
})

document.getElementById('btn-ampliar').addEventListener('click', () => sistema.ampliarMini())
document.getElementById('btn-cerrar').addEventListener('click', () => sistema.cerrarMini())
