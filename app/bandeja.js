// Bandeja: suelta archivos sobre la isla y arrástralos luego a donde los necesites.
// Solo recuerda dónde están; vaciarla no borra nada.
const listaBandeja = document.getElementById('ban-lista')
const subBandeja = document.getElementById('ban-sub')
const MAXIMO_BANDEJA = 20
let rutasBandeja = []
try {
  rutasBandeja = JSON.parse(localStorage.getItem('bandeja')) || []
} catch {}

function tamano(bytes) {
  if (bytes < 1024) return bytes + ' B'
  const unidades = ['KB', 'MB', 'GB', 'TB']
  let n = bytes / 1024
  let i = 0
  while (n >= 1000 && i < unidades.length - 1) {
    n /= 1024
    i++
  }
  return n.toLocaleString(region(), { maximumFractionDigits: n < 10 ? 1 : 0 }) + ' ' + unidades[i]
}

function guardarBandeja(rutas) {
  rutasBandeja = [...new Set(rutas)].slice(0, MAXIMO_BANDEJA)
  localStorage.setItem('bandeja', JSON.stringify(rutasBandeja))
}

function fichaArchivo(archivo) {
  const ficha = crear('div', 'ban-item')
  ficha.title = T`${archivo.ruta}\nDoble clic para abrir, arrastra para sacarlo`
  ficha.draggable = true
  const imagen = crear('img')
  if (archivo.icono) imagen.src = archivo.icono
  const quitar = crear('button')
  quitar.innerHTML = icono('cerrar')
  quitar.title = T('Quitar de la bandeja')
  quitar.addEventListener('click', evento => {
    evento.stopPropagation()
    guardarBandeja(rutasBandeja.filter(r => r !== archivo.ruta))
    cargarBandeja()
  })
  ficha.append(imagen, crear('span', '', archivo.nombre), crear('small', '', archivo.carpeta ? T('Carpeta') : tamano(archivo.bytes)), quitar)
  ficha.addEventListener('dblclick', () => sistema.abrirArchivo(archivo.ruta))
  ficha.addEventListener('dragstart', evento => {
    evento.preventDefault()
    // a partir de aquí lleva el ratón Windows, y no avisa al soltar
    pulsando = false
    sistema.sacarArchivo(archivo.ruta)
  })
  return ficha
}

async function cargarBandeja() {
  const pedidas = rutasBandeja
  const archivos = await sistema.archivos(pedidas)
  if (!archivos || pedidas !== rutasBandeja) return
  // los que ya no existen se caen solos
  if (archivos.length !== pedidas.length) guardarBandeja(archivos.map(a => a.ruta))
  const n = archivos.length
  subBandeja.textContent = n ? T`${n} ${n === 1 ? T('archivo') : T('archivos')} · arrástralos a donde quieras` : T('Un sitio para dejar archivos a mano')
  if (!n) return listaBandeja.replaceChildren(crear('p', 'ban-vacia', T('Suelta aquí archivos o carpetas')))
  listaBandeja.replaceChildren(...archivos.map(fichaArchivo))
}

const traeArchivos = evento => evento.dataTransfer && [...evento.dataTransfer.types].includes('Files')

document.addEventListener('dragover', evento => {
  evento.preventDefault()
  if (!traeArchivos(evento)) return
  evento.dataTransfer.dropEffect = 'copy'
  listaBandeja.classList.add('soltando')
  if (estado !== 'bandeja') poner('bandeja')
})
document.addEventListener('dragleave', evento => {
  if (!evento.relatedTarget) listaBandeja.classList.remove('soltando')
})
document.addEventListener('drop', evento => {
  evento.preventDefault()
  listaBandeja.classList.remove('soltando')
  if (!traeArchivos(evento)) return
  const nuevas = [...evento.dataTransfer.files].map(f => sistema.rutaDe(f)).filter(Boolean)
  guardarBandeja([...nuevas, ...rutasBandeja])
  if (estado === 'bandeja') cargarBandeja()
  else poner('bandeja')
})

listaBandeja.addEventListener('wheel', evento => {
  listaBandeja.scrollLeft += evento.deltaY
}, { passive: true })

document.getElementById('ban-mas').addEventListener('click', async () => {
  const nuevas = await sistema.elegirArchivos()
  if (!nuevas || !nuevas.length) return
  guardarBandeja([...nuevas, ...rutasBandeja])
  cargarBandeja()
})
document.getElementById('ban-vaciar').addEventListener('click', () => {
  guardarBandeja([])
  cargarBandeja()
})
