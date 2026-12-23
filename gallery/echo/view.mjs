import {
  circle,
  ellipse,
  title,
  txt,
  mono,
  rect,
  line,
  shape,
  clamp,
  tau,
  pad,
  gradient,
  rng,
  surface,
} from '../paint.mjs'
const ink = '#141413',
  paper = '#e6dbc1',
  white = '#fff9eb',
  gold = '#ffc751'
function burglar(g, x, y, hue, phase, isGhost) {
  g.save()
  g.translate(x, y)
  ellipse(g, 6, 13, 22, 6, '#14151466')
  const s = Math.sin(phase)
  for (const d of [-1, 1]) {
    const off = d * (6 + s * 4)
    line(
      g,
      [
        [d * 3, 2],
        [off, 12],
        [off + 4, 12],
      ],
      ink,
      8,
    )
    line(
      g,
      [
        [d * 3, 2],
        [off, 12],
        [off + 4, 12],
      ],
      hue,
      4,
    )
  }
  rect(g, -10, -15, 21, 21, ink, 7, hue, 2)
  for (let i = 0; i < 3; i++) rect(g, -9, -11 + i * 5, 18, 2.1, hue)
  circle(g, 0, -24, 14, ink, hue, 2.5)
  ellipse(g, 3, -23, 10, 5, hue)
  for (const i of [1, 8]) circle(g, i, -23, 2, ink)
  rect(g, -17, -32, 34, 4, ink, 2, hue, 1)
  rect(g, -11, -42, 21, 11, ink, 3, hue, 1.7)
  if (isGhost)
    line(
      g,
      [
        [-5, -38],
        [5, -38],
      ],
      hue,
      1.5,
    )
  g.restore()
}
export default function make(app) {
  const { a, e, g, tr } = app,
    read = app.get
  const rand = rng(245)
  let panel,
    goal = null,
    frame = 0,
    lastTake = 0,
    scene = 1,
    clock = 0
  const texture = surface(880, 480)
  for (let i = 0; i < 42000; i++) {
    texture.fillStyle = rand() < 0.52 ? '#fff5d416' : '#18150a19'
    texture.fillRect(rand() * 880, rand() * 480, 1 + rand() * 2.2, rand() * 1.7)
  }
  function reset() {
    e.init(scene)
    lastTake = 0
    frame = 0
    goal = null
    clock = 0
  }
  const scenes = app.select(
    'scene',
    [
      [1, tr('Акт I · Касса', 'Act I · The till')],
      [2, tr('Акт II · Архив', 'Act II · Records')],
      [3, tr('Акт III · Сейф', 'Act III · The vault')],
    ],
    v => {
      scene = +v
      reset()
    },
  )
  function cut() {
    if (read('won')) {
      scene = (scene % 3) + 1
      scenes.value = scene
      reset()
    } else if (read('failed')) reset()
    else e.cut()
    goal = null
  }
  const cutBtn = app.button('cut', tr('Завершить дубль', 'Cut this take'), cut, 'action')
  app.button('undo', tr('↶ Отменить', '↶ Undo'), () => {
    e.undo()
    goal = null
    lastTake = read('take')
  })
  app.hint(tr('WASD или клик по полу · Пробел — монтаж', 'WASD or click the floor · Space to cut'))
  reset()
  function update(dt) {
    frame += dt * 60
    const keys = app.keys
    while (frame >= 1) {
      frame--
      const n = read('take')
      let dx =
        +(keys.has('KeyD') || keys.has('ArrowRight')) - +(keys.has('KeyA') || keys.has('ArrowLeft'))
      let dy =
        +(keys.has('KeyS') || keys.has('ArrowDown')) - +(keys.has('KeyW') || keys.has('ArrowUp'))
      if (app.phone) [dx, dy] = [-dy, dx]
      if (dx || dy) goal = null
      else if (goal) {
        dx = (goal.x - a['actor.x'][n]) / 4
        dy = (goal.y - a['actor.y'][n]) / 4
        if (Math.hypot(dx, dy) < 0.34) {
          goal = null
          dx = dy = 0
        }
      }
      if (dx || dy) clock += 0.21
      e.step(dx, dy)
      if (read('take') !== lastTake) {
        goal = null
        lastTake = read('take')
      }
    }
  }
  function draw(t) {
    const { w, h, phone } = app
    rect(g, 0, 0, w, h, '#171714')
    const n = read('take'),
      k = read('tick'),
      gate = read('gates')
    const scale = phone
      ? Math.min((w - 48) / 392, (h - 216) / 960)
      : Math.min((w - 95) / 960, (h - 206) / 392)
    const ww = (phone ? 392 : 960) * scale,
      hh = (phone ? 960 : 392) * scale,
      x0 = w / 2 - ww / 2,
      y0 = (h - hh) * 0.5
    panel = { x0, y0, scale, phone }
    const mode = read('won') ? 1 : read('failed') ? -1 : 0
    const main = tr('ВТОРОЙ ДУБЛЬ', 'SECOND TAKE')
    const top = Math.max(36, y0 - 59)
    title(g, main, phone ? 23 : x0, top, phone ? 25 : 51, white)
    const right = phone ? w - 23 : x0 + ww
    mono(
      g,
      tr('ДУБЛЬ ', 'TAKE ') + pad(n + 1) + ' / 05',
      right,
      top - 12,
      phone ? 11 : 15,
      gold,
      'right',
    )
    mono(g, ((720 - k) / 60).toFixed(2) + ' s', right, top + 14, phone ? 17 : 24, white, 'right')
    rect(g, x0, y0 - 25, ww, 3, '#554e3e')
    rect(g, x0, y0 - 25, ww * (1 - k / 720), 3, gold)
    g.save()
    g.translate(x0, y0)
    g.scale(scale, scale)
    if (phone) {
      g.translate(0, 960)
      g.rotate(-Math.PI / 2)
    }
    rect(g, -12, -12, 984, 416, '#38362c', 2, '#bba983', 1.8)
    rect(g, 0, 0, 960, 392, paper)
    for (let i = 0; i < 960; i += 32)
      for (let j = 0; j < 392; j += 32)
        rect(
          g,
          i,
          j,
          32,
          Math.min(32, 392 - j),
          ((i + j) / 32) % 2 ? '#e4d8ba' : '#dbccab',
          0,
          '#2d241826',
          0.8,
        )
    function boardNumber(text, u, v, size, color) {
      g.save()
      g.translate(u, v)
      if (phone) g.rotate(Math.PI / 2)
      mono(g, text, 0, 0, size, color, 'center')
      g.restore()
    }
    for (let i = 0; i < gate + 1; i++) {
      const room = 960 / (gate + 1),
        left = room * i
      rect(g, left + 17, 18, room - 34, 356, null, 0, '#5954416a', 1)
      for (const j of [0, 1]) {
        const py = j ? 344 : 20
        for (let l = 0; l < 3; l++) {
          const px = left + room * 0.5 - 51 + l * 34
          shape(
            g,
            [
              [px, py],
              [px + 27, py],
              [px + 84, py + (j ? -109 : 135)],
              [px + 49, py + (j ? -109 : 135)],
            ],
            '#fff4d63d',
          )
        }
        for (const z of [left + 24, left + room - 53]) {
          rect(g, z + 3, py + 5, 28, 26, '#17171563')
          rect(g, z, py, 28, 25, '#36372c', 1, ink, 2)
          rect(g, z + 4, py + 4, 20, 17, null, 0, paper, 1)
        }
      }
      boardNumber('0' + (i + 1), left + room * 0.5, 191, phone ? 79 : 104, '#42362115')
    }
    g.drawImage(texture.canvas, 0, 0, 960, 392)
    for (let i = 0; i < gate; i++) {
      const x = a['plate.x'][i],
        y = a['plate.y'][i],
        bar = a['plate.wall'][i],
        gap = a['plate.gap'][i],
        open = a['plate.open'][i]
      g.setLineDash([6, 6])
      line(
        g,
        [
          [x, y],
          [bar - 36, y],
          [bar - 36, gap],
          [bar, gap],
        ],
        '#514629',
        2.4,
      )
      g.setLineDash([])
      for (const [a0, b0] of [
        [0, gap - 69],
        [gap + 69, 392],
      ]) {
        rect(g, bar - 6, a0 + 5, 25, b0 - a0, '#0004')
        rect(g, bar - 10, a0, 20, b0 - a0, ink)
        for (let y = a0 + 3; y < b0; y += 9)
          line(
            g,
            [
              [bar - 6, y],
              [bar + 6, y],
            ],
            '#655e50',
            1,
          )
      }
      if (!open) {
        for (let y = gap - 63; y < gap + 67; y += 9) rect(g, bar - 8, y, 15, 4, ink)
        rect(g, bar - 2, gap - 70, 4, 140, ink)
        rect(g, bar - 14, gap - 14, 28, 28, ink, 3, gold, 2)
        boardNumber(String(i + 1), bar, gap, 15, gold)
      } else {
        for (let y of [gap - 66, gap + 66]) rect(g, bar - 14, y - 4, 28, 8, gold, 1, ink, 2)
      }
      circle(g, x, y, 35, open ? '#eee8cd' : ink, '#4d412d', 2)
      circle(g, x, y, 29, open ? '#849075' : gold, ink, 2)
      boardNumber(String(i + 1), x, y, 21, ink)
      if (!open && i === n) circle(g, x, y, 40 + Math.sin(t * 5) * 3, null, '#a47128', 2)
    }
    const dx = read('lootX'),
      dy = read('lootY')
    g.save()
    g.translate(dx, dy)
    circle(g, 0, 0, 44, ink, paper, 2)
    for (let j = 0; j < 16; j++) {
      g.rotate(tau / 16)
      line(
        g,
        [
          [0, 49],
          [0, 53 + 4 * Math.sin(t * 3 + j)],
        ],
        ink,
        1.5,
      )
    }
    shape(
      g,
      [
        [-27, -6],
        [-15, -19],
        [15, -19],
        [27, -6],
        [0, 24],
      ],
      gold,
      white,
      2,
    )
    line(
      g,
      [
        [-27, -6],
        [27, -6],
        [0, 24],
        [-11, -6],
        [0, -19],
        [11, -6],
        [0, 24],
      ],
      ink,
      1.4,
    )
    g.restore()
    for (let j = 0; j < n; j++) {
      const points = []
      for (let f = 0; f < 720; f += 5)
        points.push([a['film.x'][j * 720 + f], a['film.y'][j * 720 + f]])
      g.setLineDash([5, 8])
      line(g, points, '#34445b9c', 2.3)
      g.setLineDash([])
    }
    if (goal) circle(g, goal.x, goal.y, 10, null, '#aa4b34', 3)
    for (let j = 0; j <= n; j++) {
      g.save()
      g.translate(a['actor.x'][j], a['actor.y'][j])
      if (phone) g.rotate(Math.PI / 2)
      const ghost = j !== n
      if (ghost) g.globalAlpha = 0.72
      burglar(g, 0, 0, ghost ? '#a2cde1' : white, ghost ? k * 0.22 : clock, ghost)
      if (!ghost)
        shape(
          g,
          [
            [-7, -55],
            [7, -55],
            [0, -46],
          ],
          '#c44726',
          ink,
          1.5,
        )
      g.restore()
    }
    g.restore()
    const foot = y0 + hh + 43
    let lines = tr(
      ['Встань на круг и заверши дубль.', 'Прошлая версия откроет тебе путь к алмазу.'],
      [
        'Stand on a numbered plate and cut the take.',
        'Your previous self will hold the door while you go for the diamond.',
      ],
    )
    if (mode)
      lines =
        mode > 0
          ? tr(
              ['Алмаз твой.', 'Следующий акт ждёт.'],
              ['The diamond is yours.', 'Roll the next act.'],
            )
          : tr(
              ['Плёнка кончилась.', 'Отмени последний дубль или начни заново.'],
              ['Out of film.', 'Undo the last take or start again.'],
            )
    txt(g, lines[0], w / 2, foot, phone ? 15 : 19, gold, 'center')
    txt(g, lines[1], w / 2, foot + 25, phone ? 12 : 15, paper, 'center')
    const btn =
      mode > 0
        ? tr('Следующий акт', 'Next act')
        : mode < 0
          ? tr('Начать заново', 'New run')
          : tr('Завершить дубль', 'Cut this take')
    if (cutBtn.textContent !== btn) cutBtn.textContent = btn
  }
  return {
    draw,
    update,
    reset,
    key(code) {
      if (code === 'Space') cut()
      if (code === 'KeyZ') {
        e.undo()
        goal = null
        lastTake = read('take')
      }
    },
    press(p) {
      let x = (p.x - panel.x0) / panel.scale,
        y = (p.y - panel.y0) / panel.scale
      if (panel.phone) [x, y] = [960 - y, x]
      if (x >= 0 && x <= 960 && y >= 0 && y <= 392) goal = { x, y }
    },
  }
}
