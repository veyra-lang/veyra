import { createElement as h, useState, useMemo, useRef, useEffect } from 'react'
import {
  createSheet,
  timeSeries,
  dependencyGraph,
  vectorIndex,
  textIndex,
  auditJoin,
  diffLines,
  packSprites,
  pose2D,
  cpuProfile,
  compareProfiles,
} from '../../packages/tools/index.mjs'
import { VirtualList, useCell, PointCloud } from '../../packages/react/index.mjs'
import {
  createRoot as vRoot,
  useState as vState,
  createElement as node,
} from '../../packages/react/dom.mjs'
import { catalog } from '../../gallery/catalog.mjs'
import { download, saveCanvas } from '../../gallery/paint.mjs'

const fmt = v => v.toLocaleString('en-US', { maximumFractionDigits: 2 })
const ink = '#1d2821',
  red = '#bb3616',
  green = '#276c4d',
  sky = '#295e96'
const row = (...children) => h('div', { className: 'row control' }, ...children)
const btn = (text, onClick, props = {}) =>
  h('button', { type: 'button', onClick, className: 'btn secondary', ...props }, text)
const metric = (title, val) =>
  h('div', { className: 'measure' }, h('small', null, title), h('strong', null, val))
const fig = (caption, ...content) => h('figure', null, ...content, h('figcaption', null, caption))
const select = (label, choices, value, change) =>
  h(
    'label',
    null,
    label,
    h(
      'select',
      { value, onChange: e => change(+e.target.value) },
      choices.map((s, i) => h('option', { key: i, value: i }, s)),
    ),
  )
const slider = (label, min, max, step, value, change) =>
  h(
    'label',
    { className: 'slider' },
    label,
    h('input', { type: 'range', min, max, step, value, onChange: e => change(+e.target.value) }),
    h('b', null, fmt(value)),
  )
const box = (label, value, update) =>
  h(
    'label',
    null,
    label,
    h('textarea', {
      rows: 7,
      spellCheck: false,
      value,
      onChange: e => update(e.target.value),
      maxLength: 32000,
    }),
  )
const table = (heads, rows) =>
  h(
    'div',
    { className: 'tablewrap' },
    h(
      'table',
      null,
      h(
        'thead',
        null,
        h(
          'tr',
          null,
          heads.map((s, i) => h('th', { key: i, scope: 'col' }, s)),
        ),
      ),
      h(
        'tbody',
        null,
        rows.map((r, j) =>
          h(
            'tr',
            { key: j },
            r.map((v, k) => h('td', { key: k }, v)),
          ),
        ),
      ),
    ),
  )
