import {
  rect,
  circle,
  line,
  txt,
  mono,
  clamp,
  surface,
  rng,
  download,
  within,
  shape,
} from '../paint.mjs'
const dark = '#163747',
  cream = '#f2f1e7',
  mint = '#9affa1',
  muted = '#a3bfca',
  palette = ['#174add', '#bd431e', '#706d64']
const id = i => 'ABCDEFGHI'[i]
export default function make(app) {
  document.body.classList.add('route')
  const { a, e, g, get, tr } = app
  let chosen = 6,
    drag = false,
    bg = null,
    area,
    hit = [],
    paths = [],
    clock = 0
  const stop = app.select(
    'stop',
    Array.from({ length: 9 }, (_, i) => [i, tr('Дом ', 'Stop ') + id(i)]),
    v => select(+v),
  )
  const due = app.range(
    'due',
    tr('Срок', 'Due'),
    1,
    60,
    13,
    1,
    v => {
      e.deadline(chosen, v)
      refresh()
    },
    v => v + ' min',
  )
  const fleet = app.select(
    'fleet',
    [
      [2, tr('2 курьера', '2 riders')],
      [1, tr('1 курьер', '1 rider')],
    ],
    v => {
      e.riders(+v)
      refresh()
    },
  )
  const bridges = tr(['Север', 'Центр', 'Юг'], ['North', 'Centre', 'South']).map((name, i) =>
    app.button('bridge' + i, name, () => bridge(i)),
  )
  app.button(
    'export',
    'CSV ↓',
    () => {
      const csv = ['id,x,y,deadline,rider,order,arrival']
      for (let i = 0; i < 9; i++) {
        const r = a['stop.rider'][i]
        csv.push(
          [
            id(i),
            a['stop.x'][i],
            a['stop.y'][i],
            a['stop.due'][i],
            r < 0 ? 'late' : r + 1,
            a['stop.rank'][i],
            r < 0 ? '' : a['stop.arrive'][i],
          ].join(','),
        )
      }
      download(csv.join('\r\n') + '\r\n', 'riders.csv', 'text/csv')
    },
    'action',
  )
  function select(i) {
    chosen = i
    stop.value = String(i)
    due.update(a['stop.due'][i])
  }
  function bridge(i) {
    e.bridge(i)
    refresh()
  }
  const xy = i => [a['stop.x'][i], a['stop.y'][i]]
  function refresh() {
    clock = 0
    bridges.forEach((b, i) => {
      const open = !!(get('bridges') & (1 << i))
      b.classList.toggle('closed', !open)
      b.setAttribute('aria-pressed', String(open))
    })
    paths = [0, 1].map(r => {
      const points = [[5, 6, 0]]
      let prev = 9
      for (let j = 0; j < a.span[r]; j++) {
        const next = a.plan[r * 9 + j]
        const [x, y] = xy(next),
          [ox, oy] = xy(prev)
        const cross = a.roads[prev * 10 + next]
        function add(x, y, d = 0) {
          const [u, v, t] = points.at(-1),
            delta = Math.abs(x - u) + Math.abs(y - v) + d
          if (delta) points.push([x, y, t + delta])
        }
        if (cross >= 0) {
          add(ox, cross)
          add(x, cross)
        } else add(x, oy)
        add(x, y)
        add(x, y, 1)
        prev = next
      }
      return points
    })
  }
  function reset() {
    e.init()
    fleet.value = '2'
    select(6)
    refresh()
  }
  function map() {
    const pixel = app.c.width / app.w
    const p = surface(Math.round(area.width * pixel), Math.round(area.height * pixel))
    const { w, h } = area
    const r = rng(1417)
    p.scale(pixel, pixel)
    rect(p, 0, 0, area.width, area.height, '#f2eee1')
    for (let i = -1; i < 15; i++)
      for (let j = -1; j < 13; j++) {
        if (i === 6 || i === 7) continue
        const x = (i + 1) * w,
          y = (j + 1) * h
        const park = r() < 0.17
        rect(
          p,
          x + 2.5,
          y + 2.5,
          w - 5,
          h - 5,
          park ? '#acd1ac' : r() > 0.56 ? '#d9d4c6' : '#ddd8c9',
          2,
        )
        if (park) {
          for (let l = 0; l < 12; l++)
            circle(
              p,
              x + w * (0.2 + 0.63 * r()),
              y + h * (0.2 + 0.6 * r()),
              1.2 + 2 * r(),
              '#79ac82',
            )
        } else {
          const cols = w > 45 ? 3 : 2
          for (let l = 0; l < cols; l++) {
            const a = x + 5 + (l * (w - 10)) / cols,
              sz = (w - 10) / cols
            rect(p, a, y + 6, sz - 2, (h - 12) * (0.45 + 0.5 * r()), '#c1bba8', 1)
          }
        }
      }
    for (let i = 0; i < area.height; i++) {
      const v =
        1 + 0.1 * Math.sin((i / area.height) * 17) + 0.085 * Math.cos((i / area.height) * 32)
      rect(p, (8 - v) * w, i, 2 * v * w, 1.3, '#81c3cc')
      rect(p, (8 - v * 0.94) * w, i, 1.88 * v * w, 1.3, '#99d6df')
    }
    for (let i = 0; i < 76; i++)
      line(
        p,
        [[w * (7.3 + r() * 1.25), r() * area.height]].flatMap(([x, y]) => [
          [x, y],
          [x, y + 8 + r() * 13],
        ]),
        '#e8ffff88',
        1,
      )
    for (const [x, y, name] of [
      [2.3, 1.12, 'MILLS'],
      [11.7, 5.1, 'NORTH QUAY'],
      [4.4, 10.3, 'EASTON'],
      [12.4, 12.2, 'ALDER'],
    ]) {
      mono(p, name, x * w, y * h, Math.min(w * 0.38, 15), '#5164478f', 'center')
    }
    return p.canvas
  }
  function resize() {
    const { w, h, phone } = app
    const width = phone ? w : Math.min(w - 374, h * 1.548),
      height = phone ? Math.min(w * 0.85, h - 248) : h
    area = { width, height, w: width / 16, h: height / 14 }
    bg = null
  }
  function draw() {
    const { w, h, phone } = app
    const { width: mw, height: mh, w: sx, h: sy } = area
    const point = ([x, y]) => [(x + 1) * sx, (y + 1) * sy]
    if (!bg) bg = map()
    rect(g, 0, 0, w, h, dark)
    g.drawImage(bg, 0, 0, mw, mh)
    const radius = phone ? 12 : 17
    for (let j = 0; j < 3; j++) {
      const [x, y] = point([7, 2 + j * 4]),
        closed = !(get('bridges') & (1 << j))
      rect(
        g,
        x - 1.09 * sx,
        y - 6,
        2.18 * sx,
        12,
        closed ? '#c76955' : cream,
        1,
        closed ? '#963535' : '#a08c66',
      )
      if (closed) {
        circle(g, x, y, radius, '#be3c27', cream, 2)
        mono(g, '×', x, y, 20, cream, 'center')
      }
    }
    const now = clock % (get('duration') + 3)
    const couriers = []
    for (const [r, route] of paths.entries()) {
      if (route.length === 1) continue
      const points = route.map(p => point(p))
      line(g, points, '#fffdf4', phone ? 6 : 8)
      line(g, points, palette[r], phone ? 3 : 4)
      for (let i = 1; i < route.length; i++) {
        const s = route[i - 1][2],
          f = route[i][2]
        if (now >= s && now < f) {
          const q = (now - s) / (f - s)
          couriers.push([
            points[i - 1][0] * (1 - q) + points[i][0] * q,
            points[i - 1][1] * (1 - q) + points[i][1] * q,
            r,
          ])
        }
      }
    }
    const [dx, dy] = point([5, 6])
    rect(g, dx - radius, dy - radius, radius * 2, radius * 2, dark, 2, cream, 2)
    mono(g, 'D0', dx, dy, radius * 0.79, cream, 'center')
    for (let i = 0; i < 9; i++) {
      const [x, y] = point(xy(i)),
        r = a['stop.rider'][i]
      circle(g, x, y, radius, r < 0 ? palette[2] : palette[r], cream, 2.4)
      mono(g, id(i), x, y, radius, cream, 'center')
      if (chosen === i) circle(g, x, y, radius + 4, null, dark, 2)
    }
    couriers.forEach(([x, y, r]) => {
      circle(g, x, y, radius * 0.49, '#fffdf8', palette[r], 2.7)
      circle(g, x, y, 2.4, palette[r])
    })
    const left = phone ? 20 : mw + 37,
      right = w - (phone ? 19 : 37),
      ty = phone ? mh + 30 : 51
    txt(g, tr('Последняя миля', 'Last Mile'), left, ty, phone ? 22 : 31, cream)
    mono(
      g,
      '09:' + String(Math.floor(now)).padStart(2, '0'),
      right,
      ty,
      phone ? 14 : 18,
      mint,
      'right',
    )
    const report =
      get('served') +
      tr(' из 9 вовремя', ' / 9 on time') +
      '   ·   ' +
      get('duration') +
      tr(' мин', ' min')
    mono(g, report, left, ty + (phone ? 32 : 55), phone ? 16 : 19, mint)
    const start = ty + (phone ? 63 : 112),
      rh = phone ? Math.min(31, (h - start - 69) / 5) : Math.min(48, (h - start - 90) / 9)
    const gap = phone ? 20 : 0,
      span = phone ? (right - left - gap) / 2 : right - left
    hit = []
    const ids = Array.from({ length: 9 }, (_, i) => i).sort((a1, b1) => {
      const rank = x => (a['stop.rider'][x] < 0 ? 3 : a['stop.rider'][x]) * 10 + a['stop.rank'][x]
      return rank(a1) - rank(b1)
    })
    for (const [i, n] of ids.entries()) {
      const x = left + (phone && i >= 5 ? span + gap : 0),
        y = start + rh * (phone ? i % 5 : i)
      hit.push([x, y - rh * 0.48, span, rh, n])
      const r = a['stop.rider'][n]
      if (n === chosen) rect(g, x - 6, y - rh * 0.47, span + 12, rh * 0.93, '#284e5d', 4)
      circle(g, x + 10, y, phone ? 9 : 13, r < 0 ? '#687a81' : palette[r], cream, 1)
      mono(g, id(n), x + 10, y, phone ? 11 : 15, cream, 'center')
      const who = r < 0 ? tr('мимо', 'late') : 'R' + (r + 1) + ' · ' + a['stop.rank'][n]
      mono(g, who, x + (phone ? 29 : 48), y, phone ? 11 : 15, r < 0 ? '#ffc49a' : cream)
      const eta = r < 0 ? '—' : a['stop.arrive'][n]
      mono(g, eta + ' / ' + a['stop.due'][n], x + span - 4, y, phone ? 12 : 15, muted, 'right')
    }
    const lines = tr(
      ['Прибытие / срок, минуты от 9:00.', 'Передвигай точки, перекрывай мосты.'],
      ['Arrival / deadline in minutes after 09:00.', 'Move a stop or close a bridge.'],
    )
    lines.forEach((s, i) => txt(g, s, left, h - 44 + 22 * i, phone ? 12 : 14, muted))
  }
  function point(p) {
    return [p.x / area.w - 1, p.y / area.h - 1]
  }
  function press(p) {
    for (const [x, y, w, h, n] of hit)
      if (within(p, x, y, w, h)) {
        select(n)
        return
      }
    const [x, y] = point(p)
    for (let i = 0; i < 3; i++)
      if (Math.abs(x - 7) < 0.68 && Math.abs(y - 2 - 4 * i) < 0.65) {
        bridge(i)
        return
      }
    for (let i = 0; i < 9; i++) {
      const [x0, y0] = xy(i)
      if (Math.hypot(x0 - x, y0 - y) < 0.78) {
        drag = true
        select(i)
        return
      }
    }
  }
  function move(p) {
    if (!drag) return
    const [x, y] = point(p).map(Math.round)
    if (x === a['stop.x'][chosen] && y === a['stop.y'][chosen]) return
    e.move(chosen, x, y)
    refresh()
  }
  reset()
  resize()
  return {
    draw,
    press,
    move,
    release() {
      drag = false
    },
    resize,
    update(dt) {
      clock += dt * 2
    },
    reset,
  }
}
