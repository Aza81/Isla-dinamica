// Letra sincronizada, de LRCLIB (abierta y sin cuenta). Solo se envían título, artista y duración.
const API = 'https://lrclib.net/api/'
const CABECERAS = { 'User-Agent': 'Isla (https://github.com/Aza81/Isla-dinamica)' }
const guardadas = new Map()

const RUIDO = /\b(official|oficial|video|v[ií]deo|audio|lyrics?|letra|visuali[sz]er|remaster(ed|izado)?|hd|hq|4k|mv|m\/v|feat\.?|ft\.?|prod\.?|con letra)\b/i

function limpiar(titulo) {
  return String(titulo || '')
    .replace(/\s*[([{]([^)\]}]*)[)\]}]/g, (todo, dentro) => RUIDO.test(dentro) ? '' : todo)
    .replace(/\s+[-|·]\s+(?:official|oficial|remaster|\d{4} remaster|audio|video|lyrics?).*$/i, '')
    .replace(/\s+(ft|feat)\.?\s.*$/i, '')
    .trim()
}

const limpiarArtista = artista => String(artista || '').replace(/\s+-\s+Topic$/i, '').replace(/VEVO$/i, '').trim()

// [mm:ss.xx] texto. Una línea puede llevar varias marcas.
function leerLrc(texto) {
  const lineas = []
  for (const fila of String(texto || '').split(/\r?\n/)) {
    const marcas = [...fila.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)]
    if (!marcas.length) continue
    const frase = fila.replace(/\[[^\]]*\]/g, '').replace(/<\d+:[\d.]+>/g, '').trim()
    marcas.forEach(m => lineas.push({ t: Number(m[1]) * 60 + Number(m[2].replace(':', '.')), frase }))
  }
  return lineas.sort((a, b) => a.t - b.t).slice(0, 400)
}

async function pedir(ruta, datos) {
  const r = await fetch(API + ruta + '?' + new URLSearchParams(datos), { headers: CABECERAS, signal: AbortSignal.timeout(12000) })
  if (r.status === 404) return null
  if (!r.ok) throw new Error('lrclib ' + r.status)
  return r.json()
}

// con más de 4 s de diferencia es otra versión y la letra iría descolocada
function elegir(lista, duracion) {
  return (Array.isArray(lista) ? lista : [])
    .filter(x => x && x.syncedLyrics && (!duracion || Math.abs(x.duration - duracion) <= 4))
    .sort((a, b) => duracion ? Math.abs(a.duration - duracion) - Math.abs(b.duration - duracion) : 0)[0]
}

async function buscar(titulo, artista, duracion) {
  const intentos = []
  const t = limpiar(titulo)
  const a = limpiarArtista(artista)
  // en YouTube el título suele ser "Artista - Canción" y el artista, el canal
  const partes = t.split(/\s+[-–—]\s+/)
  if (partes.length === 2) intentos.push([partes[1], partes[0]])
  if (a) intentos.push([t, a])
  if (a && duracion) {
    const exacta = await pedir('get', { track_name: t, artist_name: a, duration: Math.round(duracion) })
    if (exacta && exacta.syncedLyrics) return leerLrc(exacta.syncedLyrics)
  }
  for (const [cancion, quien] of intentos) {
    const mejor = elegir(await pedir('search', { track_name: cancion, artist_name: quien }), duracion)
    if (mejor) return leerLrc(mejor.syncedLyrics)
  }
  return []
}

async function letra({ titulo, artista, duracion }) {
  if (!titulo) return []
  const clave = `${titulo}|${artista}|${Math.round(duracion || 0)}`
  if (guardadas.has(clave)) return guardadas.get(clave)
  const lineas = await buscar(titulo, artista, Number(duracion) || 0)
  guardadas.set(clave, lineas)
  if (guardadas.size > 20) guardadas.delete(guardadas.keys().next().value)
  return lineas
}

module.exports = { letra, leerLrc, limpiar }
