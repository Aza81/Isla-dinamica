# Instala Isla de verdad, le ofrece una version mas nueva desde este PC, mira que se actualice sola y la desinstala.
# Antes: npm run instalador, y otra version en dist-nueva (ver .github/workflows/pruebas.yml).
$ErrorActionPreference = 'Stop'
$raiz = Split-Path $PSScriptRoot
$carpeta = "$env:LOCALAPPDATA\Programs\isla"
$exe = "$carpeta\Isla.exe"
$datos = "$env:APPDATA\isla"
$avisos = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Notifications\Settings'
$clave = 'NOC_GLOBAL_SETTING_TOASTS_ENABLED'

function Esperar($que, $segundos, [scriptblock]$prueba) {
  $fin = (Get-Date).AddSeconds($segundos)
  while ((Get-Date) -lt $fin) {
    if (& $prueba) { Write-Host "BIEN  $que"; return }
    Start-Sleep -Milliseconds 700
  }
  Get-Process Isla -ErrorAction SilentlyContinue | Format-Table Id, Path | Out-String | Write-Host
  if (Test-Path "$datos\config.json") { Get-Content "$datos\config.json" | Write-Host }
  throw "MAL   $que"
}
function Version { try { (Get-Content "$carpeta\resources\app\package.json" -Raw | ConvertFrom-Json).version } catch { '' } }
function Abierta { [bool](Get-Process Isla -ErrorAction SilentlyContinue | Where-Object Path -eq $exe) }

$vieja = (Get-Content "$raiz\app\package.json" -Raw | ConvertFrom-Json).version
$instalador = Get-Item "$raiz\dist\Instalar-Isla-$vieja.exe"
$nueva = ((Get-Content "$raiz\dist-nueva\latest.yml" -TotalCount 1) -split ': ')[1].Trim()
Write-Host "Instalador de la ${vieja}: $([math]::Round($instalador.Length / 1MB)) MB. Se ofrecera la $nueva"

Start-Process $instalador.FullName '/S' -Wait
Esperar "instala la $vieja" 60 { (Test-Path $exe) -and (Version) -eq $vieja }

# recien instalada, sin nada guardado: sale la presentacion
Start-Process $exe
Esperar 'la primera vez sale la presentacion' 40 { (Test-Path "$datos\config.json") -and (Get-Content "$datos\config.json" -Raw | ConvertFrom-Json).bienvenida -eq 'pendiente' }
Start-Sleep 6
if (-not (Abierta)) { throw 'MAL   se cierra durante la presentacion' }
Get-Process Isla | Where-Object Path -eq $exe | Stop-Process -Force
Start-Sleep 2
Remove-Item $datos -Recurse -Force

New-Item $datos -ItemType Directory -Force | Out-Null
'{"accesoCreado":"C:\\vieja\\Isla.exe","escala":1.1}' | Set-Content "$datos\config.json" -Encoding ascii
"provider: generic`nurl: http://127.0.0.1:8123`nupdaterCacheDirName: isla-updater" | Set-Content "$carpeta\resources\app-update.yml" -Encoding ascii
$servidor = Start-Process node "`"$PSScriptRoot\servidor.js`" `"$raiz\dist-nueva`" 8123" -PassThru -WindowStyle Hidden

try {
  Start-Process $exe
  Esperar 'se abre' 30 { Abierta }
  Esperar 'crea el acceso directo del escritorio' 30 { Test-Path "$([Environment]::GetFolderPath('Desktop'))\Isla.lnk" }
  Esperar "baja la $nueva sola" 180 { Test-Path "$env:LOCALAPPDATA\isla-updater\pending\*.exe" }
  Start-Sleep 8
  Start-Process $exe   # abrirla otra vez la cierra, como Ctrl + 0
  Esperar "al cerrarse se pone la $nueva" 120 { (Version) -eq $nueva }
  Esperar 'termina de instalar' 60 { -not (Get-Process | Where-Object Path -like '*isla-updater*') -and (Test-Path $exe) }
  Start-Sleep 3
  Start-Process $exe
  Esperar 'la nueva se abre' 40 { Abierta }
  Esperar 'a quien ya la tenia no le sale la presentacion' 5 { -not (Get-Content "$datos\config.json" -Raw | ConvertFrom-Json).bienvenida }
  Esperar 'conserva los ajustes' 30 { $c = Get-Content "$datos\config.json" -Raw | ConvertFrom-Json; $c.escala -and $c.version -eq $nueva }
  Start-Sleep 5
  if (-not (Abierta)) { throw 'MAL   la nueva se cierra sola' }

  Get-Process Isla | Where-Object Path -eq $exe | Stop-Process -Force
  Start-Sleep 2
  # como si se hubiera cerrado de golpe con los avisos de Windows apagados
  $c = Get-Content "$datos\config.json" -Raw | ConvertFrom-Json
  $c | Add-Member avisosOriginal 'ninguno' -Force
  $c | ConvertTo-Json | Set-Content "$datos\config.json" -Encoding ascii
  New-Item $avisos -Force | Out-Null
  Set-ItemProperty $avisos $clave 0 -Type DWord
  Start-Process "$carpeta\Uninstall Isla.exe" '/S' -Wait
  Esperar 'se desinstala' 60 { -not (Test-Path $exe) }
  Esperar 'no deja el acceso directo' 20 { -not (Test-Path "$([Environment]::GetFolderPath('Desktop'))\Isla.lnk") }
  Esperar 'devuelve los avisos de Windows' 20 { $null -eq (Get-ItemProperty $avisos).$clave }
} finally {
  Stop-Process $servidor -Force -ErrorAction SilentlyContinue
}
Write-Host 'Todo bien'
