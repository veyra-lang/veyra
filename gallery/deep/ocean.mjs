import * as T from 'three'
import { rng } from '../paint.mjs'

const water = `
  varying vec2 uv0;
  uniform float seconds, light, aspect, azimuth;
  float hash(vec2 p){return fract(sin(dot(p,vec2(128.77,311.3)))*43758.54);}
  float cloud(vec2 p){
    vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
  }
  void main(){
    vec2 p=uv0-.5;p.x*=aspect;
    vec2 source=vec2(-.37-azimuth*.52,.83);
    float theta=atan((p.x-source.x)/(source.y-p.y));
    float flow=seconds*.075;
    float rays=.46*cloud(vec2(theta*16.,flow))+.35*cloud(vec2(theta*24.,flow+10.))+.19*cloud(vec2(theta*94.,flow*.36));
    float surface=exp(-2.87*length((source-p)*vec2(.72,1.)));
    float lamp=exp(-4.*length(p));
    float clarity=.075+light*.925;
    vec3 col=vec3(.006,.026,.068)+vec3(.005,.067,.088)*uv0.y;
    col+=clarity*vec3(.055,.54,.73)*(.13+.22*uv0.y+surface*(.18+rays*2.9)+.20*lamp);
    col+=vec3(.012,.085,.11)*lamp*light;
    float ridge=cloud(vec2((p.x+azimuth)*4.,5.))*.19+pow(abs(uv0.x-.5)*2.,5.)*.18-.057;
    col*=.59+.41*smoothstep(ridge-.01,ridge+.015,uv0.y);
    col*=1.-.4*dot(uv0-.5,uv0-.5)*2.;
    col+=.015*(hash(floor(gl_FragCoord.xy))-.5);
    gl_FragColor=vec4(col,1.);
  }`
const bellShader = `
  varying vec2 uv0;
  varying float edge;
  uniform float seconds, pulse, opacity, kind;
  uniform vec3 tint;
  void main(){
    float u=uv0.x*6.2831853;
    float s=uv0.y;
    float f=kind==1.?12.:16.;
    float d=u*f + .65*sin(s*4.+seconds*.41);
    float rib=pow(.5+.5*cos(d),24.);
    float thread=pow(.5+.5*cos(d*3.+s*4.),29.);
    float peak=pow(.5+.5*cos(d*.25+cos(s*8.)*.3),3.)*(1.-smoothstep(.0,.56,s));
    float rim=exp(-abs(s-.944)*110.)+.58*exp(-abs(s-.99)*215.);
    float fringe=pow(.5+.5*cos(u*72.),3.)*smoothstep(.87,.916,s);
    float veins=(.072+rib*.52+thread*.095)*smoothstep(.05,.46,s);
    float v=.065+pow(edge,3.)*.84+veins+rim*.98+peak*.59+fringe*.29;
    float knot=cos(d)*.5+.5;
    float pearls=pow(knot,21.)*exp(-abs(s-.811-.026*cos(d*4.))*57.);
    float glint=pow(.5+.5*cos(u*4.-seconds*.69),6.)*exp(-abs(s-.4)*12.);
    vec3 c=mix(tint,vec3(.82,.99,1.),clamp(pearls+.77*rim+glint+peak*.57,0.,1.));
    c+=tint*(pulse*.049+.07);
    gl_FragColor=vec4(c,opacity*(v+.77*pearls+glint*.65));
  }`
const sway = `
  uniform float seconds,pulse,kind;
  varying vec2 uv0;
  varying float edge;
  void main(){
    uv0=uv;
    float s=uv.y;
    float a=uv.x*6.2831853;
    float r=sin(s*1.88);
    r*=1.+.069*cos(a*(kind==1.?12.:16.))*pow(s,2.)+.057*pulse;
    float h=(cos(s*1.84)+.14)*(.82-pulse*.048);
    h+=.042*sin(16.*a)*s*s;
    vec3 p=vec3(r*cos(a),h,r*sin(a));
    vec4 v=modelViewMatrix*vec4(p,1.);
    vec3 n=normalize(normalMatrix*vec3(cos(a)*sin(s*1.84),cos(s*1.84),sin(a)*sin(s*1.84)));
    edge=1.-abs(dot(n,normalize(-v.xyz)));
    gl_Position=projectionMatrix*v;
  }`
