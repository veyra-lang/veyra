// Draw the terrain once per seed or resize. Wind and the sails use a
// separate layer so the static cliffs never need to be tessellated per frame.
import { instantiate } from '../../src/index.mjs'
import { rng, shape, line, circle, rect } from '../../gallery/paint.mjs'
export function island(bytes) {
  const { arrays: a, exports: e } = instantiate(bytes)
  const base = document.getElementById('land'),
    motion = document.getElementById('wind')
  let paused = false,
    seed = 78,
    t = 0,
    last = 0,
    frame = 0,
    force = 0.78,
    inView = false,
    scale = 1
  const ctx = base.getContext('2d'),
    g = motion.getContext('2d')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const dark = '#1a1b16',
    paper = '#f7f5eb',
    rust = '#fb4d20'
  const blade = new Path2D('M-5 -5Q-4 -20 14 -21L7 -5Z')
  const u = 9.4,
    v = 4.4,
    h = 8.4
  const $ = key => document.getElementById(key)
  const mx = 405.8,
    my = 193.2
  let yaw = 0,
    tool = 0,
    hit = null,
    held = null,
    focus = -1,
    blink = 0,
    playing = false,
    queued = 0
  let geometry = [],
    faces = [],
    columnOrder = []
  const flatX = a['land.top'],
    treeKinds = a['land.tree']
  const mill = { id: -1 }
  function build() {
    const ratio = Math.max(1, Math.min(3, (base.clientWidth / 780) * devicePixelRatio * 1.24))
    for (const c of [base, motion]) {
      const w = Math.round(780 * ratio),
        height = Math.round(550 * ratio)
      if (c.width !== w || c.height !== height) {
        c.width = w
        c.height = height
      }
    }
    scale = base.width / 780
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    ctx.clearRect(0, 0, 780, 550)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    const rand = rng(seed),
      cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    const ax = (cos + sin) * u,
      az = (sin - cos) * u,
      bx = (cos - sin) * v,
      bz = (sin + cos) * v
    const sx = bx >= 0 ? 1 : -1,
      sz = bz >= 0 ? 1 : -1
    const project = (x, z, y) => [
      mx + (x - 24) * ax + (z - 22) * az,
      my + (x - 24) * bx + (z - 22) * bz - (y - 10) * h,
    ]
    function stroke(p, c = dark, width = 0.75) {
      line(ctx, p, c, width)
    }
    function patch(p, c, width = 0.62) {
      shape(ctx, p, c, dark, width)
    }
    for (let i = 0; i < 60; i++)
      for (let j = 0; j < 57; j++) {
        const x = 387 + (i - j) * u,
          y = 286 + (i + j - 48) * v + 12 * h
        if (y > 145 && y < 513 && x > 37 && x < 755) circle(ctx, x, y, 0.81, '#3639263c')
      }
    for (const [x, y, r] of [
      [mx - 3, 467, 114],
      [...project(8, 36, -11), 51],
      [...project(46, 22, -9), 35],
      [...project(33, 8, -11), 54],
    ]) {
      for (let i = -r; i <= r; i += 5) {
        const dx = Math.sqrt(r * r - i * i)
        stroke(
          [
            [x - dx + i * 0.37, y + i * 0.27],
            [x + dx + i * 0.37, y + i * 0.27],
          ],
          '#38271c61',
          0.74,
        )
      }
    }
    const top = (i, j) => (i < 0 || j < 0 || i > 53 || j > 53 ? -100 : flatX[i + 54 * j])
    const trees = []
    faces = []
    geometry = new Array(54 * 54)
    columnOrder = []
    for (let j = 0; j < 54; j++)
      for (let i = 0; i < 54; i++)
        if (top(i, j) > -80) {
          columnOrder.push({ i, j, d: i * bx + j * bz })
        }
    columnOrder.sort((l, r) => l.d - r.d)
    for (const { i, j } of columnOrder) {
      const k = i + 54 * j,
        level = top(i, j)
      const [x, y] = project(i, j, level)
      const low = a['land.root'][k]
      const noise = rng(((seed * 23997) ^ Math.imul(k + 7, 902711)) | 0)
      const near = [x + (sx * ax + sz * az) / 2, y + (sx * bx + sz * bz) / 2]
      const left = [x + (-sx * ax + sz * az) / 2, y + (-sx * bx + sz * bz) / 2]
      const right = [2 * x - left[0], 2 * y - left[1]]
      const far = [2 * x - near[0], 2 * y - near[1]]
      const corners = [far, right, near, left]
      const tile = { id: k, i, j, x, y, corners, sides: [] }
      geometry[k] = tile
      for (const [side, nx, nz] of [
        [left, i, j + sz],
        [right, i + sx, j],
      ]) {
        const end = Math.max(low, top(nx, nz))
        if (end >= level) continue
        const height = (level - end) * h
        const lit = side[0] < near[0]
        const col = lit
          ? noise() > 0.42
            ? '#f84a19'
            : '#db3713'
          : noise() > 0.3
            ? '#1e211c'
            : '#512c1d'
        const face = [near, side, [side[0], side[1] + height], [near[0], near[1] + height]]
        patch(face, col)
        tile.sides.push(face)
        if (height > 16) {
          let last = 0
          for (let l = 0; l < height - 10; l += h) {
            if (noise() < 0.24) {
              stroke(
                [
                  [near[0], near[1] + l],
                  [side[0], side[1] + l],
                ],
                lit ? dark : '#b64420',
                0.6,
              )
              last = l
            }
          }
          if (noise() < 0.5) {
            const f = 0.24 + noise() * 0.52
            const px = near[0] + (side[0] - near[0]) * f,
              py = near[1] + (side[1] - near[1]) * f
            stroke(
              [
                [px, py + last],
                [px, py + height - 2],
              ],
              lit ? dark : '#f95125',
              0.72,
            )
          }
        }
      }
      const col = [paper, '#eadfbe', '#ff8155', '#f3471d'][a['land.grass'][k]]
      shape(ctx, corners, col, '#7f6147', 0.47)
      faces.push(tile)
      if (treeKinds[k]) trees.push([x, y, treeKinds[k], tile])
      else if (noise() < 0.27) {
        for (let l = 0; l < 3; l++) {
          const k = (noise() - 0.5) * 10
          stroke(
            [
              [x + k, y + 1],
              [x + k + 1, y - 2 - noise() * 3],
            ],
            dark,
            0.77,
          )
        }
      }
    }
    function tree([x, y, k, tile]) {
      faces.push({ tree: tile, id: tile.id, x, y, length: 20 + k * 5 })
      const r = 2.2 + k * 0.8,
        top = y - 14 - k * 5
      stroke(
        [
          [x, y],
          [x, top],
        ],
        dark,
        1.8,
      )
      for (let i = 0; i < 3; i++) {
        const base = top + (y - top) * (0.86 - i * 0.23),
          w = r * (1 - i * 0.22)
        patch(
          [
            [x - w, base],
            [x, base - 3 * w - 5],
            [x + w, base - 2],
            [x, base + 2],
          ],
          dark,
        )
        shape(
          ctx,
          [
            [x - w, base],
            [x, base - 3 * w - 5],
            [x, base + 1],
          ],
          k % 3 === 0 ? rust : '#748171',
        )
      }
    }
    trees.filter(p => p[1] <= my).forEach(tree)
    // Tapered tower, balcony, masonry and a three-sail rotor.
    faces.push(mill)
    const x = mx,
      y = my
    patch(
      [
        [x - 40, y],
        [x - 24, y - 94],
        [x + 24, y - 93],
        [x + 41, y],
        [x + 13, y + 15],
        [x - 12, y + 13],
      ],
      paper,
      2.1,
    )
    patch(
      [
        [x + 10, y - 94],
        [x + 24, y - 93],
        [x + 41, y],
        [x + 13, y + 15],
      ],
      dark,
      1.6,
    )
    patch(
      [
        [x - 22, y + 7],
        [x - 19, y - 22],
        [x - 6, y - 18],
        [x - 7, y + 13],
      ],
      rust,
      1.7,
    )
    for (const [dx, dy] of [
      [-11, -61],
      [-7, -34],
      [24, -34],
    ]) {
      patch(
        [
          [x + dx - 4, y + dy],
          [x + dx - 3, y + dy - 11],
          [x + dx + 3, y + dy - 10],
          [x + dx + 3, y + dy + 2],
        ],
        dx > 0 ? paper : dark,
      )
    }
    for (let i = 0; i < 34; i++) {
      const a = rand() * 35 - 27,
        b = -rand() * 71 - 8
      if (a < -16 || a > 1)
        stroke(
          [
            [x + a, y + b],
            [x + a + 2 + rand() * 4, y + b + 1],
          ],
          '#9c7961',
          0.84,
        )
    }
    patch(
      [
        [x - 44, y - 67],
        [x - 28, y - 69],
        [x + 29, y - 69],
        [x + 44, y - 62],
        [x + 7, y - 50],
        [x - 37, y - 58],
      ],
      dark,
      1.3,
    )
    const deck = [
      [x - 43, y - 68],
      [x - 35, y - 58],
      [x + 8, y - 51],
      [x + 44, y - 62],
    ]
    stroke(
      deck.map(([a, b]) => [a, b - 11]),
      dark,
      1.6,
    )
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 5; i++) {
        const u = deck[j][0] + (i * (deck[j + 1][0] - deck[j][0])) / 5,
          v = deck[j][1] + (i * (deck[j + 1][1] - deck[j][1])) / 5
        stroke(
          [
            [u, v],
            [u, v - 12],
          ],
          dark,
          1.3,
        )
      }
    patch(
      [
        [x - 33, y - 95],
        [x, y - 140],
        [x + 37, y - 96],
        [x + 8, y - 84],
      ],
      rust,
      2.3,
    )
    patch(
      [
        [x + 8, y - 84],
        [x, y - 140],
        [x + 37, y - 96],
      ],
      '#882a16',
      1.4,
    )
    stroke(
      [
        [x, y - 141],
        [x, y - 161],
      ],
      dark,
      1.3,
    )
    patch(
      [
        [x, y - 161],
        [x + 31, y - 153],
        [x, y - 148],
      ],
      rust,
    )
    trees.filter(p => p[1] > my).forEach(tree)
    for (let j = 0; j < 9; j++) {
      const x = 525 + rand() * 135,
        y = 27 + 74 * rand()
      const m = 1 + rand() * 4
      stroke(
        [
          [x - m * 1.4, y - 2],
          [x, y + 1],
          [x + m, y - 3],
        ],
        dark,
        1.2,
      )
    }
    document.getElementById('blocks').textContent =
      e.blocks.value.toLocaleString('en-US') + ' blocks'
    $('land-undo').disabled = !e.history.value
    motion.dataset.turn = yaw.toFixed(3)
    render(last)
  }
  function render(now) {
    const step = last ? Math.min((now - last) / 1000, 0.06) : 0
    last = now
    t += step
    e.advance(step, force)
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, 780, 550)
    for (let i = 0; i < 196; i++) {
      const x = a['wind.x'][i],
        y = a['wind.y'][i],
        l = a['wind.len'][i]
      const r = Math.hypot((x - 385) * 0.67, y - 297)
      if (r < 151 || x < 3 || x > 767 || y > 487 || y < 8) continue
      const b = 17 * Math.cos(x * 0.005 + t * 0.32)
      line(
        g,
        [
          [x - l, y + b],
          [x, y + b + Math.cos(i) * 2],
        ],
        i % 4 ? '#5e3a2440' : '#e9461f9a',
        i % 4 ? 0.75 : 1.55,
      )
    }
    drawSelection()
    g.save()
    g.translate(mx - 7, my - 92)
    g.rotate(e.angle.value + 0.15)
    g.scale(3.32, 3.32)
    for (let j = 0; j < 3; j++) {
      g.rotate((Math.PI * 2) / 3)
      line(
        g,
        [
          [0, 0],
          [0.5, -11],
        ],
        dark,
        0.92,
      )
      g.fillStyle = rust
      g.strokeStyle = dark
      g.lineWidth = 0.61
      g.fill(blade)
      g.stroke(blade)
    }
    g.restore()
    circle(g, mx - 7, my - 92, 8, paper, dark, 2.6)
    circle(g, mx - 7, my - 92, 3.8, dark)
  }
  function animate(now) {
    render(now)
    frame = requestAnimationFrame(animate)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    last = 0
    playing = inView && !paused && !reduced.matches && !document.hidden
    if (playing) frame = requestAnimationFrame(animate)
  }
  function grow() {
    e.grow(seed)
    hit = null
    focus = -1
    yaw = 0
    blink = 0
    build()
    feedback()
  }
  grow()
  new ResizeObserver(build).observe(base)
  new IntersectionObserver(([event]) => {
    inView = event.isIntersecting
    refresh()
  }).observe(base)
  document.addEventListener('visibilitychange', refresh)
  const reduce = () => {
    document.getElementById('motion').hidden = reduced.matches
    refresh()
  }
  reduce()
  reduced.addEventListener('change', reduce)
  function inside(x, y, poly) {
    let inFace = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = poly[i],
        [c, d] = poly[j]
      if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) inFace = !inFace
    }
    return inFace
  }
  function pick(ev) {
    const bounds = motion.getBoundingClientRect()
    const x = ((ev.clientX - bounds.left) * 780) / bounds.width,
      y = ((ev.clientY - bounds.top) * 550) / bounds.height
    if (Math.hypot(x - mx + 7, y - my + 92) < 76) return mill
    for (let j = faces.length - 1; j >= 0; j--) {
      const tile = faces[j]
      if (tile === mill) {
        if (y >= my - 145 && y <= my + 14 && Math.abs(mx - x) < 38) return mill
      } else if (tile.tree) {
        if (Math.abs(tile.x - x) < 6 && y <= tile.y && y > tile.y - tile.length) return tile.tree
      } else if (Math.abs(tile.x - x) < 14 && y >= tile.y - 7) {
        if (inside(x, y, tile.corners) || tile.sides.some(face => inside(x, y, face))) return tile
      }
    }
    return null
  }
  function drawSelection() {
    if (!hit) return
    if (hit === mill) {
      circle(g, mx - 7, my - 92, 84, '#ff68220a', dark, 1.3)
      return
    }
    const tile = geometry[hit.id]
    if (!tile) return
    const col = tool === 1 ? '#e65326' : '#08a37e'
    const corners = tile.corners
    if (blink > 0) {
      const age = Math.max(0, Math.min(1, (performance.now() - blink) / 450))
      if (age >= 1) blink = 0
      else {
        g.save()
        g.globalAlpha = 1 - age
        circle(g, tile.x, tile.y, 12 + 29 * age, null, col, 2)
        g.restore()
      }
    }
    for (const side of tile.sides) shape(g, side, col + '99', dark, 1.1)
    shape(g, corners, col, dark, 1.45)
    if (tool === 0 && e.editable(hit.id, 0)) {
      const above = corners.map(([x, y]) => [x, y - h])
      for (const j of [1, 2, 3]) line(g, [corners[j], above[j]], dark, 1)
      shape(g, above, '#d7fdea', dark, 1.4)
    }
    const x = tile.x,
      y = tile.y - (tool === 0 ? 8 : 0)
    line(
      g,
      [
        [x - 3, y],
        [x + 3, y],
      ],
      tool === 0 ? dark : paper,
      1.5,
    )
    if (tool !== 1)
      line(
        g,
        [
          [x, y - 2.5],
          [x, y + 2.5],
        ],
        tool === 0 ? dark : paper,
        1.4,
      )
  }
  function feedback(message) {
    let label = 'Click a block · Drag to turn'
    if (held?.drag) label = 'Turning island'
    else if (hit === mill) label = 'Spin the mill'
    else if (hit) {
      const what = e.editable(hit.id, tool)
        ? ['Raise', 'Lower', treeKinds[hit.id] ? 'Remove tree' : 'Plant'][tool]
        : 'Drag to turn'
      label = what + ' · ' + hit.i + ', ' + flatX[hit.id] + ', ' + hit.j
    } else if (matchMedia('(pointer:coarse)').matches) label = 'Tap a block · Drag to turn'
    motion.style.cursor = held?.drag
      ? 'grabbing'
      : hit === mill
        ? 'pointer'
        : hit
          ? e.editable(hit.id, tool)
            ? 'pointer'
            : 'grab'
          : 'default'
    motion.dataset.pick = hit ? String(hit.id) : ''
    $('land-hint').textContent = message || label
    if (!playing) render(last)
  }
  function act(tile, action = tool) {
    if (!tile) return
    if (tile === mill) {
      e.spin()
      hit = mill
      feedback(paused || reduced.matches ? 'Mill turned' : 'Wind gust')
      return
    }
    if (!e.sculpt(tile.id, action)) {
      feedback('Choose another tile')
      return
    }
    blink = playing ? performance.now() : 0
    build()
    focus = tile.id
    hit = geometry[focus]
    feedback(
      (action === 2
        ? treeKinds[focus]
          ? 'Tree planted'
          : 'Tree removed'
        : action === 0
          ? '+1 block'
          : '−1 block') +
        ' · ' +
        e.history.value +
        ' edits',
    )
  }
  function undo() {
    const i = e.undo()
    if (i === -1) return
    blink = 0
    build()
    hit = geometry[i]
    focus = i
    feedback('Edit undone')
  }
  function turn(value) {
    yaw = value
    hit = null
    if (!queued)
      queued = requestAnimationFrame(() => {
        queued = 0
        build()
      })
  }
  motion.onpointerdown = ev => {
    if (held || (ev.button !== 0 && ev.button !== 2)) return
    const tile = pick(ev)
    if (!tile) return
    motion.focus({ preventScroll: true })
    motion.setPointerCapture(ev.pointerId)
    held = {
      tile,
      x: ev.clientX,
      y: ev.clientY,
      angle: yaw,
      id: ev.pointerId,
      action: ev.shiftKey || ev.button === 2 ? 1 : tool,
    }
    hit = tile
    feedback()
  }
  motion.onpointermove = ev => {
    if (held) {
      if (held.id !== ev.pointerId) return
      const dx = ev.clientX - held.x,
        dy = ev.clientY - held.y
      if (held.drag || Math.hypot(dx, dy) > 6) {
        held.drag = true
        turn(held.angle + (dx * 4.4) / motion.clientWidth)
        feedback()
      }
    } else {
      const target = pick(ev)
      if (target !== hit) {
        hit = target
        feedback()
      }
    }
  }
  motion.onpointerup = ev => {
    if (!held || held.id !== ev.pointerId) return
    const prev = held
    held = null
    if (!prev.drag) act(prev.tile, prev.action)
    else {
      hit = pick(ev)
      feedback()
    }
  }
  motion.onpointercancel = motion.onlostpointercapture = () => {
    if (held) {
      held = null
      hit = null
      feedback()
    }
  }
  motion.onpointerleave = () => {
    if (!held) {
      hit = null
      feedback()
    }
  }
  motion.oncontextmenu = ev => {
    if (pick(ev)) ev.preventDefault()
  }
  motion.onfocus = () => {
    if (!hit && motion.matches(':focus-visible')) {
      focus = 24 + 30 * 54
      hit = geometry[focus]
      feedback()
    }
  }
  motion.onblur = () => {
    if (!held) {
      hit = null
      feedback()
    }
  }
  motion.onkeydown = ev => {
    const jump = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 54, ArrowUp: -54 }[ev.key]
    if (jump) {
      ev.preventDefault()
      if (focus < 0) focus = 24 + 30 * 54
      const j = focus + jump
      if (geometry[j]) focus = j
      hit = geometry[focus]
      feedback()
    } else if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault()
      act(hit || geometry[24 + 30 * 54], ev.shiftKey ? 1 : tool)
    } else if (ev.key === 'z' || ev.key === 'Z') {
      ev.preventDefault()
      undo()
    } else if (ev.key === 'a' || ev.key === 'd') {
      ev.preventDefault()
      turn(yaw + (ev.key === 'a' ? -0.25 : 0.25))
      feedback()
    } else if (ev.key === 'Escape') motion.blur()
  }
  for (const button of document.querySelectorAll('[data-sculpt]')) {
    button.onclick = () => {
      tool = +button.dataset.sculpt
      for (const n of document.querySelectorAll('[data-sculpt]'))
        n.setAttribute('aria-pressed', String(n === button))
      feedback()
    }
  }
  $('land-undo').onclick = undo
  $('land-turn').onclick = () => {
    turn(yaw + Math.PI / 2)
    feedback('Turned 90°')
  }

  document.getElementById('grow').onclick = () => {
    seed = (seed * 41 + 73) % 4093
    grow()
  }
  document.getElementById('motion').onclick = event => {
    const b = event.currentTarget
    const pause = b.getAttribute('aria-pressed') !== 'true'
    b.setAttribute('aria-pressed', String(pause))
    b.textContent = pause ? 'Play' : 'Pause'
    paused = pause
    refresh()
  }
  return speed => {
    force = speed
  }
}
