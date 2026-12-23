import * as T from 'three'
import { shared, random } from './sky.mjs'

const fireflyVert =
  shared +
  `
  attribute float py,pz,phase;
  varying vec3 col;
  varying float opacity;
  uniform float uHot,uDensity;
  void main(){
    vec3 p=vec3(position.x,py,-pz);
    vec4 v=modelViewMatrix*vec4(p,1.);
    float d=-v.z;
    float k=sat(1.-d/935.);
    float shimmer=sin(phase*87.+uTime*(1.+phase*2.7));
    float size=uHeight*(.34+.42*phase+uHot*.68);
    gl_PointSize=clamp(size/max(2.,d),1.,(3.2+uHot*6.)*uRatio);
    float lr=step(.52,phase);
    vec3 tint=zone(vec3(1.,.619,.216),vec3(1.,.345,.547),vec3(.318,.76,1.));
    col=mix(vec3(.11,.88,1.),tint,lr)+uHot*.30;
    opacity=(.217+.095*shimmer)*k*smoothstep(4.,62.,d)*(.50+.40*phase);
    opacity=(opacity+.25*k*uHot)*uDensity;
    if(d<1. || d>980. || py<0.) opacity=0.;
    gl_Position=projectionMatrix*v;
  }`
const fireflyFrag = `
  varying vec3 col;varying float opacity;
  void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float glow=exp(-dot(p,p)*3.2);
    gl_FragColor=vec4(col,opacity*glow);
  }`
export function swarm(scene, u) {
  let bulk, bright, buf
  function mount(vm) {
    if (bulk) {
      scene.remove(bulk, bright)
      for (const m of [bulk, bright]) {
        m.material.dispose()
        m.geometry.dispose()
      }
    }
    const a = vm.arrays
    const n = a['spark.x'].length
    buf = {
      position: new T.BufferAttribute(a['spark.x'], 1).setUsage(T.DynamicDrawUsage),
      py: new T.BufferAttribute(a['spark.y'], 1).setUsage(T.DynamicDrawUsage),
      pz: new T.BufferAttribute(a['spark.z'], 1).setUsage(T.DynamicDrawUsage),
      phase: new T.BufferAttribute(a['spark.phase'], 1),
    }
    function cloud(hot) {
      const geo = new T.BufferGeometry()
      for (const [key, val] of Object.entries(buf)) geo.setAttribute(key, val)
      // Positions live in three 1-component attributes, so Three cannot infer this bound.
      geo.boundingSphere = new T.Sphere(new T.Vector3(0, 40, -575), 810)
      if (hot)
        geo.setIndex(
          new T.BufferAttribute(
            new Uint32Array(a.lights.buffer, a.lights.byteOffset, n),
            1,
          ).setUsage(T.DynamicDrawUsage),
        )
      const m = new T.ShaderMaterial({
        uniforms: {
          ...u,
          uHot: { value: +hot },
          uDensity: { value: Math.min(1.7, (65536 / n) ** 0.85) },
        },
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexShader: fireflyVert,
        fragmentShader: fireflyFrag,
      })
      const points = new T.Points(geo, m)
      points.frustumCulled = false
      points.layers.set(1)
      scene.add(points)
      return points
    }
    bulk = cloud(false)
    bright = cloud(true)
  }
  return (vm, changed) => {
    if (!buf || buf.position.array !== vm.arrays['spark.x']) {
      mount(vm)
      changed = true
    }
    buf.position.needsUpdate = buf.py.needsUpdate = buf.pz.needsUpdate = true
    if (changed) {
      const geo = bright.geometry
      geo.setDrawRange(0, vm.exports.lit.value)
      geo.index.clearUpdateRanges()
      geo.index.addUpdateRange(0, vm.exports.lit.value)
      geo.index.needsUpdate = true
    }
  }
}

