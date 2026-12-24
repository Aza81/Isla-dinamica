$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
[Console]::InputEncoding = [Text.Encoding]::UTF8

Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
  int f(); int g(); int h(); int i();
  int SetMasterVolumeLevelScalar(float fLevel, Guid pguidEventContext);
  int j();
  int GetMasterVolumeLevelScalar(out float pfLevel);
  int k(); int l(); int m(); int n();
  int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, Guid pguidEventContext);
  int GetMute(out bool pbMute);
}

[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice {
  int Activate(ref Guid id, int clsCtx, int activationParams, out IAudioEndpointVolume aev);
}

[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator {
  int f();
  int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice endpoint);
}

[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
class MMDeviceEnumeratorComObject { }

public class Audio {
  // flujo 0 = altavoces, 1 = microfono
  static IAudioEndpointVolume Vol(int flujo = 0) {
    var enumerador = new MMDeviceEnumeratorComObject() as IMMDeviceEnumerator;
    IMMDevice dispositivo = null;
    Marshal.ThrowExceptionForHR(enumerador.GetDefaultAudioEndpoint(flujo, 1, out dispositivo));
    IAudioEndpointVolume volumen = null;
    var id = typeof(IAudioEndpointVolume).GUID;
    Marshal.ThrowExceptionForHR(dispositivo.Activate(ref id, 23, 0, out volumen));
    return volumen;
  }
  public static float Volume {
    get { float v = -1; Marshal.ThrowExceptionForHR(Vol().GetMasterVolumeLevelScalar(out v)); return v; }
    set { Marshal.ThrowExceptionForHR(Vol().SetMasterVolumeLevelScalar(value, Guid.Empty)); }
  }
  public static bool Mute {
    get { bool m; Marshal.ThrowExceptionForHR(Vol().GetMute(out m)); return m; }
    set { Marshal.ThrowExceptionForHR(Vol().SetMute(value, Guid.Empty)); }
  }
  public static bool Micro {
    get { bool m; Marshal.ThrowExceptionForHR(Vol(1).GetMute(out m)); return m; }
    set { Marshal.ThrowExceptionForHR(Vol(1).SetMute(value, Guid.Empty)); }
  }
}

public class Energia {
  [StructLayout(LayoutKind.Sequential)] struct ESTADO { public byte Corriente, Bateria, Nivel, Reservado; public int Queda, Total; }
  [DllImport("kernel32.dll")] static extern bool GetSystemPowerStatus(out ESTADO e);
  // 128 = no hay bateria, 255 = no se sabe
  public static bool Bateria() { ESTADO e; return GetSystemPowerStatus(out e) && e.Bateria != 255 && (e.Bateria & 128) == 0; }
}

public class Teclas {
  [DllImport("user32.dll")]
  static extern void keybd_event(byte vk, byte scan, uint flags, UIntPtr extra);
  public static void Pulsar(byte tecla) {
    keybd_event(tecla, 0, 1, UIntPtr.Zero);
    keybd_event(tecla, 0, 3, UIntPtr.Zero);
  }
}
'@

# En un Add-Type aparte: si esto fallara, el volumen y las teclas siguen funcionando
Add-Type -TypeDefinition @'
using System;
using System.Text;
using System.Runtime.InteropServices;

public class Ventanas {
  delegate bool Visitar(IntPtr ventana, IntPtr dato);
  [StructLayout(LayoutKind.Sequential)] struct RECT { public int L, T, R, B; }
  [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
  [DllImport("user32.dll")] static extern bool EnumWindows(Visitar visitar, IntPtr dato);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr ventana);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr ventana);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr ventana, out RECT r);
  [DllImport("user32.dll")] static extern int GetWindowTextLength(IntPtr ventana);
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr ventana, int indice);
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr ventana, out uint pid);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr ventana, StringBuilder s, int n);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr ventana, int atributo, out int valor, int bytes);
  [DllImport("dwmapi.dll")] static extern int DwmGetWindowAttribute(IntPtr ventana, int atributo, out RECT valor, int bytes);

  public static void Preparar() { SetProcessDPIAware(); }

  static bool Cuenta(IntPtr ventana, uint propio) {
    if (!IsWindowVisible(ventana) || IsIconic(ventana) || GetWindowTextLength(ventana) == 0) return false;
    // 0x20 = los clics la atraviesan, 0x80 = ventana auxiliar (overlays, fondos animados...)
    if ((GetWindowLong(ventana, -20) & (0x20 | 0x80)) != 0) return false;
    int oculta;
    if (DwmGetWindowAttribute(ventana, 14, out oculta, 4) == 0 && oculta != 0) return false;
    uint pid;
    GetWindowThreadProcessId(ventana, out pid);
    if (pid == propio) return false;
    StringBuilder nombre = new StringBuilder(64);
    GetClassName(ventana, nombre, 64);
    string clase = nombre.ToString();
    return clase != "Progman" && clase != "WorkerW" && clase != "Shell_TrayWnd" && clase != "Shell_SecondaryTrayWnd" && clase != "CEF-OSC-WIDGET";
  }

  [StructLayout(LayoutKind.Sequential)] struct MONITOR { public int Bytes; public RECT Todo; public RECT Util; public int Marcas; }
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr ventana);
  [DllImport("user32.dll")] static extern IntPtr MonitorFromWindow(IntPtr ventana, int modo);
  [DllImport("user32.dll")] static extern bool GetMonitorInfo(IntPtr monitor, ref MONITOR info);

  // true si la ventana activa ocupa toda la pantalla principal (juegos, videos, presentaciones)
  public static bool Completa(uint propio) {
    IntPtr ventana = GetForegroundWindow();
    if (ventana == IntPtr.Zero || !IsWindowVisible(ventana) || IsIconic(ventana)) return false;
    uint pid;
    GetWindowThreadProcessId(ventana, out pid);
    if (pid == propio) return false;
    StringBuilder nombre = new StringBuilder(64);
    GetClassName(ventana, nombre, 64);
    string clase = nombre.ToString();
    if (clase == "Progman" || clase == "WorkerW" || clase == "Windows.UI.Core.CoreWindow" || clase == "XamlExplorerHostIslandWindow" || clase == "MultitaskingViewFrame" || clase == "ForegroundStaging") return false;
    // maximizada con su barra de titulo no es pantalla completa, aunque la barra de tareas se esconda sola
    if (IsZoomed(ventana) && (GetWindowLong(ventana, -16) & 0xC00000) == 0xC00000) return false;
    MONITOR m = new MONITOR();
    m.Bytes = Marshal.SizeOf(typeof(MONITOR));
    if (!GetMonitorInfo(MonitorFromWindow(ventana, 2), ref m) || (m.Marcas & 1) == 0) return false;
    RECT r;
    return GetWindowRect(ventana, out r) && r.L <= m.Todo.L && r.T <= m.Todo.T && r.R >= m.Todo.R && r.B >= m.Todo.B;
  }

  // true si alguna ventana visible, no solo la activa, ocupa el sitio de la isla
  public static bool Tapa(int x, int y, int ancho, int alto, uint propio) {
    bool tapada = false;
    EnumWindows(delegate(IntPtr ventana, IntPtr dato) {
      if (!Cuenta(ventana, propio)) return true;
      RECT r;
      if (DwmGetWindowAttribute(ventana, 9, out r, 16) != 0 && !GetWindowRect(ventana, out r)) return true;
      tapada = x < r.R && x + ancho > r.L && y < r.B && y + alto > r.T;
      return !tapada;
    }, IntPtr.Zero);
    return tapada;
  }
}
'@