const details = text => h('p', { className: 'explain' }, text)
const listOf = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))
function Quote({ sheet, i, chosen }) {
  const total = useCell(sheet, i * 4 + 3)
  return h(
    'span',
    { className: 'quote' },
    h('b', null, 'Item ' + (i + 1)),
    h('span', null, '$' + fmt(total)),
  )
}
function sheet() {
  const data = useMemo(() => {
    const x = []
    for (let i = 0; i < 16384; i++) {
      const n = x.length
      x.push(6 + (i % 18), 3 + (i % 8), ['*', n, n + 1], ['+', n, n + 2])
    }
    return createSheet(x)
  }, [])
  const [id, pick] = useState(0),
    [changed, setChanged] = useState(0)
  const base = 4 * id,
    price = useCell(data, base),
    qty = useCell(data, base + 1),
    total = useCell(data, base + 3)
  function apply(offset, v) {
    setChanged(data.set(base + offset, v))
  }
  return h(
    'div',
    { className: 'sheet-demo' },
    h(
      'div',
      null,
      h('h2', null, 'Item ' + (id + 1)),
      slider('Unit price', 1, 95, 1, price, v => apply(0, v)),
      slider('Quantity', 1, 32, 1, qty, v => apply(1, v)),
      h('p', { className: 'quote-calc' }, `$${price} × ${qty} + $${price} labour`),
      row(metric('Quote', '$' + fmt(total)), metric('Last edit', changed + ' / 65,536 cells')),
      details(
        'Use the arrow keys to select another row. End jumps to item 16,384. The selected row has a second reference to the unit price for labour.',
      ),
    ),
    h(VirtualList, {
      label: 'Product quotes',
      count: 16384,
      estimate: 41,
      height: 328,
      onSelect: i => {
        pick(i)
        setChanged(0)
      },
      className: 'quotes',
      renderItem: (i, active) => h(Quote, { sheet: data, i, chosen: active }),
    }),
  )
}
const spike = 610791
function series() {
  const data = useMemo(() => {
    const values = new Float64Array(1048576)
    for (let i = 0; i < values.length; i++)
      values[i] =
        15 +
        Math.sin(0.002 * i) * 1.56 +
        Math.cos(0.186 * i) * 3 +
        Math.sin(i * 0.0121) * 1.7 +
        (i % 23547 === 5 ? 22 : 0)
    values[spike] = 173.8
    values.fill(NaN, 413600, 446801)
    return timeSeries(values)
  }, [])
  const [power, zoom] = useState(0)
  const len = 2 ** (20 - power),
    start = Math.max(0, Math.min(data.length - len, spike - (len >> 1))),
    end = start + len
  const bins = data.window(860, start, end),
    info = data.range(start, end)
  const d = [],
    gap = [],
    peaks = []
  for (let i = 0; i < bins.hi.length; i++) {
    const x = (i / bins.hi.length) * 860 + 16
    if (bins.gaps[i]) gap.push('M' + x + ' 7v222')
    if (bins.hi[i] < 0) continue
    const high = 230 - data.at(bins.hi[i]) * 1.22,
      low = 230 - data.at(bins.lo[i]) * 1.22
    const cmd =
      'M' + x + ' ' + Math.round(high) + 'V' + Math.max(Math.round(high) + 2, Math.round(low))
    ;(bins.hi[i] === spike ? peaks : d).push(cmd)
  }
  return h(
    'div',
    null,
    row(
      metric('Frames', fmt(len)),
      metric('Worst frame', fmt(info.max) + ' ms'),
      metric('Index', fmt(info.hi)),
      metric('Missing', fmt(info.missing)),
    ),
    fig(
      'Grey marks missing frames. The red line is the original peak, rather than a bucket average.',
      h(
        'svg',
        { viewBox: '0 0 892 250', 'aria-hidden': true },
        [16, 50, 100, 150].map((n, i) =>
          h('path', {
            key: i,
            d: 'M16 ' + (230 - 1.22 * n) + 'h860',
            stroke: '#c8c8bd',
            strokeDasharray: '3 4',
          }),
        ),
        h('path', { d: gap.join(''), stroke: '#d3d3ca', strokeWidth: 1.4 }),
        h('path', {
          d: d.join(''),
          stroke: green,
          strokeWidth: Math.max(1.6, 720 / bins.hi.length),
        }),
        h('path', { d: peaks.join(''), stroke: red, strokeWidth: 4 }),
      ),
    ),
    row(
      slider('Zoom', 0, 14, 1, power, zoom),
      btn('Go to peak', () => zoom(14)),
      btn('Entire trace', () => zoom(0)),
    ),
  )
}
function graph() {
  const names = [
    'Input',
    'Codec',
    'Clock',
    'Terrain',
    'Camera',
    'Physics',
    'World',
    'Render',
    'Game',
  ]
  const edges = [
    [0, 4],
    [0, 5],
    [1, 3],
    [2, 5],
    [3, 6],
    [4, 7],
    [5, 6],
    [6, 7],
    [7, 8],
  ]
  const [loop, cycle] = useState(true),
    [root, pick] = useState(1)
  if (loop) edges.push([7, 6])
  const data = dependencyGraph(names.length, edges),
    affected = data.affected(root)
  const xy = [
    [70, 51],
    [70, 159],
    [70, 267],
    [238, 159],
    [238, 51],
    [238, 267],
    [422, 197],
    [597, 106],
    [791, 106],
  ]
  const fill = i => (root === i ? ink : affected.includes(i) ? green : '#e4e6dc')
  return h(
    'div',
    null,
    row(
      select('Changed module', names, root, pick),
      btn(loop ? 'Remove cycle' : 'Introduce cycle', () => cycle(!loop)),
      metric('Cyclic modules', String(data.nodes.filter(n => n.cycle).length)),
      metric('Downstream', String(affected.length)),
    ),
    h(
      'svg',
      { viewBox: '0 0 861 324', 'aria-hidden': true },
      edges.map(([a, b], i) => {
        const [x, y] = xy[a],
          [u, v] = xy[b],
          s = a > b ? -1 : 1,
          c = a > b ? red : affected.includes(a) || a === root ? green : '#939b89'
        const start = x + 57 * s,
          end = u - 57 * s
        return h(
          'g',
          { key: i },
          h('path', {
            d: `M${start} ${y}C${start + s * 50} ${y + a * (a > b ? 14 : 0)} ${end - s * 45} ${v + 7 * (a > b)} ${end} ${v}`,
            fill: 'none',
            stroke: c,
            strokeWidth: 2,
          }),
          h('path', { d: `M${end} ${v}l${-8 * s} -5v10Z`, fill: c }),
        )
      }),
      xy.map(([x, y], i) =>
        h(
          'g',
          { key: i },
          h('rect', {
            x: x - 57,
            y: y - 21,
            width: 114,
            height: 42,
            rx: 4,
            fill: fill(i),
            stroke: data.nodes[i].cycle ? red : fill(i),
            strokeWidth: 3,
          }),
          h(
            'text',
            {
              x,
              y: y + 6,
              textAnchor: 'middle',
              fill: root === i || affected.includes(i) ? 'white' : ink,
              fontSize: 16,
            },
            names[i],
          ),
        ),
      ),
    ),
    h(
      'div',
      { role: 'status' },
      'After an edit to ' +
        names[root] +
        ', revisit ' +
        (affected.map(i => names[i]).join(', ') || 'no other modules') +
        '. ' +
        (loop ? 'World and Render form a cycle.' : 'There are no cycles.'),
    ),
  )
}
const biomes = [
  'Mangrove',
  'Canyon',
  'Taiga',
  'Alpine lake',
  'Savanna',
  'Reef',
  'Tundra',
  'Jungle',
  'Dunes',
  'Birch wood',
]
const values = [
  [0.93, 0.89, 0.95, 0.1],
  [0.85, 0.1, 0.13, 0.86],
  [0.22, 0.22, 0.85, 0.39],
  [0.28, 0.88, 0.4, 0.92],
  [0.91, 0.16, 0.54, 0.12],
  [0.9, 1, 0.28, 0.05],
  [0.05, 0.48, 0.1, 0.15],
  [1, 0.77, 1, 0.63],
  [0.99, 0.05, 0.06, 0.22],
  [0.42, 0.51, 0.73, 0.11],
]
function vectors() {
  const [query, update] = useState([0.3, 0.7, 0.52, 0.9])
  const data = useMemo(() => vectorIndex(values.flat(), 4), [])
  const matches = data.search(query, 5)
  return h(
    'div',
    { className: 'duet' },
    h(
      'div',
      null,
      ['Warmth', 'Water', 'Vegetation', 'Relief'].map((name, i) =>
        h(
          'div',
          { key: i },
          slider(name, 0, 1, 0.01, query[i], v => update(query.map((x, j) => (i === j ? v : x)))),
        ),
      ),
    ),
    h(
      'div',
      { className: 'ranked' },
      matches.length
        ? matches.map(({ index, similarity }) =>
            h(
              'div',
              { key: index },
              h(
                'div',
                { className: 'spread' },
                h('strong', null, biomes[index]),
                h('code', null, similarity.toFixed(5)),
              ),
              h('meter', {
                min: 0,
                max: 1,
                value: Math.max(0, similarity),
                'aria-label': biomes[index],
              }),
            ),
          )
        : 'The all-zero query has no direction.',
    ),
  )
}
function text() {
  const sample = catalog.map(m => m.name + ' — ' + m.pitch).join('\n')
  const [corpus, change] = useState(sample),
    [needle, search] = useState('train')
  const items = corpus.split('\n')
  const db = useMemo(() => textIndex(corpus.split('\n')), [corpus])
  const hits = db.search(needle, 6)
  return h(
    'div',
    null,
    row(
      h(
        'label',
        null,
        'Query',
        h('input', {
          type: 'search',
          value: needle,
          maxLength: 500,
          onChange: e => search(e.target.value),
        }),
      ),
      metric('Documents', fmt(items.length)),
      metric('Postings', fmt(db.postings)),
    ),
    h(
      'ol',
      { className: 'results' },
      hits.length
        ? hits.map(({ index, score }) =>
            h('li', { key: index }, h('code', null, score.toFixed(3)), items[index]),
          )
        : h('li', null, 'No documents matched.'),
    ),
    h(
      'details',
      null,
      h('summary', null, 'Replace the corpus'),
      box('One document per line', corpus, v => change(v.split('\n').slice(0, 1024).join('\n'))),
      btn('Reset documents', () => change(sample)),
    ),
  )
}
function join() {
  const [left, l] = useState('A12\nA12\nB07\nC38\nD05'),
    [right, r] = useState('A12\nA12\nA12\nB07\nC38\nZ77')
  const keys = text => text.split('\n').map(s => s.trim() || null)
  const x = keys(left),
    y = keys(right),
    out = auditJoin(x, y, { limit: 8 })
  return h(
    'div',
    null,
    h('div', { className: 'duet' }, box('Order IDs', left, l), box('Payment order IDs', right, r)),
    row(
      metric('Joined rows', fmt(out.rows)),
      metric('Many-to-many keys', fmt(out.manyToMany)),
      metric('Orders left out', fmt(out.unmatchedLeft)),
      metric('Unlinked payments', fmt(out.unmatchedRight)),
    ),
    details('First eight matches, in original row order. An empty line is a missing key.'),
    table(
      ['Key', 'Order row', 'Payment row'],
      Array.from(out.left, (v, i) => [x[v], v + 1, out.right[i] + 1]),
    ),
  )
}
function diff() {
  const [a, left] = useState('state stamina = 10\npub fn sprint() {\n    stamina -= 2\n}\n')
  const [b, right] = useState(
    'state stamina = 10\npub fn sprint() {\n    guard stamina >= 3 else { return }\n    stamina -= 3\n}\n',
  )
  const list = a.split('\n').length + b.split('\n').length > 2500 ? null : diffLines(a, b)
  return h(
    'div',
    null,
    h('div', { className: 'duet' }, box('Original', a, left), box('Edited', b, right)),
    !list
      ? details('Keep this interactive example under 2,500 lines across both inputs.')
      : h(
          'pre',
          { className: 'changes' },
          list.map(({ op, text }, i) =>
            h(
              'span',
              { key: i, className: op },
              (op === 'insert' ? '+ ' : op === 'remove' ? '− ' : '  ') +
                text.replace(/[\r\n]+$/, ''),
            ),
          ),
        ),
    row(
      btn('Download original', () => download(a, 'before.vey', 'text/plain')),
      btn('Download edited', () => download(b, 'after.vey', 'text/plain')),
    ),
  )
}

