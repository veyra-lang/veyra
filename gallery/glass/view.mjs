import {
  circle,
  gradient,
  glow,
  line,
  mono,
  rect,
  rng,
  shape,
  surface,
  tau,
  title,
  txt,
  within,
} from '../paint.mjs'
const gold = '#ecc981',
  white = '#ffefd2',
  slate = '#19233e'
const colors = [
  '#44526b',
  '#ff5e55',
  '#60f69a',
  '#ffde3d',
  '#549aff',
  '#fc77f4',
  '#4cf8ee',
  '#fff5dc',
]
const labels = ['', 'R', 'G', 'Y', 'B', 'M', 'C', 'W']
function rose(g, x, y, r, n, col, angle = 0) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  circle(g, 0, 0, r, null, col, 1)
  for (let i = 0; i < n; i++) {
    g.rotate(tau / n)
    g.beginPath()
    g.moveTo(0, 0)
    g.bezierCurveTo(-0.39 * r, -0.32 * r, -0.14 * r, -r, 0, -r)
    g.bezierCurveTo(0.14 * r, -r, 0.39 * r, -0.32 * r, 0, 0)
    g.strokeStyle = col
    g.lineWidth = 0.85
    g.stroke()
  }
  g.restore()
}
const polygon = (x, y, r, n, angle = 0) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((i * tau) / n + angle),
    y + r * Math.sin((i * tau) / n + angle),
  ])
