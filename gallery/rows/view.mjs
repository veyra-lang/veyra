import { rect, txt, mono, clamp, number, gradient, download, csvCell, line } from '../paint.mjs'
import { readCSV, numeric } from './csv.mjs'
const dark = '#17352d',
  soft = '#5f7167',
  accent = '#087b54'
const fmt = n =>
  !Number.isFinite(n)
    ? '—'
    : Math.abs(n) > 1e6 || (Math.abs(n) < 0.01 && n !== 0)
      ? n.toPrecision(3)
      : String(+n.toFixed(2))
export default function make(app) {
  const { a, e, g, get, tr } = app
  let data = null,
    range = [
      [0, 63],
      [0, 63],
    ],
    charts = [],
    drag,
    dirty = true,
    last = 0,
    painted = 0
  let labels = tr(['Сумма покупки', 'Минуты в пути'], ['Order value', 'Travel minutes'])
  function filters(axes = [0, 1]) {
    const t = performance.now()
    for (const i of axes) (i === 0 ? e.filterX : e.filterY)(...range[i])
    e.aggregate()
    last = performance.now() - t
    dirty = true
  }
  function reset() {
    range = [
      [0, 63],
      [0, 63],
    ]
    filters()
  }
  function sample() {
    data = null
    labels = tr(['Сумма покупки', 'Минуты в пути'], ['Order value', 'Travel minutes'])
    e.sample()
    reset()
    xsel.hidden = ysel.hidden = true
  }
  function columns() {
    if (!data) return
    const ix = +xsel.value,
      iy = +ysel.value
    labels = [data.header[ix], data.header[iy]]
    for (const [i, row] of data.rows.entries()) {
      a.x[i] = numeric(row[ix])
      a.y[i] = numeric(row[iy])
    }
    e.prepare(data.rows.length)
    reset()
  }
  app.upload('open', tr('Открыть CSV', 'Open CSV'), '.csv,.tsv,text/csv', async f => {
    if (f.size > 32 * 1024 * 1024) throw Error(tr('Максимум 32 МБ', '32 MiB maximum'))
    data = readCSV(await f.text())
    const choices = data.header
      .map((label, j) => ({
        label,
        j,
        n: data.rows.slice(0, 60).filter(row => Number.isFinite(numeric(row[j]))).length,
      }))
      .sort((a, b) => b.n - a.n)
    for (const sel of [xsel, ysel]) {
      sel.hidden = false
      sel.replaceChildren()
      for (const [j, label] of data.header.entries()) sel.add(new Option(label.slice(0, 26), j))
      sel.value = choices[+(sel === ysel)].j
    }
    columns()
  })
  const xsel = app.select('x-column', [], columns),
    ysel = app.select('y-column', [], columns)
  for (const s of [xsel, ysel]) s.style.maxWidth = '155px'
  app.button('data', tr('Пример', 'Sample data'), sample)
  app.button('clear', tr('Все строки', 'Clear filters'), reset)
  app.button(
    'export',
    tr('Выгрузить выборку ↓', 'Export selection ↓'),
    () => {
      const parts = [],
        keys = data ? data.header : ['value', 'minutes']
      const safe = v =>
        csvCell(/^[\s]*[=@+\-]/.test(v) && !Number.isFinite(numeric(v)) ? "'" + v : v)
      let out = keys.map(safe).join(',') + '\r\n'
      for (let i = 0; i < get('rows'); i++)
        if (a.keep[i >>> 5] & (1 << (i & 31))) {
          out += (data ? data.rows[i].map(safe).join(',') : a.x[i] + ',' + a.y[i]) + '\r\n'
          if (out.length > 262144) {
            parts.push(out)
            out = ''
          }
        }
      parts.push(out)
      download(new Blob(parts, { type: 'text/csv;charset=utf-8' }), 'filtered.csv')
    },
    'action',
  )
  sample()
  function draw() {
    const { w, h, phone } = app
    if (!dirty && painted === w * 1000 + h) return
    painted = w * 1000 + h
    dirty = false
    const m = phone ? 17 : 47,
      top = phone ? 145 : 149
    rect(g, 0, 0, w, h, '#edf1e8')
    mono(
      g,
      data ? tr('ЛОКАЛЬНЫЙ CSV', 'LOCAL CSV') : tr('СИНТЕТИЧЕСКИЕ ЗАКАЗЫ', 'SYNTHETIC ORDERS'),
      m,
      29,
      phone ? 10 : 13,
      soft,
    )
    const n = get('selected'),
      rows = get('rows')
    txt(g, number(n), m, phone ? 62 : 78, phone ? 33 : 51, dark)
    txt(
      g,
      '/ ' + number(rows),
      m + g.measureText(number(n)).width + 13,
      phone ? 66 : 88,
      phone ? 15 : 24,
      soft,
    )
    const invalid = rows - get('valid')
    const caption = tr('Строк с пропусками ', 'Invalid pairs ') + number(invalid)
    mono(g, caption, m, phone ? 101 : 126, 12, soft)
    const k = phone ? m : w * 0.5
    const y = phone ? 124 : 69
    for (let i = 0; i < 2; i++) {
      const label = tr('Среднее ', 'Mean ') + (i ? 'Y' : 'X')
      const x = phone ? k + i * w * 0.47 : k + i * w * 0.164
      if (phone) mono(g, label + '  ' + fmt(get(i ? 'sumY' : 'sumX') / n), x, y, 13, dark)
      else {
        mono(g, label, x, y - 14, 13, soft)
        txt(g, fmt(get(i ? 'sumY' : 'sumX') / n), x, y + 18, 26, dark)
      }
    }
    mono(
      g,
      (phone ? tr('Отбор и сумма ', 'Filter + sum ') : '') + last.toFixed(2) + tr(' мс', ' ms'),
      w - m,
      29,
      phone ? 11 : 14,
      accent,
      'right',
    )
    if (!phone)
      mono(g, tr('Фильтр и агрегация', 'Filter + aggregate'), w - m, 52, 12, soft, 'right')
    const cw = phone ? w - 2 * m : (w - 2 * m) * 0.565,
      dy = phone ? 140 : (h - top - 56) * 0.5
    charts = []
    for (let i = 0; i < 2; i++) {
      const cy = top + i * dy,
        all = a[i ? 'totalY' : 'totalX'],
        selected = a[i ? 'seenY' : 'seenX']
      const height = dy - (phone ? 75 : 90),
        baseline = cy + dy - 33,
        high = Math.max(1, ...all),
        bw = cw / 64
      const [start, end] = range[i]
      const lo = get(i ? 'lowY' : 'lowX'),
        hi = get(i ? 'highY' : 'highX')
      charts.push({ x: m, y: cy + 24, w: cw, h: dy - 27, i })
      txt(
        g,
        (i ? 'Y  /  ' : 'X  /  ') + labels[i].slice(0, phone ? 14 : 32),
        m,
        cy + 16,
        phone ? 15 : 19,
        dark,
      )
      mono(
        g,
        fmt(lo + ((hi - lo) * start) / 64) + ' … ' + fmt(lo + ((hi - lo) * (end + 1)) / 64),
        m + cw,
        cy + 16,
        phone ? 11 : 13,
        accent,
        'right',
      )
      rect(
        g,
        m + start * bw,
        baseline - height - 6,
        (end - start + 1) * bw,
        height + 6,
        '#cfebd1',
        2,
      )
      for (let j = 0; j < 64; j++) {
        const x = m + j * bw
        rect(
          g,
          x,
          baseline - (height * all[j]) / high,
          bw * 0.86,
          (height * all[j]) / high,
          '#b4c9ba',
          1.3,
        )
        rect(
          g,
          x,
          baseline - (height * selected[j]) / high,
          bw * 0.86,
          (height * selected[j]) / high,
          i ? '#087b70' : '#196243',
          1.4,
        )
      }
      line(
        g,
        [
          [m, baseline],
          [m + cw, baseline],
        ],
        soft,
      )
      for (const left of [start, end + 1])
        rect(g, m + left * bw - 1.6, baseline - height - 7, 3.2, height + 9, '#40966b', 1.6)
      mono(g, fmt(lo), m, baseline + 15, 12, soft)
      mono(g, fmt(hi), m + cw, baseline + 15, 12, soft, 'right')
    }
    const size = phone
      ? Math.min(h - top - dy * 2 - 58, cw)
      : Math.min(w - cw - 3 * m, h - top - 91)
    const x0 = phone ? w * 0.5 - size / 2 : w - m - size,
      y0 = phone ? top + dy * 2 + 9 : top + 45
    if (size > 50) {
      if (!phone) txt(g, tr('Плотность · X и Y', 'Joint density · X and Y'), x0, y0 - 29, 19, dark)
      rect(g, x0, y0, size, size, dark, 5)
      const max = Math.log1p(Math.max(...a.density)) || 1
      const cell = size / 64
      for (let j = 0; j < a.density.length; j++) {
        const v = Math.log1p(a.density[j]) / max
        if (!v) continue
        const hue = 165 - v * 90
        rect(
          g,
          x0 + (j % 64) * cell,
          y0 + (63 - Math.floor(j / 64)) * cell,
          cell + 0.17,
          cell + 0.17,
          `hsl(${hue} 73% ${17 + 56 * v}%)`,
        )
      }
      for (let j = 0; j <= 8; j++)
        line(
          g,
          [
            [x0, y0 + (j * size) / 8],
            [x0 + size, y0 + (j * size) / 8],
          ],
          '#d5ffe416',
        )
    }
    txt(
      g,
      tr(
        'Выдели интервал на гистограмме. Двойной клик снимает фильтр.',
        'Drag across either histogram to filter. Double-click to clear.',
      ),
      w * 0.5,
      h - 23,
      phone ? 11 : 15,
      soft,
      'center',
    )
  }
  const bin = (p, c) => clamp(Math.floor((64 * (p.x - c.x)) / c.w), 0, 63)
  function move(p) {
    if (!drag) return
    const { c, start } = drag,
      j = bin(p, c)
    const r = [Math.min(j, start), Math.max(j, start)]
    if (r[0] !== range[c.i][0] || r[1] !== range[c.i][1]) {
      range[c.i] = r
      filters([c.i])
    }
  }
  app.c.ondblclick = reset
  app.c.style.cursor = 'crosshair'
  return {
    reset,
    draw,
    move,
    resize() {
      dirty = true
    },
    press(p) {
      const c = charts.find(c => p.y >= c.y && p.y < c.y + c.h && p.x >= c.x && p.x <= c.x + c.w)
      if (c) {
        drag = { c, start: bin(p, c) }
        move(p)
      }
    },
    release() {
      drag = null
    },
  }
}
