// ---------- letra de la canción, línea a línea ----------
const cinta = document.getElementById('letra-cinta')
const letraReposo = document.querySelector('.letra-reposo')
let lineas = []
let letraDe = ''
let lineaActual = -2
let letraTimer = null

const quiereLetra = () => ajustes.letra && visible && !recogida() && musica.activo && (estado === 'musica' || (ajustes.letraReposo && ajustes.forma !== 'circulo'))

async function traerLetra(clave) {
  letraDe = clave
  ponerLineas([])
  const r = await sistema.letra({ titulo: musica.titulo, artista: musica.artista, duracion: musica.duracion })
  if (letraDe !== clave) return
  // null = no había conexión: se vuelve a intentar dentro de un rato
  if (r === null) return void setTimeout(() => letraDe === clave && (letraDe = ''), 30000)
  ponerLineas(r)
  seguirLetra()
}

function ponerLineas(nuevas) {
  lineas = nuevas
  lineaActual = -2
  cinta.replaceChildren(...nuevas.map(l => {
    const p = document.createElement('p')
    p.textContent = l.frase || '♪'
    return p
  }))
}

// Se despierta justo cuando toca la línea siguiente, en vez de mirar a cada rato.
function seguirLetra() {
  clearTimeout(letraTimer)
  const clave = musica.activo ? `${musica.titulo}|${musica.artista}|${Math.round(musica.duracion || 0)}` : ''
  if (letraDe && clave !== letraDe) {
    letraDe = ''
    ponerLineas([])
  }
  if (quiereLetra() && !letraDe) traerLetra(clave)
  const hay = lineas.length > 0 && ajustes.letra
  isla.classList.toggle('con-letra', hay)
  if (!hay || !quiereLetra()) return void isla.classList.remove('con-letra-reposo')

  // un pelín antes: da tiempo a leerla
  const ahora = dondeVa() + .25
  const i = lineas.findLastIndex(l => l.t <= ahora)
  if (i !== lineaActual) {
    cinta.children[lineaActual]?.classList.remove('ahora')
    lineaActual = i
    cinta.children[i]?.classList.add('ahora')
    letraReposo.textContent = lineas[i]?.frase || ''
  }
  const p = cinta.children[Math.max(i, 0)]
  if (estado === 'musica') cinta.style.transform = `translateY(${46 - p.offsetTop - p.offsetHeight / 2}px)`
  isla.classList.toggle('con-letra-reposo', Boolean(ajustes.letraReposo && musica.reproduciendo && lineas[i]?.frase))
  if (musica.reproduciendo && lineas[i + 1]) letraTimer = setTimeout(seguirLetra, Math.max(60, (lineas[i + 1].t - ahora) * 1000 + 20))
}
