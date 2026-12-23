const { app, BrowserWindow, ipcMain, screen, shell, Tray, Menu, session, globalShortcut, clipboard, powerSaveBlocker } = require('electron')
const { spawn, execFileSync } = require('child_process')
const path = require('path')
const fs = require('fs')
const os = require('os')

const ANCHO = 560
const ALTO = 490

// menos memoria: heap de JS limitado, un solo proceso de render y sin proceso de reserva
const ahorro = leerConfig().ahorro !== false
app.commandLine.appendSwitch('renderer-process-limit', '1')
app.commandLine.appendSwitch('disable-background-networking')
app.commandLine.appendSwitch('disable-component-update')
app.commandLine.appendSwitch('disable-extensions')
if (ahorro) {
  // modo ahorro: sin proceso de GPU, red y audio dentro del proceso principal, JS en modo ligero
  app.disableHardwareAcceleration()
  app.commandLine.appendSwitch('js-flags', '--max-old-space-size=64 --lite-mode')
  app.commandLine.appendSwitch('disable-features', 'SpareRendererForSitePerProcess,AudioServiceOutOfProcess,CalculateNativeWinOcclusion')
  app.commandLine.appendSwitch('enable-features', 'NetworkServiceInProcess,NetworkServiceInProcess2')
} else {
  app.commandLine.appendSwitch('js-flags', '--max-old-space-size=96')
  app.commandLine.appendSwitch('disable-features', 'SpareRendererForSitePerProcess')
}
const MINI_ANCHO = 252
const MINI_ALTO = 200
const TECLA_MINI = 'Control+/'
const NOMBRE_TECLA_MINI = 'Ctrl+Ç'

let ventana
let mini
let bandeja
let helper
let buffer = ''
let contador = 0
let saliendo = false
let mostrandoIsla = true
const pendientes = new Map()

process.on('uncaughtException', () => {
  if (saliendo) app.exit(0)
})

const unica = app.requestSingleInstanceLock()
if (!unica) app.quit()

function arrancarHelper() {
  buffer = ''
  helper = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'helper.ps1')], { windowsHide: true })
  helper.stdout.setEncoding('utf8')
  helper.stdout.on('data', trozo => {
    buffer += trozo
    let corte
    while ((corte = buffer.indexOf('\n')) >= 0) {
      const linea = buffer.slice(0, corte).trim()
      buffer = buffer.slice(corte + 1)
      const espacio = linea.indexOf(' ')
      if (espacio < 0) continue
      const id = linea.slice(0, espacio)
      const resolver = pendientes.get(id)
      if (!resolver) continue
      pendientes.delete(id)
      try {
        resolver(JSON.parse(linea.slice(espacio + 1)))
      } catch {
        resolver(null)
      }
    }
  })
  helper.stderr.on('data', () => {})
  helper.on('error', () => {})
  helper.stdin.on('error', () => {})
  helper.on('close', () => {
    pendientes.forEach(resolver => resolver(null))
    pendientes.clear()
    if (!saliendo) setTimeout(arrancarHelper, 2000)
  })
}

function pedir(comando, valor = '') {
  return new Promise(resolve => {
    if (!helper || !helper.stdin.writable) return resolve(null)
    const id = String(++contador)
    const limite = setTimeout(() => {
      pendientes.delete(id)
      resolve(null)
    }, 8000)
    pendientes.set(id, dato => {
      clearTimeout(limite)
      resolve(dato)
    })
    helper.stdin.write(`${id} ${comando} ${valor}\n`)
  })
}

function viva(win) {
  return Boolean(win) && !win.isDestroyed()
}

function colocar() {
  if (!viva(ventana)) return
  const { bounds } = screen.getPrimaryDisplay()
  ventana.setBounds({ x: Math.round(bounds.x + (bounds.width - ANCHO) / 2), y: bounds.y, width: ANCHO, height: ALTO })
}