function atlas() {
  const initial = useMemo(
    () =>
      listOf(46, i => ({
        width: 15 + ((i * 89) % 54),
        height: 18 + ((i * 47) % 55),
        name: 'glyph-' + i,
      })),
    [],
  )
  const [images, setImages] = useState(initial),
    [width, setWidth] = useState(512),
    [pad, gap] = useState(3),
    [error, fail] = useState('')
  const canvas = useRef(null)
  const data = useMemo(() => packSprites(images, { width, padding: pad }), [images, width, pad])
  useEffect(() => {
    const ctx = canvas.current.getContext('2d')
    ctx.clearRect(0, 0, width, data.height)
    for (const [i, p] of data.sprites.entries()) {
      const { x, y, width: w, height: h } = p
      if (images[i].src) {
        ctx.drawImage(images[i].src, x, y)
        continue
      }
      ctx.save()
      ctx.translate(x + w / 2, y + h / 2)
      ctx.scale(w / 2, h / 2)
      ctx.fillStyle = [ink, green, sky, red, '#e1a032'][i % 5]
      const rows = 3 + (i % 9)
      ctx.beginPath()
      for (let j = 0; j < rows * 2; j++) {
        const a = (Math.PI * j) / rows,
          r = j % 2 ? 0.42 + (i % 5) * 0.11 : 1
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
      }
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#fffbec'
      ctx.beginPath()
      ctx.arc(0, 0, 0.17, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }, [images, width, pad])
  useEffect(
    () => () => {
      for (const entry of images) entry.src?.close?.()
    },
    [images],
  )
  async function load(ev) {
    const files = [...ev.target.files]
    ev.target.value = ''
    const next = []
    try {
      if (files.length < 1 || files.length > 32) throw Error('Use up to 32 small PNG images.')
      for (const f of files) {
        if (f.type !== 'image/png' || f.size > 1024 * 1024)
          throw Error('Use PNG images no larger than 1 MiB.')
        const bytes = new DataView(await f.slice(0, 24).arrayBuffer())
        if (
          bytes.byteLength < 24 ||
          bytes.getUint32(0) !== 0x89504e47 ||
          bytes.getUint32(16) > 224 ||
          bytes.getUint32(20) > 224
        )
          throw Error('Maximum sprite size is 224 × 224.')
        const src = await createImageBitmap(f)
        if (src.width > 224 || src.height > 224) {
          src.close()
          throw Error('Sprite too large.')
        }
        next.push({ src, name: f.name, width: src.width, height: src.height })
      }
      setImages(next)
      fail('')
    } catch (error) {
      next.forEach(s => s.src.close())
      fail(String(error))
    }
  }
  return h(
    'div',
    null,
    row(
      select('Sheet width', ['256', '512', '1,024'], Math.log2(width) - 8, i =>
        setWidth(2 ** (8 + i)),
      ),
      slider('Padding', 0, 12, 1, pad, gap),
      metric('Pixels', width + ' × ' + data.height),
      metric('Coverage', (data.occupancy * 100).toFixed(1) + '%'),
    ),
    h(
      'div',
      { className: 'sprite' },
      h('canvas', {
        ref: canvas,
        width,
        height: data.height,
        role: 'img',
        'aria-label':
          images.length + ' packed shapes in a ' + width + ' by ' + data.height + ' image',
      }),
    ),
    row(
      h(
        'label',
        null,
        'PNG sprites',
        h('input', { type: 'file', multiple: true, accept: 'image/png', onChange: load }),
      ),
      btn('Save PNG', () => saveCanvas(canvas.current, 'atlas')),
      btn('Save JSON', () =>
        download(
          JSON.stringify(
            data.sprites.map((s, i) => ({ name: images[i].name, ...s })),
            null,
            2,
          ),
          'atlas.json',
          'application/json',
        ),
      ),
      btn('Reset', () => {
        setImages(initial)
        fail('')
      }),
    ),
    error
      ? h('p', { role: 'alert' }, error)
      : details(
          'Each input can be up to 224 × 224 px. The on-page preview scales the output to fit.',
        ),
  )
}
const parents = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9]
const from = [
  0, 0, 0, 0, -66, 0, 0, -36, 0, -24, -1, -0.38, 0, 46, -0.36, 24, -1, 0.71, 0, 46, 0.2, -12, 0,
  0.37, 0, 69, -0.38, 12, 0, -0.48, 0, 69, 0.81,
]
const to = [
  -6, -30, -0.24, 0, -66, 0.11, 0, -36, 0, -24, -1, -1.7, 0, 46, -0.59, 24, -1, 2.1, 0, 46, 0.73,
  -12, 0, -1.2, 0, 69, 1.3, 12, 0, 0.86, 0, 69, -0.8,
]
function rig() {
  const skeleton = useMemo(() => pose2D(parents, from, to), [])
  const [t, setT] = useState(0.36),
    [playing, play] = useState(false),
    [bones, show] = useState(true)
  useEffect(() => {
    if (!playing) return
    let frame
    const start = performance.now()
    const step = now => {
      setT(0.5 - 0.5 * Math.cos((now - start) * 0.004))
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  function draw(t, x, ghost) {
    const m = skeleton.blend(t)
    const point = i => [m[i * 6 + 4], m[i * 6 + 5]]
    const p = (n, k) => m[6 * n + k]
    return h(
      'g',
      { transform: `translate(${x} 193)`, opacity: ghost ? 0.37 : 1, key: x },
      h('ellipse', { cx: 6, cy: 144, rx: 52, ry: 7, fill: '#b6b9b0' }),
      ...[5, 6, 9, 10, 7, 8, 1, 3, 4].map(i => {
        const [x, y] = point(i),
          [u, v] = point(parents[i])
        return h('line', {
          key: i,
          x1: x,
          x2: u,
          y1: y,
          y2: v,
          stroke: i === 1 ? red : i >= 7 ? ink : i < 5 ? green : sky,
          strokeWidth: i === 1 ? 48 : i >= 7 ? 20 : 14,
          strokeLinecap: 'round',
        })
      }),
      h('circle', { cx: p(2, 4), cy: p(2, 5), r: 25, fill: ink }),
      h('circle', { cx: p(2, 4) + 10, cy: p(2, 5) - 3, r: 6, fill: 'white' }),
      ...[8, 10].map(i =>
        h('rect', {
          key: 'f' + i,
          x: p(i, 4) - 10,
          y: p(i, 5) - 6,
          width: 33,
          height: 14,
          rx: 6,
          fill: ink,
        }),
      ),
      ...(bones
        ? parents.map((v, i) =>
            h('circle', {
              key: 'j' + i,
              cx: p(i, 4),
              cy: p(i, 5),
              r: 4.5,
              stroke: ink,
              fill: '#fff6d8',
            }),
          )
        : []),
    )
  }
  return h(
    'div',
    null,
    h(
      'svg',
      {
        viewBox: '0 0 840 361',
        role: 'img',
        'aria-label': 'Start, blended and end poses of an articulated figure',
      },
      draw(0, 146, true),
      draw(t, 420, false),
      draw(1, 694, true),
    ),
    row(
      slider('Blend', 0, 1, 0.005, t, v => {
        setT(v)
        play(false)
      }),
      btn(playing ? 'Pause' : 'Play', () => play(!playing)),
      btn(bones ? 'Hide joints' : 'Show joints', () => show(!bones)),
    ),
    details('11 bones · 66 matrix coefficients. Start and end are shown in grey.'),
  )
}
function sampleProfile(after) {
  return {
    nodes: [
      { id: 1, children: [2, 3], callFrame: { functionName: 'frame' } },
      { id: 2, callFrame: { functionName: 'mesh' } },
      { id: 3, callFrame: { functionName: 'shade' } },
    ],
    samples: [1, 2, 2, 3],
    timeDeltas: after ? [120, 900, 930, 200] : [150, 440, 340, 1220],
  }
}
function profile() {
  const [inputs, update] = useState(() =>
    [false, true].map(after => ({
      data: cpuProfile(sampleProfile(after)),
      name: 'Sample ' + (after ? 'B' : 'A'),
    })),
  )
  const [message, setMessage] = useState('')
  const [a, b] = inputs,
    changes = compareProfiles(a.data, b.data)
  async function upload(e, id) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try {
      if (file.size > 12 * 1024 * 1024) throw Error('Use a profile under 12 MiB.')
      const data = cpuProfile(JSON.parse(await file.text()))
      update(items => items.map((old, j) => (j === id ? { name: file.name, data } : old)))
      setMessage('')
    } catch (err) {
      setMessage(String(err))
    }
  }
  return h(
    'div',
    null,
    h(
      'div',
      { className: 'duet' },
      inputs.map((sample, i) =>
        h(
          'label',
          { key: i },
          i ? 'After' : 'Before',
          h('input', { type: 'file', accept: '.cpuprofile,.json', onChange: e => upload(e, i) }),
          h('small', null, sample.name + ' · ' + fmt(sample.data.micros / 1000) + ' ms'),
        ),
      ),
    ),
    message && h('p', { role: 'alert' }, message),
    table(
      ['Function', 'Before (ms)', 'After (ms)', 'Change (ms)'],
      changes
        .slice(0, 18)
        .map(item => [
          h('span', { title: item.url + ' ' + item.line }, item.name),
          fmt(item.before / 1000),
          fmt(item.after / 1000),
          h(
            'strong',
            { style: { color: item.delta > 0 ? red : green } },
            (item.delta > 0 ? '+' : '') + fmt(item.delta / 1000),
          ),
        ]),
    ),
    details(
      'Up to 18 functions, ordered by largest increase in self time. The two built-in traces are synthetic examples.',
    ),
  )
}
const pointsX = Array.from({ length: 320 }, (_, i) => i),
  pointsY = pointsX.map(i => +(Math.sin(i * 0.07) + Math.sin(i * 0.113) * 0.39).toFixed(3))
const domain = [-5, 325, -1.5, 1.5]
function renderer() {
  const box = useRef(null),
    [info, update] = useState('Ready')
  useEffect(() => {
    const root = vRoot(box.current)
    const keys = ['A', 'B', 'C', 'D', 'E']
    function Tag({ label }) {
      const [clicks, inc] = vState(0)
      return node(
        'button',
        { className: 'tag', onClick: () => inc(clicks + 1), type: 'button' },
        label + ' · ' + clicks,
      )
    }
    const draw = () => root.render(keys.map(label => node(Tag, { key: label, label })))
    draw()
    const next = box.current.parentNode.querySelector('#shift')
    const reorder = () => {
      keys.unshift(keys.pop())
      const diff = draw()
      update(keys.join(' ') + ' · ' + diff.moves + ' DOM move · ' + diff.created + ' new elements')
    }
    next.addEventListener('click', reorder)
    return () => {
      next.removeEventListener('click', reorder)
      root.unmount()
    }
  }, [])
  return h(
    'div',
    null,
    h('h2', null, 'Preserve component state'),
    details(
      'Click a letter, then move the last button to the front. Each counter belongs to its key.',
    ),
    h('div', { ref: box, className: 'tags' }),
    h('button', { id: 'shift', type: 'button', className: 'btn' }, 'Rotate keys'),
    h('output', null, info),
    h('h2', { className: 'chart-heading' }, 'A chart with a text route'),
    h(PointCloud, {
      label: 'Two oscillators.',
      description:
        'A 320-point sample of two summed sine waves. Inspect any point in the table below.',
      x: pointsX,
      y: pointsY,
      domain,
      height: 205,
      onSelect: i => update('Point ' + (i + 1)),
    }),
  )
}
export const views = {
  sheet,
  series,
  graph,
  vectors,
  text,
  join,
  diff,
  atlas,
  rig,
  profile,
  renderer,
}