try { [Ventanas]::Preparar() } catch {}

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
} | Select-Object -First 1

function Esperar($operacion, $tipo) {
  $tarea = $asTask.MakeGenericMethod($tipo).Invoke($null, @($operacion))
  if (-not $tarea.Wait(3000)) { return $null }
  $tarea.Result
}

$null = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType = WindowsRuntime]
$aStream = [System.IO.WindowsRuntimeStreamExtensions].GetMethod('AsStreamForRead', [Type[]]@([Windows.Storage.Streams.IInputStream]))
$gestor = Esperar ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager]::RequestAsync()) ([Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager])

$ultimaClave = ''
$portada = $null
$sesionActual = $null
$teclasMedia = @{ play = 179; next = 176; prev = 177 }

function Controlar($accion) {
  if (-not $script:sesionActual) { $null = Media }
  $s = $script:sesionActual
  $hecho = $false
  if ($s) {
    $operacion = switch ($accion) {
      'play' { $s.TryTogglePlayPauseAsync() }
      'next' { $s.TrySkipNextAsync() }
      'prev' { $s.TrySkipPreviousAsync() }
    }
    if ($operacion) { $hecho = [bool](Esperar $operacion ([bool])) }
  }
  if (-not $hecho -and $teclasMedia.ContainsKey($accion)) {
    [Teclas]::Pulsar([byte]$teclasMedia[$accion])
    $hecho = $true
  }
  $hecho
}

