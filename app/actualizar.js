// Actualizaciones desde las versiones publicadas en GitHub.
// Con el instalador se bajan e instalan solas; con el zip solo se avisa.
const { app, shell } = require('electron')
const fs = require('fs')
const path = require('path')

const PAGINA = 'https://github.com/Aza81/Isla-dinamica/releases/latest'
const API = 'https://api.github.com/repos/Aza81/Isla-dinamica/releases/latest'
const CADA = 6 * 3600000

const instalada = app.isPackaged && fs.existsSync(path.join(path.dirname(process.execPath), 'Uninstall Isla.exe'))

function masNueva(a, b) {
  const [x, y] = [a, b].map(v => String(v).replace(/^v/, '').split('.').map(Number))
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0)
  return false
}

module.exports = function crearActualizador({ automatico, avisar }) {
  let motor = null
  // fase: '', buscando, bajando, lista, aldia, hay, error
  let ahora = { fase: '', nueva: '' }
  const poner = datos => {
    ahora = { ...ahora, ...datos }
    avisar(estado())
  }
  const estado = () => ({ version: app.getVersion(), instalada, ...ahora })

  // se carga al usarlo, para no gastar memoria al arrancar
  function preparar() {
    if (motor) return motor
    motor = require('electron-updater').autoUpdater
    motor.logger = null
    motor.autoDownload = true
    motor.autoInstallOnAppQuit = true
    motor.on('update-available', i => poner({ fase: 'bajando', nueva: i.version, parte: 0 }))
    motor.on('update-not-available', () => poner({ fase: 'aldia', nueva: '' }))
    motor.on('download-progress', p => {
      const parte = Math.floor(p.percent / 5) * 5
      if (parte !== ahora.parte) poner({ parte })
    })
    motor.on('update-downloaded', i => poner({ fase: 'lista', nueva: i.version }))
    motor.on('error', () => ahora.fase !== 'lista' && poner({ fase: 'error' }))
    return motor
  }

  async function buscar() {
    if (['buscando', 'bajando', 'lista'].includes(ahora.fase)) return
    poner({ fase: 'buscando' })
    try {
      if (instalada) return void await preparar().checkForUpdates()
      const r = await fetch(API, { headers: { accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(15000) })
      if (!r.ok) throw new Error(r.status)
      const { tag_name: etiqueta } = await r.json()
      poner(masNueva(etiqueta, app.getVersion()) ? { fase: 'hay', nueva: etiqueta.replace(/^v/, '') } : { fase: 'aldia', nueva: '' })
    } catch {
      poner({ fase: 'error' })
    }
  }

  function aplicar() {
    if (ahora.fase === 'lista') preparar().quitAndInstall(true, true)
    else if (ahora.fase === 'hay') shell.openExternal(PAGINA)
    else buscar()
  }

  function empezar() {
    if (!app.isPackaged) return
    setTimeout(() => automatico() && buscar(), 20000)
    setInterval(() => automatico() && buscar(), CADA)
  }

  return { estado, aplicar, empezar }
}