function crearVentana() {
  ventana = new BrowserWindow({
    width: ANCHO,
    height: ALTO,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      spellcheck: false,
      autoplayPolicy: 'no-user-gesture-required',
      backgroundThrottling: false
    }
  })
  colocar()
  ventana.setAlwaysOnTop(true, 'screen-saver')
  ventana.setIgnoreMouseEvents(true, { forward: true })
  ventana.loadFile('index.html')
  ventana.once('ready-to-show', () => ventana.showInactive())
  let ultimo = ''
  const vigilante = setInterval(() => {
    if (!viva(ventana)) return clearInterval(vigilante)
    if (!ventana.isVisible()) return
    const cursor = screen.getCursorScreenPoint()
    const caja = ventana.getBounds()
    const clave = `${cursor.x},${cursor.y}`
    if (clave === ultimo) return
    ultimo = clave
    ventana.webContents.send('cursor', cursor.x - caja.x, cursor.y - caja.y)
  }, 40)
}

function rutaConfig() {
  return path.join(app.getPath('userData'), 'config.json')
}

function leerConfig() {
  try {
    return JSON.parse(fs.readFileSync(rutaConfig(), 'utf8'))
  } catch {
    return {}
  }
}

function guardarConfig(datos) {
  fs.writeFileSync(rutaConfig(), JSON.stringify({ ...leerConfig(), ...datos }))
}

function encajar(x, y) {
  const area = screen.getDisplayNearestPoint({ x: Math.round(x + MINI_ANCHO / 2), y: Math.round(y + MINI_ALTO / 2) }).workArea
  return {
    x: Math.round(Math.min(Math.max(x, area.x - 8), area.x + area.width - MINI_ANCHO + 8)),
    y: Math.round(Math.min(Math.max(y, area.y - 8), area.y + area.height - MINI_ALTO + 8))
  }
}

function posicionMini() {
  const guardada = leerConfig().mini
  if (guardada) return encajar(guardada.x, guardada.y)
  const area = screen.getPrimaryDisplay().workArea
  return { x: area.x + area.width - MINI_ANCHO - 16, y: area.y + area.height - MINI_ALTO - 16 }
}

function abrirMini() {
  if (viva(mini) || !viva(ventana) || saliendo) return
  ventana.webContents.send('salirCamara')
  const { x, y } = posicionMini()
  mini = new BrowserWindow({
    x,
    y,
    width: MINI_ANCHO,
    height: MINI_ALTO,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    focusable: false,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), spellcheck: false }
  })
  mini.setAlwaysOnTop(true, 'screen-saver')
  mini.loadFile('camara.html')
  mini.once('ready-to-show', () => mini.showInactive())
  mini.on('closed', () => mini = null)
}

function cerrarMini() {
  if (viva(mini)) mini.close()
}

function alternarMini() {
  if (viva(mini)) cerrarMini()
  else abrirMini()
}

function crearAccesoDirecto() {
  if (!app.isPackaged || leerConfig().accesoCreado === process.execPath) return
  const comillas = texto => texto.replace(/'/g, "''")
  const ruta = path.join(app.getPath('desktop'), 'Isla.lnk')
  guardarConfig({ accesoCreado: process.execPath })
  const script = [
    '$w = New-Object -ComObject WScript.Shell',
    `$a = $w.CreateShortcut('${comillas(ruta)}')`,
    `$a.TargetPath = '${comillas(process.execPath)}'`,
    `$a.WorkingDirectory = '${comillas(path.dirname(process.execPath))}'`,
    `$a.IconLocation = '${comillas(path.join(__dirname, 'icono.ico'))},0'`,
    "$a.Hotkey = 'CTRL+0'",
    "$a.Description = 'Abrir o cerrar la isla'",
    '$a.Save()'
  ].join('; ')
  spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], { windowsHide: true })
}

function opcionesInicio() {
  return app.isPackaged ? { path: process.execPath } : { path: process.execPath, args: [path.resolve(__dirname)] }
}

function ponerInicio(activo) {
  app.setLoginItemSettings({ ...opcionesInicio(), openAtLogin: activo })
  guardarConfig({ inicio: activo })
}

// si la carpeta de Isla ha cambiado de sitio, Windows seguiría abriendo la vieja
function repararInicio() {
  if (app.isPackaged && leerConfig().inicio && !app.getLoginItemSettings(opcionesInicio()).openAtLogin) ponerInicio(true)
}

function crearBandeja() {
  bandeja = new Tray(path.join(__dirname, 'icono.png'))
  bandeja.setToolTip('Isla')
  bandeja.setContextMenu(menuBandeja())
}

