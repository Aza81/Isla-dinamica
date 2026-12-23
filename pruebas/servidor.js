// Sirve una carpeta en este PC, para probar las actualizaciones. Entiende descargas por trozos.
const http = require('http')
const fs = require('fs')
const path = require('path')
const [carpeta, puerto] = process.argv.slice(2)
http.createServer((q, r) => {
  const archivo = path.join(carpeta, path.basename(decodeURIComponent(q.url.split('?')[0])))
  if (!fs.existsSync(archivo) || !fs.statSync(archivo).isFile()) return r.writeHead(404).end()
  const total = fs.statSync(archivo).size
  const trozo = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '')
  if (!trozo) {
    r.writeHead(200, { 'content-length': total })
    return fs.createReadStream(archivo).pipe(r)
  }
  const desde = Number(trozo[1])
  const hasta = Math.min(Number(trozo[2] || total - 1), total - 1)
  r.writeHead(206, { 'content-length': hasta - desde + 1, 'content-range': `bytes ${desde}-${hasta}/${total}` })
  fs.createReadStream(archivo, { start: desde, end: hasta }).pipe(r)
}).listen(Number(puerto), '127.0.0.1')
