# Arranca el ayudante de verdad y le pregunta como lo hace la isla. Necesita Windows.
$ErrorActionPreference = 'Stop'
$guion = Join-Path $PSScriptRoot '..\app\helper.ps1'
$info = New-Object System.Diagnostics.ProcessStartInfo 'powershell.exe', "-NoProfile -ExecutionPolicy Bypass -File `"$guion`""
$info.UseShellExecute = $false
$info.RedirectStandardInput = $true
$info.RedirectStandardOutput = $true
$p = [System.Diagnostics.Process]::Start($info)
$script:n = 0
$script:fallos = 0

function Pedir($orden) {
  $script:n++
  $p.StandardInput.WriteLine("$($script:n) $orden")
  $espera = $p.StandardOutput.ReadLineAsync()
  if (-not $espera.Wait(60000)) { throw "sin respuesta a: $orden" }
  $linea = $espera.Result
  Write-Host "  $orden -> $linea"
  $linea.Substring($linea.IndexOf(' ') + 1) | ConvertFrom-Json
}

function Comprobar($que, $bien) {
  if ($bien) { Write-Host "BIEN  $que" } else { Write-Host "MAL   $que"; $script:fallos++ }
}

$salud = Pedir 'salud'
Comprobar 'compila la deteccion de ventanas' $salud.ventanas
Comprobar 'compilan las teclas de musica' $salud.teclas

Add-Type -AssemblyName System.Windows.Forms
$v = New-Object System.Windows.Forms.Form
$v.Text = 'Ventana de prueba'
$v.StartPosition = 'Manual'
$v.SetBounds(100, 100, 400, 300)
$v.Show()
[System.Windows.Forms.Application]::DoEvents()
$r = Pedir 'vigila 200 200 50 20 1'
Comprobar 'detecta una ventana encima' ($r.tapa -eq $true)
Comprobar 'una ventana normal no es pantalla completa' ($r.completa -eq $false)
Comprobar 'no inventa ventanas donde no hay' ((Pedir 'vigila -9000 -9000 50 20 1').tapa -eq $false)

$v.WindowState = 'Maximized'
$v.Activate()
[System.Windows.Forms.Application]::DoEvents()
Comprobar 'maximizada no es pantalla completa' ((Pedir 'vigila 200 200 50 20 1').completa -eq $false)
$v.WindowState = 'Normal'
$v.FormBorderStyle = 'None'
$v.Bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$v.TopMost = $true
$v.Activate()
[System.Windows.Forms.Application]::DoEvents()
Comprobar 'reconoce un juego a pantalla completa' ((Pedir 'vigila 200 200 50 20 1').completa -eq $true)
Comprobar 'no se cuenta a si misma' ((Pedir "vigila 200 200 50 20 $PID").completa -eq $false)
$v.Close()

$e = Pedir 'estado'
Comprobar 'el estado responde' ($null -ne $e -and $null -ne $e.PSObject.Properties['wifi'])
Comprobar 'sabe si hay microfono' ($null -ne $e -and $null -ne $e.PSObject.Properties['micro'])
if ($null -ne $e.micro) {
  Comprobar 'silencia el microfono' ((Pedir 'micro') -ne $e.micro)
  Comprobar 'y lo deja como estaba' ((Pedir 'micro') -eq $e.micro)
}
$t = Pedir 'trafico'
Comprobar 'mide la red' ($t.baja -gt 0)
$priv = Pedir 'privacidad'
Comprobar 'mira microfono y camara' ($null -ne $priv -and $null -ne $priv.PSObject.Properties['micro'])
Comprobar 'sabe si hay bateria' ((Pedir 'bateria') -is [bool])
Comprobar 'la musica responde' ($null -ne (Pedir 'media'))
$notis = Pedir 'notis'
Add-Type -AssemblyName System.Drawing
foreach ($app in 'Microsoft.Windows.Explorer', 'powershell.exe') {
  $icono = Pedir "iconoapp $app"
  $bien = $false
  if ($icono) {
    $b = New-Object System.Drawing.Bitmap (New-Object System.IO.MemoryStream (, [Convert]::FromBase64String($icono.Substring(22))))
    $bien = $b.Width -ge 32 -and $b.GetPixel($b.Width / 2, $b.Height / 2).A -gt 0
  }
  Comprobar "saca el icono de $app" $bien
}
Comprobar 'sin icono no se rompe' ($null -eq (Pedir 'iconoapp NoExiste.exe'))
Comprobar 'lista los puertos' (@((Pedir 'puertos').puertos).Count -gt 0)

$p.StandardInput.Close()
if (-not $p.WaitForExit(5000)) { $p.Kill() }
if ($script:fallos) { Write-Host "$($script:fallos) fallos"; exit 1 }
Write-Host 'Todo bien'