function cambiarAhorro(activo) {
  guardarConfig({ ahorro: activo })
  if (app.isPackaged) {
    const exe = process.execPath.replace(/'/g, "''")
    spawn('powershell.exe', ['-NoProfile', '-WindowStyle', 'Hidden', '-Command', `Start-Sleep -Seconds 2; Start-Process -FilePath '${exe}'`], { detached: true, windowsHide: true, stdio: 'ignore' }).unref()
  }
  app.quit()
}

function menuBandeja() {
  return Menu.buildFromTemplate([
    { label: 'Mostrar isla', type: 'checkbox', checked: mostrandoIsla, click: item => {
      mostrandoIsla = item.checked
      if (!viva(ventana)) return
      if (item.checked && !ocultaPorVentana) ventana.showInactive()
      else if (!item.checked) ventana.hide()
    } },
    { label: 'Modo ahorro de memoria (reinicia Isla)', type: 'checkbox', checked: ahorro, click: item => cambiarAhorro(item.checked) },
    { label: 'Iniciar con Windows', type: 'checkbox', checked: app.getLoginItemSettings(opcionesInicio()).openAtLogin, click: item => ponerInicio(item.checked) },
    { type: 'separator' },
    { label: `Cámara mini (${NOMBRE_TECLA_MINI})`, click: alternarMini },
    { label: 'Abrir carpeta de fotos', click: abrirFotos },
    { label: 'Salir', click: () => app.quit() }
  ])
}

function carpetaFotos() {
  const carpeta = path.join(app.getPath('pictures'), 'Isla')
  fs.mkdirSync(carpeta, { recursive: true })
  return carpeta
}

function abrirFotos() {
  shell.openPath(carpetaFotos())
}

const destinos = {
  wifi: 'ms-settings:network-wifi',
  bluetooth: 'ms-settings:bluetooth',
  ajustes: 'ms-settings:',
  captura: 'ms-screenclip:',
  calculadora: 'calculator:'
}

ipcMain.on('raton', (e, dentro) => viva(ventana) && ventana.setIgnoreMouseEvents(!dentro, { forward: true }))

ipcMain.handle('inicio', (e, activo) => {
  if (typeof activo === 'boolean') {
    ponerInicio(activo)
    if (bandeja) bandeja.setContextMenu(menuBandeja())
  }
  return app.getLoginItemSettings(opcionesInicio()).openAtLogin
})
let portadaGuardada = null

ipcMain.handle('media', async () => {
  const datos = await pedir('media')
  if (!datos || !datos.activo) return datos
  if ('portada' in datos) portadaGuardada = datos.portada
  else datos.portada = portadaGuardada
  return datos
})
ipcMain.handle('estado', () => pedir('estado'))
ipcMain.handle('puertos', () => pedir('puertos'))
ipcMain.handle('matar', (e, proc) => pedir('matar', Math.round(proc)))
ipcMain.handle('mute', () => pedir('mute'))
ipcMain.on('volumen', (e, valor) => pedir('volumen', Math.round(valor)))
ipcMain.on('brillo', (e, valor) => pedir('brillo', Math.round(valor)))
ipcMain.on('tecla', (e, nombre) => ['play', 'next', 'prev'].includes(nombre) && pedir('control', nombre))
ipcMain.on('carpetaFotos', abrirFotos)

ipcMain.on('abrir', (e, destino) => {
  if (destinos[destino]) return shell.openExternal(destinos[destino])
  if (destino === 'archivos') return shell.openPath(app.getPath('home'))
  if (destino === 'bloquear') spawn('rundll32.exe', ['user32.dll,LockWorkStation'], { detached: true })
})

ipcMain.handle('foto', (e, datos) => {
  const fecha = new Date()
  const local = new Date(fecha - fecha.getTimezoneOffset() * 60000)
  const nombre = `foto-${local.toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`
  const ruta = path.join(carpetaFotos(), nombre)
  fs.writeFileSync(ruta, Buffer.from(datos.split(',')[1], 'base64'))
  return ruta
})

let tiempoGuardado = null
let ubicacionWindows

async function lugarTiempo() {
  const { ciudad } = leerConfig()
  if (ciudad) return ciudad
  if (ubicacionWindows === undefined) ubicacionWindows = await pedir('ubicacion')
  if (ubicacionWindows && ubicacionWindows.lat != null) return { nombre: 'Mi ubicación', lat: ubicacionWindows.lat, lon: ubicacionWindows.lon }
  return null
}

ipcMain.handle('tiempo', async (e, forzar) => {
  if (!forzar && tiempoGuardado && Date.now() - tiempoGuardado.hora < 15 * 60 * 1000) return tiempoGuardado.datos
  const lugar = await lugarTiempo()
  if (!lugar) return { sinCiudad: true }
  try {
    const parametros = new URLSearchParams({
      latitude: lugar.lat,
      longitude: lugar.lon,
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day,wind_speed_10m',
      hourly: 'temperature_2m,weather_code,is_day',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
      timezone: 'auto',
      forecast_days: 5
    })
    const respuesta = await fetch(`https://api.open-meteo.com/v1/forecast?${parametros}`)
    if (!respuesta.ok) throw new Error(respuesta.status)
    const json = await respuesta.json()
    const datos = { ciudad: lugar.nombre, actual: json.current, horas: json.hourly, dias: json.daily }
    tiempoGuardado = { hora: Date.now(), datos }
    return datos
  } catch {
    return tiempoGuardado ? tiempoGuardado.datos : { error: true, ciudad: lugar.nombre }
  }
})

ipcMain.handle('buscarCiudad', async (e, texto) => {
  try {
    const parametros = new URLSearchParams({ name: texto, count: 1, language: 'es', format: 'json' })
    const respuesta = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${parametros}`)
    const json = await respuesta.json()
    const sitio = json.results && json.results[0]
    if (!sitio) return null
    const ciudad = { nombre: sitio.name, lat: sitio.latitude, lon: sitio.longitude }
    guardarConfig({ ciudad })
    tiempoGuardado = null
    return ciudad
  } catch {
    return null
  }
})

let escaneo = null
let procesoRed = null

ipcMain.handle('red', () => {
  if (escaneo) return escaneo
  escaneo = new Promise(resolve => {
    procesoRed = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'red.ps1')], { windowsHide: true })
    let salida = ''
    procesoRed.stdout.setEncoding('utf8')
    procesoRed.stdout.on('data', trozo => salida += trozo)
    procesoRed.stderr.on('data', () => {})
    const limite = setTimeout(() => procesoRed && procesoRed.kill(), 25000)
    procesoRed.on('close', () => {
      clearTimeout(limite)
      procesoRed = null
      try {
        resolve(JSON.parse(salida))
      } catch {
        resolve(null)
      }
    })
  }).finally(() => escaneo = null)
  return escaneo
})

ipcMain.on('copiar', (e, texto) => clipboard.writeText(String(texto)))

ipcMain.handle('notificaciones', () => pedir('notis'))

async function ventanaEncima() {
  if (!viva(ventana)) return false
  const caja = ventana.getBounds()
  const r = screen.dipToScreenRect(null, { x: Math.round(caja.x + caja.width / 2 - 70), y: caja.y + 4, width: 140, height: 34 })
  // null = Windows no ha contestado a tiempo: se queda como estaba
  return pedir('encima', `${r.x} ${r.y} ${r.width} ${r.height} ${process.pid}`)
}

ipcMain.handle('islaTapada', async () => {
  if (!viva(ventana) || !ventana.isVisible()) return true
  return (await ventanaEncima()) === true
})

// ---- opción: ocultar la isla cuando una ventana la tapa ----
let vigilaVentanas = null
let ocultaPorVentana = false
let asomadaHasta = 0

// un temporizador que termina o un recordatorio se ven aunque haya una ventana encima
ipcMain.on('asomar', (e, ms) => {
  if (!viva(ventana) || !mostrandoIsla) return
  asomadaHasta = Date.now() + Math.min(Number(ms) || 0, 20000)
  if (ocultaPorVentana) {
    ocultaPorVentana = false
    ventana.showInactive()
  }
})

function ocultarSiTapada(activo) {
  clearInterval(vigilaVentanas)
  vigilaVentanas = null
  if (!activo) {
    if (ocultaPorVentana && viva(ventana) && mostrandoIsla) ventana.showInactive()
    ocultaPorVentana = false
    return
  }
  let ocupado = false
  vigilaVentanas = setInterval(async () => {
    if (ocupado || !viva(ventana) || !mostrandoIsla) return
    ocupado = true
    try {
      const tapada = await ventanaEncima()
      if (tapada === null || Date.now() < asomadaHasta || !vigilaVentanas || !mostrandoIsla) return
      if (tapada && !ocultaPorVentana) {
        ocultaPorVentana = true
        ventana.hide()
      } else if (!tapada && ocultaPorVentana) {
        ocultaPorVentana = false
        ventana.showInactive()
      }
    } finally {
      ocupado = false
    }
  }, 600)
}

ipcMain.on('ocultarSiTapada', (e, activo) => ocultarSiTapada(Boolean(activo)))

// ---- opción: que Windows no enseñe sus propios avisos (usa "No molestar" mientras Isla los muestra) ----
const CLAVE_AVISOS = 'HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Notifications\\Settings'
const VALOR_AVISOS = 'NOC_GLOBAL_SETTING_TOASTS_ENABLED'
let avisosSilenciados = false

function leerAvisosWindows() {
  try {
    const salida = execFileSync('reg', ['query', CLAVE_AVISOS, '/v', VALOR_AVISOS], { windowsHide: true, encoding: 'utf8', timeout: 4000 })
    const m = salida.match(/0x([0-9a-f]+)/i)
    return m ? parseInt(m[1], 16) : null
  } catch {
    return null
  }
}

function escribirAvisosWindows(valor) {
  try {
    if (valor === null) execFileSync('reg', ['delete', CLAVE_AVISOS, '/v', VALOR_AVISOS, '/f'], { windowsHide: true, timeout: 4000 })
    else execFileSync('reg', ['add', CLAVE_AVISOS, '/v', VALOR_AVISOS, '/t', 'REG_DWORD', '/d', String(valor), '/f'], { windowsHide: true, timeout: 4000 })
    return true
  } catch {
    return false
  }
}

function restaurarAvisosWindows() {
  if (!avisosSilenciados) return
  const original = leerConfig().avisosOriginal
  escribirAvisosWindows(original === 'ninguno' || original === undefined || original === null ? null : Number(original))
  avisosSilenciados = false
  guardarConfig({ avisosOriginal: null })
}

function silenciarAvisosWindows(activo) {
  if (process.platform !== 'win32') return
  if (activo && !avisosSilenciados) {
    const actual = leerAvisosWindows()
    if (actual === 0) return
    guardarConfig({ avisosOriginal: actual === null ? 'ninguno' : actual })
    avisosSilenciados = escribirAvisosWindows(0)
  } else if (!activo) {
    restaurarAvisosWindows()
  }
}

ipcMain.on('silenciarWindows', (e, activo) => silenciarAvisosWindows(Boolean(activo)))

let historialPortapapeles = []
let vigilarPortapapeles = true
let ultimoPortapapeles = ''

const MAXIMO_COPIADO = 200000

// los gestores de contraseñas marcan lo que copian para que nadie lo guarde
function esSecreto() {
  try {
    return clipboard.has('ExcludeClipboardContentFromMonitorProcessing') || clipboard.has('Clipboard Viewer Ignore')
  } catch {
    return false
  }
}

function mirarPortapapeles() {
  if (!vigilarPortapapeles) return
  let texto = ''
  try {
    texto = clipboard.readText()
  } catch {
    return
  }
  if (texto === ultimoPortapapeles) return
  ultimoPortapapeles = texto
  if (!texto.trim() || texto.length > MAXIMO_COPIADO || esSecreto()) return
  historialPortapapeles = [{ texto, hora: Date.now() }, ...historialPortapapeles.filter(e => e.texto !== texto)].slice(0, 20)
}

ipcMain.handle('portapapeles', () => historialPortapapeles)
ipcMain.handle('borrarPortapapeles', () => {
  historialPortapapeles = []
  return true
})
ipcMain.on('portapapelesActivo', (e, activo) => {
  vigilarPortapapeles = Boolean(activo)
  if (!vigilarPortapapeles) historialPortapapeles = []
  else ultimoPortapapeles = clipboard.readText()
})

ipcMain.handle('privacidad', () => pedir('privacidad'))
ipcMain.handle('salud', () => pedir('salud'))
ipcMain.handle('hayBateria', () => pedir('bateria'))

// ---- uso del PC ----
let cpuAntes = null
let redAntes = null

function usoCpu() {
  const total = { libre: 0, todo: 0 }
  os.cpus().forEach(({ times }) => {
    total.libre += times.idle
    total.todo += times.user + times.nice + times.sys + times.irq + times.idle
  })
  const antes = cpuAntes
  cpuAntes = total
  if (!antes || total.todo === antes.todo) return null
  return Math.round((1 - (total.libre - antes.libre) / (total.todo - antes.todo)) * 100)
}

ipcMain.handle('uso', async () => {
  const [trafico, disco] = await Promise.all([
    pedir('trafico'),
    fs.promises.statfs(path.parse(app.getPath('home')).root).catch(() => null)
  ])
  const ahora = Date.now()
  let red = null
  if (trafico) {
    const pasado = redAntes ? (ahora - redAntes.hora) / 1000 : 0
    // si ha pasado mucho rato la media no dice nada, y si el contador baja es que ha cambiado la red
    if (pasado > 0 && pasado < 10 && trafico.baja >= redAntes.baja && trafico.sube >= redAntes.sube) {
      red = { baja: (trafico.baja - redAntes.baja) / pasado, sube: (trafico.sube - redAntes.sube) / pasado }
    }
    redAntes = { ...trafico, hora: ahora }
  }
  return {
    cpu: usoCpu(),
    ram: { total: os.totalmem(), usada: os.totalmem() - os.freemem() },
    disco: disco && { total: disco.blocks * disco.bsize, usada: (disco.blocks - disco.bavail) * disco.bsize },
    red,
    encendido: os.uptime()
  }
})

let cafeId = null
ipcMain.handle('cafe', (e, activar) => {
  const activo = cafeId !== null && powerSaveBlocker.isStarted(cafeId)
  if (typeof activar !== 'boolean') return activo
  if (activar && !activo) cafeId = powerSaveBlocker.start('prevent-display-sleep')
  else if (!activar && activo) { powerSaveBlocker.stop(cafeId); cafeId = null }
  return cafeId !== null && powerSaveBlocker.isStarted(cafeId)
})

ipcMain.on('abrirRouter', (e, ip) => {
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(String(ip))) shell.openExternal(`http://${ip}`)
})

ipcMain.on('teclado', (e, activo) => {
  if (!viva(ventana)) return
  ventana.setFocusable(activo)
  if (activo) ventana.focus()
  else ventana.blur()
})

app.on('second-instance', () => app.quit())

ipcMain.on('apagar', () => app.quit())
ipcMain.on('abrirMini', abrirMini)
ipcMain.on('cerrarMini', cerrarMini)
ipcMain.on('camaraIsla', cerrarMini)

ipcMain.on('ampliarMini', () => {
  cerrarMini()
  if (viva(ventana)) ventana.webContents.send('abrirCamara')
})

ipcMain.on('moverMini', (e, x, y) => {
  if (!viva(mini)) return
  const destino = encajar(x, y)
  mini.setBounds({ ...destino, width: MINI_ANCHO, height: MINI_ALTO })
})

ipcMain.on('soltarMini', () => {
  if (!viva(mini)) return
  const { x, y } = mini.getBounds()
  guardarConfig({ mini: { x, y } })
})

app.whenReady().then(() => {
  if (!unica) return
  session.defaultSession.setPermissionRequestHandler((wc, permiso, callback) => callback(permiso === 'media'))
  session.defaultSession.setPermissionCheckHandler((wc, permiso) => permiso === 'media')
  if (leerConfig().avisosOriginal !== undefined && leerConfig().avisosOriginal !== null) {
    avisosSilenciados = true
    restaurarAvisosWindows()
  }
  ultimoPortapapeles = clipboard.readText()
  setInterval(mirarPortapapeles, 700)
  arrancarHelper()
  crearVentana()
  crearBandeja()
  globalShortcut.register(TECLA_MINI, alternarMini)
  crearAccesoDirecto()
  repararInicio()
  screen.on('display-metrics-changed', colocar)
  screen.on('display-added', colocar)
  screen.on('display-removed', colocar)
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
  restaurarAvisosWindows()
})

app.on('before-quit', () => {
  saliendo = true
  if (helper) helper.kill()
  if (procesoRed) procesoRed.kill()
})

app.on('window-all-closed', () => app.quit())
