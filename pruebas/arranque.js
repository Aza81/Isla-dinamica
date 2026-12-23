// Arranca la isla entera y comprueba que la ventana carga sin errores y que habla con el proceso principal.
const { app, BrowserWindow, clipboard } = require('electron')
const errores = []
app.getAppPath = () => require('path').join(__dirname, '..', 'app')
app.on('web-contents-created', (e, wc) => wc.on('console-message', d => d.level === 'error' && errores.push(d.message)))
app.on('browser-window-created', (e, v) => {
  v.loadFile = () => v.loadURL(require('url').pathToFileURL(require('path').join(__dirname, '..', 'app', 'index.html')).href)
})
require('../app/main.js')
process.removeAllListeners('uncaughtException')
process.on('uncaughtException', e => errores.push(e.stack))

const espera = ms => new Promise(r => setTimeout(r, ms))
setTimeout(async () => {
  try {
    const j = x => BrowserWindow.getAllWindows()[0].webContents.executeJavaScript(x)
    const largo = '  con sangría\n' + 'x'.repeat(5000)
    clipboard.writeText(largo)
    await j('sistema.uso()')
    await espera(1500)
    const uso = await j('sistema.uso()')
    console.log('uso', JSON.stringify(uso))
    if (!uso || !(uso.ram.usada > 0) || uso.cpu === null) errores.push('no mide el uso del PC')
    if (await j('sistema.portapapeles().then(l => l[0] && l[0].texto)') !== largo) errores.push('el portapapeles recorta el texto')
    if (process.platform === 'win32') {
      console.log('salud', JSON.stringify(await j('sistema.salud()')))
      if (typeof await j('sistema.islaTapada()') !== 'boolean') errores.push('islaTapada no responde')
    }
    for (const vista of ['panel', 'temporizador', 'uso', 'calendario', 'portapapeles', 'ajustes', 'reposo']) {
      await j(`poner('${vista}')`)
      await espera(300)
      if (await j('isla.dataset.estado') !== vista) errores.push('no abre ' + vista)
    }
  } catch (e) {
    errores.push(e.stack)
  }
  console.log(errores.length ? 'FALLOS:\n' + errores.join('\n') : 'Todo bien')
  process.exitCode = errores.length ? 1 : 0
  app.exit(process.exitCode)
}, 15000)