// Procedural fragments spawned when crossing a ring. Only the last impact is alive.
export function sparks(scene, u) {
  const n = 192,
    geo = new T.BufferGeometry(),
    r = random(177)
  const angles = Float32Array.from({ length: n * 3 }, () => r())
  geo.setAttribute('position', new T.BufferAttribute(angles, 3))
  const un = {
    ...u,
    uEvent: { value: 0 },
    uFrom: { value: new T.Vector3() },
    uStart: { value: -4 },
  }
  const shader = new T.ShaderMaterial({
    uniforms: un,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader:
      shared +
      `
      varying vec3 rgb;varying float a;
      uniform float uStart,uEvent;uniform vec3 uFrom;
      void main(){
        float t=uTime-uStart;
        float angle=position.x*6.283185;
        float radial=4.+(9.+position.y*38.)*t;
        vec3 p=uFrom+vec3(cos(angle)*radial,sin(angle)*radial-8.*t*t,6.*t-position.z*27.);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((1.+position.y*5.)*uRatio,1.,10.);
        a=1.-smoothstep(.0,.92,t);
        rgb=uEvent<0.?vec3(1.,.23,.14):mix(vec3(.32,1.,.98),vec3(1.,.77,.3),position.y);
      }`,
    fragmentShader: `varying vec3 rgb;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(rgb,a*(1.-smoothstep(.09,.5,d)));}`,
  })
  const points = new T.Points(geo, shader)
  points.frustumCulled = false
  points.layers.set(1)
  scene.add(points)
  let last = 0
  return s => {
    if (s.gate > last && s.flash > 0) {
      un.uStart.value = s.time
      un.uFrom.value.set(s.x, s.y, 0)
      un.uEvent.value = s.lastEvent
      geo.setDrawRange(0, s.lastEvent === 2 ? n : n / 2)
    }
    last = s.gate
    points.visible = s.time - un.uStart.value < 1 && s.gate > 0
  }
}

// Thin wingtip filaments and motion streaks. Positions trail the actual airframe.
export function contrails(scene, u, ship) {
  const paths = [
    [-5.545, 0.16, 3.8, 0.07],
    [5.545, 0.16, 3.8, 0.07],
    [-1.51, 0, 3.28, 0.19],
    [1.51, 0, 3.28, 0.19],
  ]
  const lines = paths.map(([x, y, z, rad]) => {
    const count = 26
    const geo = new T.PlaneGeometry(1, 1, 1, count)
    const m = new T.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        shared +
        `varying vec2 v;
        void main(){gl_FragColor=vec4(uGlow+.31,.45*v.y*v.y*(.67+.55*uBoost));}`,
    })
    m.forceSinglePass = true
    const mesh = new T.Mesh(geo, m)
    mesh.layers.set(1)
    mesh.frustumCulled = false
    mesh.renderOrder = 5
    scene.add(mesh)
    const anchor = new T.Vector3(x, y, z),
      world = new T.Vector3()
    const samples = Array.from({ length: count + 1 }, () => new T.Vector3())
    return { geo, anchor, world, samples, rad }
  })
  let last = -1,
    previous = 0
  return s => {
    ship.updateMatrixWorld()
    const dz = s.distance - previous
    if (s.time === last && !dz) return
    const jump = last < 0 || dz < 0 || Math.abs(dz) > 30 || Math.abs(s.time - last) > 0.25
    for (const l of lines) {
      const { geo, anchor, samples, rad, world } = l
      world.copy(anchor).applyMatrix4(ship.matrixWorld)
      const attr = geo.attributes.position
      for (let j = samples.length - 1; j >= 0; j--) {
        const pos = samples[j]
        if (!j || jump) {
          pos.copy(world)
          pos.z += j * 0.39
        } else {
          const prev = samples[j - 1]
          pos.copy(prev)
          pos.z += Math.max(0.4, Math.min(1.94, dz))
        }
        const w = rad * (1 + j * 0.035) * (1 + s.boost * 0.73)
        attr.setXYZ(2 * j, pos.x - w, pos.y, pos.z)
        attr.setXYZ(2 * j + 1, pos.x + w, pos.y, pos.z)
      }
      attr.needsUpdate = true
    }
    last = s.time
    previous = s.distance
  }
}
