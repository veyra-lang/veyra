import {
  rect,
  circle,
  ellipse,
  shape,
  line,
  txt,
  title,
  mono,
  clamp,
  within,
  download,
} from '../paint.mjs'
import { saveWeights, loadWeights } from '../../src/index.mjs'
const palette = ['#ba4827', '#225cb8', '#7d426e', '#127964'],
  navy = '#1b2c4a',
  dim = '#566475'
export default function make(app) {
  document.body.classList.add('draft')
  const { vm, e, a, g, tr, get } = app
  let drawing = [],
    active = [],
    focus = -1,
    next = 0,
    frame,
    selected = false,
    pointer = null,
    dirty = true,
    show = true,
    move = false
  const labels = tr(
    ['Овал', 'Прямоугольник', 'Ромб', 'Треугольник'],
    ['Ellipse', 'Rectangle', 'Diamond', 'Triangle'],
  )
  function feed(item) {
    item.data.forEach(([x, y], i) => {
      a['pen.x'][i] = x
      a['pen.y'][i] = y
    })
    return e.classify(item.data.length)
  }
  function change(index, manual = false) {
    focus = index
    const item = drawing[index]
    for (const btn of controls) btn.disabled = !item
    if (item) {
      const guessed = feed(item)
      if (!manual) item.k = guessed
    }
    controls.forEach((b, i) => b.classList.toggle('active', item?.k === i))
    dirty = true
  }
  const controls = labels.map((n, k) =>
    app.button('shape' + k, n, () => {
      const item = drawing[focus]
      if (!item) return
      feed(item)
      e.correct(k, item.data.length)
      item.k = k
      change(focus, true)
    }),
  )
  const edit = app.button('edit', tr('Двигать', 'Move'), b => {
    move = !move
    b.classList.toggle('active', move)
    b.setAttribute('aria-pressed', String(move))
  })
  const trace = app.button('sketch', tr('Эскиз', 'Ink'), b => {
    show = !show
    b.classList.toggle('active', show)
    dirty = true
  })
  app.button('erase', tr('Удалить', 'Delete'), () => {
    if (focus >= 0) {
      drawing.splice(focus, 1)
      change(drawing.length - 1, true)
    }
  })
  app.button('blank', tr('Очистить', 'Clear'), () => {
    drawing = []
    change(-1)
  })
  app.button('export', 'SVG ↓', exportSVG, 'action')
  app.button('weights', tr('Модель ↓', 'Model ↓'), () =>
    download(saveWeights(vm, 'Sketch'), 'shapes.vyn'),
  )
  app.upload('loadModel', tr('Модель…', 'Model…'), '.vyn', async f => {
    if (f.size > 100000) throw Error('Oversize model')
    loadWeights(vm, 'Sketch', new Uint8Array(await f.arrayBuffer()))
    change(focus, true)
  })
  function reset() {
    e.train(2800)
    drawing = []
    active = []
    move = false
    show = true
    trace.classList.add('active')
    edit.classList.remove('active')
    for (const [k, x, y, w, h] of [
      [0, 0.102, 0.127, 0.252, 0.31],
      [1, 0.55, 0.13, 0.293, 0.255],
      [2, 0.559, 0.531, 0.245, 0.35],
      [3, 0.165, 0.548, 0.267, 0.314],
    ]) {
      e.sample(k, 0.08)
      const data = Array.from({ length: 72 }, (_, i) => [a['pen.x'][i], a['pen.y'][i]])
      drawing.push({ k, x, y, w, h, data })
      change(drawing.length - 1)
    }
    change(0, true)
  }
  function geometry(o, w = 1, h = 1) {
    const x = o.x * w,
      y = o.y * h,
      b = o.w * w,
      d = o.h * h
    const pts =
      o.k === 2
        ? [
            [x + b / 2, y],
            [x + b, y + d / 2],
            [x + b / 2, y + d],
            [x, y + d / 2],
          ]
        : [
            [x + b / 2, y],
            [x + b, y + d],
            [x, y + d],
          ]
    return { x, y, b, d, pts }
  }
  function exportSVG() {
    const height = Math.round((1200 * frame.h) / frame.w)
    const items = drawing.map((item, i) => {
      const { x, y, b, d, pts } = geometry(item, 1200, height)
      const opt = `id="shape${i}" fill="${palette[item.k]}" fill-opacity=".09" stroke="${palette[item.k]}" stroke-width="4"`
      if (item.k === 0)
        return `<ellipse cx="${x + b / 2}" cy="${y + d / 2}" rx="${b / 2}" ry="${d / 2}" ${opt}/>`
      if (item.k === 1) return `<rect x="${x}" y="${y}" width="${b}" height="${d}" ${opt}/>`
      return `<polygon points="${pts.map(p => p.join(',')).join(' ')}" ${opt}/>`
    })
    download(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" viewBox="0 0 1200 ${height}">${items.join('')}</svg>`,
      'shape-school.svg',
      'image/svg+xml',
    )
  }
  function draw() {
    if (!dirty) return
    dirty = false
    const { w, h, phone } = app
    rect(g, 0, 0, w, h, '#e5e9e9')
    const pw = phone ? w - 36 : Math.min(((h - 101) * 1200) / 820, w - 444),
      ph = phone ? Math.min(h - 285, pw * 0.96) : (pw * 820) / 1200
    const u = phone ? 18 : (w - pw - 364) / 2,
      v = phone ? 69 : (h - ph) / 2
    frame = { x: u, y: v, w: pw, h: ph }
    const pad = phone ? 16 : 27
    if (phone) title(g, tr('Чертёжная доска', 'Shape School'), 20, 36, 32, navy)
    g.save()
    g.shadowColor = '#202f461f'
    g.shadowBlur = 22
    g.shadowOffsetY = 5
    rect(g, u, v, pw, ph, '#fffef7')
    g.restore()
    g.save()
    g.translate(u, v)
    g.beginPath()
    g.rect(0, 0, pw, ph)
    g.clip()
    for (let i = pad; i < pw; i += pad)
      for (let j = pad; j < ph; j += pad) circle(g, i, j, 1.15, '#99a5a855')
    for (const [i, o] of drawing.entries()) {
      const { x, y, b, d, pts } = geometry(o, pw, ph)
      const color = palette[o.k],
        lw = phone ? 2.1 : 3.4
      if (show)
        line(
          g,
          o.data.map(([ux, uy]) => [x + b * ux, y + d * uy]),
          '#5a738573',
          phone ? 1 : 1.75,
        )
      if (o.k === 0) ellipse(g, x + b / 2, y + d / 2, b / 2, d / 2, color + '17', 0, color, lw)
      else if (o.k === 1) rect(g, x, y, b, d, color + '17', 0, color, lw)
      else shape(g, pts, color + '17', color, lw)
      if (i === focus) {
        g.setLineDash([6, 4])
        rect(g, x - 8, y - 8, b + 16, d + 16, null, 0, navy, 1.25)
        g.setLineDash([])
        for (const a of [-8, b + 8])
          for (const q of [-8, d + 8]) rect(g, x + a - 3, y + q - 3, 6, 6, 'white', 0, navy, 1)
      }
    }
    if (!drawing.length && !active.length)
      title(
        g,
        tr('Нарисуй фигуру', 'Draw a shape'),
        pw / 2,
        ph / 2,
        phone ? 33 : 51,
        navy,
        'center',
      )
    if (active.length)
      line(
        g,
        active.map(([x, y]) => [x * pw, y * ph]),
        navy,
        3.8,
      )
    g.restore()
    const l = phone ? u : u + pw + 46,
      y = phone ? v + ph + 14 : v
    if (!phone) {
      title(g, tr('Чертёжная', 'Shape School'), l, y + 45, 51, navy)
      if (tr(true, false)) title(g, 'доска', l, y + 88, 48, navy)
    }
    const dy = phone ? y + 12 : y + 146
    const count = get('corrections')
    mono(
      g,
      phone
        ? '14 → 16 → 4   /   ' + count + tr(' правок', ' corrections')
        : '14 → 16 → 4     /     ' + drawing.length + ' SVG',
      l,
      dy,
      13,
      dim,
    )
    const span = phone ? pw : 303
    for (let i = 0; i < 4; i++) {
      const row = dy + (phone ? 30 : 58) + i * (phone ? 26 : 51)
      const num = focus < 0 ? 0 : a.guess[i]
      txt(g, labels[i], l, row, phone ? 13 : 15, palette[i])
      const offset = tr(153, 101),
        rw = span - offset - 49
      rect(g, l + offset, row - 4, rw, 8, '#cbd4da', 4)
      if (num > 0.005) rect(g, l + offset, row - 4, rw * num, 8, palette[i], 4)
      mono(g, num.toFixed(2), l + span, row, 13, navy, 'right')
    }
    const lines = tr(
      ['Обведи фигуру одним жестом.', 'Исправь ответ кнопкой внизу.'],
      ['Draw in one stroke.', 'Choose the correct shape to teach it.'],
    )
    const hintY = dy + (phone ? 140 : 271)
    lines.forEach((s, i) => txt(g, s, l, hintY + i * (phone ? 20 : 26), phone ? 13 : 15, navy))
    if (!phone) mono(g, count + tr(' ПРАВОК', ' CORRECTIONS'), l, hintY + 75, 13, dim)
  }
  function pos(p) {
    return [clamp((p.x - frame.x) / frame.w), clamp((p.y - frame.y) / frame.h)]
  }
  function press(p) {
    if (!within(p, frame.x, frame.y, frame.w, frame.h)) return
    const [x, y] = pos(p)
    const id = drawing.findLastIndex(o => x >= o.x && x <= o.x + o.w && y >= o.y && y <= o.y + o.h)
    if (move && id >= 0) {
      change(id, true)
      pointer = [x - drawing[id].x, y - drawing[id].y]
      return
    }
    pointer = null
    active = [[x, y]]
    selected = id
    dirty = true
  }
  function drag(p) {
    const [x, y] = pos(p)
    if (pointer && drawing[focus]) {
      const o = drawing[focus]
      o.x = clamp(x - pointer[0], 0, 1 - o.w)
      o.y = clamp(y - pointer[1], 0, 1 - o.h)
      dirty = true
    } else if (active.length > 0 && active.length < 512) {
      const [a, b] = active.at(-1)
      if (Math.hypot((x - a) * frame.w, (y - b) * frame.h) > 1) {
        active.push([x, y])
        dirty = true
      }
    }
  }
  function release() {
    pointer = null
    if (!active.length) return
    const points = active
    active = []
    dirty = true
    const xs = points.map(p => p[0]),
      ys = points.map(p => p[1]),
      x = Math.min(...xs),
      y = Math.min(...ys)
    const w = Math.max(...xs) - x,
      h = Math.max(...ys) - y
    if (w < 0.025 || h < 0.025 || points.length < 5) {
      change(selected, true)
      return
    }
    if (drawing.length >= 96) {
      app.say(tr('На листе уже 96 фигур', 'This page holds 96 shapes'))
      return
    }
    // Resample by arc length. A slow corner must not outweigh a fast edge.
    const normalized = points.map(([u, v]) => [(u - x) / w, (v - y) / h])
    const lengths = [0]
    for (let i = 1; i < points.length; i++)
      lengths[i] =
        lengths[i - 1] +
        Math.hypot(normalized[i][0] - normalized[i - 1][0], normalized[i][1] - normalized[i - 1][1])
    const data = []
    for (let i = 0, j = 1; i < 128; i++) {
      const p = (lengths.at(-1) * i) / 127
      while (j < lengths.length - 1 && lengths[j] < p) j++
      const f = (p - lengths[j - 1]) / (lengths[j] - lengths[j - 1])
      data.push(normalized[j].map((v, k) => v * f + normalized[j - 1][k] * (1 - f)))
    }
    drawing.push({ data, x, y, w, h })
    change(drawing.length - 1)
  }
  reset()
  return {
    draw,
    press,
    move: drag,
    release,
    reset,
    resize() {
      dirty = true
    },
    get items() {
      return drawing
    },
  }
}
