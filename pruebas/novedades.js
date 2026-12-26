// Letra, Discord y temas, de punta a punta y sin salir de este PC:
// un Discord de mentira en el canal local, y las respuestas de internet inventadas.
// Con CAPTURAS=carpeta guarda además una imagen de cada pantalla.
const fs = require('fs')
const net = require('net')
const os = require('os')
const path = require('path')
const { app, BrowserWindow, ipcMain } = require('electron')

const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'isla-prueba-'))
app.setPath('userData', datos)
fs.writeFileSync(path.join(datos, 'config.json'), '{"idioma":"es"}')
if (process.platform !== 'win32') process.env.XDG_RUNTIME_DIR = datos
const errores = []
const falla = (bien, que) => {
  console.log(bien ? 'ok   ' : 'FALLO', que)
  if (!bien) errores.push(que)
}

// ---- internet inventado ----
const pedidos = []
const LETRA = '[00:01.00]Primera línea de prueba\n[00:03.00]Segunda línea de prueba\n[00:05.00]\n[00:06.00][00:09.00]Línea que se repite'
let faltaPublico = true
global.fetch = async (url, opciones = {}) => {
  url = String(url)
  pedidos.push(url)
  const json = (d, status = 200) => ({ ok: status < 400, status, json: async () => d })
  if (url.includes('lrclib.net/api/get')) return json({}, 404)
  if (url.includes('lrclib.net/api/search')) {
    const p = new URL(url).searchParams
    if (p.get('track_name') !== 'Canción' || p.get('artist_name') !== 'Grupo') return json([])
    return json([{ duration: 200, syncedLyrics: '[00:01.00]Otra versión' }, { duration: 61, syncedLyrics: LETRA }])
  }
  if (url.includes('oauth2/token')) {
    const p = new URLSearchParams(opciones.body)
    if (faltaPublico && !p.get('client_secret')) return json({ error: 'invalid_client' }, 401)
    return json({ access_token: 'ficha', refresh_token: 'otra' })
  }
  if (url.startsWith('https://cdn.discordapp.com/')) {
    const png = require('electron').nativeImage.createFromBitmap(Buffer.alloc(90 * 90 * 4, Buffer.from([200, 90, 60, 255])), { width: 90, height: 90 }).toPNG()
    return { ok: true, status: 200, headers: new Headers(), arrayBuffer: async () => png }
  }
  return json({}, 404)
}

// ---- Discord inventado ----
const tubo = process.platform === 'win32' ? '\\\\?\\pipe\\discord-ipc-0' : path.join(datos, 'discord-ipc-0')
let cliente = null
let voz = { mute: false, deaf: false }
let canal = null
const recibidas = []
const persona = (id, nombre, mute = false) => ({ nick: nombre, user: { id, username: nombre }, voice_state: { self_mute: mute } })
function mandar(m) {
  const c = Buffer.from(JSON.stringify(m))
  const h = Buffer.alloc(8)
  h.writeInt32LE(1, 0)
  h.writeInt32LE(c.length, 4)
  // partido a propósito: por el tubo los mensajes no llegan enteros
  cliente.write(Buffer.concat([h, c.subarray(0, 5)]))
  setTimeout(() => cliente.write(c.subarray(5)), 0)
}
let cola = Promise.resolve()
const evento = (evt, data) => cola = cola.then(() => new Promise(r => {
  mandar({ cmd: 'DISPATCH', evt, data })
  setTimeout(r, 5)
}))
net.createServer(s => {
  cliente = s
  let b = Buffer.alloc(0)
  s.on('error', () => {})
  s.on('data', t => {
    b = Buffer.concat([b, t])
    while (b.length >= 8 && b.length >= 8 + b.readInt32LE(4)) {
      const op = b.readInt32LE(0)
      const m = JSON.parse(b.subarray(8, 8 + b.readInt32LE(4)))
      b = b.subarray(8 + b.readInt32LE(4))
      if (op === 0) {
        evento('READY', { v: 1 })
        continue
      }
      recibidas.push(m)
      let data = {}
      if (m.cmd === 'AUTHORIZE') data = { code: 'codigo' }
      if (m.cmd === 'AUTHENTICATE') data = { user: { id: '1' } }
      if (m.cmd === 'GET_VOICE_SETTINGS') data = voz
      if (m.cmd === 'SET_VOICE_SETTINGS') data = voz = { ...voz, ...m.args }
      if (m.cmd === 'GET_SELECTED_VOICE_CHANNEL') data = canal
      if (m.cmd === 'SELECT_VOICE_CHANNEL') data = canal = null
      cola = cola.then(() => new Promise(r => {
        mandar({ cmd: m.cmd, nonce: m.nonce, evt: null, data })
        setTimeout(r, 5)
      }))
    }
  })
}).listen(tubo)

