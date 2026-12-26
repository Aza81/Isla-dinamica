const listaRed = document.getElementById('red-lista')
const botonRecargar = document.getElementById('red-recargar')
const avisoRed = document.getElementById('aviso-red')
const conocidos = new Set(JSON.parse(localStorage.getItem('redConocidos') || '[]'))
const nuevos = new Set()
let pestanaRed = 'dispositivos'
let ultimoDisp = 0
let ultimoPuertos = 0
let buscandoRed = false
let avisoRedTimer

const pistas = [
  [/iphone|ipad|android|galaxy|redmi|xiaomi|pixel|oppo|realme|huawei|honor|movil|phone/i, 'movil'],
  [/tv|chromecast|firestick|roku|bravia|webos|tizen|shield/i, 'tele'],
  [/print|epson|canon|brother|laserjet|deskjet/i, 'impresora'],
  [/desktop|laptop|portatil|macbook|imac|^pc|-pc|thinkpad|surface/i, 'ordenador']
]

const protegidos = ['System', 'Idle', 'Registry', 'Memory Compression', 'lsass', 'wininit', 'csrss', 'services', 'smss', 'winlogon', 'svchost', 'dwm', 'fontdrvhost', 'spoolsv']

// la lista de fabricantes ocupa 1 MB: solo se carga la primera vez que se mira la red
let listaFabricantes = null

function cargarFabricantes() {
  if (!listaFabricantes) {
    listaFabricantes = new Promise(resolve => {
      const guion = document.createElement('script')
      guion.src = 'fabricantes.js'
      guion.onload = guion.onerror = resolve
      document.head.append(guion)
    })
  }
  return listaFabricantes
}

function tipoDispositivo(disp, datos) {
  if (disp.ip === datos.puerta) return 'router'
  if (disp.ip === datos.ip) return 'ordenador'
  const pista = pistas.find(([patron]) => patron.test(disp.nombre || ''))
  return pista ? pista[1] : 'chip'
}

function macPrivada(mac) {
  return /^.[26ae]/i.test(mac || '')
}

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta)
  if (clase) el.className = clase
  if (texto != null) el.textContent = texto
  return el
}

function avisarRed(texto) {
  avisoRed.textContent = texto
  avisoRed.classList.add('visible')
  clearTimeout(avisoRedTimer)
  avisoRedTimer = setTimeout(() => avisoRed.classList.remove('visible'), 1900)
}

function filaDispositivo(disp, datos) {
  const tipo = tipoDispositivo(disp, datos)
  const fila = crear('div', 'disp')

  const principal = crear('button', 'disp-main')
  const circulo = crear('span', 'disp-icono ' + tipo)
  circulo.innerHTML = icono(tipo)

  const textos = crear('span', 'texto')
  const marca = typeof fabricante === 'function' ? fabricante(disp.mac) : ''
  let nombre = disp.nombre || marca || T('Dispositivo sin nombre')
  if (tipo === 'router') nombre = disp.nombre ? `Router · ${disp.nombre}` : marca ? `Router · ${marca}` : 'Router'
  const sinNombre = !disp.nombre && !marca && tipo !== 'router'
  textos.append(crear('strong', sinNombre ? 'sin-nombre' : '', nombre))
  const mac = disp.mac ? disp.mac.replace(/-/g, ':') : 'sin MAC'
  textos.append(crear('small', '', `${disp.ip} · ${mac}`))
  principal.append(circulo, textos)

  if (disp.ip === datos.ip) principal.append(crear('em', 'etiqueta tuyo', T('Este PC')))
  else if (nuevos.has(disp.mac)) principal.append(crear('em', 'etiqueta nuevo', T('Nuevo')))
  else if (macPrivada(disp.mac)) principal.append(crear('em', 'etiqueta', 'MAC privada'))

  principal.title = T('Copiar IP')
  principal.addEventListener('click', () => {
    sistema.copiar(disp.ip)
    avisarRed(`${disp.ip} copiada`)
  })
  fila.append(principal)

  if (disp.ip !== datos.ip && disp.ip !== datos.puerta && datos.puerta) {
    const bloquear = crear('button', 'disp-bloquear')
    bloquear.innerHTML = icono('bloquear')
    bloquear.title = T('Bloquear en el router')
    bloquear.addEventListener('click', () => {
      if (disp.mac) sistema.copiar(disp.mac.replace(/-/g, ':'))
      sistema.abrirRouter(datos.puerta)
      avisarRed(disp.mac ? T('MAC copiada · bloquéalo en el router') : T('Abriendo el router...'))
    })
    fila.append(bloquear)
  }
  return fila
}

