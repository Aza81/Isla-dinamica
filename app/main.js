const { app, BrowserWindow, ipcMain, screen, shell, Tray, Menu, dialog, nativeImage, session, globalShortcut, clipboard, powerSaveBlocker, safeStorage } = require('electron')
const { spawn, execFile, execFileSync } = require('child_process')
const path = require('path')
const fs = require('fs')
const os = require('os')
const { T, IDIOMAS, fijarIdioma, deIdioma, actual } = require('./idiomas')
const { letra } = require('./letras')
const crearDiscord = require('./discord')
const crearActualizador = require('./actualizar')

const ANCHO = 560
const ALTO = 490

// menos memoria: heap de JS limitado, un solo proceso de render y sin proceso de reserva
// La primera vez se ve la presentación, con la gráfica encendida para que vaya fluida. Al abrirla otra vez, ahorro normal.
const yaEstaba = Boolean(leerConfig().version || leerConfig().accesoCreado)
const estrena = (app.isPackaged || process.env.ISLA_BIENVENIDA === '1') && (!yaEstaba || leerConfig().bienvenida === 'pendiente')
const ahorro = leerConfig().ahorro !== false && !estrena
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
const nombreTeclaMini = () => actual() === 'es' ? 'Ctrl+Ç' : 'Ctrl+/'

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
if (!unica) {
  // Abrir Isla dos veces la cierra (así funciona Ctrl + 0). Pero recién instalada, la que estaba abierta
  // es la versión de antes: se le deja cerrarse y se abre esta.
  if (leerConfig().version !== app.getVersion() && !process.argv.includes('--relevo')) {
    setTimeout(() => {
      app.relaunch({ args: ['--relevo'] })
      app.exit(0)
    }, 2500)
  } else app.quit()
}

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

// La isla no se esconde con hide(): al volver a enseñarla, Windows ya no le pasaba los clics hasta reiniciarla.
// En su lugar se va fuera de la pantalla.
const LEJOS = -20000
let fuera = true

function colocar() {
  if (!viva(ventana)) return
  const { bounds } = screen.getPrimaryDisplay()
  const ancho = Math.round(ANCHO * escala)
  ventana.setBounds({ x: Math.round(bounds.x + (bounds.width - ancho) / 2), y: fuera ? LEJOS : bounds.y, width: ancho, height: Math.round(ALTO * escala) })
}

// tamaño de la isla: la ventana crece con ella
const acotar = valor => Math.min(1.4, Math.max(.8, Number(valor) || 1))
let escala = acotar(leerConfig().escala)
ipcMain.on('escala', (e, valor) => {
  if (acotar(valor) === escala) return
  escala = acotar(valor)
  guardarConfig({ escala })
  colocar()
})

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
  ventana.setIgnoreMouseEvents(true)
  ventana.loadFile('index.html')
  ventana.once('ready-to-show', () => {
    ventana.showInactive()
    mostrarVentana(true)
  })
  ventana.webContents.on('will-navigate', e => e.preventDefault())
  ventana.webContents.once('did-finish-load', mirarCursor)
}

// Solo se avisa a la isla cuando el ratón está cerca. Lejos, se mira menos a menudo y sin molestarla.
let ultimoCursor = ''
let cursorCerca = false

