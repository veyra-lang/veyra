export const tau = Math.PI * 2,
  clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  mix = (a, b, t) => a + (b - a) * t
export const pad = (n, k = 2) => String(n).padStart(k, '0')
export const number = n => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
export function rng(seed = 1234) {
  return () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
}
export function surface(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: false })
}
export function gradient(g, x0, y0, x1, y1, ...stops) {
  const grad = g.createLinearGradient(x0, y0, x1, y1)
  stops.forEach((v, i) =>
    Array.isArray(v) ? grad.addColorStop(...v) : grad.addColorStop(i / (stops.length - 1), v),
  )
  return grad
}
export function glow(g, x, y, r, color, outer = 'transparent') {
  const grad = g.createRadialGradient(x, y, 0, x, y, r)
  grad.addColorStop(0, color)
  grad.addColorStop(1, outer)
  g.fillStyle = grad
  g.fillRect(x - r, y - r, r * 2, r * 2)
}
export function rect(g, x, y, w, h, fill, r = 0, stroke = '', line = 1) {
  g.beginPath()
  if (r) g.roundRect(x, y, w, h, r)
  else g.rect(x, y, w, h)
  paint(g, fill, stroke, line)
}
export function circle(g, x, y, r, fill, stroke = '', line = 1) {
  g.beginPath()
  g.arc(x, y, Math.max(0, r), 0, tau)
  paint(g, fill, stroke, line)
}
export function ellipse(g, x, y, rx, ry, fill, tilt = 0, stroke = '', line = 1) {
  g.beginPath()
  g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), tilt, 0, tau)
  paint(g, fill, stroke, line)
}
export function shape(g, pts, fill, stroke = '', line = 1, closed = true) {
  if (!pts.length) return
  g.beginPath()
  g.moveTo(...pts[0])
  for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i])
  if (closed) g.closePath()
  paint(g, fill, stroke, line)
}
export function line(g, pts, c, w = 1) {
  shape(g, pts, null, c, w, false)
}
export function paint(g, fill, stroke, w = 1) {
  if (fill) {
    g.fillStyle = fill
    g.fill()
  }
  if (stroke) {
    g.strokeStyle = stroke
    g.lineWidth = w
    g.stroke()
  }
}
export function txt(g, text, x, y, size, color, align = 'left', font = 'Manrope', weight = 800) {
  g.font = weight + ' ' + size + 'px "' + font + '",sans-serif'
  g.textAlign = align
  g.textBaseline = 'middle'
  g.fillStyle = color
  g.fillText(text, x, y)
}
export function mono(g, text, x, y, size, color, align = 'left') {
  txt(g, text, x, y, size, color, align, 'Plex', 500)
}
export function title(g, text, x, y, size, color, align = 'left') {
  txt(g, text, x, y, size, color, align, 'Title', 700)
}
export function within(p, x, y, w, h) {
  return p.x >= x && p.y >= y && p.x <= x + w && p.y <= y + h
}
export function download(data, name, type = 'application/octet-stream') {
  const blob = data instanceof Blob ? data : new Blob([data], { type })
  const url = URL.createObjectURL(blob),
    a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function saveCanvas(canvas, filename) {
  canvas.toBlob(blob => blob && download(blob, filename + '.png'))
}
export function csvCell(x) {
  const s = String(x)
  return /["\r\n,]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s
}
export function waveFile(samples, rate = 44100) {
  const n = samples.length,
    bytes = new Uint8Array(44 + 2 * n),
    v = new DataView(bytes.buffer)
  const put = (p, s) => bytes.set(new TextEncoder().encode(s), p)
  const u = (p, x) => v.setUint32(p, x, true),
    h = (p, x) => v.setUint16(p, x, true)
  put(0, 'RIFF')
  u(4, 36 + 2 * n)
  put(8, 'WAVEfmt ')
  u(16, 16)
  h(20, 1)
  h(22, 1)
  u(24, rate)
  u(28, rate * 2)
  h(32, 2)
  h(34, 16)
  put(36, 'data')
  u(40, n * 2)
  for (let i = 0; i < n; i++)
    v.setInt16(44 + 2 * i, Math.round(clamp(samples[i], -1, 1) * 32767), true)
  return bytes
}
