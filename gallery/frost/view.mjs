import { surface, rng, tau } from '../paint.mjs'
const pine = [
  '       a',
  '      abb',
  '      aba',
  '     abbac',
  '    abbbcbb',
  '   abbbccbbb',
  '   cccdccddc',
  '     abba',
  '    abbbcbb',
  '   abbbbcbbb',
  '  abbbbcbbbbc',
  ' cccccddccdddc',
  '   dabbadddc',
  '   abbbbcbb',
  '  abbbccabbb',
  ' abbbcbbaabbb',
  'abbbccbbbccbbc',
  'cccddddccdddddc',
  '  dddddddeed',
  '      ff',
  '      ff',
]
const cottage = [
  '              ww',
  '        a     gg',
  '       aab    fg',
  '      aaabb   fg',
  '     aaaaaabbbgg',
  '    aaaaaaabbbggb',
  '   aaaaaaaaabbbbbb',
  '  aaabbbaaaaabbbbbb',
  ' aabgggggbaaaabbbbbb',
  'abggrrrrggbaaaabbbbbb',
  'gggrrwwrrggcccccccccgg',
  ' grrwwwwrrgdddddddddg',
  ' grrwwwwrrgrrrrrrrrrg',
  ' gfrrrrrrffrfffrfffrg',
  ' grrfffrrrgrfwfrfwfrg',
  ' gfryyyrrfgrywyrzyyfg',
  ' grrywyrrrgrfwfrfwfrg',
  ' grrfffrrrgrfffrfffrg',
  ' ggggggggggfffffffffg',
  ' abbbbbbbbbbbbbbbbbbb',
]
const fox = [
  '     rg  rg',
  '     rrrrrrr',
  '  r  wrrrwrw',
  ' rr rrrrrrrw',
  'rwwrrrrwgwgg',
  ' rrrrrrwgwgg',
  '  rrwrwwwww',
  '   rgggrgg',
]
const big = [
  '     g   g',
  '     gy yy',
  '  g gggggy g',
  '   bggggggg',
  '  bggggggggg',
  '   gfggggfg',
  '   gyggggyg',
  '   grrrrrrg',
  '  gggwrrwggg',
  ' ggbgggggbggg',
  ' ggggbbbggggg',
  '   gggggggg',
  '    gg  gg',
]
const wolf = [
  '   g   g',
  '   gg gg',
  '  ggggggg',
  ' ggbgrrggg',
  '  ggrrrgg',
  ' bgggggggg',
  '  ggrrrrg',
  '  gffffffg',
  '   gg  gg',
]
const tower = [
  '       r',
  '      rrr',
  '     rrrrr',
  '    rrraarr',
  '   rraaarrrr',
  '  rrrrrrrrrrr',
  ' ggggggggggggg',
  '   gabbbaabg',
  '   gbgyyygbg',
  '   gbgyyygbg',
  '   gfffffbbg',
  '  ggcccccbbgg',
  '  gbbgcgcbbbg',
  ' ggggggggggggg',
]
const ink = '#152648',
  sun = '#ffce62',
  paper = '#e5fbff',
  sky = '#a2d4ef'
