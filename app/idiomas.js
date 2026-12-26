// Los textos se escriben en español en el código, con T('...') o T`...`, y aquí está cada uno en inglés.
// Los huecos son {0}, {1}... en el orden en que aparecen. Para otro idioma, basta otra lista como EN.
const EN = {
  // panel
  'Buscando...': 'Searching...', 'Cámara': 'Camera', 'Abrir · mini con Ctrl+Ç': 'Open · mini with Ctrl+/', 'Ajustes': 'Settings',
  'Música': 'Music', 'Nada sonando': 'Nothing playing', 'Silencio': 'Mute', 'Silenciar el micrófono del PC': 'Mute the PC microphone',
  'Activar el micrófono del PC': 'Unmute the PC microphone', 'No hay micrófono': 'No microphone', 'No dejar que el PC se duerma': 'Keep the PC awake',
  'No molestar durante 1 hora': 'Do not disturb for 1 hour', 'No molestar hasta las {0}': 'Do not disturb until {0}', 'Temporizador': 'Timer',
  'Recorte': 'Snip', 'Archivos': 'Files', 'Calculadora': 'Calculator', 'Configuración': 'Windows settings', 'Bloquear': 'Lock',
  'Cerrar la isla': 'Close the island', 'Volumen': 'Volume', 'Brillo': 'Brightness', 'Desconectado': 'Disconnected',
  'No suena nada ahora mismo': 'Nothing is playing right now',
  // tiempo
  'Cargando...': 'Loading...', 'Escribe tu ciudad y pulsa Enter': 'Type your city and press Enter', 'No la encuentro, prueba otra': 'Not found, try another one',
  '¿De qué ciudad quieres el tiempo?': 'Which city do you want the weather for?', 'Sin conexión': 'No connection', 'Mi ubicación': 'My location',
  'Despejado': 'Clear', 'Poco nuboso': 'Partly cloudy', 'Nublado': 'Cloudy', 'Niebla': 'Fog', 'Llovizna': 'Drizzle', 'Lluvia': 'Rain', 'Nieve': 'Snow', 'Tormenta': 'Storm',
  'Sensación {0} · {1}% hum. · {2} {3}': 'Feels like {0} · {1}% hum. · {2} {3}', 'Máx ': 'High ', 'Mín ': 'Low ', 'Ahora': 'Now', 'Hoy': 'Today',
  // calendario
  'Nota, o «17:30 dentista» para que te avise': 'Note, or “17:30 dentist”', 'Marcar cuenta atrás para este día': 'Count down to this day',
  '¡hoy!': 'today!', 'mañana': 'tomorrow', 'faltan {0} días': '{0} days to go', 'Cuenta atrás': 'Countdown',
  'Recordatorio': 'Reminder', 'Es la hora · {0}': 'It’s time · {0}', 'Dentro de {0} min · {1}': 'In {0} min · {1}',
  // red
  'Red local': 'Local network', 'Volver a buscar': 'Search again', 'Dispositivos': 'Devices', 'Puertos': 'Ports', 'Dispositivo sin nombre': 'Unnamed device',
  'Este PC': 'This PC', 'Nuevo': 'New', 'Copiar IP': 'Copy IP', 'Bloquear en el router': 'Block in the router', 'MAC copiada · bloquéalo en el router': 'MAC copied · block it in the router',
  'Abriendo el router...': 'Opening the router...', 'Proceso ': 'Process ', 'PID {0} · {1}': 'PID {0} · {1}', 'solo local': 'local only', 'abierto a la red': 'open to the network', 'Red': 'Net',
  'Copiar el puerto': 'Copy the port', 'Puerto {0} copiado': 'Port {0} copied', 'Cerrar el proceso': 'End the process', 'Pulsa otra vez para cerrar {0}': 'Press again to end {0}', 'el proceso': 'the process',
  '{0} cerrado': '{0} ended', 'Proceso': 'Process', 'No se pudo cerrar': 'Could not end it', 'No estás conectado a ninguna red': 'You are not connected to any network',
  'Conéctate a una red para ver sus dispositivos': 'Connect to a network to see its devices', '{0}.0/{1} · tu IP {2}': '{0}.0/{1} · your IP {2}', 'Puertos a la escucha': 'Listening ports',
  '{0} en uso · {1} abiertos a la red': '{0} in use · {1} open to the network', 'No hay puertos a la escucha': 'No listening ports', 'Buscando dispositivos en tu red...': 'Looking for devices on your network...', 'Mirando los puertos abiertos...': 'Checking open ports...',
  // ajustes
  'Forma en reposo': 'Resting shape', 'Píldora': 'Pill', 'Fija, se abre con clic': 'Fixed, opens on click', 'Círculo': 'Circle', 'Se estira al pasar': 'Stretches on hover', 'Flotante, con la hora': 'Floating, with the time',
  'Dibujo de la isla': 'Island artwork', 'Emoji del estilo iPhone': 'iPhone style emoji', 'Sin emoji': 'No emoji', 'Color de acento': 'Accent colour', 'Tu color': 'Your colour', 'Color de la isla': 'Island colour', 'Tamaño': 'Size', 'Transparencia': 'Transparency',
  'Con una ventana encima': 'When a window is in the way', 'Se recoge': 'Tuck away', 'Se esconde': 'Hide', 'Se queda': 'Stay',
  'Deja solo una línea. Para bajarla, deja el ratón en el borde de arriba': 'Leaves just a line. To bring it down, rest the mouse on the top edge', 'Desaparece y vuelve al quedar libre su sitio': 'Disappears and comes back when its spot is free', 'Siempre a la vista, por delante de todo': 'Always visible, on top of everything',
  'Brillo de color con la música': 'Colour glow with music', 'Fondo con la carátula': 'Album art background', 'Letra de la canción': 'Song lyrics', 'Busca en lrclib.net por título y artista': 'Searches lrclib.net by title and artist', 'Letra también con la isla cerrada': 'Lyrics on the closed island too',
  'Borde de color en la isla': 'Coloured border', 'Modo juego': 'Game mode', 'Se esconde y casi se para con algo a pantalla completa': 'Hides and almost stops when something is full screen', 'Notificaciones de Windows': 'Windows notifications', 'Ocultar los avisos de Windows': 'Hide Windows pop-ups',
  'Solo mientras la isla se ve; si está tapada, salen los de Windows': 'Only while the island is visible; if it’s covered, Windows shows them', 'Sin avisos si hay una ventana encima': 'No alerts when a window is in the way', 'Si una ventana tapa la isla, avisa Windows': 'If a window covers the island, Windows alerts you',
  'Avisos de batería y carga': 'Battery and charging alerts', 'Recordatorios del calendario': 'Calendar reminders', '10 minutos antes y a la hora de tus notas con hora': '10 minutes before and at the time of your timed notes', 'Punto de micrófono y cámara': 'Microphone and camera dot', 'Naranja: micrófono · Verde: cámara': 'Orange: microphone · Green: camera',
  'Copiar respuestas de la IA': 'Copy AI replies', 'Copia el texto de los avisos de las apps de Claude y ChatGPT': 'Copies the text of notifications from the Claude and ChatGPT apps', 'Historial del portapapeles': 'Clipboard history', 'Sin conectar': 'Not connected', 'Actualizar sola': 'Update automatically', 'Ver la presentación': 'Watch the welcome tour', 'Iniciar con Windows': 'Start with Windows', 'Idioma': 'Language',
  'Ctrl + 0 abre y cierra la isla · Ctrl + Ç cámara mini · Clic derecho para volver': 'Ctrl + 0 opens and closes the island · Ctrl + / mini camera · Right-click to go back',
  'el volumen': 'volume', 'detectar ventanas': 'window detection', 'las teclas de música': 'media keys', 'la música': 'music', 'el ayudante de Windows': 'the Windows helper', 'No funciona en este PC: ': 'Not working on this PC: ',
  'Azul': 'Blue', 'Verde': 'Green', 'Naranja': 'Orange', 'Rojo': 'Red', 'Rosa': 'Pink', 'Morado': 'Purple', 'Cielo': 'Sky', 'Blanco': 'White', 'Negro': 'Black', 'Grafito': 'Graphite', 'Noche': 'Night', 'Bosque': 'Forest', 'Ciruela': 'Plum', 'Vino': 'Wine',
  'Reloj': 'Clock', 'Planeta': 'Planet', 'Luna': 'Moon', 'Atardecer': 'Sunset', 'Flor': 'Flower', 'Galaxia': 'Galaxy', 'Mar': 'Sea',
  // temporizador
  'Cronómetro': 'Stopwatch', 'Empezar o pausar': 'Start or pause', 'Parar': 'Stop', 'Marcar vuelta': 'Lap', 'Concentración': 'Focus', 'Descanso': 'Break', 'Descanso largo': 'Long break',
  'Tiempo cumplido': 'Time’s up', 'Han pasado {0}': '{0} have passed', 'Toca descansar': 'Time for a break', 'A concentrarse': 'Time to focus', '{0} minutos · ronda {1}': '{0} minutes · round {1}', '{0} · ronda {1}': '{0} · round {1}',
  '25 min de trabajo, 5 de descanso': '25 min work, 5 min break', 'En marcha': 'Running', 'En pausa': 'Paused', 'Al empezar se para el otro': 'Starting stops the other one', 'Listo': 'Ready', 'Vuelta {0}': 'Lap {0}',
  // tu PC
  'Procesador': 'Processor', 'Memoria': 'Memory', 'Disco': 'Disk', 'Bajada': 'Download', 'Subida': 'Upload', 'Encendido desde hace ': 'Up for ', '{0} días': '{0} days', 'en uso': 'in use', '{0} de {1} GB': '{0} of {1} GB', '{0} GB libres': '{0} GB free',
  // avisos
  'Notificación': 'Notification', 'Windows no deja leerlas: Configuración > Privacidad > Notificaciones': 'Windows won’t allow it: Settings > Privacy > Notifications', 'Copiado al portapapeles · ': 'Copied to clipboard · ',
  'Cargando': 'Charging', 'Completa en {0}': 'Full in {0}', 'Conectado a la corriente': 'Plugged in', 'Te quedan unas {0}': 'About {0} left', 'Funcionando con batería': 'Running on battery', 'Batería muy baja': 'Very low battery', 'Batería baja': 'Low battery', 'Conecta el cargador': 'Plug in the charger', 'Batería completa': 'Battery full', 'Ya puedes desenchufar': 'You can unplug it',
  'Cámara: {0}': 'Camera: {0}', 'Micrófono: {0}': 'Microphone: {0}',
  // portapapeles y bandeja
  'Portapapeles': 'Clipboard', 'Lo último que has copiado': 'Your latest copies', 'Borrar historial': 'Clear history', 'ahora mismo': 'just now', 'hace {0} min': '{0} min ago', 'hace {0} h': '{0} h ago', 'hace más de un día': 'over a day ago', 'Copiado, ya puedes pegarlo': 'Copied, ready to paste', 'Historial desactivado en Ajustes': 'History is off in Settings',
  'Actívalo en Ajustes para guardar lo que copies': 'Turn it on in Settings to keep what you copy', '{0} {1} · clic para volver a copiar': '{0} {1} · click to copy again', 'texto copiado': 'copied text', 'textos copiados': 'copied texts', 'Todavía no has copiado nada': 'You haven’t copied anything yet', 'Historial borrado': 'History cleared',
  'Bandeja': 'Tray', 'Añadir archivos': 'Add files', 'Vaciar la bandeja (no borra los archivos)': 'Empty the tray (files are not deleted)', '{0}\nDoble clic para abrir, arrastra para sacarlo': '{0}\nDouble-click to open, drag to take it out', 'Quitar de la bandeja': 'Remove from tray', 'Carpeta': 'Folder', '{0} {1} · arrástralos a donde quieras': '{0} {1} · drag them anywhere', 'archivo': 'file', 'archivos': 'files',
  'Un sitio para dejar archivos a mano': 'A place to keep files at hand', 'Suelta aquí archivos o carpetas': 'Drop files or folders here', 'Añadir a la bandeja': 'Add to tray',
  // cámara
  'Ver fotos': 'View photos', 'Cámara mini flotante (Ctrl+Ç)': 'Floating mini camera (Ctrl+/)', 'Hacer foto': 'Take photo', 'Cerrar cámara': 'Close camera', 'Hacer grande': 'Enlarge', 'Cerrar (Ctrl+Ç)': 'Close (Ctrl+/)', 'No se ha podido abrir la cámara': 'Could not open the camera', 'Guardada en Imágenes › Isla': 'Saved to Pictures › Isla',
  // Discord
  'Crea una aplicación gratis en Discord, con el nombre que quieras.': 'Create a free application on Discord, with any name you like.', 'Abrir': 'Open', 'En «OAuth2» activa «Public Client», añade esta dirección en «Redirects» y guarda.': 'In “OAuth2”, turn on “Public Client”, add this address under “Redirects” and save.', 'Copiar': 'Copy', 'Copia su «Application ID» y pégalo aquí.': 'Copy its “Application ID” and paste it here.', 'Conectar': 'Connect',
  'Silenciarte en Discord': 'Mute yourself on Discord', 'Dejar de oír': 'Deafen', 'Salir de la llamada': 'Leave the call', 'Desconectar Isla de Discord': 'Disconnect Isla from Discord', 'Quién habla, llamadas y silenciarte desde aquí': 'Who’s talking, calls and muting from here', 'Conectado': 'Connected', 'Discord está cerrado': 'Discord is closed',
  'Acepta el permiso en la ventana de Discord': 'Accept the request in the Discord window', 'Se hace una sola vez': 'You only do this once', 'Solo estás tú': 'Just you', '{0} personas': '{0} people', 'Esperando…': 'Waiting…', 'Discord conectado': 'Discord connected', 'Entra en un canal de voz y pruébalo': 'Join a voice channel and try it', 'No estás en ningún canal de voz': 'You’re not in a voice channel',
  'Abre Discord y se conecta solo': 'Open Discord and it connects by itself', 'Tú': 'You', 'Llamada de Discord': 'Discord call', 'Te está llamando · pulsa para abrir': 'Is calling you · click to open', 'Copiado': 'Copied',
  'sin conexión': 'no connection', 'Discord no contesta': 'Discord is not responding', 'Discord se ha cerrado': 'Discord has closed', 'Ese Application ID no existe': 'That Application ID does not exist', 'Discord ha cortado la conexión': 'Discord closed the connection', 'Alguien': 'Someone', 'Activa «Public Client» en OAuth2, o pega aquí el Client Secret': 'Turn on “Public Client” in OAuth2, or paste the Client Secret here',
  'No has dado permiso en Discord': 'You didn’t allow it on Discord', 'El Application ID son solo números (unos 18 o 19)': 'The Application ID is only digits (18 or 19)', 'Abre Discord en este PC y vuelve a intentarlo': 'Open Discord on this PC and try again', 'Llamada': 'Call',
  // versión
  'Buscando…': 'Checking…', 'Bajando la {0} · {1} %': 'Downloading {0} · {1}%', 'La {0} está lista. Se pone sola al cerrar Isla': '{0} is ready. It installs when you close Isla', 'Reiniciar': 'Restart', 'Hay una versión nueva, la {0}': 'There is a new version, {0}', 'Descargar': 'Download', 'Tienes la última versión': 'You have the latest version', 'Buscar': 'Check', 'No se ha podido comprobar': 'Could not check', 'Reintentar': 'Retry',
  'Isla {0} {1}': 'Isla {0} {1}', 'está lista': 'is ready', 'ya ha salido': 'is out', 'Pulsa para reiniciar, o se pone sola al cerrar': 'Click to restart, or it installs when you close', 'Pulsa para descargarla': 'Click to download it', 'Ahora en español y en inglés': 'Now in English and Spanish',
  // menú de la bandeja de Windows
  'Mostrar isla': 'Show island', 'Modo ahorro de memoria (reinicia Isla)': 'Memory saver (restarts Isla)', 'Cámara mini ({0})': 'Mini camera ({0})', 'Abrir carpeta de fotos': 'Open photos folder', 'Salir': 'Quit',
  // presentación
  'Hola': 'Hello', '24 dic': 'Dec 24', 'Completa en 48 min': 'Full in 48 min', 'Atrás': 'Back', 'Saltar': 'Skip', 'Empezar': 'Start', 'Siguiente': 'Next', 'Estrenar la isla': 'Start using Isla',
  '<p>Esta es tu isla. Vamos a dejarla a tu gusto.</p>': '<p>This is your island. Let’s make it yours.</p>', 'Elige su forma': 'Pick a shape', 'Mírala arriba: así se abre y así suena la música.': 'Watch it above: this is how it opens and plays music.', 'Pegada al borde. Se abre con un clic': 'At the edge. Opens on click', 'Muy pequeña. Se estira al acercarte': 'Tiny. Stretches as you get close', 'Flotando, como en el móvil': 'Floating, like on the phone',
  'Ponle tu color': 'Give it your colour', 'Todo cambia al momento.': 'Everything changes instantly.', '¿Qué quieres que haga?': 'What should it do?', 'Pasa por encima para verlo. Lo que apagues se puede encender luego.': 'Hover to see each one. You can turn them back on later.', 'Letra': 'Lyrics', 'Lo que suena, línea a línea': 'What’s playing, line by line', 'Avisos con foto': 'Photo alerts', 'En la isla, no en Windows': 'Right on the island', 'Batería': 'Battery', 'Al cargar o si se acaba': 'When charging or low',
  'Recordatorios': 'Reminders', 'De las notas con hora': 'From your timed notes', 'Micro y cámara': 'Mic and camera', 'Un punto si alguien los usa': 'A dot when they’re in use', 'No estorba mientras juegas': 'Out of your way in games', '¿Y cuando abras una ventana?': 'And when you open a window?', 'La isla vive arriba del todo, donde están las pestañas.': 'The island lives at the very top, right where tabs are.',
  'Queda una línea. Baja si paras el ratón arriba': 'Leaves a line. Rest the mouse on top to bring it down', 'Desaparece hasta que quede sitio': 'Disappears until there’s room', 'Siempre a la vista, por delante': 'Always visible, on top', 'Abrir Isla al encender el PC': 'Open Isla when the PC starts', 'Para que esté siempre ahí': 'So it’s always there', 'Lista para estrenar': 'Ready to go', 'Tres trucos y es toda tuya.': 'Three tricks and it’s all yours.',
  '<div class="trucos"><div><kbd>Ctrl 0</kbd>La abre y la cierra</div><div><kbd>Clic derecho</kbd>Ajustes</div><div><kbd>Rueda</kbd>Volumen</div></div>': '<div class="trucos"><div><kbd>Ctrl 0</kbd>Opens and closes it</div><div><kbd>Right-click</kbd>Settings</div><div><kbd>Wheel</kbd>Volume</div></div>',
  'Y la isla canta contigo': 'And the island sings along', 'línea a línea, a su tiempo': 'line by line, right on time', 'WhatsApp · ¿Quedamos a las ocho?': 'WhatsApp · Shall we meet at eight?', 'Dentista': 'Dentist', 'Dentro de 10 min · 17:30': 'In 10 min · 17:30', 'Discord · Te está llamando': 'Discord · Is calling you', 'WhatsApp · ¡Qué chula te ha quedado!': 'WhatsApp · That looks great!'
}

