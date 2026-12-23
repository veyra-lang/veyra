import bg from './guardian.png'
import {
  rect,
  circle,
  txt,
  mono,
  title,
  line,
  shape,
  gradient,
  glow,
  clamp,
  tau,
  rng,
} from '../paint.mjs'
const ivory = '#fff3d4',
  gold = '#ffd483'
export default async function runes(app) {
  document.body.classList.add('runes')
  const { a, e, g, get, tr } = app,
    image = new Image()
  image.src = bg
  await image.decode()
  const labels = tr(['Гора', 'Прилив', 'Молния'], ['Summit', 'Tide', 'Bolt'])
  const rand = rng(311)
  const sparks = Array.from({ length: 98 }, () => [rand(), rand(), rand()])
  let pen = false,
    points = [],
    x = 0,
    y = 0,
    r = 50,
    pulse = -4,
    teaching = -1,
    slots = [],
    memory = false,
    flash = 0
  function reset() {
    e.reset()
    pen = false
    points = []
    teaching = -1
    pulse = -4
  }
  reset()
  const pal = ['#ffeeae', '#80f0fc', '#ff876f']
  function path(j, x, y, s) {
    return Array.from({ length: 20 }, (_, i) => [
      x + a.runes[40 * j + i * 2] * s,
      y + a.runes[40 * j + i * 2 + 1] * s,
    ])
  }
  function stroke(pts, col, width) {
    g.shadowColor = col
    g.shadowBlur = 14
    line(g, pts, col, width)
    g.shadowBlur = 0
  }
  function draw(t) {
    const { w, h, phone } = app
    if (phone) {
      rect(g, 0, 0, w, h, '#092433')
      const imgH = Math.min(h * 0.6, w * 0.98)
      g.drawImage(image, 0, 0, 941, 941, 0, -12, w, imgH)
      rect(
        g,
        0,
        imgH * 0.58,
        w,
        imgH * 0.42 + 8,
        gradient(g, 0, imgH * 0.58, 0, imgH, '#09243300', '#092433'),
      )
    } else {
      const zoom = Math.max(h / image.height, w / image.width)
      g.drawImage(image, 0, (h - image.height * zoom) / 2, image.width * zoom, image.height * zoom)
    }
    x = phone ? w / 2 : w * 0.714
    r = phone ? Math.min(w * 0.31, h * 0.166) : Math.min(w * 0.152, h * 0.27)
    y = phone ? h * 0.615 : h * 0.483
    const base = phone ? h * 0.326 : y - r - 72,
      target = teaching < 0 ? get('goal') : teaching
    const tint = pal[target]
    const after = clamp(1 - (t - pulse) / 0.63)
    for (const [a, b, v] of sparks) {
      const xx = a * w + 13 * Math.cos(t * v + b * 44),
        yy = ((b + 1 - time01(t * 0.024 * v)) % 1) * h
      const br = 0.55 + 0.45 * Math.sin(t * 2.7 + v * 51)
      g.globalAlpha = br * 0.9
      circle(g, xx, yy, 0.6 + v * 1.35, gold)
    }
    g.globalAlpha = 1
    if (after > 0)
      glow(
        g,
        x,
        y,
        r * 1.65,
        (flash > 0 ? '#84ffe0' : '#ff623f') +
          Math.floor(after * 110)
            .toString(16)
            .padStart(2, '0'),
      )
    const status = get('result')
    const heading =
      teaching >= 0
        ? tr('Новый знак', 'New glyph')
        : status === 1
          ? tr('Лес проснулся', 'The grove awakens')
          : status < 0
            ? tr('Попробуй снова', 'Try again')
            : !get('running')
              ? tr('Книга рун', 'Runeweaver')
              : labels[target]
    title(g, heading, x, base, phone ? 39 : 55, ivory, 'center')
    const sub =
      teaching >= 0
        ? tr('Нарисуй свой знак для руны ', 'Draw a new glyph for ') + labels[target]
        : status
          ? tr('Коснись круга, чтобы начать заново', 'Tap the circle to play again')
          : !get('running')
            ? tr('Повтори знак одной линией', 'Trace the glyph in one stroke')
            : tr('Руны  ', 'Sigils  ') + get('roundNo') + ' / 9'
    txt(g, sub, x, base + (phone ? 32 : 44), phone ? 13 : 16, '#c7e4df', 'center')
    circle(g, x, y, r, '#02162267', '#dec69263', 1)
    circle(g, x, y, r - 9, null, '#efdbb94a', 1)
    for (let i = 0; i < 60; i++) {
      const angle = (tau * i) / 60
      const p = rr => [x + Math.cos(angle) * rr, y + Math.sin(angle) * rr]
      line(g, [p(r - 2), p(r - (i % 5 ? 5 : 12))], '#e8c79499', 1.2)
    }
    g.beginPath()
    g.arc(x, y, r + 3, -Math.PI / 2, -Math.PI / 2 + tau * clamp(get('seconds') / get('limit')))
    g.lineWidth = 3.5
    g.strokeStyle = tint
    g.stroke()
    if (status) {
      title(g, get('roundNo') + ' / 9', x, y, 53, gold, 'center')
    } else if (teaching < 0) {
      const pts = path(target, x, y, r * 0.615)
      if (!memory || !get('running') || get('seconds') > get('limit') - 0.69) {
        g.globalAlpha = pen ? 0.23 : 0.89
        stroke(pts, tint, 3.8)
        const cur = (t * 8) % 19
        const l = Math.floor(cur),
          p = pts[l],
          q = pts[l + 1]
        circle(g, p[0] + (q[0] - p[0]) * (cur - l), p[1] + (q[1] - p[1]) * (cur - l), 5.2, ivory)
        g.globalAlpha = 1
      }
    }
    if (points.length && (pen || after > 0)) {
      g.globalAlpha = pen ? 1 : after
      stroke(points, ivory, 5.1)
      g.globalAlpha = 1
    }
    const row = phone ? h - 55 : y + r + 84
    const foot = y + r + 30
    if (after > 0 || (!get('running') && get('last') === -1 && flash === -2)) {
      const message =
        flash === -2
          ? tr('Не узнал. Повтори медленнее.', 'Try a slower stroke.')
          : flash === 2
            ? tr('Запомнил', 'Learned')
            : flash < 0
              ? tr('Потеря света', 'Light lost')
              : tr('Верно', 'Matched')
      txt(g, message, x, foot, 15, flash < 0 ? '#ff9576' : ivory, 'center')
    } else {
      for (let j = 0; j < 3; j++) {
        const xx = x + (j - 1) * 23
        shape(
          g,
          [
            [xx, foot - 7],
            [xx + 5, foot],
            [xx, foot + 7],
            [xx - 5, foot],
          ],
          j < get('hearts') ? gold : '#668488',
        )
      }
    }
    slots = labels.map((s, i) => {
      const xx = x + (i - 1) * Math.min(126, r * 0.9)
      circle(
        g,
        xx,
        row,
        27,
        i === teaching ? '#754d37' : '#081e2fbc',
        i === teaching ? ivory : '#ba9e67',
        1,
      )
      line(g, path(i, xx, row, 15), pal[i], 2.7)
      txt(g, s, xx, row + 42, 13, ivory, 'center')
      return { x: xx, y: row }
    })
    if (!phone) {
      const shade = gradient(g, 0, h * 0.74, 0, h, '#071a2700', '#071923d1')
      rect(g, 0, h * 0.74, w * 0.47, h * 0.26, shade)
      title(g, tr('Хранитель чащи', 'Keeper of the wood'), 36, h - 80, 33, ivory)
      txt(
        g,
        tr(
          'Коснись малой руны, чтобы сменить её знак.',
          'Select a small rune to teach it your own mark.',
        ),
        36,
        h - 41,
        15,
        ivory,
      )
    }
  }
  const time01 = x => x - Math.floor(x)
  function plot(p) {
    const dx = p.x - x,
      dy = p.y - y
    if (Math.hypot(dx, dy) > r * 1.1) return
    if (points.length > 0) {
      const last = points.at(-1),
        d = Math.hypot(p.x - last[0], p.y - last[1])
      if (d < 1.6) return
    }
    points.push([p.x, p.y])
    e.plot(dx / r, dy / r)
  }
  function press(p) {
    for (const [i, b] of slots.entries())
      if (Math.hypot(p.x - b.x, p.y - b.y) < 37) {
        teaching = teaching === i ? -1 : i
        points = []
        e.begin()
        return
      }
    if (Math.hypot(p.x - x, p.y - y) > r * 1.1) return
    if (get('result')) {
      e.start()
      teaching = -1
      return
    }
    e.begin()
    points = []
    pen = true
    plot(p)
  }
  function release(p) {
    if (!pen) return
    pen = false
    plot(p)
    pulse = app.time
    if (teaching >= 0) {
      if (e.custom(teaching)) {
        teaching = -1
        flash = 2
      } else {
        flash = -2
        app.say(
          tr(
            'Нужен более отличимый знак. Предыдущий сохранён.',
            'Draw a more distinct glyph. The old one is safe.',
          ),
          2100,
        )
      }
    } else {
      e.cast()
      flash = get('feedback')
    }
    e.feedback.value = 0
  }
  app.button('again', tr('Сначала', 'New trial'), () => {
    e.start()
    teaching = -1
    points = []
    flash = 0
  })
  app.button('restore', tr('Вернуть руны', 'Restore glyphs'), reset)
  app.button('memory', tr('По памяти', 'Memory mode'), b => {
    memory = !memory
    b.classList.toggle('active', memory)
  })
  app.button('teach', tr('Сменить знак', 'Teach a glyph'), () => {
    teaching = teaching < 0 ? get('goal') : -1
    points = []
  })
  app.hint(tr('Для победы повтори девять знаков', 'Complete nine signs in a row'))
  return {
    draw,
    reset,
    press,
    move(p) {
      if (pen) plot(p)
    },
    release,
    update(dt) {
      if (teaching < 0) e.step(dt)
      if (get('feedback') < 0) {
        pen = false
        points = []
        flash = get('feedback')
        pulse = app.time
        e.feedback.value = 0
      }
    },
    get ring() {
      return { x, y, r }
    },
    get slots() {
      return slots
    },
  }
}