function mirarCursor() {
  if (!viva(ventana) || saliendo) return
  let espera = 60
  if (!fuera) {
    const { x, y } = screen.getCursorScreenPoint()
    const caja = ventana.getBounds()
    const cerca = x >= caja.x - 60 && x <= caja.x + caja.width + 60 && y >= caja.y - 30 && y <= caja.y + caja.height + 60
    // fuera de su ventana no hay nada que pulsar
    if (!cerca) recibirClics(false)
    const clave = `${x},${y}`
    // al salir se manda una última posición para que la isla se entere de que ya no está
    if ((cerca || cursorCerca) && clave !== ultimoCursor) ventana.webContents.send('cursor', x - caja.x, y - caja.y)
    if (cerca) espera = 16
    cursorCerca = cerca
    ultimoCursor = clave
  }
  setTimeout(mirarCursor, espera)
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
    { label: T('Mostrar isla'), type: 'checkbox', checked: mostrandoIsla, click: item => {
      mostrandoIsla = item.checked
      mostrarVentana(item.checked && !ocultaPorVentana)
    } },
    { label: T('Modo ahorro de memoria (reinicia Isla)'), type: 'checkbox', checked: leerConfig().ahorro !== false, click: item => cambiarAhorro(item.checked) },
    { label: T('Iniciar con Windows'), type: 'checkbox', checked: app.getLoginItemSettings(opcionesInicio()).openAtLogin, click: item => ponerInicio(item.checked) },
    { type: 'separator' },
    { label: T`Cámara mini (${nombreTeclaMini()})`, click: alternarMini },
    { label: T('Abrir carpeta de fotos'), click: abrirFotos },
    { label: T('Ver la presentación'), click: () => presentar() },
    { label: T('Salir'), click: () => app.quit() }
  ])
}

// ---- presentación: nace donde está la isla, crece, y al acabar se queda como la isla ya configurada ----
const PRESENTACION = { width: 900, height: 660 }
let presentacion = null

function presentar(primera = false) {
  if (viva(presentacion)) return presentacion.focus()
  const { bounds } = screen.getPrimaryDisplay()
  if (primera) guardarConfig({ bienvenida: 'pendiente' })
  presentacion = new BrowserWindow({
    ...PRESENTACION,
    x: Math.round(bounds.x + (bounds.width - PRESENTACION.width) / 2),
    y: bounds.y,
    title: 'Isla',
    icon: path.join(__dirname, 'icono.ico'),
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    alwaysOnTop: true,
    hasShadow: false,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), spellcheck: false }
  })
  presentacion.primera = primera
  presentacion.setAlwaysOnTop(true, 'screen-saver')
  presentacion.loadFile('bienvenida.html')
  presentacion.webContents.on('will-navigate', e => e.preventDefault())
  presentacion.once('ready-to-show', () => {
    if (!viva(presentacion)) return
    mostrarVentana(false)
    presentacion.show()
  })
  // también si se cierra con Alt + F4
  const esta = presentacion
  presentacion.on('closed', () => {
    if (presentacion === esta) presentacion = null
    if (saliendo) return
    guardarConfig({ bienvenida: 'vista' })
    mostrarVentana(mostrandoIsla && !ocultaPorVentana)
  })
}

ipcMain.handle('bienvenida', () => ({ primera: Boolean(viva(presentacion) && presentacion.primera) }))
ipcMain.on('verBienvenida', () => presentar())
ipcMain.on('bienvenidaAjustes', (e, nuevos) => alaIsla('ajustes', nuevos))
ipcMain.on('bienvenidaFin', () => {
  if (!viva(presentacion)) return
  const vieja = presentacion
  // la isla aparece debajo, en el mismo sitio, y la presentación se va cuando ya está pintada
  presentacion = null
  mostrarVentana(mostrandoIsla && !ocultaPorVentana)
  setTimeout(() => viva(vieja) && vieja.close(), 220)
})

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
  calculadora: 'calculator:',
  discordDev: 'https://discord.com/developers/applications',
  discordApp: 'discord://-/channels/@me'
}

// quien vigila el ratón es este proceso; si la isla se esconde, deja de recibir clics pase lo que pase
let recibeClics = false
function recibirClics(si) {
  if (!viva(ventana) || si === recibeClics) return
  recibeClics = si
  ventana.setIgnoreMouseEvents(!si)
}
ipcMain.on('raton', (e, dentro) => recibirClics(Boolean(dentro) && viva(ventana) && !fuera))

ipcMain.handle('inicio', (e, activo) => {
  if (typeof activo === 'boolean') {
    ponerInicio(activo)
    if (bandeja) bandeja.setContextMenu(menuBandeja())
  }
  return app.getLoginItemSettings(opcionesInicio()).openAtLogin
})
let portadaGuardada = null
let numeroPortada = 0

