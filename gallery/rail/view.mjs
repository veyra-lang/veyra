import * as T from 'three'
import { world, carriage, colors, locate, linePath } from './models.mjs'

export default function make(app) {
  const { c, e, a, get, tr, $, extra } = app
  document.body.classList.add('rail')
  const renderer = new T.WebGLRenderer({
    canvas: c,
    antialias: true,
    alpha: false,
    powerPreference: 'low-power',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180)
  scene.background = new T.Color('#83bcac')
  const sky = new T.HemisphereLight('#fff8dc', '#dccac0', 1.64)
  const sun = new T.DirectionalLight('#fff5da', 2.2)
  sun.position.set(-11, 24, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, {
    left: -22,
    right: 22,
    bottom: -19,
    top: 19,
    near: 0.2,
    far: 65,
  })
  sun.shadow.bias = -0.0002
  sun.shadow.normalBias = 0.025
  const ground = new T.Mesh(
    new T.PlaneGeometry(200, 200),
    new T.MeshStandardMaterial({ color: '#78afa4' }),
  )
  ground.position.y = -1.52
  ground.rotation.x = -Math.PI * 0.5
  ground.receiveShadow = true
  scene.add(sky, sun, ground, world())
  const tags = tr(['Сосны', 'Липы', 'Маяк'], ['Pine', 'Lime', 'Light'])
  const symbols = ['●', '◆', '▲']
  let memo = ''
  function badge(cls, tag = 'div') {
    const el = document.createElement(tag)
    el.className = cls
    extra.append(el)
    return el
  }
  const station = [
    [4.64, -7.65],
    [13.46, -5.13],
    [12.35, 7.7],
  ].map(([x, z], k) => {
    const node = badge('station')
    node.textContent = symbols[k] + ' ' + tags[k]
    node.style.setProperty('--tone', colors[k])
    return { x, z, node }
  })
  const levers = [
    [-6, -1],
    [3, 1.6],
  ].map(([x, z], i) => {
    const node = badge('lever', 'button')
    node.setAttribute('aria-label', tr('Перевести стрелку ', 'Toggle switch ') + (i ? 'B' : 'A'))
    node.id = 'points' + i
    node.onclick = () => {
      node.blur()
      flip(i)
    }
    return { x, z, node }
  })
  const spots = [0, 1, 2, 3].map(i => {
    const mesh = new T.Mesh(linePath(i), new T.MeshBasicMaterial({ color: '#fff55c' }))
    scene.add(mesh)
    return mesh
  })
  const models = colors.map(col => [carriage(col, true), carriage(col)])
  const trains = Array.from({ length: 18 }, () => {
    const flag = badge('flag')
    return { flag, parts: [], col: -1 }
  })
  const steam = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.2),
    new T.MeshBasicMaterial({ color: '#fff5dc', opacity: 0.8, transparent: true }),
    100,
  )
  steam.frustumCulled = false
  scene.add(steam)
  const tmp = new T.Object3D()
  let clock = 0,
    carry = 0,
    tempo = 1,
    fixed = false,
    prev = -1
  const score = badge('scoreboard')
  const note = badge('instruction')
  const status = badge('terminal')
  status.setAttribute('role', 'status')
  const dispatch = app.button(
    'dispatch',
    tr('Отправить', 'Dispatch'),
    () => {
      if (get('phase') !== 0) reset()
      e.start()
      sync()
    },
    'action',
  )
  const swapA = app.button('routeA', 'A', () => flip(0))
  const swapB = app.button('routeB', 'B', () => flip(1))
  const brake = app.button('brake', tr('Тормоз', 'Brake'), () => e.brake())
  const difficulty = app.select(
    'shift',
    [
      [0, tr('Утренняя смена', 'Morning shift')],
      [1, tr('Вечерняя', 'Rush hour')],
      [2, tr('Экспресс', 'Express')],
    ],
    reset,
  )
  app.select(
    'pace',
    [
      [1, '1×'],
      [1.75, '1.75×'],
      [0.6, '0.6×'],
    ],
    v => (tempo = Number(v)),
  )
  app.hint(tr('A и B — стрелки. Пробел — тормоз.', 'A / B switch tracks. Space slows time.'))
  function flip(i) {
    if (get('phase') < 0 || get('phase') > 1) return
    if (!e.flip(i)) app.say(tr('Стрелка занята поездом', 'Train on the points'), 900)
    sync()
  }
  function sync() {
    const phase = get('phase'),
      west = get('west'),
      east = get('east')
    const remaining = 3 - get('misses')
    const tag = [
      phase,
      west,
      east,
      remaining,
      get('score'),
      get('rescue'),
      get('braking') > 0,
      get('busyA'),
      get('busyB'),
      app.phone,
      get('level'),
    ].join()
    if (memo === tag) return
    memo = tag
    score.innerHTML = `<b>${get('delivered')}<small> / 18</small></b><em>${String(get('score')).padStart(4, '0')} PT &nbsp; ${'♥'.repeat(Math.max(0, remaining))}${'♡'.repeat(Math.min(3, get('misses')))}</em>`
    dispatch.hidden = phase === 1
    dispatch.textContent = phase === 0 ? tr('Отправить', 'Dispatch') : tr('Ещё смена', 'New shift')
    brake.disabled = phase !== 1 || get('rescue') === 0 || get('braking') > 0
    brake.textContent = tr('Тормоз', 'Brake') + ' ×' + get('rescue')
    swapA.textContent = 'A   ' + (west ? symbols[0] + ' ' + tags[0] : '→ B')
    swapB.textContent = 'B   ' + (east ? symbols[2] + ' ' + tags[2] : symbols[1] + ' ' + tags[1])
    for (const [i, { node }] of levers.entries()) {
      const locked = get(i ? 'busyB' : 'busyA')
      node.classList.toggle('locked', !!locked)
      node.textContent =
        (i ? 'B' : 'A') +
        (locked
          ? ' ×'
          : app.phone
            ? i
              ? east
                ? ' ↙'
                : ' ↘'
              : west
                ? ' ↘'
                : ' ↓'
            : i
              ? east
                ? ' ↘'
                : ' ↗'
              : west
                ? ' ↗'
                : ' →')
      node.setAttribute('aria-pressed', String(!!(i ? east : west)))
      ;(i ? swapB : swapA).disabled = !!locked
    }
    spots.forEach((s, i) => (s.visible = i < 2 ? i === (west ? 0 : 1) : i === (east ? 3 : 2)))
    note.hidden = phase !== 0 && get('braking') <= 0
    note.textContent =
      phase === 0
        ? tr(
            'Сопоставь знаки поезда и станции. Первый поезд   ',
            'Match the train to its station. First train   ',
          ) +
          symbols[a['train.target'][0]] +
          ' ' +
          tags[a['train.target'][0]]
        : tr('Торможение', 'Slow motion')
    status.hidden = phase === 0 || phase === 1
    if (!status.hidden)
      status.textContent =
        phase === 2
          ? tr('Смена завершена', 'Shift complete') + '   ' + get('score') + ' pt'
          : tr('Три ошибки. Попробуй ещё раз.', 'Three wrong turns. Try again.')
  }
  function reset() {
    e.init(+difficulty.value)
    prev = -1
    clock = 0
    carry = 0
    sync()
    for (let i = 0; i < 18; i++) {
      const type = a['train.target'][i],
        m = trains[i]
      if (m.col === type) continue
      m.parts.forEach(p => scene.remove(p))
      m.col = type
      m.flag.textContent = symbols[type]
      m.flag.style.setProperty('--tone', colors[type])
      m.parts = [0, 1, 1].map(n => {
        const p = models[type][n].clone()
        scene.add(p)
        return p
      })
    }
  }
  function resize() {
    renderer.setPixelRatio(app.ratio)
    renderer.setSize(app.px, app.py, false)
    const phone = app.phone,
      r = app.px / app.py
    const width = phone ? Math.max(22.8, 37 * r) : Math.max(37, 23.5 * r)
    camera.position.set(...(phone ? [23, 55, 1.6] : [8, 38, 33]))
    camera.lookAt(0, 0, 0)
    Object.assign(camera, {
      left: -width / 2,
      right: width / 2,
      top: width / (2 * r),
      bottom: -width / (2 * r),
    })
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    for (const { node, x, z } of station) place(node, x, 2.4, z)
    for (const { node, x, z } of levers) place(node, x, 0.6, z)
    fixed = false
    sync()
  }
  const projected = new T.Vector3()
  function place(node, x, y, z) {
    projected.set(x, y, z).project(camera)
    node.style.left = (projected.x + 1) * 50 + '%'
    node.style.top = (1 - projected.y) * 50 + '%'
  }
  function update(dt) {
    if (get('phase') !== 1) return
    carry += dt * tempo
    while (carry >= 1 / 60) {
      e.tick(1 / 60)
      clock += 1 / 60
      carry -= 1 / 60
    }
    const k = get('last')
    if (k !== prev) {
      prev = k
      if (a['train.path'][k] === a['train.target'][k])
        app.say(
          '+' + (100 + Math.min(5, get('streak') - 1) * 25) + '  ·  ' + tags[a['train.target'][k]],
          820,
        )
      else app.say(tr('Ошибка маршрута', 'Wrong station'), 1000)
    }
    sync()
  }
  function draw(t) {
    if (fixed && get('phase') !== 1 && t === clock) return
    let n = 0
    for (const [i, { parts, flag }] of trains.entries()) {
      const hide = !!a['train.done'][i] || a['train.delay'][i] > get('elapsed')
      const s = a['train.s'][i],
        path = a['train.path'][i]
      flag.hidden = hide
      for (const [j, obj] of parts.entries()) {
        const dist = s - j * 1.14
        obj.visible = !hide && dist >= 0
        if (!obj.visible) continue
        const [x, z, r] = locate(path, dist)
        obj.position.set(x, 0, z)
        obj.rotation.y = r
        if (j === 0) {
          place(flag, x, 1.79, z)
          for (let k = 0; k < 6; k++) {
            const l = (t * 1.08 + k / 6) % 1
            tmp.position.set(x - 0.98 * l, 1.22 + l * 1.15, z + 0.16 * Math.sin(i + l * 7))
            tmp.scale.setScalar(0.52 + Math.sin(l * Math.PI) * 0.82 - l * 0.48)
            tmp.updateMatrix()
            if (n < 100) steam.setMatrixAt(n++, tmp.matrix)
          }
        }
      }
    }
    steam.count = n
    steam.instanceMatrix.needsUpdate = true
    renderer.render(scene, camera)
    fixed = true
  }
  reset()
  resize()
  return {
    draw,
    update,
    resize,
    reset,
    key(code) {
      if (code === 'KeyA') flip(0)
      if (code === 'KeyB') flip(1)
      if (code === 'Space') e.brake()
      if (code === 'Enter' && get('phase') !== 1) dispatch.click()
    },
  }
}
