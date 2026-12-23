// Mide lo que gasta la isla con una canción sonando. Uso: electron pruebas/rendimiento.js [carpeta de la app]
const { app, BrowserWindow, ipcMain, nativeImage } = require('electron')
const { execFileSync } = require('child_process')
const path = require('path')
const { pathToFileURL } = require('url')
const carpeta = path.resolve(process.argv[2] || path.join(__dirname, '..', 'app'))
app.setPath('userData', path.join(app.getPath('temp'), 'isla-medir-' + process.pid))
app.on('browser-window-created', (e, v) => {
  v.loadFile = () => v.loadURL(pathToFileURL(path.join(carpeta, 'index.html')).href)
})
require(path.join(carpeta, 'main.js'))

// carátula de 900 x 900 con ruido, como las de verdad
const lado = 900
const puntos = Buffer.alloc(lado * lado * 4)
for (let i = 0; i < puntos.length; i++) puntos[i] = i % 4 === 3 ? 255 : (Math.sin(i / 997) * 90 + 120 + (i * 7919) % 40) | 0
const portada = 'data:image/jpeg;base64,' + nativeImage.createFromBitmap(puntos, { width: lado, height: lado }).toJPEG(90).toString('base64')
ipcMain.removeHandler('media')
ipcMain.handle('media', (e, tengo) => ({ activo: true, reproduciendo: true, titulo: 'Canción', artista: 'Artista', posicion: 20, duracion: 200, numeroPortada: 1, ...(tengo === 1 ? {} : { portada }) }))

const espera = ms => new Promise(r => setTimeout(r, ms))
const cpu = () => app.getAppMetrics().reduce((total, m) => total + m.cpu.cumulativeCPUUsage, 0)

function ayudante() {
  if (process.platform !== 'win32') return null
  const orden = `$p = Get-CimInstance Win32_Process -Filter "ParentProcessId=${process.pid} AND Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*helper.ps1*' -and $_.ProcessId -ne $PID } | Select-Object -First 1; $g = Get-Process -Id $p.ProcessId; "$($g.TotalProcessorTime.TotalSeconds.ToString([cultureinfo]::InvariantCulture)) $($g.PrivateMemorySize64)"`
  const [segundos, memoria] = execFileSync('powershell.exe', ['-NoProfile', '-Command', orden], { encoding: 'utf8' }).trim().split(' ').map(Number)
  return { segundos, memoria }
}

setTimeout(async () => {
  const v = BrowserWindow.getAllWindows()[0]
  await v.webContents.executeJavaScript("ajustes.forma = 'iphone'; guardarAjustes()")
  await espera(8000)
  const antes = { cpu: cpu(), ayudante: ayudante(), hora: Date.now() }
  await espera(20000)
  const segundos = (Date.now() - antes.hora) / 1000
  const isla = (cpu() - antes.cpu) / segundos * 100
  const a = ayudante()
  const memoria = app.getAppMetrics().reduce((t, m) => t + (m.memory.privateBytes || m.memory.workingSetSize), 0) / 1024
  console.log('MEDIDA', JSON.stringify({
    isla: isla.toFixed(1) + ' % de un núcleo',
    ayudante: a && ((a.segundos - antes.ayudante.segundos) / segundos * 100).toFixed(1) + ' %',
    memoriaIsla: Math.round(memoria) + ' MB',
    memoriaAyudante: a && Math.round(a.memoria / 1048576) + ' MB',
    procesos: app.getAppMetrics().length
  }))
  app.exit(0)
}, 12000)