// la carátula llega a pesar megas y en la isla se ve a 100 píxeles
function reducirPortada(datos) {
  if (!datos) return null
  try {
    const imagen = nativeImage.createFromDataURL(datos)
    const { width, height } = imagen.getSize()
    if (!width || Math.max(width, height) <= 300) return datos
    const chica = imagen.resize(width > height ? { height: 300, quality: 'better' } : { width: 300, quality: 'better' })
    return 'data:image/jpeg;base64,' + chica.toJPEG(88).toString('base64')
  } catch {
    return datos
  }
}

// la portada solo viaja si la isla no tiene ya esa misma
ipcMain.handle('media', async (e, tengo) => {
  const datos = await pedir('media')
  if (!datos || !datos.activo) return datos
  if ('portada' in datos) {
    portadaGuardada = reducirPortada(datos.portada)
    numeroPortada++
    delete datos.portada
  }
  datos.numeroPortada = numeroPortada
  if (tengo !== numeroPortada) datos.portada = portadaGuardada
  return datos
})
ipcMain.handle('estado', () => pedir('estado'))

const iconosApps = new Map()
ipcMain.handle('iconoApp', async (e, nombre) => {
  nombre = String(nombre || '')
  // va por una línea de texto hasta el ayudante
  if (!nombre || nombre.length > 200 || /[\r\n"'`$]/.test(nombre)) return null
  if (!iconosApps.has(nombre)) iconosApps.set(nombre, await pedir('iconoapp', nombre))
  return iconosApps.get(nombre)
})
ipcMain.handle('puertos', () => pedir('puertos'))
ipcMain.handle('matar', (e, proc) => pedir('matar', Math.round(proc)))
ipcMain.handle('mute', () => pedir('mute'))
ipcMain.handle('micro', () => pedir('micro'))

// ---- letra de la canción ----
ipcMain.handle('letra', (e, cancion) => letra(cancion || {}).catch(() => null))

// ---- Discord: el permiso se guarda cifrado con la cuenta de Windows ----
let discordEnMemoria = null

function leerDiscord() {
  if (discordEnMemoria) return discordEnMemoria
  try {
    discordEnMemoria = JSON.parse(safeStorage.decryptString(Buffer.from(leerConfig().discord, 'base64')))
  } catch {
    discordEnMemoria = {}
  }
  return discordEnMemoria
}

function guardarDiscord(datos) {
  discordEnMemoria = datos
  // si Windows no puede cifrar, no se escribe: habría que volver a conectar al abrir Isla
  const guardable = datos.cliente && safeStorage.isEncryptionAvailable()
  guardarConfig({ discord: guardable ? safeStorage.encryptString(JSON.stringify(datos)).toString('base64') : null })
}

const alaIsla = (canal, ...datos) => viva(ventana) && ventana.webContents.send(canal, ...datos)
const discord = crearDiscord({
  leer: leerDiscord,
  guardar: guardarDiscord,
  avisar: estado => alaIsla('discord', estado),
  cara: (id, imagen) => alaIsla('discordCara', id, imagen),
  llamada: async ({ nombre, foto }) => alaIsla('discordLlamada', { nombre, foto: foto ? await fotoPequena(foto, /^https:\/\/(cdn|media)\.discordapp\.(com|net)\//) : null })
})
ipcMain.handle('discord', () => discord.estado())
ipcMain.handle('discordMandar', (e, que) => discord.mandar(que))
ipcMain.on('discordVincular', (e, cliente, secreto) => discord.vincular(cliente, secreto))
ipcMain.on('discordOlvidar', () => {
  discord.olvidar()
  alaIsla('discord', discord.estado())
})

// ---- actualizaciones ----
const actualizador = crearActualizador({
  automatico: () => leerConfig().actualizar !== false,
  avisar: estado => alaIsla('actualizacion', estado)
})
ipcMain.handle('actualizacion', () => actualizador.estado())
ipcMain.on('actualizar', () => actualizador.aplicar())
ipcMain.handle('actualizarSolo', (e, activo) => {
  if (typeof activo === 'boolean') guardarConfig({ actualizar: activo })
  return leerConfig().actualizar !== false
})
// solo una vez tras cambiar de versión, y nunca la primera vez que se instala
ipcMain.handle('versionEstrenada', () => {
  const { version } = leerConfig()
  if (version === app.getVersion()) return ''
  guardarConfig({ version: app.getVersion() })
  return yaEstaba ? app.getVersion() : ''
})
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
  if (ubicacionWindows && ubicacionWindows.lat != null) return { nombre: T('Mi ubicación'), lat: ubicacionWindows.lat, lon: ubicacionWindows.lon }
  return null
}

// ---- idioma: el elegido o, si no, el de Windows ----
const ponerIdioma = () => fijarIdioma(leerConfig().idioma || deIdioma(app.getPreferredSystemLanguages()[0] || app.getLocale()))
ipcMain.on('idioma', e => e.returnValue = actual())
ipcMain.on('ponerIdioma', (e, nuevo) => {
  if (!IDIOMAS[nuevo] || nuevo === actual()) return
  guardarConfig({ idioma: nuevo })
  fijarIdioma(nuevo)
  bandeja.setContextMenu(menuBandeja())
  // la isla se vuelve a cargar con los textos nuevos; lo que recordaba este proceso empieza de cero con ella
  for (const v of [ventana, mini, presentacion]) {
    if (!viva(v)) continue
    if (v === ventana) {
      recibirClics(false)
      apartada = false
    }
    v.webContents.reload()
  }
})

// en Estados Unidos, grados Fahrenheit y millas
const imperial = () => app.getLocaleCountryCode() === 'US'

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
      forecast_days: 5,
      ...(imperial() && { temperature_unit: 'fahrenheit', wind_speed_unit: 'mph' })
    })
    const respuesta = await fetch(`https://api.open-meteo.com/v1/forecast?${parametros}`)
    if (!respuesta.ok) throw new Error(respuesta.status)
    const json = await respuesta.json()
    const datos = { ciudad: lugar.nombre, actual: json.current, horas: json.hourly, dias: json.daily, unidadViento: imperial() ? 'mph' : 'km/h' }
    tiempoGuardado = { hora: Date.now(), datos }
    return datos
  } catch {
    return tiempoGuardado ? tiempoGuardado.datos : { error: true, ciudad: lugar.nombre }
  }
})

