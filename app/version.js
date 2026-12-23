// ---------- versión y actualizaciones ----------
const cajaActualizar = document.getElementById('aj-actualizar')
let versionAvisada = ''

function pintarVersion(v) {
  document.getElementById('aj-version-num').textContent = `Isla ${v.version.replace(/\.0$/, '')}`
  const nueva = (v.nueva || '').replace(/\.0$/, '')
  const [texto, accion] = {
    buscando: ['Buscando…', ''],
    bajando: [`Bajando la ${nueva} · ${v.parte || 0} %`, ''],
    lista: [`La ${nueva} está lista. Se pone sola al cerrar Isla`, 'Reiniciar'],
    hay: [`Hay una versión nueva, la ${nueva}`, 'Descargar'],
    aldia: ['Tienes la última versión', 'Buscar'],
    error: ['No se ha podido comprobar', 'Reintentar']
  }[v.fase] || ['', 'Buscar']
  document.getElementById('aj-version-txt').textContent = texto
  document.getElementById('aj-version-boton').textContent = accion
  if (!['lista', 'hay'].includes(v.fase) || versionAvisada === v.nueva) return
  versionAvisada = v.nueva
  encolarAviso('notif', () => pintarNotif({
    titulo: `Isla ${nueva} ${v.fase === 'lista' ? 'está lista' : 'ya ha salido'}`,
    texto: v.fase === 'lista' ? 'Pulsa para reiniciar, o se pone sola al cerrar' : 'Pulsa para descargarla',
    dibujo: 'bajar',
    color: '#0a84ff',
    accion: () => sistema.actualizar()
  }), 8000, 3600000)
}

sistema.alActualizacion(pintarVersion)
sistema.actualizacion().then(pintarVersion)
sistema.actualizarSolo().then(activo => cajaActualizar.checked = activo)
cajaActualizar.addEventListener('change', () => sistema.actualizarSolo(cajaActualizar.checked))
document.getElementById('aj-version').addEventListener('click', () => sistema.actualizar())

sistema.versionEstrenada().then(v => v && setTimeout(() => encolarAviso('notif', () => pintarNotif({
  titulo: `Isla ${v.replace(/\.0$/, '')}`,
  texto: 'Letra, Discord y temas. Clic derecho para verlos',
  dibujo: 'subir',
  color: '#30d158'
}), 7000), 2500))