const IDIOMAS = { es: 'Español', en: 'English' }
let idioma = 'es'
const fijarIdioma = nuevo => idioma = IDIOMAS[nuevo] ? nuevo : 'en'
const deIdioma = lengua => /^(es|ca|gl|eu)\b/i.test(lengua || '') ? 'es' : 'en'
const region = () => idioma === 'es' ? 'es-ES' : 'en-GB'

// T('texto') o T`texto con ${huecos}`
function T(texto, ...huecos) {
  const clave = Array.isArray(texto) ? texto.reduce((a, trozo, i) => a + `{${i - 1}}` + trozo) : texto
  const dicho = idioma === 'en' && EN[clave] !== undefined ? EN[clave] : clave
  return huecos.length ? dicho.replace(/\{(\d+)\}/g, (_, i) => huecos[i]) : dicho
}

// los textos fijos de una página
function traducirPagina(raiz = document.body) {
  if (idioma === 'es') return
  document.documentElement.lang = idioma
  const nodos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT)
  while (nodos.nextNode()) {
    const nodo = nodos.currentNode
    const texto = nodo.data.trim()
    if (texto && EN[texto] !== undefined && nodo.parentElement.tagName !== 'SCRIPT') nodo.data = nodo.data.replace(texto, () => EN[texto])
  }
  raiz.querySelectorAll('[title], [placeholder], [aria-label]').forEach(el => ['title', 'placeholder', 'aria-label'].forEach(a => {
    const texto = el.getAttribute(a)
    if (EN[texto] !== undefined) el.setAttribute(a, EN[texto])
  }))
}

if (typeof module === 'object' && module.exports) module.exports = { T, EN, IDIOMAS, fijarIdioma, deIdioma, region, actual: () => idioma }
else {
  fijarIdioma(sistema.idioma)
  traducirPagina()
}
