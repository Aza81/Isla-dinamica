// Pregunta a LRCLIB de verdad. Solo dice cuántas líneas llegan, no la letra.
const { letra } = require('../app/letras')
const canciones = [
  { titulo: 'Bohemian Rhapsody', artista: 'Queen', duracion: 354 },
  { titulo: 'Queen - Bohemian Rhapsody (Official Video)', artista: 'Queen Official', duracion: 354 },
  { titulo: 'Esto no existe zzqx', artista: 'Nadie zzqx', duracion: 100 }
]
;(async () => {
  const n = []
  for (const c of canciones) n.push((await letra(c)).length)
  console.log('líneas:', n.join(', '))
  process.exitCode = n[0] > 20 && n[1] > 20 && n[2] === 0 ? 0 : 1
})().catch(e => {
  console.log('LRCLIB no responde:', e.message)
  process.exitCode = 1
})