const colors = [paper, '#ffb439', '#44cef7', '#f14f52']
const base = {
  a: paper,
  b: '#bcd9ee',
  c: '#6d9fcf',
  d: '#325993',
  e: '#203971',
  f: '#824143',
  g: '#2e2847',
  r: '#eb6240',
  w: '#fffdce',
  y: '#ffb53c',
  z: '#f98a2c',
}
export default function make(app) {
  document.body.classList.add('frost')
  const { e, a, get, tr, extra } = app
  let g,
    bg,
    X,
    Y,
    unit,
    W,
    H,
    pixel = 1,
    phone = false,
    delta = 0,
    rate = 1,
    prev = '',
    z = 0
  const names = tr(['Стрелок', 'Лёд', 'Мортира'], ['Archer', 'Ice', 'Mortar'])
  const hud = document.createElement('div')
  hud.className = 'mail'
  extra.append(hud)
  const coach = document.createElement('div')
  coach.className = 'coach'
  extra.append(coach)
  const next = app.button(
    'wave',
    '',
    () => {
      if (get('phase') < 0 || get('phase') > 1) e.init()
      else e.start()
      sync()
    },
    'action',
  )
  const buttons = names.map((n, i) =>
    app.button('build' + i, n + ' ' + e.price(i + 1), () => {
      if (!e.build(i + 1)) app.say(tr('Мало золота', 'Not enough gold'))
      sync()
    }),
  )
  const up = app.button('improve', '', () => {
    e.upgrade()
    sync()
  })
  const sell = app.button('sell', tr('Продать', 'Sell'), () => {
    e.sell()
    sync()
  })
  app.select(
    'fast',
    [
      [1, '1×'],
      [2, '2×'],
      [4, '4×'],
    ],
    s => (rate = +s),
  )
  function sync() {
    const n = get('selected'),
      type = a['post.kind'][n],
      lvl = a['post.level'][n],
      coin = get('coins'),
      p = get('phase'),
      q = get('wave')
    const state = [n, type, lvl, coin, p, q, get('letters'), get('active')].join()
    if (prev === state) return
    prev = state
    hud.innerHTML = `<b>${tr('ПОЧТА', 'MAIL')} ${get('letters')}/8</b><em>${tr('ВОЛНА', 'WAVE')} ${q}/6</em><strong>${coin} G</strong>`
    const end = p < 0 || p === 2
    coach.classList.toggle('end', end)
    coach.textContent =
      p === 2
        ? tr('Доставка завершена!', 'Mail delivered!')
        : p < 0
          ? tr('Почта потеряна', 'Mail lost')
          : type
            ? names[type - 1] +
              ' ' +
              ['', 'I', 'II', 'III'][lvl] +
              '  ·  ' +
              tr(
                ['', 'стреляет быстро', 'замораживает', 'бьёт по площади'],
                ['', 'rapid fire', 'slows raiders', 'hits a group'],
              )[type]
            : tr('Выбери участок + и построй башню.', 'Pick a + plot and build a tower.')
    next.hidden = p === 1
    next.textContent = end ? tr('Заново', 'Retry') : tr('Волна ', 'Wave ') + (q + 1) + ' ▶'
    buttons.forEach((b, i) => {
      b.hidden = !!type || end
      b.disabled = coin < e.price(i + 1)
    })
    sell.hidden = !type || end
    up.hidden = !type || end
    up.disabled = lvl === 3 || e.cost() > coin
    up.textContent = lvl === 3 ? 'MAX' : tr('Улучшить ', 'Upgrade ') + e.cost()
  }
  function pt(x, y) {
    return phone ? [X + (9 - y) * unit, Y + x * unit] : [X + x * unit, Y + y * unit]
  }
  function point(name, i) {
    return pt(a[name + '.x'][i], a[name + '.y'][i])
  }
  function box(x, y, w, h, c) {
    g.fillStyle = c
    g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h))
  }
  function disk(x, y, r, c) {
    for (let j = -r; j <= r; j++) {
      const h = Math.floor(Math.sqrt(r * r - j * j))
      box(x - h, y + j, 2 * h + 1, 1, c)
    }
  }
  const cache = new Map()
  function sprite(rows, x, y, tint = {}, scale = 1) {
    const id = rows[0] + rows.length + JSON.stringify(tint)
    if (!cache.has(id)) {
      const ctx = surface(Math.max(...rows.map(s => s.length)), rows.length)
      rows.forEach((line, j) => {
        for (const [i, l] of [...line].entries())
          if (l !== ' ') {
            ctx.fillStyle = tint[l] || base[l]
            ctx.fillRect(i, j, 1, 1)
          }
      })
      cache.set(id, ctx.canvas)
    }
    const pic = cache.get(id)
    g.drawImage(
      pic,
      Math.floor(x - pic.width * scale * 0.5),
      Math.floor(y - pic.height * scale),
      Math.round(pic.width * scale),
      Math.round(pic.height * scale),
    )
  }
  function layout() {
    const rand = rng(8763)
    phone = app.phone
    const scale = phone
      ? Math.min(app.px / 212, app.py / 359)
      : Math.min(app.px / 391, app.py / 253)
    pixel = Math.max(0.65, scale)
    W = Math.ceil(app.px / pixel)
    H = Math.ceil(app.py / pixel)
    unit = phone ? 18 : 22
    X = Math.floor(W / 2 - (phone ? 4.5 : 7) * unit)
    Y = Math.floor(H / 2 - (phone ? 7 : 4.7) * unit)
    const backdrop = surface(W, H)
    g = backdrop
    g.imageSmoothingEnabled = false
    box(0, 0, W, H, '#83afd9')
    for (let i = 0; i < 420; i++) {
      const x = rand() * W,
        y = rand() * H
      disk(x, y, Math.round(3 + rand() * 19), ['#85b1db', '#8cbae0', '#97c1e6'][i % 3])
    }
    for (let i = 0; i < 4700; i++)
      box(rand() * W, rand() * H, 1 + rand() * 2, 1, i % 3 ? '#a1c9e6' : '#bedfed')
    const road = []
    for (let i = 0; i < 8; i++) {
      const [x, y] = point('stop', i),
        [u, v] = point('stop', i + 1)
      const n = Math.hypot(u - x, v - y)
      for (let j = 0; j <= n; j += 2) road.push([x + ((u - x) * j) / n, y + ((v - y) * j) / n])
    }
    const forbidden = road.concat(Array.from({ length: 10 }, (_, i) => point('post', i)))
    const forest = []
    for (let i = 0; i < 900; i++) {
      const x = Math.floor(rand() * W),
        y = Math.floor(rand() * H + 18)
      if (
        forbidden.some(([a, b]) => Math.abs(x - a) < 15 && Math.abs(y - b) < 18) ||
        forest.some(([a, b]) => Math.abs(x - a) < 9 && Math.abs(y - b) < 9)
      )
        continue
      if (rand() < 0.4 && x > 30 && x < W - 30 && y > 35 && y < H - 32) continue
      forest.push([x, y])
    }
    for (const [x, y] of forest.sort((a, b) => a[1] - b[1])) {
      const k = rand()
      box(x - 8, y - 2, 15, 4, '#6491c5')
      if (k < 0.93)
        sprite(
          pine,
          x,
          y,
          k < 0.28 ? { a: '#b6dafe', b: '#7aa5d2', c: '#4779af', d: '#274377' } : {},
          rand() < 0.81 ? 1 : 1.35,
        )
      else sprite(cottage, x, y, {}, 0.87)
    }
    for (let layer = 0; layer < 4; layer++)
      for (const [x, y] of road)
        disk(
          x,
          y + (layer ? 0 : 1),
          [10, 9, 7, 5][layer],
          ['#6087bb', '#e1eef6', '#b79887', '#ccb098'][layer],
        )
    for (const [x, y] of road) {
      if (rand() < 0.38) box(x + rand() * 8 - 4, y + rand() * 8 - 4, 2, 1, '#a18274')
      if (rand() < 0.4) box(x + rand() * 9 - 4, y + rand() * 9 - 4, 1, 1, '#f1dab9')
    }
    for (const k of [1, 2, 3, 4, 5, 6, 7]) {
      const [x, y] = point('stop', k)
      const d = k % 2 === 0 ? 10 : -10
      box(x + d - 1, y - 7, 2, 8, ink)
      box(x + d - 2, y - 9, 4, 4, sun)
      box(x + d - 3, y - 10, 6, 1, ink)
    }
    const [u, v] = point('stop', 8)
    disk(u, v, 13, '#ecf7ff')
    sprite(cottage, u, v + 3, {}, 1.35)
    box(u + 10, v - 26, 1, 20, ink)
    box(u + 11, v - 25, 10, 6, '#e74347')
    box(u + 13, v - 24, 5, 3, '#fffada')
    bg = g.canvas
    g = surface(W, H)
    g.imageSmoothingEnabled = false
  }
  function draw(t) {
    if (!bg) layout()
    g.drawImage(bg, 0, 0)
    const selected = get('selected')
    const [u, v] = point('post', selected),
      r = e.radius(selected) * unit
    g.fillStyle = '#fffb8121'
    g.beginPath()
    g.arc(u, v, r, 0, tau)
    g.fill()
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * tau + t * 0.24
      box(u + Math.cos(a) * r, v + Math.sin(a) * r, 1.4, 1.4, '#ffee86')
    }
    const list = []
    for (let i = 0; i < 10; i++) {
      const [x, y] = point('post', i)
      const k = a['post.kind'][i],
        act = selected === i
      disk(x, y + 1, 8, '#31507b')
      disk(x, y, 8, act ? '#fff5b4' : '#cce8ff')
      if (k === 0) {
        disk(x, y, 6, act ? '#eea436' : '#5078a3')
        box(x - 3, y - 1, 7, 3, paper)
        box(x - 1, y - 3, 3, 7, paper)
      } else
        list.push([
          y,
          () => {
            sprite(
              tower,
              x,
              y + 3,
              { r: colors[k], b: ['', '#ddb481', '#88d3ef', '#bf8587'][k] },
              1.16,
            )
            for (let l = 0; l < a['post.level'][i]; l++) box(x - 6 + l * 4, y - 15, 3, 2, sun)
          },
        ])
    }
    for (let i = 0; i < 36; i++) {
      if (a['thief.life'][i] <= 0) continue
      const [x, y] = point('thief', i),
        k = a['thief.enemy'][i]
      const tint =
        a['thief.burn'][i] > 0
          ? { g: '#ff4b37', r: sun }
          : a['thief.ice'][i] > 0
            ? { g: '#286ece', r: '#6effff' }
            : {}
      const size = k === 3 ? 1.44 : k === 2 ? 1.1 : 1
      list.push([
        y,
        () => {
          box(x - 5, y + 2, 10, 2, '#705a64')
          sprite(
            k === 1 ? fox : k > 1 ? big : wolf,
            x,
            y + 3 + Math.sin(z * 0.27 + i) * 1.5,
            tint,
            size,
          )
          const top = y - 13 * size - (k >= 2 ? 4 : 0)
          box(x - 6, top, 12, 2, ink)
          box(
            x - 6,
            top,
            (12 * a['thief.life'][i]) / a['thief.initial'][i],
            2,
            k === 3 ? '#ff6b52' : '#9afc69',
          )
        },
      ])
    }
    list.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw())
    for (let i = 0; i < 10; i++) {
      const f = a['post.flash'][i]
      if (!f) continue
      const [x, y] = point('post', i),
        k = a['post.kind'][i],
        [u, v] = pt(a['post.hitX'][i], a['post.hitY'][i])
      for (let j = 0; j < 20; j++) {
        const o = j / 20
        box(x + (u - x) * o, y - 8 + (v - y + 6) * o, 2, 2, colors[k])
      }
      disk(u, v, Math.round(1 + f * (k === 3 ? 1 : 0.4)), k === 2 ? '#e1fdff' : '#fff79a')
    }
    const [x, y] = point('stop', 8)
    for (let j = 0; j < 6; j++) {
      const h = (j * 6 + t * 12) % 31
      disk(x + 8 + Math.sin(h * 0.23) * 2, y - 22 - h, Math.floor(h * 0.12), '#d0e4f2ac')
    }
    for (let i = 0; i < 220; i++)
      box(
        (i * 71.36 + Math.sin(t + i) * 4 + t * 6) % W,
        (i * 53.47 + t * (12 + (i % 14))) % H,
        i % 5 ? 1 : 2,
        i % 5 ? 1 : 2,
        i % 4 ? '#f7ffffa0' : 'white',
      )
    app.g.imageSmoothingEnabled = false
    app.g.drawImage(g.canvas, 0, 0, app.w, app.h)
  }
  function update(dt) {
    if (get('phase') === 1) {
      delta += dt * rate * 60
      while (delta >= 1) {
        e.tick()
        z++
        delta--
      }
      sync()
    }
  }
  function press(p) {
    let best = unit * 0.86,
      chosen = -1
    for (let i = 0; i < 10; i++) {
      const [x, y] = point('post', i),
        d = Math.hypot((p.x / app.w) * W - x, (p.y / app.h) * H - y)
      if (d < best) {
        best = d
        chosen = i
      }
    }
    if (chosen >= 0) {
      e.choose(chosen)
      sync()
    }
  }
  function reset() {
    e.init()
    delta = 0
    z = 0
    sync()
  }
  reset()
  return {
    draw,
    update,
    press,
    reset,
    resize() {
      bg = null
    },
    key(code) {
      if (code === 'Space' && !next.hidden) next.click()
      if (code === 'ArrowLeft' || code === 'ArrowRight') {
        e.choose((get('selected') + (code === 'ArrowLeft' ? 9 : 1)) % 10)
        sync()
      }
      if (/^Digit[123]$/.test(code)) buttons[Number(code.at(-1)) - 1].click()
      if (code === 'KeyU') up.click()
    },
  }
}