function filaPuerto(p) {
  const fila = crear('div', 'disp')
  const principal = crear('button', 'disp-main')
  principal.append(crear('span', 'puerto-num', p.puerto))
  const textos = crear('span', 'texto')
  const falta = p.nombre === '?' || !p.nombre
  textos.append(crear('strong', falta ? 'sin-nombre' : '', falta ? T('Proceso ') + p.proc : p.nombre))
  textos.append(crear('small', '', T`PID ${p.proc} · ${p.local ? T('solo local') : T('abierto a la red')}`))
  principal.append(textos)
  if (!p.local) principal.append(crear('em', 'etiqueta roja', T('Red')))
  principal.title = T('Copiar el puerto')
  principal.addEventListener('click', () => {
    sistema.copiar(p.puerto)
    avisarRed(T`Puerto ${p.puerto} copiado`)
  })
  fila.append(principal)

  if (!protegidos.includes(p.nombre)) {
    let armado = false
    const cerrar = crear('button', 'disp-bloquear')
    cerrar.innerHTML = icono('cerrar')
    cerrar.title = T('Cerrar el proceso')
    cerrar.addEventListener('click', () => {
      if (!armado) {
        armado = true
        cerrar.classList.add('armado')
        avisarRed(T`Pulsa otra vez para cerrar ${falta ? T('el proceso') : p.nombre}`)
        setTimeout(() => { armado = false; cerrar.classList.remove('armado') }, 2500)
        return
      }
      sistema.matar(p.proc).then(ok => {
        avisarRed(ok ? T`${falta ? T('Proceso') : p.nombre} cerrado` : T('No se pudo cerrar'))
        if (ok) cargarPuertos(true)
      })
    })
    fila.append(cerrar)
  }
  return fila
}

function pintarRed(datos) {
  listaRed.replaceChildren()
  document.getElementById('red-cuenta').textContent = ''
  if (!datos || datos.error) {
    document.getElementById('red-titulo').textContent = T('Red local')
    document.getElementById('red-sub').textContent = T('No estás conectado a ninguna red')
    listaRed.append(crear('p', 'red-vacia', T('Conéctate a una red para ver sus dispositivos')))
    return
  }
  const dispositivos = (Array.isArray(datos.dispositivos) ? datos.dispositivos : [datos.dispositivos]).filter(Boolean)
  const ultimo = ip => Number(ip.split('.').pop())
  dispositivos.sort((a, b) => (b.ip === datos.puerta) - (a.ip === datos.puerta) || ultimo(a.ip) - ultimo(b.ip))

  if (conocidos.size) dispositivos.forEach(d => d.mac && !conocidos.has(d.mac) && d.ip !== datos.ip && nuevos.add(d.mac))
  dispositivos.forEach(d => d.mac && conocidos.add(d.mac))
  localStorage.setItem('redConocidos', JSON.stringify([...conocidos]))

  document.getElementById('red-sub').textContent = T`${datos.base}.0/${datos.prefijo} · tu IP ${datos.ip}`
  document.getElementById('red-cuenta').textContent = `${dispositivos.length} ${dispositivos.length === 1 ? 'equipo' : 'equipos'}`
  dispositivos.forEach((disp, i) => {
    const fila = filaDispositivo(disp, datos)
    fila.style.setProperty('--i', i)
    listaRed.append(fila)
  })
}

function pintarPuertos(datos) {
  listaRed.replaceChildren()
  const puertos = datos && datos.puertos ? (Array.isArray(datos.puertos) ? datos.puertos : [datos.puertos]) : []
  document.getElementById('red-titulo').textContent = T('Puertos a la escucha')
  const red = puertos.filter(p => !p.local).length
  document.getElementById('red-sub').textContent = T`${puertos.length} en uso · ${red} abiertos a la red`
  document.getElementById('red-cuenta').textContent = ''
  if (!puertos.length) {
    listaRed.append(crear('p', 'red-vacia', T('No hay puertos a la escucha')))
    return
  }
  puertos.forEach((p, i) => {
    const fila = filaPuerto(p)
    fila.style.setProperty('--i', i)
    listaRed.append(fila)
  })
}

function pintarBuscando(texto) {
  listaRed.replaceChildren()
  const espera = crear('div', 'red-buscando')
  espera.append(crear('span', 'radar'), crear('p', '', texto))
  listaRed.append(espera)
}

async function cargarDispositivos(forzar) {
  if (buscandoRed || (!forzar && Date.now() - ultimoDisp < 60000)) return
  buscandoRed = true
  botonRecargar.classList.add('girando')
  if (!ultimoDisp || forzar) pintarBuscando(T('Buscando dispositivos en tu red...'))
  const [datos, estadoRed] = await Promise.all([sistema.red(), sistema.estado(), cargarFabricantes()])
  if (pestanaRed === 'dispositivos') {
    document.getElementById('red-titulo').textContent = (estadoRed && estadoRed.wifi) || T('Red local')
    pintarRed(datos)
  }
  ultimoDisp = Date.now()
  buscandoRed = false
  botonRecargar.classList.remove('girando')
}

async function cargarPuertos(forzar) {
  if (buscandoRed || (!forzar && Date.now() - ultimoPuertos < 8000)) return
  buscandoRed = true
  botonRecargar.classList.add('girando')
  if (!ultimoPuertos || forzar) pintarBuscando(T('Mirando los puertos abiertos...'))
  const datos = await sistema.puertos()
  if (pestanaRed === 'puertos') pintarPuertos(datos)
  ultimoPuertos = Date.now()
  buscandoRed = false
  botonRecargar.classList.remove('girando')
}

function cargarRed(forzar) {
  return pestanaRed === 'puertos' ? cargarPuertos(forzar) : cargarDispositivos(forzar)
}

todos('[data-tab]').forEach(boton => boton.addEventListener('click', () => {
  if (pestanaRed === boton.dataset.tab || buscandoRed) return
  pestanaRed = boton.dataset.tab
  todos('[data-tab]').forEach(b => b.classList.toggle('activa', b === boton))
  listaRed.replaceChildren()
  cargarRed()
}))

botonRecargar.addEventListener('click', () => cargarRed(true))