function backdrop(app, x, y, s) {
  const px = app.c.width / app.w
  const p = surface(app.c.width, app.c.height)
  p.scale(px, px)
  const { w, h } = app
  const rand = rng(501)
  rect(p, 0, 0, w, h, gradient(p, 0, 0, 0, h, '#10132e', '#202749', '#0a1021'))
  const unit = Math.max(36, h / 13)
  for (let i = -1; i < w / unit; i++)
    for (let j = -1; j < h / unit; j++) {
      const a = unit * (i + 0.5 * (j % 2)),
        b = unit * j
      for (let k = 0; k < 4; k++) {
        const pt = polygon(a, b, unit * 0.7, 4, tau / 8)
        shape(
          p,
          [[a, b], pt[k], pt[(k + 1) % 4]],
          ['#6a324427', '#28347a46', '#29749929', '#371d564b'][Math.floor(rand() * 4)],
          '#10142655',
          2,
        )
      }
    }
  glow(p, w / 2, h / 2, h * 0.85, '#475dbb55')
  for (const z of [-1, 1]) {
    const cx = w / 2 + z * s * 6.83
    rose(p, cx, h * 0.5, h * 0.616, 18, '#d7ad6542')
    rose(p, cx, h * 0.5, h * 0.486, 12, '#ffc47144')
  }
  for (let i = 0; i < 620; i++) circle(p, rand() * w, rand() * h, rand() * 1.1, '#ecd89551')
  if (!app.phone) {
    for (const z of [-1, 1]) {
      const cx = w / 2 + z * (w / 2 - x / 2)
      glow(p, cx, h / 2, h * 0.46, '#10152cfc')
    }
  }
  const b = 7 * s
  for (const j of [16, 9, 3])
    rect(p, x - j, y - j, b + 2 * j, b + 2 * j, j === 3 ? '#1e2c47' : '#100f20', j, null)
  for (const j of [19, 16, 6])
    rect(
      p,
      x - j,
      y - j,
      b + 2 * j,
      b + 2 * j,
      null,
      j,
      j === 16 ? gold : '#a4875c',
      j === 16 ? 2 : 1,
    )
  for (let i = 0; i < 49; i++) {
    const u = x + (i % 7) * s,
      v = y + Math.floor(i / 7) * s
    rect(
      p,
      u + 1,
      v + 1,
      s - 2,
      s - 2,
      gradient(p, u, v, u + s, v + s, rand() < 0.5 ? '#283c60' : '#273254', '#131a32'),
      5,
      '#8e98b83b',
    )
    const tile = polygon(u + s / 2, v + s / 2, s * 0.47, 4)
    shape(p, tile, null, '#8e9aca24')
    circle(p, u + s / 2, v + s / 2, s * 0.062, '#9babc038')
  }
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 2; j++) {
      const u = x + i * b + (i ? 9 : -9),
        v = y + j * b + (j ? 9 : -9)
      shape(p, polygon(u, v, 16, 4), slate, gold, 2)
      circle(p, u, v, 3.8, gold)
    }
  return p.canvas
}
export default function make(app) {
  document.body.classList.add('glass')
  const { g, e, a, tr, get } = app
  const names = tr(
    ['Рассвет', 'Перекрёсток', 'Пурпур', 'Раздвоение', 'Белый свет', 'Близнецы', 'Три окна'],
    ['Matins', 'Crossing', 'Magenta', 'The fork', 'White light', 'Twins', 'Three panes'],
  )
  const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
  let x,
    y,
    s,
    bg,
    selected = -1,
    highlight = 0,
    announced = false,
    turnTime = 0,
    turnIndex = -1,
    focus = false
  const level = app.select(
    'room',
    names.map((n, i) => [i, roman[i] + ' · ' + n]),
    v => start(+v),
  )
  const undo = app.button('undo', tr('Назад', 'Undo'), () => {
    e.undo()
    focus = true
    sync()
  })
  const hint = app.button('clue', tr('Подсказка', 'Hint'), () => {
    e.hint()
    focus = true
    highlight = 2.4
    sync()
  })
  const next = app.button('advance', '', () => start((get('stage') + 1) % 7), 'action')
  app.hint(
    tr(
      'Поверни зеркало мышью или клавишей пробел.',
      'Click a mirror to turn it. Arrow keys and Space also work.',
    ),
  )
  function start(n) {
    e.init(n)
    focus = false
    highlight = 0
    turnIndex = -1
    level.value = String(n)
    announced = false
    sync()
  }
  function sync() {
    const won = !!get('complete')
    hint.disabled = won
    undo.disabled = !get('moves')
    next.disabled = !won
    next.textContent = get('stage') < 6 ? tr('Дальше', 'Next pane') : tr('В начало', 'First pane')
    if (!announced && won)
      app.say(
        get('cleared') !== 127
          ? tr('Окна горят. Открой следующий зал.', 'All panes lit. Open the next chamber.')
          : tr('Все семь залов пройдены', 'All seven chambers clear'),
      )
    announced = won
  }
  function turn(i) {
    if (e.turn(i)) {
      turnIndex = i
      turnTime = app.time
      highlight = 0
      sync()
    }
  }
  function coords(p) {
    return within(p, x, y, s * 7, s * 7)
      ? Math.floor((p.x - x) / s) + Math.floor((p.y - y) / s) * 7
      : -1
  }
  function draw(t, dt) {
    const { w, h, phone } = app
    if (!bg) {
      s = phone ? Math.min((w - 52) / 7, (h - 174) / 7) : Math.min((h - 62) / 7, (w - 520) / 7)
      x = w / 2 - 3.5 * s
      y = h / 2 - 3.5 * s
      bg = backdrop(app, x, y, s)
    }
    g.drawImage(bg, 0, 0, w, h)
    highlight -= dt
    const stage = get('stage'),
      cx = x / 2,
      moves = get('moves'),
      par = get('perfect')
    const status = get('locked') + ' / ' + get('required') + tr(' окон', ' panes')
    const line1 = tr('Ходов ', 'Turns ') + moves + '   ·   ' + tr('цель ', 'par ') + par
    if (phone) {
      if (h - 7 * s > 280) {
        const lesson =
          stage < 2
            ? tr('Нажми на зеркало, чтобы повернуть его.', 'Tap a mirror to turn it.')
            : stage === 2 || stage === 4
              ? tr('Смешай лучи в одном окне.', 'Mix the beams inside one pane.')
              : tr('Двойное зеркало разделяет свет.', 'A split mirror reflects a copy of the beam.')
        txt(g, lesson, w / 2, y + 7 * s + 101, 15, white, 'center')
        rose(g, w / 2, y - 119, 26, 8, gold, t * 0.04)
      }
      title(g, roman[stage] + '   ' + names[stage], w / 2, y - 61, 23, white, 'center')
      mono(g, line1 + '     ' + status, w / 2, y + 7 * s + 53, 14, gold, 'center')
    } else {
      rose(g, cx, h / 2 - 139, 55, 8, gold, t * 0.042)
      title(g, roman[stage], cx, h / 2 - 24, 28, gold, 'center')
      title(
        g,
        names[stage],
        cx,
        h / 2 + 23,
        Math.min(34, ((x - 52) / names[stage].length) * 1.52),
        white,
        'center',
      )
      mono(g, line1, cx, h / 2 + 88, 14, gold, 'center')
      mono(g, status, cx, h / 2 + 118, 14, white, 'center')
      for (let j = 0; j < 7; j++)
        shape(
          g,
          polygon(cx + (j - 3) * 22, h / 2 + 177, 6, 4),
          (get('mastered') >> j) & 1 ? gold : (get('cleared') >> j) & 1 ? '#8f826b' : null,
          j === stage ? white : gold,
          1.3,
        )
      const intro =
        stage < 2
          ? tr(
              ['Поверни зеркала.', 'Направь лучи', 'к окнам в тон.'],
              ['Turn the mirrors.', 'Send each beam', 'to its own colour.'],
            )
          : stage === 2 || stage === 4
            ? tr(
                ['Смешивай лучи', 'в одном окне.', 'Цвет должен совпасть.'],
                ['Mix the beams', 'inside one pane.', 'Match its colour.'],
              )
            : tr(
                ['Двойное зеркало', 'пропускает луч', 'и отражает копию.'],
                ['A split mirror', 'passes a beam on', 'and reflects a copy.'],
              )
      const rx = w - cx
      for (let j = 0; j < 3; j++)
        title(g, intro[j], rx, h / 2 - 130 + 29 * j, Math.min(21, x / 15), white, 'center')
      for (const [j, color] of [1, 2, 4, 5, 7].entries()) {
        const u = rx - 69,
          v = h / 2 - 10 + j * 35
        circle(g, u, v, 7, colors[color])
        const mixing = ['R', 'G', 'B', 'R + B', 'R + G + B'][j]
        mono(g, mixing, u + 19, v, 14, gold)
      }
    }
    const cx0 = i => x + ((i % 7) + 0.5) * s,
      cy0 = i => y + (0.5 + Math.floor(i / 7)) * s
    const dirs = [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ]
    for (let k = 0; k < 196; k++) {
      const col = a.light[k]
      if (!col) continue
      const i = k >> 2,
        u = cx0(i),
        v = cy0(i),
        [dx, dy] = dirs[k & 3]
      let len = s
      if ((i % 7) + dx < 0 || (i % 7) + dx > 6 || v + dy * s < y || v + dy * s >= y + s * 7)
        len *= 0.46
      const pts = [
        [u, v],
        [u + dx * len, v + dy * len],
      ]
      for (const [width, alpha] of [
        [0.28, '16'],
        [0.15, '40'],
        [0.063, 'ef'],
      ])
        line(g, pts, colors[col] + alpha, s * width)
      line(g, pts, '#ffffffcd', 1.25)
      const p = (t * 1.52 + k * 0.713) % 1
      circle(g, u + dx * p * len, v + dy * p * len, 2.4, '#ffffff')
    }
    for (let i = 0; i < 49; i++) {
      const kind = a['tile.kind'][i]
      if (!kind) continue
      const u = cx0(i),
        v = cy0(i),
        way = a['tile.way'][i],
        col = a['tile.target'][i]
      const active = col && a['tile.received'][i] === col
      g.save()
      g.translate(u, v)
      g.scale(s / 82, s / 82)
      if (kind < 3) {
        if (selected === i || (focus && i === get('cursor'))) {
          circle(
            g,
            0,
            0,
            37,
            '#d5a8562b',
            highlight > 0 && i === get('cursor') ? '#fff' : gold,
            2.7,
          )
          if (highlight > 0) glow(g, 0, 0, 61, '#ffeeabcd')
        }
        circle(g, 0, 0, 30, '#1b2439ac', '#c3a773', 1.3)
        for (let j = 0; j < 8; j++) {
          g.rotate(tau / 8)
          circle(g, 0, -30, 2, gold)
        }
        let angle = ((way ? -1 : 1) * tau) / 8
        if (turnIndex === i)
          angle -= ((Math.sign(angle) * tau) / 4) * (1 - Math.min(1, (t - turnTime) / 0.146))
        g.rotate(angle)
        rect(
          g,
          -36,
          -6,
          72,
          12,
          gradient(g, 0, -6, 0, 6, '#76b2c7', '#f7fcfc', '#477d97'),
          4,
          gold,
          1,
        )
        if (kind === 2)
          line(
            g,
            [
              [-30, 0],
              [30, 0],
            ],
            slate,
            3.2,
          )
        for (let j of [-35, 35]) circle(g, j, 0, 5, gold, slate, 1.6)
      } else {
        if (kind === 3 || active) glow(g, 0, 0, 58, colors[col] + '9d')
        if (kind === 3) {
          g.rotate((tau * way) / 4)
          shape(
            g,
            [
              [39, 0],
              [20, -12],
              [20, 12],
            ],
            colors[col],
          )
          circle(g, 0, 0, 26, colors[col], gold, 2)
          g.rotate((-tau * way) / 4)
          mono(g, labels[col], 0, 0, 18, slate, 'center')
        } else {
          shape(g, polygon(0, 0, 36, 8, tau / 16), slate, gold, 2)
          for (let j = 0; j < 8; j++) {
            g.rotate(tau / 8)
            shape(
              g,
              [
                [0, -12],
                [6, -23],
                [0, -30],
                [-6, -23],
              ],
              colors[col] + (active ? 'ff' : '87'),
            )
          }
          circle(g, 0, 0, 15, active ? colors[col] : slate, colors[col], 1.6)
          mono(g, labels[col], 0, 0, 15, active ? slate : colors[col], 'center')
        }
      }
      g.restore()
    }
  }
  start(0)
  return {
    draw,
    reset: () => start(get('stage')),
    resize() {
      bg = null
    },
    press(p) {
      focus = false
      turn(coords(p))
    },
    move(p) {
      selected = coords(p)
      app.c.style.cursor =
        selected >= 0 && [1, 2].includes(a['tile.kind'][selected]) ? 'pointer' : ''
    },
    key(k) {
      if (k === 'Space') turn(get('cursor'))
      if (k === 'Enter' && !next.disabled) next.click()
      if (k.startsWith('Arrow')) {
        e.select(/Right|Down/.test(k) ? 1 : -1)
        focus = true
      }
    },
  }
}
