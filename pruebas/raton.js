// Usa el ratón de Windows de verdad sobre la isla abierta: pulsa, arrastra y suelta fuera, y después de cada cosa
// comprueba que se puede seguir pulsando. Uso: electron pruebas/raton.js [carpeta de la app]
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawn, execFileSync } = require('child_process')
const { app, BrowserWindow, ipcMain, screen, nativeImage } = require('electron')
const carpeta = path.resolve(process.argv[2] || path.join(__dirname, '..', 'app'))
const datos = fs.mkdtempSync(path.join(os.tmpdir(), 'isla-raton-'))
app.setPath('userData', datos)
fs.writeFileSync(path.join(datos, 'config.json'), '{"accesoCreado":"x"}')
app.on('browser-window-created', (e, v) => {
  v.loadFile = archivo => v.loadURL(require('url').pathToFileURL(path.join(carpeta, archivo)).href)
})
require(path.join(carpeta, 'main.js'))
process.removeAllListeners('uncaughtException')
const errores = []
process.on('uncaughtException', e => errores.push(e.stack))

const portada = nativeImage.createFromBitmap(Buffer.alloc(300 * 300 * 4, 180), { width: 300, height: 300 }).toDataURL()
ipcMain.removeHandler('media')
ipcMain.handle('media', (e, tengo) => ({ activo: true, reproduciendo: true, titulo: 'Canción', artista: 'Artista', posicion: 20, duracion: 200, numeroPortada: 1, ...(tengo === 1 ? {} : { portada }) }))
ipcMain.removeAllListeners('tecla')

const espera = ms => new Promise(r => setTimeout(r, ms))
const mano = spawn('powershell.exe', ['-NoProfile', '-Command', `
Add-Type -TypeDefinition 'using System; using System.Runtime.InteropServices; public class M { [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); [DllImport("user32.dll")] public static extern bool SetCursorPos(int x, int y); [DllImport("user32.dll")] public static extern void mouse_event(uint f, int x, int y, int d, UIntPtr e); [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int k); }'
$null = [M]::SetProcessDPIAware()
while ($null -ne ($l = [Console]::In.ReadLine())) {
  $p = $l -split ' '
  switch ($p[0]) {
    'ir' { $null = [M]::SetCursorPos([int]$p[1], [int]$p[2]); [M]::mouse_event(1, 0, 0, 0, [UIntPtr]::Zero) }
    'baja' { [M]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero) }
    'sube' { [M]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero) }
    # todo seguido y desde aqui: mientras Windows arrastra algo, la isla no puede dar ordenes
    'arrastra' {
      $x = [int]$p[1]; $y = [int]$p[2]; $a = [int]$p[3]; $b = [int]$p[4]; $n = [int]$p[5]
      [M]::mouse_event(2, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 90
      for ($i = 1; $i -le $n; $i++) { $null = [M]::SetCursorPos($x + ($a - $x) * $i / $n, $y + ($b - $y) * $i / $n); [M]::mouse_event(1, 0, 0, 0, [UIntPtr]::Zero); Start-Sleep -Milliseconds 14 }
      Start-Sleep -Milliseconds 250
      [M]::mouse_event(4, 0, 0, 0, [UIntPtr]::Zero)
    }
    'derecho' { [M]::mouse_event(8, 0, 0, 0, [UIntPtr]::Zero); [M]::mouse_event(16, 0, 0, 0, [UIntPtr]::Zero) }
  }
  [Console]::Out.WriteLine('ya'); [Console]::Out.Flush()
}`])
let contesta = null
mano.stdout.on('data', () => contesta && contesta())
const orden = texto => new Promise(r => {
  contesta = r
  mano.stdin.write(texto + '\n')
})

