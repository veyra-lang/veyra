// Play entirely through controls and ray picking. No inventory or position writes.
export function expedition(vm, check = () => {}) {
  const f = vm.exports,
    a = vm.arrays
  const get = k => f[k].value
  const vec = () => [get('px'), get('py'), get('pz')].map(n => n.toFixed(2)).join(',')
  function expect(ok, what) {
    if (!ok) throw Error(what + ' at ' + vec())
  }
  const tick = (forward = 0, safe = false) => f.move(0, forward, 0, 0, safe)
  function rest() {
    for (let i = 0; i < 42; i++) tick()
  }
  function walk(x, z) {
    for (let i = 0; i < 1500; i++) {
      const dx = x - get('px'),
        dz = z - get('pz'),
        distance = Math.hypot(dx, dz)
      if (distance < 0.105) {
        rest()
        return
      }
      f.yaw.value = Math.atan2(dx, -dz)
      tick(Math.min(1, distance * 1.72))
    }
    throw Error('Cannot reach ' + x + ',' + z + ' from ' + vec())
  }
  function target(x, y, z) {
    const dx = x + 0.5 - get('px'),
      dz = z + 0.5 - get('pz')
    f.yaw.value = Math.atan2(dx, -dz)
    f.pitch.value = Math.atan2(y + 0.5 - get('py') - 1.57, Math.hypot(dx, dz))
    const id = f.aim()
    return [get('Land_hitX'), get('Land_hitY'), get('Land_hitZ'), id]
  }
  function mine(x, y, z) {
    const hit = target(x, y, z)
    expect(hit[0] === x && hit[1] === y && hit[2] === z, 'Pick ' + [x, y, z] + ' hit ' + hit)
    for (let n = 0; n < 200; n++) {
      tick()
      const v = f.mine(x, y, z, 1 / 120)
      if (v > 0) return v
    }
    throw Error('Cannot mine ' + [x, y, z])
  }
  function place(x, z, id) {
    const [i, j, k, b] = target(x, 34.49, z)
    const tx = i + get('Land_nx'),
      ty = j + get('Land_ny'),
      tz = k + get('Land_nz')
    expect(
      b && tx === x && ty === 35 && tz === z,
      'Place ' + [x, z] + ' from ' + [i, j, k] + ' normal to ' + [tx, ty, tz],
    )
    const result = f.place(tx, ty, tz, id)
    expect(result === 1, 'Placement failed ' + id + ' code ' + result)
  }
  function power(x, z) {
    walk(x - 4 + 0.5, z + 2.5)
    place(x - 4, z, 12)
    for (let i = -3; i <= 3; i++) {
      walk(x + i + 0.5, z + 2.5)
      place(x + i, z, 11)
    }
  }
  f.init(902, 0)
  rest()
  place(80, 76, 11)
  expect(get('awake') === 1, 'Home beacon')
  check('home')
  walk(86.5, 81.5)
  for (let x = 84; x <= 87; x++) mine(x, 36, 84)
  for (let x = 84; x <= 87; x++) mine(x, 36, 85)
  for (let x = 84; x <= 87; x++) mine(x, 36, 86)
  walk(87.5, 77.5)
  walk(87.5, 75.5)
  for (let y = 35; y < 38; y++) mine(88, y, 73)
  mine(88, 38, 74)
  mine(88, 38, 73)
  expect(a.bag[4] >= 5 && a.bag[3] >= 4 && a.bag[7] >= 5, 'Inventory ' + a.bag)
  for (const id of [0, 2, 2, 1, 1, 1]) expect(f.craft(id), 'Recipe ' + id)
  check('crafted')
  f.home()
  rest()
  walk(80.5, 59.5)
  f.yaw.value = 0
  expect(f.bridge() === 7, 'North bridge start')
  walk(80.5, 52.5)
  f.yaw.value = 0
  expect(f.bridge() >= 1, 'North bridge end')
  walk(80.5, 40.5)
  power(80, 37)
  expect(get('awake') === 2, 'North beacon')
  check('north')
  f.home()
  rest()
  walk(80.5, 80.5)
  walk(101.5, 80.5)
  f.yaw.value = Math.PI / 2
  expect(f.bridge() === 7, 'East bridge start')
  walk(108.5, 80.5)
  f.yaw.value = Math.PI / 2
  expect(f.bridge() >= 2, 'East bridge end')
  walk(117.5, 80.5)
  walk(117.5, 82.5)
  power(124, 80)
  expect(get('awake') === 3, 'East beacon')
  check('east')
  return Object.fromEntries(
    ['awake', 'built', 'harvested', 'recipes', 'travel', 'elapsed', 'fallCount', 'connected'].map(
      k => [k, get(k)],
    ),
  )
}
