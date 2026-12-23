import {
  surface,
  rng,
  download,
  rect,
  txt,
  title,
  mono,
  line,
  saveCanvas,
  within,
} from '../paint.mjs'
const palettes = [
  ['#a4233a', '#fae6b8'],
  ['#182b4b', '#bad8e6'],
  ['#21211d', '#d5d335'],
  ['#33453a', '#f69660'],
]
const dark = '#342028',
  paper = '#f7efdf'
const bit = (a, i) => (a[i >> 5] >>> (i & 31)) & 1
export default function make(app) {
  document.body.classList.add('loom')
  const { a, e, get, tr, g } = app
  let colors = 0,
    mirror = false,
    size = 20,
    x = 0,
    y = 0,
    rev = -1,
    dirty = true,
    painting = false,
    value = 1,
    last = -1,
    unit = 24
  let tex,
    history = []
  const swatch = surface(1536, 1536)
  function motif() {
    const pair = palettes[colors]
    const p = surface(unit * 16, unit * 16)
    const v = p.createImageData(p.canvas.width, p.canvas.height),
      r = rng(7847)
    const yarn = pair.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))
    const yarnAt = (i, j) => bit(a.warp, (j & 15) * 16 + (i & 15))
    const row = p.canvas.width
    for (let j = 0; j < row; j++)
      for (let i = 0; i < row; i++) {
        const tx = (i + 0.5) / unit,
          ty = (j + 0.5) / unit,
          bx = tx | 0,
          by = ty | 0
        const up = yarnAt(bx, by)
        const u = up ? tx : ty,
          vary = up ? ty : tx
        const center = u - Math.floor(u) - 0.5
        const along = vary - Math.floor(vary)
        const edge = along > 0.5 ? 1 : -1
        const over = yarnAt(bx + (up ? 0 : edge), by + (up ? edge : 0)) === up
        const side = over ? 1 : 1 - 0.39 * (Math.abs(along - 0.5) * 2) ** 2
        const twist =
          0.075 * Math.cos(21.3 * (vary + u) + 4 * Math.sin(u * 2.7)) +
          0.04 * Math.cos(94 * (u + 0.23 * vary))
        const weight =
          (Math.sqrt(Math.max(0, 1.02 - 3.98 * center * center)) * 0.69 +
            0.36 +
            twist +
            r() * 0.13 -
            0.05) *
          side
        const pixel = (j * row + i) * 4
        for (let k = 0; k < 3; k++) v.data[pixel + k] = yarn[1 - up][k] * weight
        v.data[pixel + 3] = 255
      }
    p.putImageData(v, 0, 0)
    tex = p.canvas
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) swatch.drawImage(tex, j * 384, i * 384)
  }
  function csv() {
    const lines = Array.from({ length: 16 }, (_, j) =>
      Array.from({ length: 16 }, (_, i) => bit(a.warp, j * 16 + i)).join(','),
    )
    download(lines.join('\r\n') + '\r\n', 'drawdown.csv', 'text/csv')
  }
  function remember() {
    if (history.length >= 80) history.shift()
    history.push(a.warp.slice())
    undo.disabled = false
  }
  const choice = app.select(
    'pattern',
    tr(
      ['Ромбы', 'Саржа', 'Рогожка', 'Сатин', 'Полотно', 'Крест'],
      ['Diamonds', 'Twill', 'Basket', 'Satin', 'Plain', 'Cross'],
    ).map((v, i) => [i, v]),
    v => {
      remember()
      e.pattern(+v)
    },
  )
  const dye = app.select(
    'dye',
    tr(['Марена', 'Индиго', 'Лайм', 'Глина'], ['Madder', 'Indigo', 'Lime', 'Clay']).map((v, i) => [
      i,
      v,
    ]),
    v => {
      colors = +v
      dirty = true
    },
  )
  const symmetry = app.button('mirror', tr('Зеркало', 'Mirror'), b => {
    mirror = !mirror
    b.classList.toggle('active', mirror)
    b.setAttribute('aria-pressed', String(mirror))
  })
  app.button('invert', tr('Инверсия', 'Invert'), () => {
    remember()
    e.invert()
  })
  const undo = app.button('undo', tr('Назад', 'Undo'), () => {
    if (history.length) a.warp.set(history.pop())
    undo.disabled = !history.length
    e.inspect()
  })
  const limit = app.range('limit', tr('Протяжка', 'Float limit'), 2, 12, 5, 1, v => {
    e.limit.value = v
    e.inspect()
  })
  app.button('csv', 'CSV ↓', csv)
  app.button('png', 'PNG ↓', () => saveCanvas(swatch.canvas, 'handloom'), 'action')
  function reset() {
    colors = 0
    mirror = false
    history = []
    undo.disabled = true
    dirty = true
    choice.value = dye.value = '0'
    limit.update(5)
    e.limit.value = 5
    symmetry.classList.remove('active')
    symmetry.setAttribute('aria-pressed', 'false')
    e.pattern(0)
  }
  function draw() {
    if (!dirty && get('revision') === rev) return
    dirty = false
    rev = get('revision')
    motif()
    const { w, h, phone } = app
    const palette = palettes[colors]
    rect(g, 0, 0, w, h, paper)
    const width = phone ? Math.min(w - 84, (h - 133) * 0.55) : Math.min(h - 186, (w - 211) * 0.5)
    size = width / 16
    x = phone ? (w - width) / 2 : w * 0.5 - width - 71
    y = phone ? 57 : (h - width) / 2
    const mx = phone ? x : w * 0.5 + 49,
      my = phone ? y + width + 64 : y
    const sw = phone ? width : width + 20,
      sh = phone ? h - my - 53 : width
    title(g, tr('Переплетение', 'Drawdown'), x, y - (phone ? 28 : 51), phone ? 22 : 34, dark)
    mono(g, '16 × 16', x + width, y - (phone ? 27 : 50), phone ? 13 : 15, dark, 'right')
    title(g, tr('Образец', 'Cloth'), mx, my - (phone ? 29 : 51), phone ? 22 : 34, dark)
    for (let j = 0; j < 2; j++)
      rect(g, mx + sw - 54 + 28 * j, my - (phone ? 40 : 63), 23, 23, palette[j], 12, '#48302266')
    for (let j = 0; j < 16; j++) {
      if (j % 2 === 0) mono(g, j + 1, x - 10, y + (j + 0.5) * size, phone ? 10 : 12, dark, 'right')
      for (let i = 0; i < 16; i++) {
        const u = x + i * size,
          v = y + j * size
        const k = 16 * j + i
        rect(g, u, v, size - 1, size - 1, palette[1 - bit(a.warp, k)], 0, '#2c201933', 0.64)
        if (bit(a.warnings, k))
          rect(
            g,
            u + size * 0.315,
            v + size * 0.315,
            size * 0.37,
            size * 0.37,
            '#02b3cc',
            2,
            dark,
            1,
          )
      }
    }
    rect(g, x - 2, y - 2, width + 3, width + 3, null, 0, dark, 1)
    g.save()
    g.shadowColor = '#210d103b'
    g.shadowBlur = 15
    g.shadowOffsetY = 6
    rect(g, mx, my, sw, sh, dark)
    g.restore()
    g.save()
    g.beginPath()
    g.rect(mx, my, sw, sh)
    g.clip()
    g.drawImage(swatch.canvas, mx, my, sw, sw)
    if (sw < sh) g.drawImage(swatch.canvas, mx, my + sw, sw, sw)
    g.restore()
    for (let i = 0; i < 64; i++) {
      const u = mx + ((i + 0.5) * sw) / 64
      line(
        g,
        [
          [u, my + sh],
          [u + 2 * Math.sin(i), my + sh + 6 + 3 * Math.sin(i * 7.7)],
        ],
        palette[0],
        Math.max(1, sw / 114),
      )
    }
    const warn = get('full')
      ? tr('Нить без зацепления', 'Unbound thread')
      : get('broken')
        ? get('broken') + tr(' пересечений в зоне риска', ' flagged crossings')
        : tr('В пределах лимита', 'Within limit')
    const report =
      tr('Макс. протяжка ', 'Longest float ') + get('longest') + (get('full') ? '+' : '')
    if (phone) mono(g, report + '  ·  ' + warn, w / 2, h - 21, 12, dark, 'center')
    else {
      txt(
        g,
        tr(
          'Нажми или веди по сетке. Цвет основы сверху.',
          'Click or drag. A dark square lifts the warp.',
        ),
        x,
        y + width + 50,
        15,
        dark,
      )
      mono(g, report + '    /    ' + warn, mx, my + sh + 50, 14, get('broken') ? '#9c2440' : dark)
    }
  }
  function move(p) {
    app.c.style.cursor = within(p, x, y, size * 16, size * 16) ? 'crosshair' : 'default'
    if (!painting) return
    const i = Math.floor((p.x - x) / size),
      j = Math.floor((p.y - y) / size)
    if (i < 0 || i > 15 || j < 0 || j > 15 || last === i + j * 16) return
    last = i + j * 16
    e.flip(i, j, value, mirror)
  }
  reset()
  return {
    draw,
    reset,
    resize() {
      dirty = true
    },
    press(p) {
      if (!within(p, x, y, size * 16 - 0.001, size * 16 - 0.001)) return
      remember()
      last = -1
      painting = true
      value = !bit(a.warp, Math.floor((p.x - x) / size) + 16 * Math.floor((p.y - y) / size))
      move(p)
    },
    move,
    release() {
      painting = false
    },
  }
}
