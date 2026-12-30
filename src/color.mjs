// Conversions behind the colour picker. h is 0–360; s and v are 0–1.

/** "#ABCDEF", "abcdef" or "#abc" as "#rrggbb"; '' for anything else. */
export function parseHex(text) {
  const digits = String(text).trim().replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{6}$/.test(digits)) return `#${digits}`
  return /^[0-9a-f]{3}$/.test(digits) ? `#${[...digits].map((digit) => digit + digit).join('')}` : ''
}

export function hexToHsv(hex) {
  const value = parseInt((parseHex(hex) || '#000000').slice(1), 16)
  const [r, g, b] = [value >> 16, (value >> 8) & 255, value & 255].map((channel) => channel / 255)
  const v = Math.max(r, g, b)
  const range = v - Math.min(r, g, b)
  const h = !range ? 0 : v === r ? ((g - b) / range + 6) % 6 : v === g ? (b - r) / range + 2 : (r - g) / range + 4
  return { h: h * 60, s: v ? range / v : 0, v }
}

export function hsvToHex({ h, s, v }) {
  const channel = (offset) => {
    const k = (offset + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0')
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}
