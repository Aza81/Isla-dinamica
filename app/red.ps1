$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$conf = Get-NetIPConfiguration | Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' } | Select-Object -First 1
if (-not $conf) {
  '{"error":"sin red"}'
  exit
}

$direccion = $conf.IPv4Address | Select-Object -First 1
$miIp = $direccion.IPAddress
$puerta = ($conf.IPv4DefaultGateway | Select-Object -First 1).NextHop
$indice = $conf.InterfaceIndex
$base = ($miIp -split '\.')[0..2] -join '.'
$miMac = (Get-NetAdapter -InterfaceIndex $indice).MacAddress

$pings = @{}
foreach ($n in 1..254) {
  $ip = "$base.$n"
  if ($ip -eq $miIp) { continue }
  $pings[$ip] = (New-Object System.Net.NetworkInformation.Ping).SendPingAsync($ip, 900)
}
try { [void][System.Threading.Tasks.Task]::WaitAll([System.Threading.Tasks.Task[]]@($pings.Values), 3000) } catch {}

$responden = @{}
foreach ($par in $pings.GetEnumerator()) {
  if ($par.Value.Status -eq 'RanToCompletion' -and $par.Value.Result.Status -eq 'Success') { $responden[$par.Key] = $true }
}

Start-Sleep -Milliseconds 300

$macs = @{}
Get-NetNeighbor -InterfaceIndex $indice -AddressFamily IPv4 | Where-Object {
  $_.IPAddress -like "$base.*" -and
  $_.IPAddress -ne "$base.255" -and
  $_.State -notin 'Unreachable', 'Incomplete' -and
  $_.LinkLayerAddress -and
  $_.LinkLayerAddress -notin '00-00-00-00-00-00', 'FF-FF-FF-FF-FF-FF'
} | ForEach-Object { $macs[$_.IPAddress] = $_.LinkLayerAddress }

$ips = @($macs.Keys) + @($responden.Keys) + @($miIp) | Sort-Object -Unique

$nombres = @{}
foreach ($ip in $ips) {
  if ($ip -ne $miIp) { $nombres[$ip] = [System.Net.Dns]::GetHostEntryAsync($ip) }
}
try { [void][System.Threading.Tasks.Task]::WaitAll([System.Threading.Tasks.Task[]]@($nombres.Values), 2500) } catch {}

$dispositivos = foreach ($ip in $ips) {
  $nombre = ''
  if ($ip -eq $miIp) {
    $nombre = $env:COMPUTERNAME
  } elseif ($nombres[$ip].Status -eq 'RanToCompletion') {
    $completo = $nombres[$ip].Result.HostName
    if ($completo -and $completo -ne $ip) { $nombre = ($completo -split '\.')[0] }
  }
  [ordered]@{
    ip = $ip
    mac = if ($ip -eq $miIp) { $miMac } else { $macs[$ip] }
    nombre = $nombre
    ping = [bool]$responden[$ip]
  }
}

$resultado = [ordered]@{
  ip = $miIp
  prefijo = $direccion.PrefixLength
  puerta = $puerta
  base = $base
  dispositivos = @($dispositivos)
}

$resultado | ConvertTo-Json -Depth 4 -Compress
