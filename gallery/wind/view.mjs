import { surface, clamp, line, rect, txt, mono, saveCanvas, gradient, circle } from '../paint.mjs'
const W = 432,
  H = 216
const ice = '#b0dee8',
  copper = '#ff5925'
const stops = [
  '#124ff0',
  '#1683fc',
  '#18d0ee',
  '#108193',
  '#163949',
  '#101e26',
  '#483335',
  '#a94624',
  '#ff6421',
  '#ffb43a',
  '#ffe97f',
]
export default async function wind(app) {
  document.body.classList.add('wind')
  const { g, a, e, tr } = app
  const screen = surface(W, H),
    pix = screen.createImageData(W, H)
  const { data } = pix
  const heat = stops.map(s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)))
  let view = 0,
    kind = 0,
    drawMode = 1,
    hold = false,
    pointer = null,
    carry = 0,
    box,
    previous,
    warm,
    trace
  const names = tr(['Завихренность', 'Скорость', 'Плотность'], ['Vorticity', 'Speed', 'Density'])
  const fx = a['flow.x'],
    fy = a['flow.y'],
    curl = a['flow.curl'],
    wall = a['flow.wall']
  const body = surface(W * 6, H * 6)
  body.scale(6, 6)
  function brush(x, y, r, mode = 1) {
    body.globalCompositeOperation = mode ? 'source-over' : 'destination-out'
    circle(body, x + 0.5, y + 0.5, r + 0.55, '#fafaf5')
  }
  function base() {
    body.clearRect(0, 0, W, H)
    if (kind === 0) brush(106, 106, 16)
    if (kind === 1)
      for (let k = 0; k < 110; k++) {
        const t = k / 110
        brush(
          74 + k,
          106 + 20 * t - 10 * Math.sin(Math.PI * t),
          2 + 10.4 * Math.sqrt(t) * (1 - t) * 2.1,
        )
      }
    if (kind === 2) {
      brush(88, 110, 14)
      brush(146, 68, 16)
      brush(146, 148, 16)
    }
  }
  function reset() {
    e.init(kind)
    carry = 0
    previous = null
    base()
    if (trace) trace.clearRect(0, 0, trace.canvas.width, trace.canvas.height)
    if (
      kind === 0 &&
      warm &&
      Math.abs(e.inlet.value - 0.097) < 1e-5 &&
      Math.abs(e.relax.value - 1.8292683) < 0.00001
    ) {
      new Uint8Array(e.memory.buffer, 0, warm.length).set(warm)
      e.frame.value = 2470
      e.advance(3)
    } else e.advance(15)
    e.trace()
  }
  function part(tag, text, cls = '') {
    const item = document.createElement(tag)
    item.textContent = text
    item.className = cls
    app.bar.appendChild(item)
    return item
  }
  const title = part('h1', tr('Аэротруба', 'Wind tunnel'))
  part(
    'p',
    tr(
      'Рисуй препятствия в потоке или выбери готовый профиль.',
      'Draw in the flow or choose a body below.',
    ),
  )
  function options(id, values, change) {
    const group = part('div', '', 'segment')
    group.id = id
    const buttons = values.map((label, j) => {
      const b = app.button(id + j, label, () => {
        for (const [k, el] of buttons.entries()) {
          el.classList.toggle('on', j === k)
          el.setAttribute('aria-pressed', j === k)
        }
        change(j)
      })
      b.classList.toggle('on', j === 0)
      b.setAttribute('aria-pressed', j === 0)
      group.append(b)
      return b
    })
  }
  part('h2', tr('Препятствие', 'Body'))
  options('body', tr(['Круг', 'Крыло', 'Три', 'Нет'], ['Disc', 'Wing', 'Trio', 'Clear']), j => {
    kind = j
    reset()
  })
  options('tool', tr(['Кисть', 'Ластик'], ['Draw', 'Erase']), j => (drawMode = 1 - j))
  part('h2', tr('Параметры потока', 'Flow'))
  app.range(
    'speed',
    tr('На входе', 'Inlet speed'),
    0.035,
    0.119,
    0.097,
    0.001,
    v => (e.inlet.value = v),
    v => v.toFixed(3),
  )
  app.range(
    'viscosity',
    tr('Вязкость', 'Viscosity'),
    0.014,
    0.09,
    0.028,
    0.002,
    v => (e.relax.value = 1 / (3 * v + 0.5)),
    v => v.toFixed(3),
  )
  part('h2', tr('Слой', 'Layer'))
  app.select(
    'field',
    names.map((label, j) => [j, label]),
    v => {
      view = +v
    },
  )
  app.button(
    'save',
    tr('Сохранить PNG', 'Export PNG'),
    () => saveCanvas(app.c, 'wind-tunnel'),
    'action',
  )
  const detail = part('output', '', 'probe')
  if (typeof DecompressionStream !== 'undefined')
    try {
      const b = Uint8Array.from(atob(__WARM__), c => c.charCodeAt(0))
      warm = new Uint8Array(
        await new Response(
          new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip')),
        ).arrayBuffer(),
      )
      if (warm.length !== a['next.o'].byteOffset) warm = null
    } catch {
      warm = null
    }
  reset()
  function update(dt) {
    if (!dt) return
    carry += dt * 387
    const n = Math.min(9, Math.floor(carry))
    if (n === 0) return
    carry -= n
    const x = a['dust.x'],
      y = a['dust.y']
    if (!previous) previous = [x.slice(), y.slice()]
    previous[0].set(x)
    previous[1].set(y)
    e.advance(n)
    e.trace()
    const factor = trace.canvas.width / W
    trace.globalCompositeOperation = 'destination-out'
    trace.fillStyle = 'rgba(0,0,0,.127)'
    trace.fillRect(0, 0, trace.canvas.width, trace.canvas.height)
    trace.globalCompositeOperation = 'source-over'
    trace.lineWidth = Math.max(0.84, app.ratio * 0.9)
    trace.lineCap = 'round'
    trace.strokeStyle = 'rgba(207,239,249,.39)'
    trace.beginPath()
    for (let i = 0; i < x.length; i++) {
      const ax = previous[0][i],
        ay = previous[1][i]
      if (Math.abs(x[i] - ax) + Math.abs(y[i] - ay) > 8) continue
      trace.moveTo(ax * factor, ay * factor)
      trace.lineTo(x[i] * factor, y[i] * factor)
    }
    trace.stroke()
  }
  const values = new Float32Array(W * H)
  function colourize() {
    const rho = a['flow.rho']
    for (let i = 0; i < W * H; i++) {
      const off = i * 4
      const v =
        view === 0
          ? curl[i] * 50
          : view === 1
            ? (Math.hypot(fx[i], fy[i]) - 0.085) / 0.085
            : (rho[i] - 1) * 20
      const value = wall[i] ? 0 : clamp(v, -1, 1)
      values[i] = value
      const n = 5 + 4.999 * value,
        r = n | 0,
        from = heat[r],
        to = heat[r + 1],
        f = n - r
      data[off] = from[0] + (to[0] - from[0]) * f
      data[off + 1] = from[1] + (to[1] - from[1]) * f
      data[off + 2] = from[2] + (to[2] - from[2]) * f
      data[off + 3] = 255
    }
    screen.putImageData(pix, 0, 0)
  }
  // Crossing points are interpolated on the cell edges. The isolines themselves
  // are rendered as paths at the screen's backing resolution.
  function contours(z) {
    g.beginPath()
    // Isolines use the normalized display range.
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x
        if (wall[i]) continue
        const a = values[i],
          b = values[i + 1],
          c = values[i + W + 1],
          d = values[i + W]
        const lo = Math.min(a, b, c, d),
          hi = Math.max(a, b, c, d)
        if (hi - lo < 0.005) continue
        for (let k = Math.floor((lo + 0.075) / 0.15) * 0.15 + 0.075; k <= hi; k += 0.15) {
          let start = false
          const pt = (sx, sy) => {
            const px = (x + sx + 0.5) * z,
              py = (y + sy + 0.5) * z
            if (start) g.lineTo(px, py)
            else g.moveTo(px, py)
            start = !start
          }
          if (a < k !== b < k) pt((k - a) / (b - a), 0)
          if (b < k !== c < k) pt(1, (k - b) / (c - b))
          if (c < k !== d < k) pt((k - d) / (c - d), 1)
          if (d < k !== a < k) pt(0, (k - a) / (d - a))
        }
      }
    g.lineWidth = 0.71 / (app.scale || 1)
    g.strokeStyle = '#e2ffff51'
    g.stroke()
  }
  function draw() {
    const { w, h, phone, scale } = app
    const m = phone ? 17 : 47
    rect(g, 0, 0, w, h, '#101e26')
    const width = phone ? Math.min(h - 151, (w - m * 2) * 2) : Math.min(w - 2 * m, (h - 133) * 2)
    const z = width / W
    const x0 = phone ? (w - width / 2) / 2 : (w - width) / 2,
      y0 = (h - (phone ? width : width / 2)) / 2
    box = { x: x0, y: y0, z, phone, width }
    const pixels = Math.ceil((width * app.ratio * scale) / 2) * 2
    if (!trace || trace.canvas.width !== pixels) trace = surface(pixels, pixels / 2)
    colourize()
    g.save()
    g.translate(x0, y0)
    if (phone) {
      g.translate(0, width)
      g.rotate(-Math.PI * 0.5)
    }
    g.beginPath()
    g.rect(0, 0, width, width / 2)
    g.clip()
    g.drawImage(screen.canvas, 0, 0, width, width / 2)
    contours(z)
    const tx = a['stream.x'],
      ty = a['stream.y'],
      v = a['stream.speed']
    g.lineWidth = 0.7 / scale
    g.strokeStyle = '#cbe5f658'
    g.beginPath()
    for (let j = 0; j < 128; j += 2) {
      const offset = j * 223
      for (let i = offset; i < offset + 223 && v[i] >= 0; i++) {
        if (i === offset) g.moveTo(tx[i] * z, ty[i] * z)
        else g.lineTo(tx[i] * z, ty[i] * z)
      }
    }
    g.stroke()
    g.imageSmoothingEnabled = false
    g.drawImage(trace.canvas, 0, 0, width, width / 2)
    g.imageSmoothingEnabled = true
    g.drawImage(body.canvas, 0, 0, width, width / 2)
    g.restore()
    for (const side of [-1, 1]) {
      const x = side === -1 ? x0 : w - x0
      for (let j = 0; j <= (phone ? W : H); j += 6)
        line(
          g,
          [
            [x, y0 + j * z],
            [x + side * (j % 36 === 0 ? 9 : 4), y0 + j * z],
          ],
          '#90adc5aa',
          1,
        )
    }
    if (pointer) {
      const { x, y } = pointer,
        [i, j] = point(pointer)
      if (i >= 0 && i < W && j >= 0 && j < H) {
        circle(g, x, y, z * 6, null, drawMode ? 'white' : copper, 1.5)
        const p = j * W + i
        detail.textContent = `x ${i}   y ${j}\nu ${fx[p].toFixed(4)}  v ${fy[p].toFixed(4)}`
      }
    }
    const size = phone ? 13 : 16
    mono(g, names[view].toUpperCase(), x0, y0 - 37, size, '#e4f2f7')
    mono(g, 'D2Q9   432 × 216', w - x0, y0 - 37, size, '#8da6ad', 'right')
    const yy = h - y0 + 36,
      gw = phone ? 138 : 260
    rect(g, x0, yy - 5, gw, 7, gradient(g, x0, 0, x0 + gw, 0, ...stops))
    const limits = [
      ['−.02', '0', '+.02'],
      ['0', '.085', '.17'],
      ['.95', '1', '1.05'],
    ][view]
    for (let i = 0; i < 3; i++)
      mono(g, limits[i], x0 + gw * i * 0.5, yy + 15, 12, ice, ['left', 'center', 'right'][i])
    mono(g, tr('ШАГ ', 'STEP ') + e.frame.value, w - x0, yy, size, '#b7d5e7', 'right')
    if (e.repairs.value)
      mono(
        g,
        tr('Сбросов ячеек ', 'Cell resets ') + e.repairs.value,
        w - x0,
        y0 + 22,
        13,
        '#ffd991',
        'right',
      )
  }
  function point(p) {
    const u = (p.x - box.x) / box.z,
      v = (p.y - box.y) / box.z
    return [Math.floor(box.phone ? W - v : u), Math.floor(box.phone ? u : v)]
  }
  function dab(p) {
    const [x, y] = point(p)
    if (x >= 11 && x < W - 11 && y > 6 && y < H - 7) {
      const value = p.button === 2 ? 0 : drawMode
      e.paint(x, y, 6, value)
      brush(x, y, 6, value)
    }
  }
  return {
    draw,
    update,
    reset,
    press(p) {
      hold = true
      pointer = p
      dab(p)
    },
    move(p) {
      pointer = p
      if (hold) dab(p)
    },
    release() {
      hold = false
    },
  }
}