const strand = `
  attribute vec4 spec;
  varying vec2 uv0;
  uniform float seconds,pulse;
  varying float lace;
  void main(){
    uv0=uv; float t=uv.y, side=uv.x;
    float base=spec.x,rad=spec.y,len=spec.z;
    lace=spec.w;
    float phase=seconds+base*2.;
    float v=base+sin(t*3.1+phase*.6)*t*.39;
    float r=rad*(1.+.056*pulse-t*.36);
    float fall=t*len;
    float flutter=cos(fall*5.+phase);
    vec3 p=vec3(cos(v)*r+.085*sin(fall*3.3-phase)*t,-.046-fall+.052*flutter*t,sin(v)*r);
    p.x+=.6*t*t+.115*sin(fall*2.-seconds)*t;
    p.z+=.11*sin(t*9.-phase)*t;
    float frill=sin(t*52.+phase)*.5+.5;
    float width=mix(.009,.046+.081*frill,lace)*(.97-.85*t);
    p.y+=mix(0.,.062,lace)*frill*side;
    vec4 mv=modelViewMatrix*vec4(p,1.);
    mv.x+=side*width;
    mv.z+=lace*.051*sin(fall*31.+phase);
    gl_Position=projectionMatrix*mv;
  }`
const thread = `
  varying vec2 uv0;
  uniform float seconds,opacity;
  uniform vec3 tint;
  varying float lace;
  void main(){
    float t=uv0.y;
    float f=.5+.5*sin(t*89.-seconds*2.);
    float a=mix(.55+.35*f,.11+.22*f+.32*pow(abs(uv0.x),4.),lace);
    gl_FragColor=vec4(mix(tint,vec3(.95,.91,1.),f*.44),opacity*a*(1.-t*t));
  }`

