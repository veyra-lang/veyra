import { flight } from './link.mjs'
const $ = id => document.getElementById(id)
const canvas = $('flight'),
  ctx = canvas.getContext('2d', { alpha: false })
const map = document.createElement('canvas'),
  g = map.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const data = Uint8Array.from(atob(__BINARY__), c => c.charCodeAt(0))
const bright = '#dcff63',
  orange = '#ff965c',
  paper = '#f6faf3'
const clamp = x => Math.max(0, Math.min(1, x))
const fixed = 1 / 60
let model,
  readout,
  paused = reduced.matches,
  w,
  h,
  dpr,
  point = null,
  path = [],
  mistakes = [],
  last = 0,
  elapsed = 0
let notice = '',
  steering = false,
  shot = 0
const status = text => {
  if (notice !== text) {
    $('note').textContent = text
    notice = text
  }
}
function stroke(context, color, width) {
  context.lineWidth = width
  context.strokeStyle = color
  context.stroke()
}
function ribbon(x, y, sx, sy, rot, n) {
  g.save()
  g.translate(x * w, y * h)
  g.rotate(rot)
  g.scale(sx, sy)
  const base = Math.min(h, w * 0.66)
  for (let k = 0; k < 26; k++) {
    const r = (0.445 - k * 0.017) * base
    g.beginPath()
    for (let i = 0; i < 241; i++) {
      const a = (i / 240) * 2 * Math.PI
      const length =
        r *
        (1 +
          0.12 * Math.sin(a * 4 + n) +
          0.065 * Math.cos(a * 7 + n * 0.2) +
          0.035 * Math.sin(a * 13 + k * 0.033))
      const x = Math.cos(a) * length,
        y = Math.sin(a) * length
      if (i) g.lineTo(x, y)
      else g.moveTo(x, y)
    }
    g.closePath()
    if (k === 0 || k === 4 || k === 12) {
      g.fillStyle = ['#113332', '#13403a', '#184b41'][k === 0 ? 0 : k === 4 ? 1 : 2]
      g.fill()
    }
    stroke(g, k % 5 === 0 ? '#377063' : '#21544c', k % 5 === 0 ? 1 : 0.64)
  }
  g.restore()
}
function backdrop() {
  w = canvas.clientWidth
  h = canvas.clientHeight
  dpr = Math.min(2.5, Math.max(1, devicePixelRatio))
  map.width = canvas.width = Math.ceil(w * dpr)
  map.height = canvas.height = Math.ceil(h * dpr)
  for (const c of [g, ctx]) c.setTransform(dpr, 0, 0, dpr, 0, 0)
  g.fillStyle = '#0d2525'
  g.fillRect(0, 0, w, h)
  ribbon(0.06, 1.04, 1.83, 0.77, -0.32, 2)
  ribbon(0.68, -0.29, 1.62, 1, 0.1, 3)
  ribbon(1.09, 0.92, 1.22, 0.72, -0.61, 8)
  ribbon(0.04, 0.04, 0.62, 0.32, -0.4, 1)
  g.fillStyle = '#8cc6b044'
  for (let i = 0; i < w; i += 24) for (let j = 12; j < h; j += 24) g.fillRect(i, j, 1.3, 1.3)
  g.fillStyle = '#a5c4ba'
  g.font = '500 10px Plex, monospace'
  for (let j = 36; j < h - 9; j += 72) g.fillText((900 - j).toString().padStart(3, '0'), 8, j + 3)
  for (let i = 28; i < w; i += 12) g.fillRect(i, 0, 1, (i - 28) % 72 ? 4 : 9)
  g.textAlign = 'right'
  g.fillText('N', w - 23, 26)
  g.beginPath()
  g.moveTo(w - 26, 32)
  g.lineTo(w - 31, 52)
  g.lineTo(w - 26, 47)
  g.lineTo(w - 21, 52)
  g.closePath()
  g.fill()
  paint()
}
function kite(p, color, s = 1) {
  const [x, y, vx, vy] = p
  ctx.save()
  ctx.translate(x * w, y * h)
  ctx.rotate(Math.atan2(vy * h, vx * w))
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(20, 0)
  ctx.lineTo(-13, -12)
  ctx.lineTo(-8, 0)
  ctx.lineTo(-13, 12)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  stroke(ctx, '#0d2525', 1)
  ctx.beginPath()
  ctx.moveTo(19, 0)
  ctx.lineTo(-11, 10)
  ctx.lineTo(-8, 0)
  ctx.fillStyle = '#0c3f395c'
  ctx.fill()
  ctx.restore()
}
function paint() {
  if (!w || !readout) return
  ctx.drawImage(map, 0, 0, w, h)
  const { client: c, server: s, confirmed: p, gap, tick } = readout
  const factor = Math.min(1.25, Math.max(0.7, w / 890))
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const [j, color] of [
    [2, orange],
    [1, paper],
    [0, bright],
  ]) {
    ctx.beginPath()
    let started = false
    for (const segment of path) {
      if (!segment[j]) continue
      const [x, y] = segment[j]
      if (!started) {
        ctx.moveTo(x * w, y * h)
        started = true
      } else ctx.lineTo(x * w, y * h)
    }
    ctx.setLineDash(j === 1 ? [2, 6] : j === 2 ? [5, 7] : [])
    stroke(ctx, color, j === 0 ? 2.3 : 1.55)
  }
  ctx.setLineDash([])
  if (p) {
    ctx.save()
    ctx.translate(w * p[0], h * p[1])
    ctx.rotate(Math.PI / 4)
    ctx.fillStyle = orange
    ctx.fillRect(-5, -5, 10, 10)
    ctx.restore()
  }
  if (point) {
    ctx.beginPath()
    ctx.arc(point[0] * w, point[1] * h, 9, 0, Math.PI * 2)
    stroke(ctx, paper, 1.5)
    ctx.beginPath()
    ctx.moveTo(c[0] * w, c[1] * h)
    ctx.lineTo(point[0] * w, point[1] * h)
    ctx.setLineDash([6, 7])
    stroke(ctx, '#ffffff8a', 1)
    ctx.setLineDash([])
  }
  if (gap > 1e-5) {
    ctx.beginPath()
    ctx.moveTo(c[0] * w, c[1] * h)
    ctx.lineTo(s[0] * w, s[1] * h)
    stroke(ctx, '#fc9449bb', 2)
    kite(s, paper, factor)
  } else {
    ctx.beginPath()
    ctx.arc(s[0] * w, s[1] * h, 25 * factor, 0, Math.PI * 2)
    stroke(ctx, paper, 1)
  }
  kite(c, bright, factor)
  if (shot > 0) {
    ctx.beginPath()
    ctx.arc(c[0] * w, c[1] * h, (1 - shot) * 57 + 14, 0, Math.PI * 2)
    ctx.globalAlpha = shot
    stroke(ctx, bright, 2)
    ctx.globalAlpha = 1
  }
  const left = 34,
    right = Math.min(286, w * 0.45)
  ctx.beginPath()
  for (const [i, y] of mistakes.entries()) {
    const x = left + ((i + 120 - mistakes.length) * right) / 119
    const v = h - 20 - Math.min(1, y * 3) * 40
    if (i === 0) ctx.moveTo(x, v)
    else ctx.lineTo(x, v)
  }
  stroke(ctx, orange, 1.65)
  ctx.font = '500 11px Plex, monospace'
  ctx.fillStyle = '#c9dbd2'
  ctx.textAlign = 'left'
  ctx.fillText('Δ   /   2 s', left, h - 7)
  ctx.textAlign = 'right'
  ctx.fillText('TICK ' + String(tick).padStart(5, '0'), w - 19, h - 14)
  $('pending').textContent = readout.pending + ' / ' + readout.limit
  $('error').textContent = ((gap * 100) / Math.SQRT2).toFixed(2) + '%'
  $('replay').textContent = readout.replays + ' inputs'
  $('stale').textContent = String(readout.stale)
}
function sync() {
  readout = model.read()
  $('hold').setAttribute('aria-pressed', String(readout.held))
  $('hold').textContent = readout.held ? 'Release replies' : 'Hold replies'
  $('pause').textContent = paused ? 'Play' : 'Pause'
  $('jitter').checked = readout.jitter
  $('delay').value = readout.delay
  $('latency').textContent = Math.round((readout.delay * 1000) / 60) + ' ms'
}
function advance() {
  const before = readout
  readout = model.advance(point)
  const { gap, pending, limit, client, server, confirmed } = readout
  path.push([client, server, confirmed])
  mistakes.push(gap)
  if (path.length > 230) path.shift()
  if (mistakes.length > 120) mistakes.shift()
  if (readout.corrections > before.corrections) {
    shot = 1
    status(
      'Caught up. Replayed ' + readout.replays + ' unconfirmed inputs. The two positions agree.',
    )
  }
  if (gap > 1e-6 && before.gap < 1e-6)
    status('The server felt a gust. The client is still following its old path.')
  if (pending === limit)
    status('Input queue full. Release replies to accept the latest state and continue.')
  shot *= 0.935
}
function reset() {
  model = flight(data)
  readout = model.read()
  point = null
  shot = 0
  elapsed = 0
  path = []
  mistakes = []
  for (let i = 0; i < 148; i++) advance()
  sync()
  paint()
  status('In sync. Press Send a gust to separate the two paths.')
}
function onFrame(t) {
  if (last && !paused) {
    elapsed += Math.max(0, Math.min((t - last) / 1000, 0.1))
    while (elapsed >= fixed) {
      advance()
      elapsed -= fixed
    }
    paint()
  }
  last = t
  requestAnimationFrame(onFrame)
}
$('gust').onclick = () => {
  if (readout.pending === readout.limit) {
    status('Release replies before adding another gust.')
    return
  }
  model.gust()
  advance()
  paint()
  if (paused) status('Gust sent. Press Step or Play to see the paths separate.')
}
$('jitter').onchange = () => model.jitter($('jitter').checked)
$('delay').oninput = () => {
  const n = +$('delay').value
  model.delay(n)
  $('latency').textContent = Math.round((n * 1000) / 60) + ' ms'
}
$('hold').onclick = () => {
  const held = !readout.held
  model.hold(held)
  readout = model.read()
  status(
    held
      ? 'Replies held. Inputs keep filling the queue.'
      : 'Latest reply applied. The input queue is ready.',
  )
  sync()
  paint()
}
$('pause').onclick = () => {
  paused = !paused
  sync()
}
$('once').onclick = () => {
  paused = true
  advance()
  sync()
  paint()
}
$('reset').onclick = reset
function position(e) {
  const r = canvas.getBoundingClientRect()
  point = [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]
  paint()
}
canvas.onpointerdown = e => {
  steering = true
  canvas.setPointerCapture(e.pointerId)
  position(e)
}
canvas.onpointermove = e => {
  if (steering) position(e)
}
canvas.onpointerup =
  canvas.onpointercancel =
  canvas.onlostpointercapture =
    () => {
      steering = false
      point = null
      paint()
    }
canvas.onkeydown = e => {
  if (e.key === 'Escape') {
    point = null
    paint()
    return
  }
  const move = {
    ArrowLeft: [-0.08, 0],
    ArrowRight: [0.08, 0],
    ArrowUp: [0, -0.08],
    ArrowDown: [0, 0.08],
  }[e.key]
  if (!move) return
  e.preventDefault()
  const origin = point || readout.client
  point = move.map((d, i) => clamp(origin[i] + d))
  if (paused) advance()
  paint()
}
reduced.onchange = () => {
  if (reduced.matches) {
    paused = true
    sync()
  }
}
reset()
new ResizeObserver(backdrop).observe(canvas)
document.fonts.ready.then(backdrop)
requestAnimationFrame(onFrame)
