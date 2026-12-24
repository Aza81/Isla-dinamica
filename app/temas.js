// Colores que usan la isla y la presentación.
const TEMAS = { azul: '#0a84ff', verde: '#30d158', naranja: '#ff9f0a', rojo: '#ff453a', rosa: '#ff375f', morado: '#bf5af2', cielo: '#64d2ff', blanco: '#f2f2f7' }
const FONDOS = { negro: '0, 0, 0', grafito: '30, 30, 33', noche: '9, 18, 44', bosque: '6, 34, 26', ciruela: '36, 12, 44', vino: '48, 10, 20' }

// tu color: se elige el tono y el brillo se mantiene para que siempre se lea
function tonoAHex(tono) {
  const canal = n => {
    const k = (n + tono / 30) % 12
    return Math.round(255 * (.6 - .38 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0')
  }
  return '#' + canal(0) + canal(8) + canal(4)
}

function hexARgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return `${n >> 16}, ${(n >> 8) & 255}, ${n & 255}`
}