ipcMain.handle('buscarCiudad', async (e, texto) => {
  try {
    const parametros = new URLSearchParams({ name: texto, count: 1, language: actual(), format: 'json' })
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

// Las fotos llegan a tamaño completo o como dirección de internet; a la isla van pequeñas y ya listas.
async function fotoPequena(foto, sitio = /^https:\/\//) {
  try {
    let bytes
    if (/^data:image\//.test(foto)) bytes = Buffer.from(foto.slice(foto.indexOf(',') + 1), 'base64')
    else if (sitio.test(foto)) {
      const r = await fetch(foto, { signal: AbortSignal.timeout(4000) })
      if (!r.ok || Number(r.headers.get('content-length')) > 3e6) return null
      bytes = Buffer.from(await r.arrayBuffer())
    } else return null
    const imagen = nativeImage.createFromBuffer(bytes)
    // un webp o un gif no los sabe encoger, pero la isla sí los enseña
    if (imagen.isEmpty()) return /^data:image\/(webp|gif)/.test(foto) && bytes.length < 400000 ? foto : null
    const { width, height } = imagen.getSize()
    const lado = Math.min(width, height)
    return imagen.crop({ x: (width - lado) >> 1, y: (height - lado) >> 1, width: lado, height: lado })
      .resize({ width: Math.min(lado, 128), height: Math.min(lado, 128), quality: 'better' }).toDataURL()
  } catch {
    return null
  }
}

ipcMain.handle('notificaciones', async () => {
  const datos = await pedir('notis')
  if (datos && datos.nuevas) {
    datos.nuevas = await Promise.all([].concat(datos.nuevas).map(async n => ({ ...n, foto: n.foto ? await fotoPequena(n.foto) : null })))
  }
  return datos
})

// ---- cuándo se esconde la isla ----
// Con una ventana encima se esconde (tapada) o se recoge en una línea (aparta), según Ajustes.
// "Modo juego": si hay algo a pantalla completa.
const esconder = { tapada: false, aparta: false, completa: false }
let apartada = false
let vecesLibre = 0

function apartar(si) {
  if (apartada === si) return
  apartada = si
  alaIsla('apartar', si)
}
let ocultaPorVentana = false
let asomadaHasta = 0
let ultimaMirada = null
let vecesCompleta = 0

async function mirarVentanas() {
  if (!viva(ventana)) return null
  const caja = ventana.getBounds()
  const dip = { x: Math.round(caja.x + caja.width / 2 - 70 * escala), y: screen.getPrimaryDisplay().bounds.y + 4, width: Math.round(140 * escala), height: Math.round(34 * escala) }
  const r = screen.dipToScreenRect ? screen.dipToScreenRect(null, dip) : dip
  // null = Windows no ha contestado a tiempo: se queda como estaba
  const datos = await pedir('vigila', `${r.x} ${r.y} ${r.width} ${r.height} ${process.pid}`)
  if (datos) ultimaMirada = { ...datos, hora: Date.now() }
  return datos
}

function mostrarVentana(mostrar) {
  // durante la presentación, la isla de verdad espera
  if (viva(presentacion)) mostrar = false
  if (!viva(ventana) || !fuera === mostrar) return
  recibirClics(false)
  fuera = !mostrar
  colocar()
  ventana.webContents.send('visible', mostrar)
}

async function vigilar() {
  if (saliendo) return
  try {
    if ((esconder.tapada || esconder.aparta || esconder.completa) && mostrandoIsla) {
      const v = await mirarVentanas()
      if (v) {
        // dos veces seguidas, para que un cambio de ventana no la haga parpadear
        vecesCompleta = v.completa ? vecesCompleta + 1 : 0
        const debe = Date.now() >= asomadaHasta && ((esconder.tapada && v.tapa) || (esconder.completa && vecesCompleta > 1))
        ocultaPorVentana = debe
        // se aparta enseguida, pero para volver espera a que su sitio siga libre
        vecesLibre = v.tapa ? 0 : vecesLibre + 1
        if (!esconder.aparta || v.tapa || vecesLibre > 1) apartar(esconder.aparta && v.tapa)
        mostrarVentana(mostrandoIsla && !debe)
      }
    } else if (ocultaPorVentana) {
      ocultaPorVentana = false
      mostrarVentana(mostrandoIsla)
    }
  } finally {
    setTimeout(vigilar, esconder.tapada || esconder.aparta ? 600 : 1500)
  }
}

ipcMain.on('esconder', (e, opciones) => {
  esconder.tapada = Boolean(opciones && opciones.tapada)
  esconder.aparta = Boolean(opciones && opciones.aparta)
  if (!esconder.aparta) apartar(false)
  esconder.completa = Boolean(opciones && opciones.completa)
})

ipcMain.handle('islaTapada', async () => {
  if (!viva(ventana) || fuera) return true
  const reciente = ultimaMirada && Date.now() - ultimaMirada.hora < 1800
  const v = reciente ? ultimaMirada : await mirarVentanas()
  return Boolean(v && v.tapa)
})

// un temporizador que termina o un recordatorio se ven aunque haya una ventana encima
ipcMain.on('asomar', (e, ms) => {
  if (!viva(ventana) || !mostrandoIsla) return
  asomadaHasta = Date.now() + Math.min(Number(ms) || 0, 20000)
  ocultaPorVentana = false
  mostrarVentana(true)
})

// ---- bandeja de archivos: se guarda la ruta, nunca se copia ni se mueve nada ----
ipcMain.handle(T('archivos'), async (e, rutas) => {
  const lista = await Promise.all((Array.isArray(rutas) ? rutas : []).slice(0, 20).map(async ruta => {
    try {
      const datos = await fs.promises.stat(ruta)
      const icono = await app.getFileIcon(ruta, { size: 'normal' }).then(i => i.toDataURL()).catch(() => '')
      return { ruta, nombre: path.basename(ruta), carpeta: datos.isDirectory(), bytes: datos.size, icono }
    } catch {
      return null
    }
  }))
  return lista.filter(Boolean)
})
ipcMain.handle('elegirArchivos', async () => {
  const r = await dialog.showOpenDialog({ title: T('Añadir a la bandeja'), properties: ['openFile', 'multiSelections'] })
  return r.canceled ? [] : r.filePaths
})
ipcMain.on('abrirArchivo', (e, ruta) => shell.openPath(String(ruta)))
ipcMain.on('sacarArchivo', async (e, ruta) => {
  if (!fs.existsSync(ruta)) return
  let icon = await app.getFileIcon(ruta, { size: 'normal' }).catch(() => null)
  if (!icon || icon.isEmpty()) icon = nativeImage.createFromPath(path.join(__dirname, 'icono.png'))
  e.sender.startDrag({ file: ruta, icon })
})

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

// Pasa cada vez que una ventana tapa o destapa la isla: se hace en segundo plano para que no dé tirones.
// Al cerrar Isla se usa la versión de arriba, que espera a terminar.
const reg = args => new Promise(r => execFile('reg', args, { windowsHide: true, encoding: 'utf8', timeout: 4000 }, (error, salida) => r(error ? null : salida)))
let turnoAvisos = Promise.resolve()

function silenciarAvisosWindows(activo) {
  if (process.platform !== 'win32') return
  turnoAvisos = turnoAvisos.then(async () => {
    if (saliendo || activo === avisosSilenciados) return
    if (activo) {
      const m = (await reg(['query', CLAVE_AVISOS, '/v', VALOR_AVISOS]) || '').match(/0x([0-9a-f]+)/i)
      const actual = m ? parseInt(m[1], 16) : null
      if (actual === 0 || saliendo) return
      guardarConfig({ avisosOriginal: actual === null ? 'ninguno' : actual })
      avisosSilenciados = true
      if (await reg(['add', CLAVE_AVISOS, '/v', VALOR_AVISOS, '/t', 'REG_DWORD', '/d', '0', '/f']) === null) avisosSilenciados = false
    } else {
      const original = leerConfig().avisosOriginal
      const quitar = original === 'ninguno' || original === undefined || original === null
      await reg(quitar ? ['delete', CLAVE_AVISOS, '/v', VALOR_AVISOS, '/f'] : ['add', CLAVE_AVISOS, '/v', VALOR_AVISOS, '/t', 'REG_DWORD', '/d', String(original), '/f'])
      if (saliendo) return
      avisosSilenciados = false
      guardarConfig({ avisosOriginal: null })
    }
  }).catch(() => {})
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
  ponerIdioma()
  session.defaultSession.setPermissionRequestHandler((wc, permiso, callback) => callback(permiso === 'media'))
  session.defaultSession.setPermissionCheckHandler((wc, permiso) => permiso === 'media')
  if (leerConfig().avisosOriginal !== undefined && leerConfig().avisosOriginal !== null) {
    avisosSilenciados = true
    restaurarAvisosWindows()
  }
  ultimoPortapapeles = clipboard.readText()
  setInterval(mirarPortapapeles, 1000)
  arrancarHelper()
  crearVentana()
  if (estrena) presentar(true)
  vigilar()
  crearBandeja()
  globalShortcut.register(TECLA_MINI, alternarMini)
  crearAccesoDirecto()
  repararInicio()
  ventana.webContents.once('did-finish-load', discord.empezar)
  actualizador.empezar()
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
  discord.parar()
  if (helper) helper.kill()
  if (procesoRed) procesoRed.kill()
})

app.on('window-all-closed', () => app.quit())