app.on('web-contents-created', (e, wc) => wc.on('console-message', d => d.level === 'error' && errores.push(d.message)))
app.on('browser-window-created', (e, v) => {
  v.loadFile = () => v.loadURL(require('url').pathToFileURL(path.join(__dirname, '..', 'app', 'index.html')).href)
})
require('../app/main.js')
process.removeAllListeners('uncaughtException')
process.on('uncaughtException', e => errores.push(e.stack))

const cancion = { activo: true, reproduciendo: true, app: 'Spotify.exe', titulo: 'Grupo - Canción (Official Video)', artista: 'GrupoVEVO', duracion: 60, posicion: 0, numeroPortada: 0 }
const inicio = Date.now()
let suena = false
ipcMain.removeHandler('media')
ipcMain.handle('media', () => suena ? { ...cancion, posicion: (Date.now() - suena) / 1000 } : { activo: false })

const LOGO = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="30" fill="#f60"/></svg>').toString('base64')
ipcMain.removeHandler('iconoApp')
ipcMain.handle('iconoApp', (e, n) => n === 'Spotify.exe' ? LOGO : null)

const espera = ms => new Promise(r => setTimeout(r, ms))
app.whenReady().then(async () => {
  try {
    await espera(4000)
    const v = BrowserWindow.getAllWindows()[0]
    const j = x => v.webContents.executeJavaScript(x)
    const hasta = async (x, ms = 4000) => {
      for (const fin = Date.now() + ms; Date.now() < fin; await espera(60)) if (await j(x)) return true
      return false
    }
    const foto = async nombre => {
      if (!process.env.CAPTURAS) return
      await espera(700)
      fs.writeFileSync(path.join(process.env.CAPTURAS, nombre + '.png'), (await v.webContents.capturePage()).toPNG())
    }

    // que una ventana que haya abierta no cambie las demás pruebas
    await j("ajustes.ventana = 'quieta'; guardarAjustes()")

    // ---- letra ----
    suena = Date.now()
    await j("poner('musica')")
    falla(await hasta("cinta.querySelector('.ahora')?.textContent === 'Primera línea de prueba'"), 'la letra empieza en su línea, y elige la versión que dura lo mismo')
    falla(await hasta("cinta.querySelector('.ahora')?.textContent === 'Segunda línea de prueba'"), 'pasa a la línea siguiente a su hora')
    await foto('musica-letra')
    falla(await j('!iconoDeApp.hidden && iconoDeApp.naturalWidth > 0'), 'enseña el icono del programa que suena')
    falla(await j('lineas.length') === 5, 'una línea con dos marcas sale dos veces')
    falla(await hasta("cinta.querySelector('.ahora')?.textContent === '♪'"), 'los silencios se marcan')
    await j("ajustes.letraReposo = true; guardarAjustes(); poner('reposo')")
    falla(await hasta("isla.classList.contains('con-letra-reposo') && letraReposo.textContent === 'Línea que se repite'", 6000), 'la letra sale con la isla cerrada')
    await foto('reposo-letra')
    const pedidosLetra = pedidos.filter(u => u.includes('lrclib')).length
    await j('ajustes.letra = false; guardarAjustes()')
    falla(!await j("isla.classList.contains('con-letra') || isla.classList.contains('con-letra-reposo')"), 'se puede apagar')
    await j('ajustes.letra = true; ajustes.letraReposo = false; guardarAjustes()')
    falla(pedidos.filter(u => u.includes('lrclib')).length === pedidosLetra, 'no vuelve a pedir una letra que ya tiene')
    // el mismo color en reposo y con el ratón encima
    const color = `(e => [getComputedStyle(e('.interior')).backgroundImage, getComputedStyle(e('.ambiente')).opacity, getComputedStyle(isla, '::before').opacity].join())(s => document.querySelector(s))`
    // sin transiciones: se compara el color final, no uno a medio cambiar
    const quietas = await v.webContents.insertCSS('*, ::before, ::after { transition: none !important }')
    for (const forma of ['iphone', 'pildora']) {
      await j(`ajustes.forma = '${forma}'; guardarAjustes(); isla.style.setProperty('--tinte', 'rgb(200, 185, 175)'); poner('reposo')`)
      await espera(1000)
      const quieta = await j(color)
      await foto(forma + '-reposo')
      await j("poner('hover')")
      await espera(1000)
      const encima = await j(color)
      if (encima !== quieta) console.log('      reposo:', quieta, '\n      encima:', encima)
      falla(quieta.includes('gradient') && encima === quieta, `en ${forma} conserva el color de la carátula al pasar el ratón`)
      await foto(forma + '-encima')
    }
    await v.webContents.removeInsertedCSS(quietas)
    await j("poner('reposo')")
    suena = false
    await espera(2800)

    // ---- Discord ----
    await j("poner('discord')")
    await foto('discord-pasos')
    await j("sistema.discordVincular('hola', '')")
    falla(await hasta("/solo números/.test(dc.sub.textContent)"), 'avisa si el Application ID está mal')
    await j("sistema.discordVincular('123456789012345678', '')")
    falla(await hasta("/Client Secret/.test(dc.sub.textContent) && !dc.secreto.hidden"), 'si Discord pide el secreto, lo explica')
    faltaPublico = false
    await j("sistema.discordVincular('123456789012345678', '')")
    falla(await hasta('voz.vinculado && voz.conectado'), 'se conecta')
    const permiso = recibidas.filter(m => m.cmd === 'AUTHORIZE').pop().args
    falla(permiso.code_challenge_method === 'S256' && permiso.code_challenge.length === 43, 'pide el permiso con PKCE')
    falla(await j("orden.includes('discord')"), 'la pantalla aparece entre las flechas')
    if (process.platform === 'win32') falla(!fs.readFileSync(path.join(datos, 'config.json'), 'utf8').includes('ficha'), 'el permiso se guarda cifrado')

    canal = { id: '9', name: 'Sala de prueba', voice_states: [persona('1', 'Yo'), persona('2', 'Ana'), persona('3', 'Leo', true)] }
    evento('VOICE_CHANNEL_SELECT', { channel_id: '9' })
    falla(await hasta('voz.gente.length === 3'), 've quién está en el canal')
    await espera(300)
    evento('SPEAKING_START', { user_id: '2' })
    falla(await hasta("document.querySelectorAll('.dc-persona.habla').length === 1"), 'marca a quien habla')
    await foto('discord-canal')
    await j("poner('reposo')")
    falla(await j("isla.classList.contains('con-voz') && vozReposo.textContent") === 'Ana', 'en reposo enseña su nombre')
    await espera(5200)
    await foto('reposo-voz')
    evento('SPEAKING_STOP', { user_id: '2' })
    falla(await hasta("!isla.classList.contains('con-voz')"), 'y lo quita al callarse')
    evento('SPEAKING_START', { user_id: '1' })
    await espera(400)
    falla(!await j("isla.classList.contains('con-voz')"), 'no te enseña a ti mismo')
    await j('dc.mute.click()')
    falla(await hasta("dc.mute.classList.contains('callado')") && voz.mute, 'te silencia')
    await j('dc.mute.click()')
    falla(await hasta("!dc.mute.classList.contains('callado')") && !voz.mute, 'y te vuelve a activar')
    await j("poner('reposo')")
    evento('NOTIFICATION_CREATE', { channel_id: '5', icon_url: 'https://cdn.discordapp.com/avatars/2/x.png', title: 'Ana', body: 'x', message: { type: 3 } })
    falla(await hasta("estado === 'notif' && notifTitulo.textContent === 'Ana' && Boolean(accionNotif)", 10000), 'avisa de una llamada')
    falla(await j("notifIco.querySelector('img')?.src.endsWith('discord.svg') && notifIco.querySelector('img').naturalWidth > 0"), 'con el logo de Discord')
    falla(await j("notifIco.classList.contains('con-foto') && notifIco.style.background.includes('data:image')"), 'y la foto de quien llama')
    await foto('llamada')

    // foto de quien escribe, desde lo que devuelve Windows
    const cara = require('electron').nativeImage.createFromBitmap(Buffer.alloc(300 * 200 * 4, Buffer.from([60, 120, 240, 255])), { width: 300, height: 200 }).toDataURL()
    await j(`poner('reposo'); pintarNotif({ app: 'WhatsApp', titulo: 'Grupo de prueba', texto: 'Ana: ¿quedamos?', foto: ${JSON.stringify(cara)}, icono: ${JSON.stringify(LOGO)} }); poner('notif')`)
    falla(await j("notifIco.classList.contains('con-foto') && notifIco.querySelector('img').naturalWidth > 0"), 'enseña la foto y la app de quien escribe')
    await foto('mensaje')
    await j(`pintarNotif({ app: 'WhatsApp', titulo: 'x', texto: 'y', icono: ${JSON.stringify(LOGO)} })`)
    falla(await j("!notifIco.classList.contains('con-foto') && !notifIco.querySelector('img') && notifIco.classList.contains('con-imagen')"), 'sin foto, el icono de la app')
    await j('ultimaLlamada = 0')
    falla(await j("esLlamada({app:'Discord', titulo:'Ana', texto:'Llamada entrante'}) && !esLlamada({app:'Discord', titulo:'Ana', texto:'luego te llamo'})"), 'distingue una llamada de un mensaje')
    await j('dc.colgar.click()')
    falla(await hasta('!enLlamada()'), 'sale de la llamada')
    cliente.destroy()
    falla(await hasta('!voz.conectado && voz.vinculado'), 'aguanta que se cierre Discord')
    await j('sistema.discordOlvidar()')
    falla(await hasta("!voz.vinculado && !orden.includes('discord')"), 'se puede desconectar')

    // ---- recogida con una ventana debajo ----
    await j("isla.dataset.estado !== 'reposo' && poner('reposo')")
    let atraviesa = null
    const original = v.setIgnoreMouseEvents.bind(v)
    v.setIgnoreMouseEvents = si => {
      atraviesa = si
      original(si)
    }
    await foto('suelta')
    v.webContents.send('apartar', true)
    await espera(800)
    falla(await j('recogida() && isla.getBoundingClientRect().height') === 4, 'se recoge en una línea')
    await foto('recogida')
    falla(atraviesa !== false, 'y deja pasar los clics')
    await j('comprobarRaton(280, 15)')
    await espera(600)
    falla(await j('recogida()'), 'pasar por encima de una pestaña no la baja')
    await j('comprobarRaton(280, 0); setTimeout(() => comprobarRaton(280, 20), 120)')
    await espera(700)
    falla(await j('recogida()'), 'rozar el borde tampoco')
    await j('comprobarRaton(280, 0)')
    falla(await hasta("!recogida() && estado === 'hover' && raton", 1500), 'parar en el borde la baja')
    await j('isla.click()')
    falla(await j("estado === 'panel'"), 'y se puede usar')
    await j('comprobarRaton(280, 480)')
    falla(await hasta("recogida() && estado === 'reposo'", 2000), 'al quitar el ratón se recoge')
    await j("encolarAviso('notif', () => pintarNotif({ titulo: 'Prueba', texto: 'x', dibujo: 'crono', color: '#f00' }), 1200)")
    falla(await hasta("estado === 'notif' && !recogida()", 15000), 'baja para dar un aviso')
    falla(await hasta('recogida()', 4000), 'y vuelve a recogerse')
    v.webContents.send('apartar', false)
    falla(await hasta('!recogida()'), 'en el escritorio está como siempre')
    if (process.platform === 'win32') {
      const ps = orden => require('child_process').execFileSync('powershell.exe', ['-NoProfile', '-Command', orden], { encoding: 'utf8' })
      console.log('ventanas:', ps("(Get-Process | Where-Object MainWindowTitle | ForEach-Object { $_.ProcessName + ' «' + $_.MainWindowTitle + '»' }) -join ', '").trim())
      ps('(New-Object -ComObject Shell.Application).MinimizeAll(); Start-Sleep 1')
      await j("ajustes.ventana = 'aparta'; guardarAjustes()")
      await espera(3000)
      falla(!await j('recogida()'), 'con todo minimizado está suelta')
      const w = require('child_process').spawn('powershell.exe', ['-NoProfile', '-Command', "Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.Form; $f.Text = 'Navegador'; $f.WindowState = 'Maximized'; [System.Windows.Forms.Application]::Run($f)"], { windowsHide: false })
      falla(await hasta('recogida()', 20000), 'una ventana maximizada de verdad la recoge')
      w.kill()
      falla(await hasta('!recogida()', 8000), 'y al cerrarla vuelve')
      await j("ajustes.ventana = 'quieta'; guardarAjustes()")
    }

    // ---- respuestas de la IA ----
    const { clipboard } = require('electron')
    let avisos = []
    ipcMain.removeHandler('notificaciones')
    ipcMain.handle('notificaciones', () => ({ acceso: 'Allowed', nuevas: avisos.splice(0) }))
    const llegaDe = async (app, texto) => {
      clipboard.writeText('antes')
      avisos = [{ app, titulo: 'Respuesta', texto }]
      await j('notisSiguiente = 0; mirarNotificaciones()')
      await espera(300)
      return clipboard.readText()
    }
    falla(await llegaDe('ChatGPT', 'hola') === 'antes', 'apagado, no copia nada')
    await j('ajustes.iaCopia = true; guardarAjustes()')
    falla(await llegaDe('ChatGPT', 'desde ChatGPT') === 'desde ChatGPT', 'copia la respuesta de ChatGPT')
    falla(await llegaDe('Claude', 'desde Claude') === 'desde Claude', 'y la de Claude')
    falla(await llegaDe('WhatsApp', 'pregunta a chatgpt') === 'antes', 'los mensajes de otras apps no')

    // ---- temas ----
    await espera(500)
    await j("poner('ajustes')")
    await j("Object.assign(ajustes, { tamano: 130, transparencia: 40, fondo: 'noche', tema: 'propio', tono: 320 }); guardarAjustes()")
    await espera(900)
    const caja = await j("(c => [c.left, c.right, c.bottom, innerWidth, innerHeight])(isla.getBoundingClientRect())")
    console.log('caja', caja.map(Math.round).join(' '), 'ventana', JSON.stringify(v.getBounds()))
    falla(caja[0] >= 0 && caja[1] <= caja[3] && caja[2] <= caja[4] && Math.abs(caja[1] - caja[0] - 420 * 1.3) < 3, 'al 130 % cabe entera')
    falla(await j("getComputedStyle(document.querySelector('.interior')).backgroundColor") === 'rgba(9, 18, 44, 0.6)', 'color y transparencia')
    falla(/^#[0-9a-f]{6}$/.test(await j("isla.style.getPropertyValue('--acento')")), 'color propio')
    await j("document.querySelector('.v-ajustes').scrollTop = 330")
    await foto('ajustes')
    await j("document.getElementById('aj-discord').scrollIntoView({ block: 'center' })")
    await foto('ajustes-discord')
    await j("poner('panel')")
    await foto('panel-tema')
    // el ratón sigue acertando con la isla ampliada
    await j('comprobarRaton(280 * 1.3, 200 * 1.3)')
    falla(await j('raton') === true, 'el ratón acierta con otro tamaño')
    await j("Object.assign(ajustes, { tamano: 80 }); guardarAjustes(); poner('reposo')")
    await espera(700)
    falla(v.getBounds().width === 448, 'al 80 % la ventana encoge')
    await j("Object.assign(ajustes, { tamano: 100, transparencia: 0, fondo: 'negro', tema: 'azul' }); guardarAjustes(); poner('panel')")
    await foto('panel')
    falla(typeof await j("document.getElementById('aj-version-num').textContent") === 'string' && /^Isla \d/.test(await j("document.getElementById('aj-version-num').textContent")), 'enseña la versión')
  } catch (e) {
    errores.push(e.stack)
  }
  console.log(errores.length ? 'FALLOS:\n' + errores.join('\n') : `Todo bien en ${Math.round((Date.now() - inicio) / 1000)} s`)
  app.exit(errores.length ? 1 : 0)
})