app.whenReady().then(async () => {
  await espera(9000)
  const v = BrowserWindow.getAllWindows()[0]
  const j = x => v.webContents.executeJavaScript(x)
  const punto = async sel => {
    const [x, y] = await j(`(c => [c.left + c.width / 2, c.top + c.height / 2])(document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect())`)
    const b = v.getBounds()
    return screen.dipToScreenPoint({ x: Math.round(b.x + x), y: Math.round(b.y + y) })
  }
  let donde = { x: 500, y: 600 }
  const ir = async (p, pasos = 8) => {
    const de = donde
    for (let i = 1; i <= pasos; i++) {
      await orden(`ir ${Math.round(de.x + (p.x - de.x) * i / pasos)} ${Math.round(de.y + (p.y - de.y) * i / pasos)}`)
      await espera(12)
    }
    donde = p
  }
  const FUERA = { x: 500, y: 640 }
  const clic = async sel => {
    await ir(await punto(sel))
    await espera(140)
    await orden('baja')
    await espera(50)
    await orden('sube')
    await espera(260)
  }
  const arrastra = async (sel, hasta, pasos = 25) => {
    await ir(await punto(sel))
    await espera(140)
    await orden(`arrastra ${Math.round(donde.x)} ${Math.round(donde.y)} ${Math.round(hasta.x)} ${Math.round(hasta.y)} ${pasos}`)
    donde = hasta
    await espera(600)
  }
  const estado = () => j('estado')
  const cerrar = async () => {
    await ir(FUERA)
    for (let i = 0; i < 40 && await estado() !== 'reposo'; i++) await espera(100)
    await espera(300)
  }
  // lo que haría cualquiera: abrirla con un clic y pasar de pantalla con otro
  const sana = async () => {
    await cerrar()
    const cerrada = await estado()
    await clic('#isla')
    await espera(500)
    const abierta = await estado()
    await clic('.nav [data-ir="1"]')
    await espera(400)
    const otra = await estado()
    const bien = cerrada === 'reposo' && abierta !== 'reposo' && otra !== abierta && otra !== 'reposo'
    return bien ? '' : `${cerrada} > ${abierta} > ${otra}`
  }
  const ventanaGrande = async (dentro, borde) => {
    const w = spawn('powershell.exe', ['-NoProfile', '-Command', `Add-Type -AssemblyName System.Windows.Forms; $f = New-Object System.Windows.Forms.Form; $f.Text = 'Navegador'; ${borde ? "$f.FormBorderStyle = 'None';" : ''} $f.WindowState = 'Maximized'; [System.Windows.Forms.Application]::Run($f)`])
    await espera(6000)
    await dentro()
    w.kill()
    await espera(3500)
  }
  const presentacion = () => BrowserWindow.getAllWindows().find(w => w.webContents.getURL().includes('bienvenida'))
  const abrir = async vista => {
    await cerrar()
    await clic('#isla')
    await espera(500)
    await j(`poner('${vista}')`)
    await espera(900)
  }
  const archivo = path.join(datos, 'prueba.txt')
  fs.writeFileSync(archivo, 'x')

  const casos = {
    'nada más abrirla': async () => {},
    'muchos clics seguidos': async () => {
      await abrir('musica')
      for (let i = 0; i < 12; i++) await clic('.nav [data-ir="1"]')
    },
    'arrastrar la carátula y soltarla fuera': async () => {
      await abrir('musica')
      await arrastra('.portada', FUERA)
    },
    'arrastrar la carátula y soltarla dentro': async () => {
      await abrir('musica')
      const p = await punto('.controles .play')
      await arrastra('.portada', p)
    },
    'apretar un botón y soltar fuera': async () => {
      await abrir('musica')
      await arrastra('.controles .play', FUERA)
    },
    'apretar y salir a toda prisa': async () => {
      await abrir('panel')
      await arrastra('#btn-cafe', FUERA, 1)
    },
    'arrastrar el volumen hasta fuera': async () => {
      await abrir('panel')
      await arrastra('#volumen', FUERA)
    },
    'arrastrar desde una flecha hacia abajo': async () => {
      await abrir('panel')
      await arrastra('.nav [data-ir="1"]', FUERA)
      const y = await j("scrollY + document.body.scrollTop + document.querySelector('.interior').scrollTop")
      if (y) errores.push('la isla se desplaza por dentro ' + y)
    },
    'apretar en un texto y soltar fuera': async () => {
      await abrir('musica')
      await arrastra('.v-musica .titulo', FUERA)
    },
    'escribir en un campo y salir': async () => {
      await abrir('calendario')
      await clic('#cal-nota')
      await espera(500)
      await ir(FUERA)
      await orden('baja')
      await orden('sube')
      await espera(300)
    },
    'sacar un archivo de la bandeja': async () => {
      await j(`guardarBandeja([${JSON.stringify(archivo)}])`)
      await abrir('bandeja')
      await espera(800)
      await arrastra('.ban-item', FUERA)
    },
    'clic derecho y ajustes': async () => {
      await abrir('panel')
      await orden('derecho')
      await espera(700)
      await arrastra('.v-ajustes .forma', FUERA)
    },
    'ver la presentación y saltarla': async () => {
      await abrir('panel')
      await j("poner('ajustes'); document.getElementById('aj-presentacion').scrollIntoView({ block: 'center' })")
      await espera(900)
      await clic('#aj-presentacion')
      await espera(4500)
      await presentacion().webContents.executeJavaScript("$('saltar').click()")
      await espera(3000)
      console.log('      ventanas abiertas:', BrowserWindow.getAllWindows().length)
    },
    'bajarla con una ventana maximizada': () => ventanaGrande(async () => {
      for (let i = 0; i < 3; i++) {
        await ir({ x: 512, y: 300 })
        await ir({ x: 512, y: 0 })
        await espera(1300)
        await clic('#isla')
        await espera(500)
        const una = await estado()
        await clic('.nav [data-ir="1"]')
        await espera(400)
        const dos = await estado()
        const bien = !['reposo', 'hover'].includes(una) && dos !== una && dos !== 'reposo'
        console.log(bien ? '      bien' : '      MAL', una, '>', dos)
        if (!bien) errores.push('con una ventana maximizada debajo')
        await arrastra('.nav [data-ir="1"]', { x: 512, y: 640 })
        await espera(1500)
      }
    }),
    'esconderse por un juego estando abierta': async () => {
      await abrir('panel')
      await ventanaGrande(async () => {}, true)
    },
    'abrir y cerrar la cámara mini': async () => {
      ipcMain.emit('abrirMini')
      await espera(2500)
      ipcMain.emit('cerrarMini')
      await espera(800)
    },
    'apretar mientras se cierra': async () => {
      await abrir('musica')
      await ir(await punto('.controles .play'))
      await orden('baja')
      await j("poner('reposo')")
      await espera(900)
      await orden('sube')
    }
  }
  try {
    execFileSync('powershell.exe', ['-NoProfile', '-Command', '(New-Object -ComObject Shell.Application).MinimizeAll(); Start-Sleep 1'])
    // recién arrancada en una máquina lenta aún está cargando: se empieza cuando ya nota el ratón
    const arranque = Date.now()
    await ir(await punto('#isla'))
    while (!await j('raton') && Date.now() - arranque < 15000) await espera(50)
    console.log('nota el ratón en', Date.now() - arranque, 'ms')
    if (!await j('raton')) errores.push('la isla no nota el ratón')
    await espera(1000)
    for (const [nombre, caso] of Object.entries(casos)) {
      await caso()
      const mal = await sana()
      console.log(mal ? 'FALLO' : 'ok   ', nombre, mal)
      if (mal) console.log('      detalle:', JSON.stringify(await j('({ estado, raton, cerca, escribiendo, recogida: recogida(), ultimoRaton })')), 'botón apretado:', await j('typeof pulsando === "undefined" ? null : pulsando'))
      if (!mal) continue
      errores.push(nombre)
      await espera(4000)
      console.log('      después de 4 s:', await sana() || 'se recupera')
      v.webContents.reload()
      await espera(3500)
      console.log('      recargando la isla:', await sana() || 'se recupera')
    }
  } catch (e) {
    errores.push(e.stack)
  }
  mano.kill()
  console.log(errores.length ? 'FALLOS:\n' + errores.join('\n') : 'Todo bien')
  app.exit(errores.length ? 1 : 0)
})