function Media {
  if (-not $gestor) { return @{ activo = $false } }
  $tipoProps = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties]
  $sesion = $null
  $props = $null
  $candidatas = @($gestor.GetSessions()) | Where-Object { $_.SourceAppUserModelId -notmatch 'Wallpaper|Lively' }
  $ordenadas = @($candidatas | Where-Object { $_.GetPlaybackInfo().PlaybackStatus.ToString() -eq 'Playing' }) + @($candidatas)
  foreach ($s in $ordenadas) {
    $p = Esperar ($s.TryGetMediaPropertiesAsync()) $tipoProps
    if ($p -and $p.Title -and ($p.Artist -or $s.GetTimelineProperties().EndTime.TotalSeconds -gt 0)) { $sesion = $s; $props = $p; break }
  }
  $script:sesionActual = $sesion
  if (-not $sesion) { return @{ activo = $false } }
  $clave = "$($props.Title)|$($props.Artist)"
  $nueva = $clave -ne $script:ultimaClave -or ($props.Thumbnail -and -not $script:portada)
  if ($nueva) {
    $script:ultimaClave = $clave
    $script:portada = $null
    if ($props.Thumbnail) {
      try {
        $flujo = Esperar ($props.Thumbnail.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
        if ($flujo) {
          $net = $aStream.Invoke($null, @($flujo))
          $memoria = New-Object System.IO.MemoryStream
          $net.CopyTo($memoria)
          $net.Dispose()
          $bytes = $memoria.ToArray()
          if ($bytes.Length -gt 0) {
            $tipo = if ($bytes[0] -eq 0x89) { 'image/png' } else { 'image/jpeg' }
            $script:portada = "data:$tipo;base64," + [Convert]::ToBase64String($bytes)
          }
        }
      } catch { $script:portada = $null }
    }
  }
  $reproduciendo = $sesion.GetPlaybackInfo().PlaybackStatus.ToString() -eq 'Playing'
  $linea = $sesion.GetTimelineProperties()
  $duracion = ($linea.EndTime - $linea.StartTime).TotalSeconds
  $posicion = $linea.Position.TotalSeconds
  if ($reproduciendo -and $linea.LastUpdatedTime.Year -gt 2000) {
    $posicion += ([DateTimeOffset]::Now - $linea.LastUpdatedTime).TotalSeconds
  }
  if ($duracion -gt 0 -and $posicion -gt $duracion) { $posicion = $duracion }
  $datos = @{
    activo = $true
    titulo = $props.Title
    artista = $props.Artist
    app = $sesion.SourceAppUserModelId
    reproduciendo = $reproduciendo
    posicion = [math]::Round($posicion, 1)
    duracion = [math]::Round($duracion, 1)
  }
  if ($nueva) { $datos.portada = $script:portada }
  $datos
}

# Icono de verdad del programa que suena. Se compila solo si hace falta.
$codigoIconos = @'
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

[ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IFabricaImagenes { [PreserveSig] int GetImage(long tamano, int marcas, out IntPtr mapa); }

public class Iconos {
  [StructLayout(LayoutKind.Sequential)] struct BITMAP { public int Tipo, Ancho, Alto, Paso; public short Planos, Bits; public IntPtr Datos; }
  [StructLayout(LayoutKind.Sequential)] struct CABECERA { public int Bytes, Ancho, Alto; public short Planos, Bits; public int A, B, C, D, E, F; }
  [StructLayout(LayoutKind.Sequential)] struct DIB { public BITMAP Mapa; public CABECERA Cabecera; public int R, G, B; public IntPtr Seccion; public int Desfase; }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
  static extern void SHCreateItemFromParsingName(string nombre, IntPtr nada, [MarshalAs(UnmanagedType.LPStruct)] Guid id, out IFabricaImagenes item);
  [DllImport("gdi32.dll")] static extern int GetObject(IntPtr objeto, int bytes, out DIB dib);
  [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr objeto);

  static string Png(Image imagen) {
    using (var m = new MemoryStream()) { imagen.Save(m, ImageFormat.Png); return Convert.ToBase64String(m.ToArray()); }
  }
  // el mismo icono que ensena el menu Inicio
  public static string DeApp(string id) {
    IFabricaImagenes fabrica;
    SHCreateItemFromParsingName("shell:AppsFolder\\" + id, IntPtr.Zero, typeof(IFabricaImagenes).GUID, out fabrica);
    IntPtr mapa;
    Marshal.ThrowExceptionForHR(fabrica.GetImage(64L | (64L << 32), 4, out mapa));
    try {
      DIB dib;
      if (GetObject(mapa, Marshal.SizeOf(typeof(DIB)), out dib) == 0 || dib.Mapa.Bits != 32 || dib.Mapa.Datos == IntPtr.Zero) return null;
      using (var b = new Bitmap(dib.Mapa.Ancho, dib.Mapa.Alto, dib.Mapa.Paso, PixelFormat.Format32bppPArgb, dib.Mapa.Datos))
      using (var copia = new Bitmap(b)) {
        if (dib.Cabecera.Alto > 0) copia.RotateFlip(RotateFlipType.RotateNoneFlipY);
        return Png(copia);
      }
    } finally { DeleteObject(mapa); }
  }
  public static string DeArchivo(string ruta) {
    using (var icono = Icon.ExtractAssociatedIcon(ruta))
    using (var b = icono.ToBitmap()) return Png(b);
  }
}
'@

function IconoApp($app) {
  Add-Type -AssemblyName System.Drawing
  if (-not ('Iconos' -as [type])) { Add-Type -TypeDefinition $codigoIconos -ReferencedAssemblies System.Drawing }
  $b64 = $null
  try { $b64 = [Iconos]::DeApp($app) } catch {}
  if (-not $b64) {
    $proceso = Get-Process -Name ($app -replace '\.exe$', '') | Where-Object Path | Select-Object -First 1
    if ($proceso) { try { $b64 = [Iconos]::DeArchivo($proceso.Path) } catch {} }
  }
  if ($b64) { "data:image/png;base64,$b64" }
}

$null = [Windows.UI.Notifications.Management.UserNotificationListener, Windows.UI.Notifications, ContentType = WindowsRuntime]
$null = [Windows.UI.Notifications.UserNotification, Windows.UI.Notifications, ContentType = WindowsRuntime]
$null = [Windows.UI.Notifications.NotificationKinds, Windows.UI.Notifications, ContentType = WindowsRuntime]
$null = [Windows.Foundation.Size, Windows.Foundation, ContentType = WindowsRuntime]
$logosApps = @{}
$notisVistas = @{}

function LogoApp($n) {
  $clave = ''
  try { $clave = $n.AppInfo.AppUserModelId } catch {}
  if (-not $clave) { try { $clave = $n.AppInfo.DisplayInfo.DisplayName } catch {} }
  $clave = "$clave"
  if ($script:logosApps.ContainsKey($clave)) { return $script:logosApps[$clave] }
  $b64 = ''
  try {
    $referencia = $n.AppInfo.DisplayInfo.GetLogo([Windows.Foundation.Size]::new(64, 64))
    $flujo = Esperar ($referencia.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
    if ($flujo) {
      $lectura = $script:aStream.Invoke($null, @($flujo))
      $memoria = New-Object System.IO.MemoryStream
      $lectura.CopyTo($memoria)
      if ($memoria.Length -gt 0 -and $memoria.Length -lt 60000) {
        $tipo = 'image/png'
        try { if ($flujo.ContentType) { $tipo = $flujo.ContentType } } catch {}
        $b64 = "data:$tipo;base64," + [Convert]::ToBase64String($memoria.ToArray())
      }
      $lectura.Dispose(); $memoria.Dispose()
    }
  } catch {}
  if ($script:logosApps.Count -gt 40) { $script:logosApps.Clear() }
  $script:logosApps[$clave] = $b64
  $b64
}
$notisAcceso = ''

# Foto de la persona o del grupo. Windows no la da por la via normal: esta en la notificacion original,
# en su base de datos de avisos. Se abre solo para leer, con el SQLite que trae Windows.
$codigoAvisos = @'
using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

public class Avisos {
  const string S = "winsqlite3.dll";
  [DllImport(S)] static extern int sqlite3_open_v2(byte[] ruta, out IntPtr bd, int marcas, IntPtr nada);
  [DllImport(S)] static extern int sqlite3_busy_timeout(IntPtr bd, int ms);
  [DllImport(S)] static extern int sqlite3_prepare_v2(IntPtr bd, byte[] sql, int n, out IntPtr orden, IntPtr resto);
  [DllImport(S)] static extern int sqlite3_bind_int64(IntPtr orden, int i, long valor);
  [DllImport(S)] static extern int sqlite3_step(IntPtr orden);
  [DllImport(S)] static extern IntPtr sqlite3_column_blob(IntPtr orden, int c);
  [DllImport(S)] static extern int sqlite3_column_bytes(IntPtr orden, int c);
  [DllImport(S)] static extern int sqlite3_finalize(IntPtr orden);
  [DllImport(S)] static extern int sqlite3_close(IntPtr bd);

  static byte[] Utf8(string t) { return Encoding.UTF8.GetBytes(t + "\0"); }

  // primero la que tiene ese numero, y detras las ultimas que han llegado
  public static string[] Leer(string ruta, long id) {
    var salen = new List<string>();
    IntPtr bd;
    if (sqlite3_open_v2(Utf8(ruta), out bd, 1, IntPtr.Zero) != 0) { sqlite3_close(bd); return salen.ToArray(); }
    try {
      sqlite3_busy_timeout(bd, 400);
      IntPtr orden;
      if (sqlite3_prepare_v2(bd, Utf8("SELECT Payload FROM Notification WHERE Type='toast' ORDER BY Id=?1 DESC, ArrivalTime DESC LIMIT 12"), -1, out orden, IntPtr.Zero) != 0) return salen.ToArray();
      sqlite3_bind_int64(orden, 1, id);
      while (sqlite3_step(orden) == 100) {
        int n = sqlite3_column_bytes(orden, 0);
        if (n < 4 || n > 200000) continue;
        var b = new byte[n];
        Marshal.Copy(sqlite3_column_blob(orden, 0), b, 0, n);
        salen.Add((b[1] == 0 ? Encoding.Unicode : Encoding.UTF8).GetString(b).Trim('\0', '\uFEFF'));
      }
      sqlite3_finalize(orden);
    } finally { sqlite3_close(bd); }
    return salen.ToArray();
  }
}
'@

function FotoAviso($id, $titulo, $texto, $app) {
  if (-not ('Avisos' -as [type])) { Add-Type -TypeDefinition $codigoAvisos }
  $limpio = { param($t) "$t" -replace '\s+', ' ' }
  $buscado = (& $limpio "$titulo $texto").Trim()
  foreach ($cuerpo in [Avisos]::Leer("$env:LOCALAPPDATA\Microsoft\Windows\Notifications\wpndatabase.db", [long]$id)) {
    $x = New-Object System.Xml.XmlDocument
    $x.XmlResolver = $null
    try { $x.LoadXml($cuerpo) } catch { continue }
    # tiene que decir lo mismo: asi nunca sale la foto de otra persona
    $dice = (& $limpio (@($x.SelectNodes('//visual//text') | Where-Object { $_.GetAttribute('placement') -ne 'attribution' } | ForEach-Object { $_.InnerText }) -join ' ')).Trim()
    if (-not $buscado -or $dice -ne $buscado) { continue }
    $imagen = $x.SelectNodes('//visual//image') | Where-Object { $_.GetAttribute('placement') -eq 'appLogoOverride' } | Select-Object -First 1
    if (-not $imagen) { return $null }
    $src = $imagen.GetAttribute('src')
    if ($src -match '^https://') { return $src }
    if ($src -match '^ms-appdata:///(local|roaming|temp)/(.+)$') {
      $sitio = @{ local = 'LocalState'; roaming = 'RoamingState'; temp = 'TempState' }[$Matches[1]]
      $ruta = "$env:LOCALAPPDATA\Packages\$(($app -split '!')[0])\$sitio\" + [Uri]::UnescapeDataString($Matches[2])
    } elseif ($src -match '^file:') { $ruta = ([Uri]$src).LocalPath }
    else { $ruta = $src }
    # nada de rutas de red: abrirlas mandaria tu usuario a otro equipo
    if ($ruta -notmatch '^[A-Za-z]:[\\/]') { return $null }
    $archivo = Get-Item -LiteralPath $ruta
    if (-not $archivo -or $archivo.Length -lt 60 -or $archivo.Length -gt 3MB) { return $null }
    $b = [System.IO.File]::ReadAllBytes($archivo.FullName)
    $tipo = if ($b[0] -eq 0x89) { 'png' } elseif ($b[0] -eq 0xFF) { 'jpeg' } elseif ($b[0] -eq 0x47) { 'gif' } elseif ($b[0] -eq 0x52 -and $b[8] -eq 0x57) { 'webp' } else { return $null }
    return "data:image/$tipo;base64," + [Convert]::ToBase64String($b)
  }
}

function Notificaciones {
  $oyente = [Windows.UI.Notifications.Management.UserNotificationListener]::Current
  if ($script:notisAcceso -ne 'Allowed') {
    $acceso = Esperar ($oyente.RequestAccessAsync()) ([Windows.UI.Notifications.Management.UserNotificationListenerAccessStatus])
    $script:notisAcceso = "$acceso"
  }
  if ($script:notisAcceso -ne 'Allowed') { return @{ acceso = $script:notisAcceso; nuevas = @() } }
  $lista = Esperar ($oyente.GetNotificationsAsync([Windows.UI.Notifications.NotificationKinds]::Toast)) ([System.Collections.Generic.IReadOnlyList[Windows.UI.Notifications.UserNotification]])
  $nuevas = @()
  $ids = @{}
  foreach ($n in @($lista)) { $ids[$n.Id] = $true }
  foreach ($k in @($script:notisVistas.Keys)) { if (-not $ids.ContainsKey($k)) { $script:notisVistas.Remove($k) } }
  foreach ($n in @($lista)) {
    if ($script:notisVistas.ContainsKey($n.Id)) { continue }
    $script:notisVistas[$n.Id] = $true
    if (([DateTimeOffset]::Now - $n.CreationTime).TotalSeconds -gt 20) { continue }
    $textos = @()
    try { $textos = @($n.Notification.Visual.GetBinding('ToastGeneric').GetTextElements() | ForEach-Object { $_.Text }) } catch {}
    $app = ''
    try { $app = $n.AppInfo.DisplayInfo.DisplayName } catch {}
    $resto = ''
    if ($textos.Count -gt 1) { $resto = ($textos[1..($textos.Count - 1)] -join ' ') }
    $icono = LogoApp $n
    $titulo = $(if ($textos.Count -gt 0) { $textos[0] } else { '' })
    $foto = $null
    try { $foto = FotoAviso $n.Id $titulo $resto $n.AppInfo.AppUserModelId } catch {}
    $nuevas += @{ app = $app; icono = $icono; foto = $foto; titulo = $titulo; texto = $resto }
  }
  @{ acceso = 'Allowed'; nuevas = @($nuevas | Select-Object -First 4) }
}

function Puertos {
  $nombres = @{}
  Get-Process | ForEach-Object { $nombres[$_.Id] = $_.ProcessName }
  $vistos = @{}
  $lista = foreach ($c in Get-NetTCPConnection -State Listen) {
    $clave = "$($c.LocalPort)|$($c.OwningProcess)"
    if ($vistos[$clave]) { continue }
    $vistos[$clave] = $true
    [ordered]@{
      puerto = [int]$c.LocalPort
      proc = [int]$c.OwningProcess
      nombre = if ($nombres[[int]$c.OwningProcess]) { $nombres[[int]$c.OwningProcess] } else { '?' }
      local = [bool]($c.LocalAddress -in '127.0.0.1', '::1')
    }
  }
  @{ puertos = @($lista | Sort-Object { $_.puerto }) }
}

$sinBrillo = $false
$ssidGuardado = $null
$ssidHora = [DateTime]::MinValue

function Estado {
  # System.Management directo: Get-CimInstance carga un modulo entero para leer un numero
  $brillo = $null
  if (-not $script:sinBrillo) {
    try {
      $buscador = New-Object System.Management.ManagementObjectSearcher 'root\WMI', 'SELECT CurrentBrightness FROM WmiMonitorBrightness'
      foreach ($m in $buscador.Get()) { $brillo = [int]$m['CurrentBrightness']; break }
      $buscador.Dispose()
    } catch {}
    # un monitor externo no deja leer el brillo: no se vuelve a intentar
    if ($null -eq $brillo) { $script:sinBrillo = $true }
  }
  if (([DateTime]::Now - $script:ssidHora).TotalSeconds -gt 15) {
    $script:ssidHora = [DateTime]::Now
    $script:ssidGuardado = $null
    $red = netsh wlan show interfaces | Where-Object { $_ -match '^\s*SSID\s*:' } | Select-Object -First 1
    if ($red) { $script:ssidGuardado = ($red -replace '^\s*SSID\s*:\s*', '').Trim() }
  }
  $ssid = $script:ssidGuardado
  # sin salida de sonido (nada enchufado), el resto de datos tiene que seguir saliendo
  $nivel = $null
  $mudo = $false
  try { $nivel = [math]::Round([Audio]::Volume * 100); $mudo = [Audio]::Mute } catch {}
  # nulo = no hay microfono
  $micro = $null
  try { $micro = [Audio]::Micro } catch {}
  @{
    volumen = $nivel
    mute = $mudo
    micro = $micro
    brillo = $brillo
    wifi = $ssid
  }
}

# Que programas usan ahora mismo el microfono o la camara (lo mismo que ensena Windows en Privacidad)
function EnUso($tipo) {
  $base = "HKCU:\Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\$tipo"
  $claves = @(Get-ChildItem -LiteralPath $base) + @(Get-ChildItem -LiteralPath "$base\NonPackaged")
  foreach ($clave in $claves) {
    if (-not $clave) { continue }
    $inicio = $clave.GetValue('LastUsedTimeStart')
    $fin = $clave.GetValue('LastUsedTimeStop')
    if (-not $inicio -or $null -eq $fin -or $fin -ne 0) { continue }
    $nombre = $clave.PSChildName
    if ($nombre -like '*#*') { $nombre = [System.IO.Path]::GetFileNameWithoutExtension(($nombre -split '#')[-1]) }
    else { $nombre = (($nombre -split '_')[0] -split '\.')[-1] }
    if ($nombre -ne 'Isla') { $nombre }
  }
}

function Trafico {
  $baja = [int64]0
  $sube = [int64]0
  foreach ($r in [System.Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
    if ("$($r.OperationalStatus)" -ne 'Up' -or "$($r.NetworkInterfaceType)" -in 'Loopback', 'Tunnel') { continue }
    if ($r.GetIPProperties().GatewayAddresses.Count -eq 0) { continue }
    $datos = $r.GetIPStatistics()
    $baja += $datos.BytesReceived
    $sube += $datos.BytesSent
  }
  @{ baja = $baja; sube = $sube }
}

# Comprueba cada pieza por separado para poder avisar en Ajustes si algo no arranca
function Salud {
  $audio = $false
  try { $audio = [Audio]::Volume -ge 0 } catch {}
  @{
    volumen = $audio
    ventanas = [bool]('Ventanas' -as [type])
    teclas = [bool]('Teclas' -as [type])
    musica = [bool]$gestor
  }
}

[GC]::Collect()
$contadorGC = 0
while ($true) {
  $linea = [Console]::In.ReadLine()
  if ($null -eq $linea) { break }
  $partes = $linea -split ' ', 3
  $id = $partes[0]
  $comando = $partes[1]
  $valor = if ($partes.Count -gt 2) { $partes[2].Trim() } else { '' }
  $respuesta = $null
  try {
    switch ($comando) {
      'media' { $respuesta = Media }
      'estado' { $respuesta = Estado }
      'puertos' { $respuesta = Puertos }
      'privacidad' { $respuesta = @{ micro = @(EnUso 'microphone' | Select-Object -Unique); camara = @(EnUso 'webcam' | Select-Object -Unique) } }
      'trafico' { $respuesta = Trafico }
      'bateria' { $respuesta = [Energia]::Bateria() }
      'salud' { $respuesta = Salud }
      'notis' { $respuesta = Notificaciones }
      'vigila' { $p = $valor -split ' '; $respuesta = @{ tapa = [Ventanas]::Tapa([int]$p[0], [int]$p[1], [int]$p[2], [int]$p[3], [uint32]$p[4]); completa = [Ventanas]::Completa([uint32]$p[4]) } }
      'matar' { Stop-Process -Id ([int]$valor) -Force -ErrorAction Stop; $respuesta = $true }
      'volumen' { [Audio]::Volume = [float]([int]$valor) / 100; $respuesta = $true }
      'mute' { [Audio]::Mute = -not [Audio]::Mute; $respuesta = [Audio]::Mute }
      'micro' { [Audio]::Micro = -not [Audio]::Micro; $respuesta = [Audio]::Micro }
      'brillo' {
        $metodos = Get-WmiObject -Namespace root/WMI -Class WmiMonitorBrightnessMethods | Select-Object -First 1
        $null = $metodos.WmiSetBrightness(1, [int]$valor)
        $respuesta = $true
      }
      'iconoapp' { $respuesta = IconoApp $valor }
      'foto' { $p = $valor -split '\|'; $respuesta = FotoAviso 0 $p[0] $p[1] '' }
      'control' { $respuesta = Controlar $valor }
      'ubicacion' {
        Add-Type -AssemblyName System.Device
        $vigia = New-Object System.Device.Location.GeoCoordinateWatcher
        $vigia.Start()
        $limite = (Get-Date).AddSeconds(5)
        while ($vigia.Status -ne 'Ready' -and $vigia.Permission -ne 'Denied' -and (Get-Date) -lt $limite) { Start-Sleep -Milliseconds 200 }
        $punto = $vigia.Position.Location
        if (-not $punto.IsUnknown) { $respuesta = @{ lat = $punto.Latitude; lon = $punto.Longitude } }
        $vigia.Stop()
      }
    }
  } catch { $respuesta = $null }
  $json = if ($null -eq $respuesta) { 'null' } else { ConvertTo-Json $respuesta -Compress -Depth 3 }
  [Console]::Out.WriteLine("$id $json")
  [Console]::Out.Flush()
  $contadorGC++
  if ($contadorGC % 60 -eq 0) { [GC]::Collect() }
}