function tentacles() {
  const uv = [],
    spec = [],
    idx = [],
    v = [],
    rand = rng(297)
  for (let i = 0; i < 42; i++) {
    const lace = i < 7,
      k = lace ? i / 7 : (i - 7) / 35
    const base = k * Math.PI * 2,
      r = lace ? 0.18 + rand() * 0.21 : 0.74 + rand() * 0.21
    const len = lace ? 1.27 + rand() * 1.28 : 0.47 + rand() * 3.37
    for (let j = 0; j <= 65; j++) {
      const n = v.length / 3
      for (const side of [-1, 1]) {
        uv.push(side, j / 65)
        spec.push(base, r, len, +lace)
        v.push(0, 0, 0)
      }
      if (j < 65) idx.push(n, n + 1, n + 2, n + 1, n + 2, n + 3)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('spec', new T.Float32BufferAttribute(spec, 4))
  geo.setIndex(idx)
  return geo
}
export function ocean(app) {
  const { c, a, get } = app
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(54, 1, 0.1, 55)
  const renderer = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: false })
  const seconds = { value: 0 },
    light = { value: 1 },
    aspect = { value: 1 },
    azimuth = { value: 0 }
  const wall = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { seconds, light, aspect, azimuth },
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 uv0; void main(){uv0=uv;gl_Position=vec4(position.xy,0.99,1.);}',
      fragmentShader: water,
    }),
  )
  wall.frustumCulled = false
  wall.renderOrder = -10
  scene.add(wall)
  const rand = rng(73001),
    p = []
  for (let i = 0; i < 8300; i++) p.push(rand() * 43 - 21, rand() * 25 - 12, rand() * -25)
  const dust = new T.BufferGeometry()
  dust.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  scene.add(
    new T.Points(
      dust,
      new T.ShaderMaterial({
        uniforms: { seconds, light },
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        vertexShader: `varying float bright; uniform float seconds;
      void main(){
        vec3 p=position;
        p.y=mod(p.y+12.+seconds*(.064+.019*sin(p.z)),24.)-12.;
        p.x+=.26*sin(seconds*.33+p.y);
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        bright=fract(sin(position.x*53.9)*6783.34);
        gl_PointSize=clamp(23./max(.3,-mv.z),.9,10.)*(.46+.76*bright);
      }`,
        fragmentShader: `uniform float light;varying float bright;
      void main(){float v=1.-smoothstep(0.,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(.71,.95,1.,v*(.026+.41*bright*bright)*(.63+.37*light));}`,
      }),
    ),
  )
  const shell = new T.PlaneGeometry(2, 2, 112, 30),
    veils = tentacles()
  const halo = new T.PlaneGeometry(7.5, 7.5)
  const pods = Array.from({ length: 9 }, (_, i) => {
    const node = new T.Group(),
      kind = i % 3
    const uniforms = {
      seconds,
      pulse: { value: 0 },
      opacity: { value: 1 },
      kind: { value: kind },
      tint: {
        value: new T.Vector3(
          ...[
            [0.13, 0.91, 1],
            [1, 0.36, 0.225],
            [0.66, 0.47, 1],
          ][kind],
        ),
      },
    }
    const common = {
      uniforms,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }
    function mesh(geo, vs, fs) {
      const obj = new T.Mesh(
        geo,
        new T.ShaderMaterial({ ...common, vertexShader: vs, fragmentShader: fs }),
      )
      obj.material.forceSinglePass = true
      obj.frustumCulled = false
      node.add(obj)
    }
    mesh(shell, sway, bellShader)
    mesh(veils, strand, thread)
    mesh(
      halo,
      `varying vec2 uv0;
      void main(){uv0=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
      p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
      `uniform float opacity;uniform vec3 tint; varying vec2 uv0;
      void main(){float d=length(uv0-.5);gl_FragColor=vec4(tint,opacity*.223*exp(-d*d*42.)*(1.-smoothstep(.35,.5,d)));}`,
    )
    scene.add(node)
    return { node, uniforms }
  })
  let focal = 2
  function resize() {
    renderer.setPixelRatio(app.ratio)
    renderer.setSize(app.px, app.py, false)
    aspect.value = camera.aspect = app.px / app.py
    camera.fov = aspect.value < 1 ? 72 : 54
    focal = 1 / Math.tan((camera.fov * Math.PI) / 360)
    camera.updateProjectionMatrix()
  }
  function draw() {
    seconds.value = get('time')
    light.value = 1 - get('dark')
    azimuth.value = get('yaw')
    camera.rotation.set(get('pitch'), -get('yaw'), 0, 'YXZ')
    if (camera.zoom !== get('zoom')) {
      camera.zoom = get('zoom')
      camera.updateProjectionMatrix()
    }
    pods.forEach(({ node, uniforms }, i) => {
      node.position.set(a['bell.x'][i], a['bell.y'][i], a['bell.z'][i])
      node.rotation.set(
        0.26 + 0.18 * Math.sin(i + seconds.value * 0.44),
        i * 1.173 + seconds.value * 0.082,
        0.22 * Math.sin(3.127 * i + seconds.value * 0.63),
      )
      node.scale.setScalar(a['bell.radius'][i])
      uniforms.pulse.value = a['bell.pulse'][i]
      const k = i % 3 === 2 ? get('dark') ** 4 : light.value ** 1.25
      uniforms.opacity.value = k * (i < 3 ? 0.98 : 0.635)
      node.visible = k > 0.015
    })
    renderer.render(scene, camera)
  }
  resize()
  return {
    resize,
    draw,
    get focal() {
      return focal
    },
  }
}
