import * as T from 'three'
import { prepareCompute, Timeline } from '../../src/index.mjs'
import { clamp, rng, tau } from '../paint.mjs'
export default function galaxy(app) {
  const { tr, c, e, a, vm } = app
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 2600)
  const renderer = new T.WebGLRenderer({
    canvas: c,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x04070f)
  const world = new T.Group()
  scene.add(world)
  const rand = rng(3916),
    n = 3600
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 3 * n }, () => 1000 * (rand() - 0.5)),
      3,
    ),
  )
  const bg = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0xb6dbff,
      size: 0.83,
      transparent: true,
      opacity: 0.46,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  scene.add(bg)
  const stars = new T.BufferGeometry()
  for (const [key, field] of [
    ['position', 'x'],
    ['sy', 'y'],
    ['sz', 'z'],
    ['tone', 'tone'],
  ])
    stars.setAttribute(
      key,
      new T.BufferAttribute(a['star.' + field], 1).setUsage(T.DynamicDrawUsage),
    )
  stars.boundingSphere = new T.Sphere(new T.Vector3(), 400)
  const un = { height: { value: 1024 }, light: { value: 1 } }
  const glow = new T.Points(
    stars,
    new T.ShaderMaterial({
      uniforms: un,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute float sy,sz,tone; uniform float height;varying float vTone,lum;
    void main(){
      vec4 v=modelViewMatrix*vec4(position.x,sy,sz,1.);
      gl_Position=projectionMatrix*v;
      vTone=tone;
      float bright=pow(abs(tone),6.);
      lum=.22+.78*bright;
      gl_PointSize=clamp(height*(.98+bright*1.52)/(-v.z),1.,12.);
    }`,
      fragmentShader: `varying float vTone,lum; uniform float light;
      void main(){
        vec3 col=vTone>0.?mix(vec3(.69,.12,.064),vec3(1.,.71,.32),lum):mix(vec3(.18,.18,.77),vec3(.32,.865,1.),lum);
        vec2 p=gl_PointCoord*2.-1.;
        float v=exp(-dot(p,p)*4.);
        gl_FragColor=vec4(col,v*lum*.62*light);
      }`,
    }),
  )
  glow.frustumCulled = false
  world.add(glow)
  const cores = [0, 1].map(i => {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(126, 126),
      new T.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
        uniforms: {
          col: { value: i ? new T.Vector3(1, 0.34, 0.15) : new T.Vector3(0.175, 0.46, 1) },
        },
        vertexShader: `varying vec2 p;void main(){p=uv*2.-1.;vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);gl_Position=projectionMatrix*(centre+vec4(position,0.));}`,
        fragmentShader: `uniform vec3 col;varying vec2 p;void main(){
        float r=length(p);
        vec3 color=col*(exp(-r*3.9)*.54+exp(-r*15.)*.79)+vec3(1.)*exp(-r*45.);
        color+=col*exp(-abs(p.y)*230.-abs(p.x)*6.)*.56;
        gl_FragColor=vec4(color,1.);
      }`,
      }),
    )
    world.add(mesh)
    return mesh
  })
  const history = new Timeline(vm, { steps: 9, maxBytes: 36 * 1024 * 1024 })
  let angle = 0.067,
    incline = 0.38,
    zoom = 1,
    span = 95,
    speed = 1.45,
    lastSave = -1,
    drag,
    kernel,
    busy = false
  const panel = app.extra
  panel.innerHTML = `<div class="scope"><div class="plate">↗ &nbsp; TA / 02</div><h1>${tr('Приливные<br>рукава', 'Tidal Arms')}</h1><p>${tr('Два ядра · 131 072 звезды', 'Two cores · 131,072 stars')}</p></div>
    <div class="obs"><span id="engine">Wasm SIMD</span><em id="epoch"></em></div>
    <div class="guide">${tr('Потяни, чтобы повернуть · Колесо для приближения', 'Drag to orbit · Scroll to zoom')}</div>`
  const editSpan = app.range('separation', tr('Орбита', 'Orbit'), 60, 155, 95, 5, v => {
    span = v
    reset()
  })
  app.range(
    'pace',
    tr('Темп', 'Rate'),
    0.1,
    4,
    1.45,
    0.05,
    v => (speed = v),
    v => v.toFixed(1) + '×',
  )
  app.range(
    'force',
    tr('Тяга', 'Gravity'),
    0.25,
    2.25,
    1,
    0.05,
    v => (e.gravity.value = v),
    v => v.toFixed(2),
  )
  const historyBtn = app.button('rewind', tr('↶ Назад', '↶ Rewind'), () => {
    if (!busy) {
      history.rewind()
      lastSave = e.time.value - 0.01
      dirty()
    }
  })
  const select = app.select(
    'backend',
    [
      ['wasm', 'Wasm SIMD'],
      ['webgpu', 'WebGPU'],
    ],
    async key => {
      if (busy) {
        select.value = kernel ? 'webgpu' : 'wasm'
        return
      }
      busy = true
      select.disabled = true
      try {
        kernel?.dispose()
        kernel = null
        if (key === 'webgpu') kernel = await prepareCompute(vm, 'step', { backend: key })
      } catch {
        select.value = 'wasm'
        app.say(
          tr(
            'WebGPU недоступен. Продолжаем на WebAssembly.',
            'WebGPU unavailable. Still using WebAssembly.',
          ),
        )
      }
      app.$('engine').textContent = kernel ? 'WebGPU' : 'Wasm SIMD'
      select.disabled = busy = false
    },
  )
  app.button(
    'save',
    'PNG ↓',
    () => {
      draw()
      c.toBlob(blob => {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = 'Tidal-Arms.png'
        link.click()
        setTimeout(() => URL.revokeObjectURL(link.href), 1000)
      })
    },
    'action',
  )
  function dirty() {
    for (const k of ['position', 'sy', 'sz']) stars.attributes[k].needsUpdate = true
  }
  function reset() {
    if (busy) {
      editSpan.update(e.reach.value)
      span = e.reach.value
      return
    }
    e.reset(span)
    history.clear()
    lastSave = -1
    zoom = 1
    angle = 0.067
    incline = 0.38
    dirty()
  }
  reset()
  let totalCost = 0,
    totalSteps = 0,
    batches = 0,
    lastKernel
  function report(start, n) {
    if (lastKernel !== kernel) {
      totalCost = totalSteps = batches = 0
      lastKernel = kernel
    }
    totalCost += performance.now() - start
    totalSteps += n
    batches++
    if (batches === 12) {
      app.$('engine').textContent =
        (kernel ? 'WebGPU' : 'Wasm SIMD') +
        ' · ' +
        (totalCost / totalSteps).toFixed(2) +
        tr(' мс/шаг', ' ms/step')
      totalSteps = totalCost = batches = 0
    }
  }
  function update(dt) {
    if (busy || dt === 0) return
    if (e.time.value >= 48) {
      reset()
      return
    }
    if (e.time.value - lastSave >= 0.82) {
      history.save()
      lastSave = e.time.value
    }
    historyBtn.disabled = !history.length
    const n = Math.max(1, Math.ceil((dt * speed) / 0.012)),
      step = (dt * speed) / n
    const start = performance.now()
    if (kernel) {
      busy = true
      e.centres(dt * speed)
      kernel
        .repeat(n, step)
        .then(() => {
          report(start, n)
          dirty()
        })
        .catch(err => {
          kernel.dispose()
          kernel = null
          select.value = 'wasm'
          app.$('engine').textContent = 'Wasm SIMD'
          app.say(String(err))
        })
        .finally(() => (busy = false))
    } else {
      e.centres(dt * speed)
      for (let j = 0; j < n; j++) e.step(step)
      report(start, n)
      dirty()
    }
  }
  function draw() {
    world.rotation.set(incline, app.phone ? -0.055 : 0.15, angle + (app.phone ? 0.88 : 0), 'YXZ')
    bg.rotation.z = angle * 0.12
    cores.forEach((v, i) => {
      const s = i ? 1 : -1
      v.position.set(s * e.cx.value, s * e.cy.value, 0)
    })
    camera.position.set(0, 0, (app.phone ? 547 : 352) * zoom)
    renderer.render(scene, camera)
    app.$('epoch').textContent = 't = ' + e.time.value.toFixed(2)
  }
  return {
    reset,
    draw,
    update,
    resize() {
      camera.aspect = app.px / app.py
      camera.updateProjectionMatrix()
      renderer.setPixelRatio(app.ratio)
      renderer.setSize(app.px, app.py, false)
      un.height.value = c.height
      un.light.value = app.phone ? 1.08 : 1
      panel.querySelector('.guide').textContent = app.phone
        ? tr('Веди для поворота', 'Drag to orbit')
        : tr('Веди для поворота · Колесо для приближения', 'Drag to orbit · Scroll to zoom')
    },
    press(p) {
      drag = { ...p, angle, incline }
    },
    release() {
      drag = null
    },
    move(p) {
      if (drag) {
        angle = drag.angle + (p.x - drag.x) * 0.006
        incline = drag.incline + (p.y - drag.y) * 0.007
      }
    },
    wheel(p, dy) {
      zoom = clamp(zoom * Math.exp(dy * 0.001), 0.3, 2.6)
    },
  }
}
