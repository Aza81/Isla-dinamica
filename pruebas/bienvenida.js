// Recorre la presentación como alguien que acaba de instalar Isla, y mira que lo elegido llegue a la isla.
const fs = require('fs')
const os = require('os')
const path = require('path')
const { app, BrowserWindow } = require('electron')
const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'isla-nueva-'))
app.setPath('userData', datos)
fs.writeFileSync(path.join(datos, 'config.json'), '{"idioma":"es"}')
process.env.ISLA_BIENVENIDA = '1'
const errores = []
const falla = (bien, que) => {
  console.log(bien ? 'ok   ' : 'FALLO', que)
  if (!bien) errores.push(que)
}
app.on('web-contents-created', (e, wc) => wc.on('console-message', d => d.level === 'error' && errores.push(d.message)))
app.on('browser-window-created', (e, v) => {
  v.loadFile = archivo => v.loadURL(require('url').pathToFileURL(path.join(__dirname, '..', 'app', archivo)).href)
})
require('../app/main.js')
process.removeAllListeners('uncaughtException')
process.on('uncaughtException', e => errores.push(e.stack))
const espera = ms => new Promise(r => setTimeout(r, ms))
const config = () => JSON.parse(fs.readFileSync(path.join(datos, 'config.json'), 'utf8'))
const ventana = nombre => BrowserWindow.getAllWindows().find(v => v.webContents.getURL().includes(nombre))

const aLaVista = () => ventana('index.html').getBounds().y > -1000

app.whenReady().then(async () => {
  try {
    for (let i = 0; i < 100 && !(ventana('bienvenida') && ventana('bienvenida').isVisible()); i++) await espera(50)
    const p = ventana('bienvenida')
    const isla = ventana('index.html')
    falla(Boolean(p) && p.isVisible(), 'sale sola la primera vez')
    const j = x => p.webContents.executeJavaScript(x)
    let n = 0
    const foto = async nombre => {
      if (process.env.CAPTURAS) fs.writeFileSync(path.join(process.env.CAPTURAS, `b${String(n++).padStart(2, '0')}-${nombre}.png`), (await p.webContents.capturePage()).toPNG())
    }
    const hasta = async (x, ms = 5000) => {
      for (const fin = Date.now() + ms; Date.now() < fin; await espera(50)) if (await j(x)) return true
      return false
    }
    for (const [ms, nombre] of [[300, 'cae'], [900, 'saluda'], [1100, 'crece'], [250, 'crece'], [300, 'crece'], [900, 'hola'], [2600, 'hola']]) {
      await espera(ms)
      await foto(nombre)
    }
    falla(!aLaVista(), 'la isla de verdad espera')
    falla(await hasta("!panel.classList.contains('pildora')"), 'crece')
    const sigue = async nombre => {
      const antes = await j('paso')
      await j("$('sigue').click()")
      falla(await hasta(`paso === ${antes + 1} && !moviendo`), 'pasa a ' + nombre)
      await espera(1500)
      await foto(nombre)
    }
    await sigue('forma')
    await j("texto.querySelectorAll('.forma')[2].click()")
    await espera(3600)
    await foto('forma-iphone')
    await sigue('color')
    await j("texto.querySelector('[aria-label=\"rosa\"]').click(); texto.querySelector('[aria-label=\"ciruela\"]').click()")
    await j("(r => { r.value = 120; r.dispatchEvent(new Event('input')) })($('r-tamano'))")
    await espera(3600)
    await foto('color-rosa')
    const i = x => isla.webContents.executeJavaScript(x)
    falla(await i("[ajustes.forma, ajustes.tema, ajustes.fondo, ajustes.tamano].join()") === 'iphone,rosa,ciruela,120', 'la isla recibe lo elegido al momento')
    await sigue('funciones')
    await j("texto.querySelector('[data-clave=notis]').dispatchEvent(new PointerEvent('pointerenter'))")
    await espera(900)
    await foto('funciones-avisos')
    await j("texto.querySelector('[data-clave=bateria]').click()")
    falla(await i('ajustes.bateria') === false, 'lo que se apaga queda apagado')
    await sigue('ventana')
    for (const ms of [900, 1500, 1300]) {
      await espera(ms)
      await foto('ventana')
    }
    await j("$('atras').click()")
    falla(await hasta('paso === 3 && !moviendo'), 'se puede volver')
    falla(await j("texto.querySelector('[data-clave=bateria]').getAttribute('aria-checked')") === 'false', 'y se acuerda')
    await sigue('ventana')
    await sigue('lista')
    falla(await j('document.documentElement.scrollHeight <= innerHeight && [...texto.children].every(e => e.getBoundingClientRect().bottom < document.querySelector("footer").getBoundingClientRect().top + 4)'), 'cabe todo')
    falla(config().bienvenida === 'pendiente', 'si se cierra a medias, volvería a salir')
    await j("$('sigue').click()")
    for (const ms of [200, 250, 400]) {
      await espera(ms)
      await foto('termina')
    }
    const final = await j('(c => [c.left + c.width / 2, c.top, c.width, c.height].map(Math.round).join())(panel.getBoundingClientRect())').catch(() => '')
    await espera(1500)
    falla(!ventana('bienvenida') && aLaVista(), 'se convierte en la isla de verdad')
    console.log('final', final, 'isla', await i('(c => [c.width, c.height, c.top].map(Math.round).join())(isla.getBoundingClientRect())'))
    falla(config().bienvenida === 'vista', 'no vuelve a salir')
    falla(JSON.parse(await i("localStorage.getItem('ajustes')")).letraReposo === true, 'queda guardado')
    await i('sistema.verBienvenida()')
    await espera(2500)
    falla(Boolean(ventana('bienvenida')) && !aLaVista(), 'se puede ver otra vez desde Ajustes')
    falla(await ventana('bienvenida').webContents.executeJavaScript('a.tema') === 'rosa', 'y parte de lo que ya tienes')
    ventana('bienvenida').close()
    await espera(500)
    falla(aLaVista(), 'al cerrarla a la fuerza vuelve la isla')
  } catch (e) {
    errores.push(e.stack)
  }
  console.log(errores.length ? 'FALLOS:\n' + errores.join('\n') : 'Todo bien')
  app.exit(errores.length ? 1 : 0)
})
