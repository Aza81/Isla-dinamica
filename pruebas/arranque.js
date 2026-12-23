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
    // soltar un archivo sobre la isla, como desde el Explorador
    const archivo = require('path').join(__dirname, '..', 'README.md')
    const wc = BrowserWindow.getAllWindows()[0].webContents
    wc.debugger.attach()
    const data = { items: [], files: [archivo], dragOperationsMask: 1 }
    for (const type of ['dragEnter', 'dragOver', 'dragOver', 'dragOver', 'drop']) {
      await wc.debugger.sendCommand('Input.dispatchDragEvent', { type, x: 280, y: 15, data })
      await espera(300)
    }
    await espera(700)
    wc.debugger.detach()
    const ficha = await j("[isla.dataset.estado, document.querySelector('.ban-item span')?.textContent, document.querySelector('.ban-item img')?.src.slice(0, 15), location.pathname.endsWith('index.html')].join()")
    console.log('bandeja', ficha)
    if (ficha !== 'bandeja,README.md,data:image/png;,true') errores.push('la bandeja no recoge archivos: ' + ficha)
    await j("guardarBandeja(['Z:/no/existe'])")
    await j('cargarBandeja()')
    if (await j('rutasBandeja.length') !== 0) errores.push('la bandeja guarda archivos que ya no existen')

    for (const vista of ['panel', 'temporizador', 'uso', 'calendario', 'portapapeles', 'bandeja', 'ajustes', 'reposo']) {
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
}, 18000)
