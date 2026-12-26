// Pasa por todas las pantallas en inglés y busca cualquier texto que se haya quedado en español.
const fs = require('fs')
const os = require('os')
const path = require('path')
const { app, BrowserWindow, ipcMain } = require('electron')
const { EN } = require('../app/idiomas')
const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'isla-ingles-'))
app.setPath('userData', datos)
fs.writeFileSync(path.join(datos, 'config.json'), '{"idioma":"en","accesoCreado":"x"}')
const errores = []
app.on('web-contents-created', (e, wc) => wc.on('console-message', d => d.level === 'error' && errores.push(d.message)))
app.on('browser-window-created', (e, v) => {
  v.loadFile = archivo => v.loadURL(require('url').pathToFileURL(path.join(__dirname, '..', 'app', archivo)).href)
})
require('../app/main.js')
process.removeAllListeners('uncaughtException')
process.on('uncaughtException', e => process.platform !== 'win32' && e.code === 'ENOENT' ? null : errores.push(e.stack))
const espera = ms => new Promise(r => setTimeout(r, ms))
const ventana = nombre => BrowserWindow.getAllWindows().find(v => v.webContents.getURL().includes(nombre))

const hoy = new Date().toISOString().slice(0, 10)
const horas = Array.from({ length: 48 }, (_, i) => `${hoy}T${String(i % 24).padStart(2, '0')}:00`)
ipcMain.removeHandler('tiempo')
ipcMain.handle('tiempo', () => ({
  ciudad: 'London', unidadViento: 'mph',
  actual: { time: `${hoy}T00:00`, temperature_2m: 50, apparent_temperature: 47, relative_humidity_2m: 70, weather_code: 3, is_day: 1, wind_speed_10m: 9 },
  horas: { time: horas, temperature_2m: horas.map(() => 50), weather_code: horas.map(() => 61), is_day: horas.map(() => 1) },
  dias: { time: [0, 1, 2, 3, 4].map(d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10)), weather_code: [0, 3, 61, 71, 95], temperature_2m_max: [9, 9, 9, 9, 9], temperature_2m_min: [1, 1, 1, 1, 1], precipitation_probability_max: [0, 0, 90, 0, 0] }
}))

// cada texto marcado en el código tiene que estar en la lista
const carpeta = path.join(__dirname, '..', 'app')
for (const archivo of fs.readdirSync(carpeta).filter(a => a.endsWith('.js') && !['idiomas.js', 'fabricantes.js'].includes(a))) {
  for (const [, texto] of fs.readFileSync(path.join(carpeta, archivo), 'utf8').matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g)) {
    if (EN[texto] === undefined) errores.push(`sin traducir en ${archivo}: ${texto}`)
  }
}

const espanol = Object.keys(EN).filter(k => EN[k] !== k && !k.includes('{'))
// una MAC puede llevar «DE» en medio, y no es español
const sospechoso = t => espanol.includes(t) || /([0-9A-F]{2}:){5}/i.test(t) ? espanol.includes(t) : /[áéíóúñ¿¡«»]/i.test(t) || /\b(de|la|el|los|las|que|para|con|una|hace|tu|está|sin)\b/i.test(t)
const TEXTOS = `(() => {
  const t = []
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (w.nextNode()) if (w.currentNode.parentElement.tagName !== 'SCRIPT' && w.currentNode.data.trim()) t.push(w.currentNode.data.trim())
  document.querySelectorAll('[title], [placeholder], [aria-label]').forEach(e => ['title', 'placeholder', 'aria-label'].forEach(a => e.getAttribute(a) && t.push(e.getAttribute(a))))
  return t
})()`

app.whenReady().then(async () => {
  try {
    await espera(4000)
    const isla = ventana('index.html')
    const vistos = new Set()
    const mirar = async (v, donde) => {
      for (const t of await v.webContents.executeJavaScript(TEXTOS)) {
        if (vistos.has(t)) continue
        vistos.add(t)
        // Español es el nombre del idioma y Red, el color rojo en inglés
        if (t !== 'Español' && t !== 'Red' && sospechoso(t)) errores.push(`${donde}: ${t}`)
      }
      if (process.env.CAPTURAS) fs.writeFileSync(path.join(process.env.CAPTURAS, `en-${donde}.png`), (await v.webContents.capturePage()).toPNG())
    }
    const j = x => isla.webContents.executeJavaScript(x)
    for (const vista of ['panel', 'musica', 'tiempo', 'calendario', 'temporizador', 'red', 'portapapeles', 'bandeja', 'uso', 'discord', 'ajustes']) {
      await j(`poner('${vista}')`)
      await espera(1300)
      await mirar(isla, vista)
    }
    for (const x of ["ajustes.ventana = 'esconde'; guardarAjustes()", "ajustes.ventana = 'quieta'; guardarAjustes()", "ajustes.portapapeles = false; guardarAjustes(); cargarPortapapeles && cargarPortapapeles()"]) {
      await j(x).catch(() => {})
      await mirar(isla, 'opciones')
    }
    for (const fase of ['buscando', 'bajando', 'lista', 'hay', 'aldia', 'error']) {
      await j(`pintarVersion({ version: '1.6.0', fase: '${fase}', nueva: '1.7.0', parte: 40 })`)
      await mirar(isla, 'version-' + fase)
    }
    for (const x of ["pintarVoz({ vinculado: true, conectado: false, gente: [] })", "pintarVoz({ vinculado: true, conectado: true, gente: [] })", "pintarVoz({ vinculado: true, conectado: true, canal: { nombre: 'General' }, gente: [{ id: '1', nombre: 'Ana', yo: true }, { id: '2', nombre: 'Leo' }] })", "ultimaLlamada = 0; avisarLlamada('Leo')"]) {
      await j(x)
      await espera(200)
      await mirar(isla, 'discord')
    }
    await j('sistema.verBienvenida()')
    await espera(5500)
    const p = ventana('bienvenida')
    for (let i = 0; i < 6; i++) {
      if (i) await p.webContents.executeJavaScript("$('sigue').click()")
      await espera(2600)
      await mirar(p, 'presentacion-' + i)
    }
    console.log('textos mirados:', vistos.size)
    p.close()
    await espera(500)
    await j("sistema.ponerIdioma('es')")
    await espera(2500)
    if (await j("document.querySelector('[data-vista=camara] strong').textContent") !== 'Cámara') errores.push('no vuelve al español')
    if (JSON.parse(fs.readFileSync(path.join(datos, 'config.json'), 'utf8')).idioma !== 'es') errores.push('no guarda el idioma')
    await j("poner('panel')")
    if (await j('estado') !== 'panel') errores.push('no funciona tras cambiar de idioma')
  } catch (e) {
    errores.push(e.stack)
  }
  console.log(errores.length ? 'FALLOS:\n' + errores.join('\n') : 'Todo bien')
  app.exit(errores.length ? 1 : 0)
})
