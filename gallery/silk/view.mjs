import { Timeline } from '../../src/index.mjs'
import {
  rect,
  circle,
  ellipse,
  line,
  shape,
  title,
  txt,
  mono,
  clamp,
  tau,
  rng,
  surface,
  gradient,
} from '../paint.mjs'
const ink = '#1c2726',
  vermilion = '#c43220',
  paper = '#f2e7cb'
function pine(g, x, y, w, k, shade, rand) {
  g.save()
  g.translate(x, y)
  g.scale(w, w)
  g.rotate(k)
  const knots = [
    [0, 0],
    [4, -23],
    [-4, -55],
    [4, -75],
    [1, -100],
  ]
  for (let i = 1; i < knots.length; i++) line(g, [knots[i - 1], knots[i]], shade, 9 - i * 1.65)
  for (let j = 0; j < 7; j++) {
    const side = j % 2 ? 1 : -1,
      r = 44 - j * 4
    const px = side * r * (0.61 + rand() * 0.28),
      py = -34 - j * 10
    line(
      g,
      [
        [1, py + 13],
        [px * 0.65, py + 8],
        [px, py - 2],
      ],
      shade,
      Math.max(1, 4 - j * 0.42),
    )
    for (let i = 0; i < 13; i++) {
      const n = (rand() - 0.5) * r
      ellipse(
        g,
        px + n,
        py - rand() * 8 - 0.13 * n,
        rand() * 8 + 4,
        rand() * 4 + 2,
        shade,
        rand() * 0.32 - 0.2,
      )
    }
  }
  g.restore()
}
function mountains(w, h, idx) {
  const g = surface(w, h),
    rand = rng(282 + idx * 177),
    shade = ['#889389', '#627672', '#354d48'][idx]
  for (let i = 0; i < 13; i++) {
    const x = rand() * w,
      base = h * (0.84 + 0.07 * idx),
      ht = h * (0.2 + 0.49 * rand()) * (1 - idx * 0.1),
      wide = w * (0.12 + 0.13 * rand())
    const pts = []
    for (let j = -54; j <= 54; j++) {
      const t = j / 54
      const m = Math.exp(-4.2 * Math.abs(t) ** 1.39)
      pts.push([x + t * wide, base - ht * m + Math.sin(j * 0.6) * 4 + rand() * 12])
    }
    shape(g, pts, gradient(g, 0, base - ht, 0, base, shade + '98', shade + '10', paper + '00'))
    for (let j = 0; j < 120; j++) {
      const p = pts[Math.floor(rand() * pts.length)]
      line(g, [p, [p[0] + rand() * 15 - 7, p[1] + rand() * 66]], shade + '18', 0.6 + rand() * 2)
    }
    for (let j = 0; j < 9; j++) {
      const [x, y] = pts[40 + Math.floor(rand() * 25)]
      pine(g, x, y, 0.048 + rand() * 0.12, rand() * 0.5 - 0.25, shade + '86', rand)
    }
  }
  return g.canvas
}
function runner(g, x, y, angle, time, flying) {
  g.save()
  g.translate(x, y)
  g.rotate(angle)
  g.scale(1.09, 1.09)
  const s = flying ? Math.sin(time * 7) * 4 : 0
  line(
    g,
    [
      [0, 1],
      [-6, 10 + s],
      [-18, 14 + s],
    ],
    ink,
    5,
  )
  line(
    g,
    [
      [0, 1],
      [9, 9 - s],
      [5, 18],
    ],
    ink,
    5,
  )
  shape(
    g,
    [
      [-5, -14],
      [4, -12],
      [5, -3],
      [12, 7],
      [-13, 4],
      [-7, -1],
    ],
    ink,
  )
  line(
    g,
    [
      [1, -11],
      [8, -13],
      [17, flying ? -23 : -7],
    ],
    ink,
    4,
  )
  line(
    g,
    [
      [-3, -11],
      [-12, -7],
      [-20, -1],
    ],
    ink,
    3.8,
  )
  circle(g, 2, -19, 6, ink)
  shape(
    g,
    [
      [-12, -21],
      [3, -31],
      [17, -19],
    ],
    ink,
  )
  line(
    g,
    [
      [-6, -14],
      [6, -12],
    ],
    vermilion,
    4,
  )
  g.restore()
}
export default function make(app) {
  document.body.classList.add('thread')
  const { e, a, g, get, tr } = app,
    history = new Timeline(app.vm, { steps: 480 })
  const layers = [0, 1, 2].map(i => mountains(1430, 790, i))
  const tex = surface(730, 610),
    rand = rng(741)
  for (let i = 0; i < 49000; i++) {
    tex.fillStyle = '#77562f18'
    tex.fillRect(rand() * 730, rand() * 610, rand() * 2.9, 0.4 + rand() * 0.85)
  }
  const grain = g.createPattern(tex.canvas, 'repeat')
  let difficulty = 0,
    auto = false,
    pressed = false,
    carry = 0,
    lastHeld = false,
    rewind = false
  function reset() {
    e.reset(difficulty)
    pressed = false
    lastHeld = false
    carry = 0
    history.clear()
  }
  app.select(
    'course',
    [
      [0, tr('Долина', 'Valley')],
      [1, tr('Перевал', 'Mountain pass')],
    ],
    v => {
      difficulty = +v
      reset()
    },
  )
  const assist = app.button('watch', tr('Показать ритм', 'Watch the rhythm'), b => {
    auto = !auto
    b.classList.toggle('active', auto)
    reset()
    b.textContent = auto
      ? tr('Играть самому', 'Take control')
      : tr('Показать ритм', 'Watch the rhythm')
  })
  const rewindButton = app.button(
    'reverse',
    tr('Удерживать для отмотки', 'Hold to rewind'),
    () => {},
  )
  rewindButton.onpointerdown = ev => {
    rewindButton.setPointerCapture(ev.pointerId)
    rewind = true
  }
  rewindButton.onlostpointercapture = rewindButton.onpointerup = () => (rewind = false)
  app.hint(tr('Пробел — трос · R — отмотка', 'Space to hook · R to rewind'))
  reset()
  function down() {
    if (auto) {
      assist.click()
      return
    }
    if (get('phase') === -1 || get('phase') === 2) reset()
    pressed = true
    e.grab()
  }
  function up() {
    pressed = false
    if (!auto) e.release()
  }
  function update(dt) {
    carry += dt * 120
    if (rewind || app.keys.has('KeyR')) {
      if (history.length) history.rewind(Math.max(1, Math.floor(carry) * 2))
      carry = 0
      return
    }
    while (carry >= 1) {
      carry--
      if (auto) {
        if (get('phase') === 0) e.grab()
        if (get('timing') && get('attached') >= 0 && get('x') - a['branch.x'][get('attached')] > 78)
          e.release()
        if (get('attached') < 0 && get('next') < 11 && get('x') > a['branch.x'][get('next')] - 165)
          e.grab()
      } else if (!pressed && get('attached') >= 0) e.release()
      if (get('phase') === 1) {
        history.save()
        e.step()
      }
    }
  }
  function draw(t) {
    const { w, h, phone } = app
    const x = get('x'),
      y = get('y'),
      state = get('phase'),
      b = get('attached')
    const s = phone ? Math.min(h / 760, w / 670) : Math.min(h / 671, w / 1140)
    const sc = w / s,
      horizon = phone ? h * 0.34 : h * 0.13
    rect(g, 0, 0, w, h, gradient(g, 0, 0, 0, h, '#f3e7c9', '#efe2c3', '#f9f0d7'))
    const sun = phone ? w * 0.68 : w * 0.72
    circle(g, sun, h * 0.286, phone ? 68 : 97, '#c7462b')
    g.save()
    for (let j = 0; j < 3; j++) {
      const len = Math.max(1300, w),
        offset = (x * (0.065 + j * 0.11)) % len
      g.globalAlpha = [0.53, 0.61, 0.8][j]
      const dy = h * 0.1 + j * h * 0.143
      for (let k = -1; k <= 1; k++) g.drawImage(layers[j], -offset + k * len, dy, len, h * 0.87)
    }
    g.restore()
    for (let j = 0; j < 8; j++) {
      const xx = sun - 119 + j * 23 + Math.sin(t * 0.3 + j) * 12,
        yy = h * 0.24 + Math.sin(j * 0.88 + t * 0.5) * 14
      line(
        g,
        [
          [xx - 7, yy - 3 - Math.cos(t * 3 + j) * 3],
          [xx, yy],
          [xx + 6, yy - 4 - Math.cos(t * 3 + j) * 2],
        ],
        '#47463b',
        1.4,
      )
    }
    g.save()
    g.translate(w * 0.285 - x * s, horizon)
    g.scale(s, s)
    const random = rng(1302)
    for (let j = -1; j < 12; j++) {
      const left = j === -1 ? -83 : j === 11 ? 3720 : a['branch.x'][j]
      const top = j === -1 ? 321 : j === 11 ? 330 : a['branch.y'][j]
      if (left < x - 0.4 * sc - 200 || left > x + sc + 200) continue
      const side = j % 2 === 0 ? 1 : -1
      if (j < 0 || j === 11) {
        const edge = j < 0 ? 14 : 3577
        const base = j < 0 ? -sc : 4400
        shape(
          g,
          [
            [base, top],
            [edge, top],
            [edge - 12 * side, top + 84],
            [edge - 27 * side, top + 115],
            [edge, 1010],
            [base, 1010],
          ],
          ink,
        )
        pine(g, j < 0 ? -90 : 3690, top, 1.8, side * -0.5, ink, random)
        continue
      }
      // A living cantilever reaches in from the top of the scroll.
      const ax = left + side * 90
      line(
        g,
        [
          [ax - 16 * side, -510],
          [ax, top - 125],
          [ax + 6 * side, top - 50],
          [left + 43 * side, top - 13],
          [left, top - 7],
        ],
        ink,
        10,
      )
      pine(g, ax, top - 53, 0.86, 0.27 * side, ink, random)
      pine(g, left + 41 * side, top - 16, 0.46, -side * 0.41, ink, random)
      line(
        g,
        [
          [left, top - 8],
          [left, top + 28],
        ],
        vermilion,
        2.1,
      )
      const active = get('next') === j || b === j
      circle(g, left, top, active ? 12 : 8, vermilion)
      circle(g, left, top, 4, paper)
      if (active) circle(g, left, top, 18 + 3 * Math.sin(t * 5), null, vermilion, 2)
      if (b === j)
        line(
          g,
          [
            [left, top],
            [x + 10, y - 16],
          ],
          vermilion,
          3.4,
        )
    }
    for (let j = 20; j >= 1; j--) {
      const i = j - 1
      const pts = [j, i].map(k => [
        a['silk.x'][k],
        a['silk.y'][k] + Math.sin(0.36 * k + t * 4) * Math.min(5, k),
      ])
      line(g, pts, vermilion, 6.1 - j * 0.22)
    }
    runner(g, x, y, clamp(get('vy') * 0.00085, -0.37, 0.48), t, state === 1)
    for (let j = 0; j < 41; j++) {
      const dx =
        ((((j * 713 + 3000 - t * 32 - x * 0.33) % (sc + 250)) + (sc + 250)) % (sc + 250)) -
        0.285 * sc
      const dy = ((j * 361 + t * 20) % 660) - 90
      ellipse(g, dx, dy, 5, 1.6, j % 4 === 0 ? '#b3281da3' : '#7a463444', j + t * 1.44)
    }
    g.restore()
    rect(g, 0, 0, w, h, grain)
    const m = phone ? 18 : 48
    title(g, tr('Алая нить', 'Red Thread'), m, phone ? 54 : 51, phone ? 42 : 54, ink)
    mono(g, Math.max(0, Math.floor(x / 10)) + ' / 360 m', w - m, 49, phone ? 13 : 18, ink, 'right')
    rect(g, w - m - (phone ? 125 : 230), 71, phone ? 125 : 230, 2, '#beaf8e')
    rect(g, w - m - (phone ? 125 : 230), 71, (phone ? 125 : 230) * clamp(x / 3600), 3, vermilion)
    const label =
      state === 2
        ? tr('Долина пройдена', 'Across the valley')
        : state < 0
          ? tr('Попробуй ещё раз', 'Try again')
          : state === 0
            ? tr('Зажми, чтобы зацепиться', 'Hold to catch the branch')
            : get('timing')
              ? tr('Отпусти!', 'Release!')
              : b >= 0
                ? tr('Держи…', 'Hold…')
                : tr('Лови следующую ветку', 'Catch the next branch')
    rect(g, 0, h - 140, w, 140, gradient(g, 0, h - 140, 0, h, '#f3e8cd00', paper, paper))
    title(g, label, w / 2, h - 68, phone ? 31 : 43, get('timing') ? vermilion : ink, 'center')
    txt(
      g,
      state === 2
        ? get('elapsed').toFixed(2) + tr(' с · Нажми для повтора', ' s · Tap to restart')
        : tr('Отпусти на подъёме, чтобы набрать высоту', 'Let go on the upswing to gain height'),
      w / 2,
      h - 25,
      phone ? 13 : 15,
      '#655446',
      'center',
    )
  }
  return {
    draw,
    update,
    reset,
    press: down,
    release: up,
    key(k) {
      if (k === 'Space') down()
    },
    up(k) {
      if (k === 'Space') up()
    },
    pause(b) {
      if (b) pressed = false
    },
  }
}
