import * as T from 'three'
import { uniforms, sky, sea } from './sky.mjs'
import { terrain } from './terrain.mjs'
import { portals } from './portals.mjs'
import { ship } from './ship.mjs'
import { swarm, sparks, contrails } from './effects.mjs'

const mix = (a, b, t) => a + (b - a) * t
export function world(canvas, arrays, { quality = 'high' } = {}) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1.66, 0.25, 3450)
  camera.layers.enable(1)
  renderer.setClearColor(0x111f39)
  const u = uniforms(),
    vec = new T.Vector3(),
    at = new T.Vector3(),
    tint = new T.Color()
  sky(scene, u)
  const reflect = sea(scene, u),
    ridge = terrain(scene, u),
    hoops = portals(scene, u, arrays),
    craft = ship(scene, u)
  const flock = swarm(scene, u),
    burst = sparks(scene, u),
    lines = contrails(scene, u, craft.group)
  let w = 1,
    h = 1
  function resize(width = innerWidth, height = innerHeight, level = quality) {
    w = width
    h = height
    quality = level
    const cap = level === 'low' ? 830000 : level === 'medium' ? 1550000 : 2850000
    const ratio = Math.min(2, devicePixelRatio, Math.sqrt(cap / (w * h)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w, h, false)
    u.uHeight.value = canvas.height
    u.uRatio.value = ratio
    u.uAspect.value = w / h
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function draw(s, motes, changed = false) {
    const { x, y, vx, vy, time, idle, roll, boost } = s
    u.uTime.value = time
    u.uTravel.value = s.distance
    u.uStage.value = s.zone
    u.uBoost.value = boost
    u.uFlash.value = s.lastEvent > 0 ? s.flash : 0.0
    u.uSun.value
      .set(
        -0.248 + 0.51 * Math.min(1, s.zone) - 0.55 * Math.max(0, s.zone - 1),
        0.117 - 0.07 * Math.sin(s.zone * 1.52),
        -1,
      )
      .normalize()
    tint.setHSL(s.tint, 1, 0.545)
    u.uGlow.value.set(tint.r, tint.g, tint.b)
    ridge(s.distance)
    const aim = hoops(s)
    craft.update(s)
    flock(motes, changed)
    burst(s)
    lines(s)
    const aspect = camera.aspect,
      vertical = aspect < 1.02
    const scale = vertical ? Math.max(1, 1.01 / aspect) : 1
    const lift = vertical ? 1.12 : 0
    const dist = mix(17.9, 19.5, idle) * scale
    const yaw = vertical ? 0 : -0.205 * idle * Math.min(1.3, aspect / 1.6)
    const lean = vertical ? 0 : -1.85
    const drift = idle * Math.sin(time * 0.21)
    const shake = boost * Math.sin(time * 57.2) * 0.034
    camera.position.set(
      x - vx * 0.03 + idle * lean + drift * 0.275,
      y + (5.36 - idle * 0.31 + lift) * scale - vy * 0.024 + shake,
      dist,
    )
    camera.fov = mix(60 + boost * 9, 55, idle) + (vertical ? 7 : 0)
    if (s.orbit) {
      const o = s.orbit
      const len = o.zoom * scale,
        flat = len * Math.cos(o.pitch)
      camera.position.set(
        x + Math.sin(o.yaw) * flat,
        Math.max(1.35, y + len * Math.sin(o.pitch)),
        Math.cos(o.yaw) * flat,
      )
      camera.lookAt(x, y, 0)
      camera.fov = 52
    } else {
      const rise = vertical ? -0.046 : mix(-0.071, -0.102, idle)
      const xp = yaw
      const rayX = (aim.x - x) / Math.max(95, -aim.z)
      camera.lookAt(
        vec.set(
          x + xp * 75 + Math.max(-0.16, Math.min(0.16, rayX * 0.31)) * 75 * (1 - idle),
          camera.position.y + rise * 75 + vy * 0.04,
          camera.position.z - 75,
        ),
      )
      camera.rotateZ(-roll * 0.135 * (1 - idle))
    }
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    reflect(renderer, camera, quality !== 'low')
    renderer.render(scene, camera)
    at.copy(aim).project(camera)
    return {
      tx: (at.x + 1) * w * 0.5,
      ty: (1 - at.y) * h * 0.5,
      visible: at.z < 1 && at.z > 0,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
    }
  }
  resize()
  return { renderer, scene, draw, resize, camera, craft }
}
