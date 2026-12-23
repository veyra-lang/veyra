import { rect, circle, txt, mono, title, line, clamp, download, within } from '../paint.mjs'
const words = [
  ['the', 0, 107, 96, 124],
  ['red', 1, 255, 65, 58],
  ['fox', 2, 221, 156, 97],
  ['saw', 3, 187, 172, 221],
  ['a', 0, 98, 98, 130],
  ['blue', 1, 62, 136, 255],
  ['bird', 2, 88, 209, 204],
  ['fly', 3, 191, 169, 231],
  ['gold', 1, 255, 190, 20],
  ['green', 1, 14, 203, 127],
  ['owl', 2, 203, 161, 135],
  ['sang', 3, 205, 156, 218],
  ['past', 0, 109, 102, 128],
]
const white = '#fbf6fc',
  dim = '#b9accc',
  rose = '#ffb6dd',
  dark = '#191422'
const rgb = channels => 'rgb(' + Array.from(channels, Math.round).join(',') + ')'
const coloring = i => rgb(words[i].slice(2))
export default function make(app) {
  document.body.classList.add('attn')
  const { e, a, get, tr, g } = app
  let chosen = 6,
    mask = true,
    temp = 1,
    tokens = [],
    dirty = true,
    hover = -1,
    mx,
    my,
    cell,
    links = []
  let previous = null
  const select = app.select('position', [], v => pick(+v))
  const word = app.select(
    'token',
    words.map(([k], i) => [i, k]),
    v => {
      previous = { weights: a.weights.slice(), id: chosen, word: tokens[chosen] }
      tokens[chosen] = +v
      run()
    },
  )
  const masked = app.select(
    'mask',
    [
      [1, tr('Только прошлое', 'Causal')],
      [0, tr('Всё предложение', 'Full context')],
    ],
    v => {
      mask = !!+v
      run()
    },
  )
  const temperature = app.range(
    'temperature',
    tr('Температура', 'Temperature'),
    0.2,
    3,
    1,
    0.05,
    v => {
      temp = v
      run()
    },
    v => v.toFixed(2),
  )
  app.button('save', 'CSV ↓', () => {
    const csv = ['token,' + tokens.map(i => words[i][0]).join(',')]
    tokens.forEach((v, i) =>
      csv.push(words[v][0] + ',' + a.weights.slice(8 * i, 8 * i + 8).join(',')),
    )
    download(csv.join('\r\n') + '\r\n', 'attention-weights.csv', 'text/csv')
  })
  app.hint(tr('Выбери слово на схеме и замени в списке.', 'Select a row, then replace its word.'))
  function pick(i) {
    chosen = clamp(i, 0, 7)
    select.value = String(chosen)
    word.value = String(tokens[chosen])
    dirty = true
  }
  function run() {
    select.replaceChildren()
    tokens.forEach((v, i) => {
      e.token(i, ...words[v].slice(1))
      select.add(new Option(String(i + 1) + ' · ' + words[v][0], i))
    })
    e.run(temp, mask)
    pick(chosen)
  }
  function reset() {
    tokens = Array.from({ length: 8 }, (_, i) => i)
    previous = null
    chosen = 6
    temp = 1
    temperature.update(1)
    mask = true
    masked.value = '1'
    hover = -1
    run()
  }
  function draw() {
    if (!dirty) return
    dirty = false
    const { w, h, phone } = app
    rect(g, 0, 0, w, h, dark)
    const margin = phone ? 21 : (w - Math.min(w - 108, 1160)) / 2
    const width = w - 2 * margin
    title(g, 'Attention Atlas', margin, phone ? 33 : 51, phone ? 24 : 35, white)
    mono(
      g,
      phone ? 'Q · Kᵀ / 2' : 'softmax(Q · Kᵀ / √4) · V',
      w - margin,
      phone ? 33 : 51,
      phone ? 12 : 16,
      rose,
      'right',
    )
    txt(
      g,
      tr(
        'Одна учебная голова внимания. Признаки заданы вручную.',
        'One teaching head with hand-written features.',
      ),
      margin,
      phone ? 64 : 91,
      phone ? 12 : 15,
      dim,
    )
    const point = word => words[word][0]
    const space = width / 8,
      row = phone ? 147 : 206
    links = []
    const cx = i => margin + (i + 0.5) * space
    const q = chosen * 8
    for (let i = 0; i < 8; i++) {
      const weight = a.weights[q + i]
      if (!weight || i === chosen) continue
      const k = Math.abs(i - chosen)
      const peak = row - (phone ? 33 + k * 5 : 62 + k * 9)
      g.beginPath()
      g.moveTo(cx(chosen), row)
      g.bezierCurveTo(cx(chosen), peak, cx(i), peak, cx(i), row)
      g.strokeStyle = coloring(tokens[i])
      g.globalAlpha = Math.min(1, 0.32 + 3 * weight)
      g.lineWidth = 0.85 + weight * (phone ? 7 : 15)
      g.stroke()
      g.globalAlpha = 1
    }
    for (const [i, t] of tokens.entries()) {
      const x = cx(i),
        height = phone ? 31 : 44
      const bw = space - (phone ? 3 : 12)
      links.push([x - bw * 0.5, row - height / 2, bw, height])
      rect(g, ...links[i], i === chosen ? rose : '#352841', 5)
      txt(g, point(t), x, row, phone ? 12 : 19, i === chosen ? dark : white, 'center')
      mono(
        g,
        (100 * a.weights[q + i]).toFixed(1) + '%',
        x,
        row + height * 0.92,
        phone ? 10 : 13,
        dim,
        'center',
      )
    }
    cell = phone
      ? Math.min(38, (h - 410) / 8)
      : Math.min((h - 342) / 8, (width * 0.55 - 96) / 8, 62)
    mx = phone ? (w - cell * 8) / 2 + 16 : margin + 73
    my = row + (phone ? 79 : 112)
    for (let i = 0; i < 8; i++) {
      const y = my + cell * i
      txt(
        g,
        point(tokens[i]),
        mx - 12,
        y + cell / 2,
        phone ? 11 : 15,
        i === chosen ? rose : dim,
        'right',
      )
      txt(g, point(tokens[i]), mx + (i + 0.5) * cell, my - 15, phone ? 10 : 12, dim, 'center')
      for (let j = 0; j < 8; j++) {
        const x = mx + cell * j,
          weight = a.weights[i * 8 + j]
        const col =
          mask && j > i
            ? '#241e2e'
            : `rgb(${Math.round(52 + 203 * Math.sqrt(weight))},${Math.round(35 + 127 * Math.sqrt(weight))},${Math.round(104 + 90 * Math.sqrt(weight))})`
        rect(g, x, y, cell - 2, cell - 2, col, 2)
        if (weight >= 0.01)
          mono(
            g,
            Math.round(100 * weight),
            x + cell * 0.5,
            y + cell * 0.5,
            cell < 33 ? 10 : 13,
            weight > 0.42 ? dark : white,
            'center',
          )
        if (hover === i * 8 + j) rect(g, x, y, cell - 2, cell - 2, null, 2, white, 1.3)
      }
    }
    rect(g, mx - 4, my + cell * chosen - 4, cell * 8 + 6, cell + 6, null, 4, rose, 1.7)
    const ox = phone ? margin : margin + width * 0.56,
      oy = phone ? my + 8 * cell + 43 : my + 6
    const span = w - margin - ox,
      val = a.output.subarray(3 * chosen, 3 * chosen + 3)
    const id =
      hover < 0
        ? q + a.weights.slice(q, q + 8).indexOf(Math.max(...a.weights.slice(q, q + 8)))
        : hover
    mono(
      g,
      point(tokens[id >> 3]) +
        ' ← ' +
        point(tokens[id % 8]) +
        '   ' +
        (100 * a.weights[id]).toFixed(3) +
        '%',
      ox,
      oy,
      phone ? 15 : 19,
      rose,
    )
    const yy = oy + (phone ? 30 : 62)
    txt(
      g,
      tr('Смешанный цвет', 'Weighted colour') + ' · ' + point(tokens[chosen]),
      ox,
      yy,
      phone ? 13 : 19,
      white,
    )
    let off = ox
    for (let j = 0; j < 8; j++) {
      const size = span * a.weights[q + j]
      if (size > 0) rect(g, off, yy + 22, size, phone ? 21 : 40, coloring(tokens[j]))
      off += size
    }
    rect(g, ox, yy + (phone ? 51 : 76), span, phone ? 26 : 42, rgb(val), 3)
    mono(
      g,
      'RGB   ' + Array.from(val, x => x.toFixed(1)).join('  '),
      ox,
      yy + (phone ? 96 : 146),
      phone ? 12 : 15,
      dim,
    )
    if (previous) {
      const ids = Array.from({ length: 8 }, (_, j) => j)
        .sort((l, r) => a.weights[q + r] - a.weights[q + l])
        .slice(0, 3)
      const y = yy + (phone ? 122 : 187)
      const label = point(previous.word) + ' → ' + point(tokens[previous.id])
      if (!phone || y + 90 < h) {
        mono(g, label, ox, y, phone ? 12 : 14, rose)
        for (const [i, j] of ids.entries()) {
          const start = (100 * previous.weights[q + j]).toFixed(1),
            end = (100 * a.weights[q + j]).toFixed(1)
          mono(
            g,
            point(tokens[j]).padEnd(6) + '  ' + start + '% → ' + end + '%',
            ox,
            y + 23 + i * (phone ? 17 : 21),
            phone ? 11 : 14,
            dim,
          )
        }
      }
    } else if (!phone) {
      const expl = tr(
        [
          'Выбери строку и замени слово.',
          'Высокая температура выравнивает веса.',
          'Цвет — сумма вкладов всех видимых слов.',
        ],
        [
          'Choose a row and replace its token.',
          'Raise the temperature to flatten the weights.',
          'The bottom strip is their weighted RGB sum.',
        ],
      )
      for (let i = 0; i < 3; i++) txt(g, expl[i], ox, yy + 200 + i * 25, 15, dim)
    }
  }
  function square(p) {
    const i = Math.floor((p.y - my) / cell),
      j = Math.floor((p.x - mx) / cell)
    return i < 0 || j < 0 || i > 7 || j > 7 ? -1 : i * 8 + j
  }
  reset()
  return {
    draw,
    reset,
    resize() {
      dirty = true
    },
    press(p) {
      const id = links.findIndex(r => within(p, ...r)),
        b = square(p)
      if (id >= 0) pick(id)
      else if (b >= 0) pick(b >> 3)
    },
    move(p) {
      const v = square(p)
      if (v !== hover) {
        hover = v
        dirty = true
      }
    },
    key(k) {
      if (k.startsWith('Arrow')) pick(chosen + (/Up|Left/.test(k) ? -1 : 1))
    },
  }
}
