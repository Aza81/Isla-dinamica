const listaClip = document.getElementById('clip-lista')
const subClip = document.getElementById('clip-sub')
const avisoClip = document.getElementById('aviso-clip')
let firmaClip = ''
let avisoClipTimer

function hace(hora) {
  const segundos = Math.max(0, Math.round((Date.now() - hora) / 1000))
  if (segundos < 45) return T('ahora mismo')
  if (segundos < 3600) return T`hace ${Math.max(1, Math.round(segundos / 60))} min`
  if (segundos < 86400) return T`hace ${Math.round(segundos / 3600)} h`
  return T('hace más de un día')
}

function resumenClip(texto) {
  const linea = texto.replace(/\s+/g, ' ').trim()
  return linea.length > 80 ? linea.slice(0, 80) + '…' : linea
}

function avisarClip(texto) {
  avisoClip.textContent = texto
  avisoClip.classList.add('visible')
  clearTimeout(avisoClipTimer)
  avisoClipTimer = setTimeout(() => avisoClip.classList.remove('visible'), 1500)
}

function filaClip(entrada, i) {
  const fila = crear('div', 'disp')
  fila.style.setProperty('--i', i)
  const boton = crear('button', 'disp-main')
  boton.title = entrada.texto.slice(0, 300)
  const circulo = crear('span', 'disp-icono')
  circulo.innerHTML = icono('portapapeles')
  const textos = crear('span', 'texto')
  textos.append(crear('strong', '', resumenClip(entrada.texto)), crear('small', '', hace(entrada.hora)))
  boton.append(circulo, textos)
  boton.addEventListener('click', () => {
    sistema.copiar(entrada.texto)
    avisarClip(T('Copiado, ya puedes pegarlo'))
    setTimeout(cargarPortapapeles, 900)
  })
  fila.append(boton)
  return fila
}

async function cargarPortapapeles() {
  if (typeof ajustes !== 'undefined' && !ajustes.portapapeles) {
    subClip.textContent = T('Historial desactivado en Ajustes')
    listaClip.replaceChildren(crear('div', 'clip-vacio', T('Actívalo en Ajustes para guardar lo que copies')))
    firmaClip = ''
    return
  }
  const datos = await sistema.portapapeles()
  if (!datos) return
  const firma = datos.map(d => d.hora).join('|') + '|' + Math.floor(Date.now() / 60000)
  if (firma === firmaClip) return
  firmaClip = firma
  subClip.textContent = datos.length ? T`${datos.length} ${datos.length === 1 ? T('texto copiado') : T('textos copiados')} · clic para volver a copiar` : T('Lo último que has copiado')
  if (!datos.length) return listaClip.replaceChildren(crear('div', 'clip-vacio', T('Todavía no has copiado nada')))
  listaClip.replaceChildren(...datos.map(filaClip))
}

document.getElementById('clip-borrar').addEventListener('click', async () => {
  await sistema.borrarPortapapeles()
  firmaClip = ''
  avisarClip(T('Historial borrado'))
  cargarPortapapeles()
})

setInterval(() => {
  if (estado === 'portapapeles') cargarPortapapeles()
}, 1500)
