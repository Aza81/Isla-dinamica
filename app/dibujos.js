const estrellas = puntos => puntos.map(([x, y, r, o]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${o}"/>`).join('')

function flor(cx, cy, k, s) {
  let petalos = ''
  for (let i = 0; i < 5; i++) {
    petalos += `<ellipse cx="${cx}" cy="${cy - 19 * k}" rx="${12 * k}" ry="${20 * k}" fill="url(#fa${s})" opacity=".85" transform="rotate(${i * 72} ${cx} ${cy})"/>`
  }
  return `${petalos}<circle cx="${cx}" cy="${cy}" r="${6 * k}" fill="#fff" opacity=".9"/>`
}

function ola(y, alto, color) {
  let d = `M0 ${y} Q7.5 ${y - alto} 15 ${y}`
  for (let x = 30; x <= 240; x += 15) d += ` T${x} ${y}`
  return `<path d="${d} V32 H0 Z" fill="${color}"/>`
}

const degradadoFlor = s => `<radialGradient id="fa${s}" cx="50%" cy="100%" r="100%"><stop offset="0" stop-color="#a5f0ff"/><stop offset=".55" stop-color="#5b6cff"/><stop offset="1" stop-color="#8a3ffc"/></radialGradient>`
const degradadoPlaneta = s => `<radialGradient id="pa${s}" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe0b2"/><stop offset=".5" stop-color="#ff8a65"/><stop offset="1" stop-color="#7b1fa2"/></radialGradient>`
const degradadoSol = s => `<linearGradient id="ab${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe259"/><stop offset="1" stop-color="#ff7a59"/></linearGradient>`

const dibujos = {
  reloj: {
    nombre: T('Reloj'),
    svg: () => {
      let marcas = ''
      for (let i = 0; i < 4; i++) {
        marcas += `<line class="marca" x1="50" y1="9" x2="50" y2="18" transform="rotate(${i * 90} 50 50)"/>`
      }
      return `${marcas}
        <line class="aguja-h" x1="50" y1="50" x2="50" y2="29"/>
        <line class="aguja-m" x1="50" y1="50" x2="50" y2="15"/>
        <line class="aguja-s" x1="50" y1="60" x2="50" y2="12"/>
        <circle class="eje" cx="50" cy="50" r="5.5"/>
        <circle class="eje-s" cx="50" cy="50" r="2.5"/>`
    }
  },

  planeta: {
    nombre: T('Planeta'),
    svg: s => `<defs>
        ${degradadoPlaneta(s)}
        <linearGradient id="pb${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1033"/><stop offset="1" stop-color="#2a1650"/></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#pb${s})"/>
      ${estrellas([[20, 22, 1.8, .9], [80, 18, 1.3, .6], [85, 78, 1.6, .7], [16, 76, 1.2, .5], [62, 88, 1, .5]])}
      <g transform="rotate(-18 50 52)">
        <ellipse cx="50" cy="52" rx="38" ry="9" fill="none" stroke="#ffcc80" stroke-width="3.5" opacity=".45"/>
        <circle cx="50" cy="52" r="21" fill="url(#pa${s})"/>
        <path d="M12 52 A38 9 0 0 0 88 52" fill="none" stroke="#ffcc80" stroke-width="3.5"/>
      </g>`,
    ancho: s => `<defs>
        ${degradadoPlaneta(s)}
        <linearGradient id="pb${s}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1650"/><stop offset=".5" stop-color="#0d1033"/><stop offset="1" stop-color="#241552"/></linearGradient>
      </defs>
      <rect width="240" height="32" fill="url(#pb${s})"/>
      ${estrellas([[48, 6, .8, .8], [86, 25, .6, .6], [150, 5, .7, .7], [168, 26, .6, .6], [198, 22, .8, .8], [112, 28, .5, .5], [132, 7, .5, .6], [40, 22, .5, .5], [214, 9, .6, .6], [100, 4, .6, .5]])}
      <g transform="rotate(-15 64 16)">
        <ellipse cx="64" cy="16" rx="17" ry="4" fill="none" stroke="#ffcc80" stroke-width="1.6" opacity=".45"/>
        <circle cx="64" cy="16" r="9" fill="url(#pa${s})"/>
        <path d="M47 16 A17 4 0 0 0 81 16" fill="none" stroke="#ffcc80" stroke-width="1.6"/>
      </g>
      <circle cx="184" cy="12" r="3.2" fill="#c9b8ff" opacity=".85"/>`
  },

  luna: {
    nombre: T('Luna'),
    svg: s => `<defs>
        <linearGradient id="la${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a3f"/><stop offset="1" stop-color="#3b4f9a"/></linearGradient>
        <mask id="lm${s}"><rect width="100" height="100" fill="#fff"/><circle cx="64" cy="38" r="19" fill="#000"/></mask>
      </defs>
      <rect width="100" height="100" fill="url(#la${s})"/>
      <circle cx="48" cy="52" r="31" fill="#fff7d6" opacity=".07"/>
      <circle cx="48" cy="52" r="23" fill="#fff3c4" mask="url(#lm${s})"/>
      <path d="M76 60 L78 66 L84 68 L78 70 L76 76 L74 70 L68 68 L74 66 Z" fill="#fff"/>
      <path d="M26 16 L27.3 20.7 L32 22 L27.3 23.3 L26 28 L24.7 23.3 L20 22 L24.7 20.7 Z" fill="#fff" opacity=".8"/>
      ${estrellas([[84, 30, 1.3, .7], [60, 86, 1.1, .5], [14, 50, 1, .5]])}`,
    ancho: s => `<defs>
        <linearGradient id="la${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a3f"/><stop offset="1" stop-color="#2f4488"/></linearGradient>
        <mask id="lm${s}"><rect width="240" height="32" fill="#fff"/><circle cx="70" cy="11" r="8.5" fill="#000"/></mask>
      </defs>
      <rect width="240" height="32" fill="url(#la${s})"/>
      <circle cx="64" cy="16" r="14" fill="#fff7d6" opacity=".07"/>
      <circle cx="64" cy="16" r="10" fill="#fff3c4" mask="url(#lm${s})"/>
      <path d="M178 5 L179 9 L183 10 L179 11 L178 15 L177 11 L173 10 L177 9 Z" fill="#fff"/>
      <path d="M198 18.5 L198.6 20.4 L200.5 21 L198.6 21.6 L198 23.5 L197.4 21.6 L195.5 21 L197.4 20.4 Z" fill="#fff" opacity=".8"/>
      ${estrellas([[150, 22, .6, .6], [160, 6, .7, .7], [92, 6, .6, .6], [44, 24, .5, .5], [212, 8, .6, .6], [118, 4, .5, .5]])}
      <path d="M0 32 L20 25 L38 29 L58 23 L80 30 L100 26 L122 31 L150 25 L172 30 L196 24 L218 29 L240 25 V32 Z" fill="#081029" opacity=".9"/>`
  },

  atardecer: {
    nombre: T('Atardecer'),
    svg: s => `<defs>
        <linearGradient id="aa${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1055"/><stop offset=".55" stop-color="#d53369"/><stop offset="1" stop-color="#ff9a5a"/></linearGradient>
        ${degradadoSol(s)}
        <mask id="am${s}"><rect width="100" height="100" fill="#fff"/><rect y="49" width="100" height="3" fill="#000"/><rect y="55" width="100" height="4" fill="#000"/></mask>
      </defs>
      <rect width="100" height="100" fill="url(#aa${s})"/>
      <circle cx="50" cy="60" r="25" fill="url(#ab${s})" mask="url(#am${s})"/>
      <rect y="62" width="100" height="38" fill="#24123f"/>
      <rect x="32" y="67" width="36" height="3" rx="1.5" fill="#ff9a5a" opacity=".75"/>
      <rect x="39" y="74" width="22" height="3" rx="1.5" fill="#ff9a5a" opacity=".5"/>
      <rect x="45" y="81" width="10" height="3" rx="1.5" fill="#ff9a5a" opacity=".3"/>`,
    ancho: s => `<defs>
        <linearGradient id="aa${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1055"/><stop offset=".6" stop-color="#d53369"/><stop offset="1" stop-color="#ff9a5a"/></linearGradient>
        ${degradadoSol(s)}
        <mask id="am${s}"><rect width="240" height="32" fill="#fff"/><rect y="17" width="240" height="1.4" fill="#000"/><rect y="20.5" width="240" height="1.8" fill="#000"/></mask>
      </defs>
      <rect width="240" height="32" fill="url(#aa${s})"/>
      <circle cx="172" cy="24" r="11" fill="url(#ab${s})" mask="url(#am${s})"/>
      <rect y="24" width="240" height="8" fill="#24123f"/>
      <rect x="160" y="26" width="24" height="1.4" rx=".7" fill="#ff9a5a" opacity=".7"/>
      <rect x="165" y="29" width="14" height="1.4" rx=".7" fill="#ff9a5a" opacity=".45"/>
      <path d="M52 24 C52 18 50 14 47 11 M47 11 C44 10 41 11 39 13 M47 11 C50 9 53 9 55 11 M47 11 C45 8 45 6 46 4 M47 11 C49 8 52 7 54 8" fill="none" stroke="#1a0b2e" stroke-width="1.3" stroke-linecap="round"/>`
  },

  flor: {
    nombre: T('Flor'),
    svg: s => `<defs>
        ${degradadoFlor(s)}
        <radialGradient id="fb${s}"><stop offset="0" stop-color="#2a1d6b"/><stop offset="1" stop-color="#06081a"/></radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#fb${s})"/>
      ${flor(50, 50, 1, s)}`,
    ancho: s => `<defs>
        ${degradadoFlor(s)}
        <radialGradient id="fb${s}" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="#2a1d6b"/><stop offset="1" stop-color="#06081a"/></radialGradient>
      </defs>
      <rect width="240" height="32" fill="url(#fb${s})"/>
      ${flor(62, 16, .36, s)}
      ${flor(182, 19, .28, s)}
      ${flor(204, 8, .14, s)}
      ${flor(42, 27, .13, s)}`
  },

  galaxia: {
    nombre: T('Galaxia'),
    svg: s => `<defs>
        <radialGradient id="ga${s}"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffc8f2"/><stop offset=".6" stop-color="#b44cff" stop-opacity=".6"/><stop offset="1" stop-color="#3a0ca3" stop-opacity="0"/></radialGradient>
        <radialGradient id="gb${s}"><stop offset="0" stop-color="#1e0d45"/><stop offset="1" stop-color="#03020a"/></radialGradient>
      </defs>
      <rect width="100" height="100" fill="url(#gb${s})"/>
      ${estrellas([[18, 30, 1.4, .8], [80, 22, 1.2, .6], [76, 82, 1.5, .8], [26, 76, 1, .5], [60, 12, 1, .6], [88, 54, 1, .5]])}
      <ellipse cx="50" cy="50" rx="42" ry="12" fill="url(#ga${s})" transform="rotate(-30 50 50)"/>
      <ellipse cx="50" cy="50" rx="30" ry="9" fill="url(#ga${s})" opacity=".7" transform="rotate(35 50 50)"/>
      <circle cx="50" cy="50" r="5" fill="#fff"/>`,
    ancho: s => `<defs>
        <radialGradient id="ga${s}"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#ffc8f2"/><stop offset=".6" stop-color="#b44cff" stop-opacity=".6"/><stop offset="1" stop-color="#3a0ca3" stop-opacity="0"/></radialGradient>
        <radialGradient id="gc${s}"><stop offset="0" stop-color="#9b6cff" stop-opacity=".55"/><stop offset=".5" stop-color="#5a2ca8" stop-opacity=".3"/><stop offset="1" stop-color="#1e0d45" stop-opacity="0"/></radialGradient>
        <radialGradient id="gb${s}" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#1e0d45"/><stop offset="1" stop-color="#03020a"/></radialGradient>
      </defs>
      <rect width="240" height="32" fill="url(#gb${s})"/>
      <ellipse cx="120" cy="17" rx="115" ry="8" fill="url(#gc${s})" transform="rotate(-5 120 17)"/>
      ${estrellas([[44, 6, .7, .8], [90, 26, .6, .6], [104, 5, .5, .6], [142, 27, .6, .6], [156, 6, .7, .8], [176, 24, .5, .5], [196, 7, .8, .8], [210, 20, .6, .6], [126, 12, .4, .5], [80, 10, .4, .5]])}
      <ellipse cx="66" cy="15" rx="22" ry="5" fill="url(#ga${s})" transform="rotate(-20 66 15)"/>
      <ellipse cx="66" cy="15" rx="14" ry="3.5" fill="url(#ga${s})" opacity=".7" transform="rotate(25 66 15)"/>
      <circle cx="66" cy="15" r="1.8" fill="#fff"/>`
  },

  mar: {
    nombre: T('Mar'),
    svg: s => `<defs>
        <linearGradient id="ma${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ec8ff"/><stop offset="1" stop-color="#c9f1ff"/></linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ma${s})"/>
      <circle cx="68" cy="32" r="10" fill="#fff6c2"/>
      <path d="M0 58 Q12.5 50 25 58 T50 58 T75 58 T100 58 V100 H0 Z" fill="#3aa0ff"/>
      <path d="M0 70 Q12.5 62 25 70 T50 70 T75 70 T100 70 V100 H0 Z" fill="#1f6fe0"/>
      <path d="M0 82 Q12.5 74 25 82 T50 82 T75 82 T100 82 V100 H0 Z" fill="#163fa8"/>`,
    ancho: s => `<defs>
        <linearGradient id="ma${s}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c64c8"/><stop offset="1" stop-color="#58bdf5"/></linearGradient>
      </defs>
      <rect width="240" height="32" fill="url(#ma${s})"/>
      <circle cx="64" cy="10" r="5.5" fill="#fff6c2"/>
      <circle cx="64" cy="10" r="8.5" fill="#fff6c2" opacity=".18"/>
      ${ola(21, 3, '#3aa0ff')}
      ${ola(25, 3, '#1f6fe0')}
      ${ola(29, 3, '#163fa8')}`
  },

  negro: {
    nombre: T('Negro'),
    svg: () => ''
  }
}

function pintarDibujo(contenedor, nombre, sufijo) {
  contenedor.dataset.dibujo = nombre
  contenedor.innerHTML = `<svg viewBox="0 0 100 100">${dibujos[nombre].svg(sufijo)}</svg>`
}

function pintarFondo(contenedor, nombre) {
  const ancho = dibujos[nombre].ancho
  contenedor.dataset.dibujo = nombre
  contenedor.innerHTML = ancho ? `<svg viewBox="0 0 240 32" preserveAspectRatio="xMidYMid slice">${ancho('fondo')}</svg>` : ''
  return Boolean(ancho)
}
