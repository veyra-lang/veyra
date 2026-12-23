import * as T from 'three'
import { shared } from './sky.mjs'

// A single, faceted airframe. Positions are in metres, nose along -Z.
const porcelain = 0xf2eee6,
  light = 0xc6d2d8,
  steel = 0x768695,
  carbon = 0x1e2939,
  black = 0x0d1524,
  orange = 0xff4b20,
  red = 0xe92c14,
  amber = 0xffb03a,
  glow = 0x59efff,
  glass = 0x123353
const xyz = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
class Shell {
  pos = []
  col = []
  style = []
  vertex(p, c, s) {
    this.pos.push(...p)
    this.col.push((c >> 16) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255)
    this.style.push(s)
  }
  tri(a, b, c, k = porcelain, s = 0) {
    this.vertex(a, k, s)
    this.vertex(b, k, s)
    this.vertex(c, k, s)
  }
  quad(a, b, c, d, k, s = 0) {
    this.tri(a, b, c, k, s)
    this.tri(a, c, d, k, s)
  }
  face(points, c, s = 0) {
    for (let j = 2; j < points.length; j++) this.tri(points[0], points[j - 1], points[j], c, s)
  }
  layer(points, c, depth, edge = carbon, s = 0) {
    this.face(points, c, s)
    const lower = points.map(([x, y, z]) => [x, y - depth, z])
    this.face(lower, edge)
    points.forEach((v, i) => {
      const j = (i + 1) % points.length
      this.quad(v, points[j], lower[j], lower[i], edge)
    })
  }
  hull(x, profiles, colors, s = 0) {
    let last
    for (const [z, y, w, h, taper = 0.61] of profiles) {
      const row = [
        [1, 0],
        [0.86, 0.52],
        [taper, 1],
        [-taper, 1],
        [-0.86, 0.52],
        [-1, 0],
        [-0.81, -0.68],
        [-0.58, -0.91],
        [0.58, -0.91],
        [0.81, -0.68],
      ].map(([a, b]) => [x + a * w, y + b * h, z])
      if (last) {
        for (let i = 0; i < row.length; i++) {
          const j = (i + 1) % row.length
          const c = Array.isArray(colors) ? colors[i] : colors
          this.quad(last[i], last[j], row[j], row[i], c, s)
        }
      } else this.face(row, black)
      last = row
    }
    this.face(last, carbon)
  }
  tube(x, y, profiles, segments = 22) {
    let last
    for (const [z, r, color, style = 0] of profiles) {
      const next = []
      for (let j = 0; j < segments; j++) {
        const a = (j / segments) * Math.PI * 2
        next.push([x + r * Math.cos(a), y + r * Math.sin(a), z])
      }
      if (last) {
        for (let i = 0; i < segments; i++) {
          const j = (i + 1) % segments
          this.quad(
            last[i],
            last[j],
            next[j],
            next[i],
            color === steel && i % 4 === 0 ? carbon : color,
            style,
          )
        }
      }
      last = next
    }
  }
  make(uniforms) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geometry.setAttribute('paint', new T.Float32BufferAttribute(this.col, 3))
    geometry.setAttribute('style', new T.Float32BufferAttribute(this.style, 1))
    geometry.computeVertexNormals()
    const m = new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `attribute vec3 paint;
        attribute float style;
        varying vec3 vPaint,vN,vP; varying float vStyle;
        void main(){
          vPaint=paint;vStyle=style;vN=mat3(modelMatrix)*normal;
          vP=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
        }`,
      fragmentShader:
        shared +
        `
        varying vec3 vPaint,vN,vP; varying float vStyle;
        void main(){
          vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
          if(dot(v,n)<0.)n=-n;
          float sky=clamp(.5*n.y+.54,0.,1.);
          float rim=pow(1.-sat(dot(v,n)),3.);
          vec3 l=normalize(vec3(-.78,.53,-.42));
          float diffuse=sat(dot(n,l));
          vec3 spec=reflect(-v,n);
          vec3 light=mix(vec3(.33,.41,.58),vec3(.61,.70,.84),sky)+
             zone(vec3(.512,.328,.169),vec3(.56,.29,.315),vec3(.48,.43,.33))*diffuse;
          vec3 paint=vPaint*light;
          float shine=pow(sat(dot(spec,l)),22.);
          float horizon=exp(-abs(spec.y-.09)*8.);
          vec3 env=vec3(.103,.14,.245)*(1.+spec.y)+vec3(1.,.616,.352)*horizon;
          env+=vec3(1.,.70,.47)*shine*1.25;
          float f=.094+.49*rim;
          paint+=env*f;
          paint+=vec3(.047,.108,.16)*pow(sat(dot(n,normalize(vec3(.82,.24,.31)))),3.);
          if(vStyle>.5 && vStyle<1.5) {
            paint=vPaint*.61+env*(.38+rim)+vec3(.03,.25,.36)*sky+.33*shine;
          }
          if(vStyle>1.5) paint=vStyle<2.5?mix(uGlow,vec3(1.),.42):vPaint*1.16;
          paint+=.25*uFlash*vec3(.63,.9,1.);
          gl_FragColor=vec4(paint,1.);
        }`,
    })
    return new T.Mesh(geometry, m)
  }
}

function frame(uni) {
  const b = new Shell()
  const main = [carbon, light, porcelain, light, carbon, steel, carbon, black, carbon, steel]
  b.hull(
    0,
    [
      [-5.86, -0.1, 0.024, 0.044],
      [-4.34, 0.0, 0.395, 0.268],
      [-2.65, 0.03, 0.81, 0.5],
      [-0.88, 0, 1.22, 0.67],
      [1.13, 0, 1.17, 0.54],
      [2.67, 0.02, 0.57, 0.324],
    ],
    main,
  )
  b.hull(
    0,
    [
      [-3.29, 0.4, 0.16, 0.07],
      [-2.23, 0.54, 0.53, 0.44],
      [-1.16, 0.52, 0.62, 0.643],
      [-0.32, 0.56, 0.52, 0.534],
      [0.22, 0.6, 0.35, 0.27],
    ],
    black,
  )
  b.hull(
    0,
    [
      [-3.2, 0.42, 0.12, 0.08],
      [-2.22, 0.576, 0.497, 0.455],
      [-1.137, 0.556, 0.568, 0.642],
      [-0.4, 0.591, 0.5, 0.53],
      [0.075, 0.62, 0.316, 0.25],
    ],
    glass,
    1,
  )
  b.hull(
    0,
    [
      [-0.55, 0.65, 0.52, 0.38],
      [-0.18, 0.68, 0.54, 0.41],
      [0.24, 0.57, 0.61, 0.41],
      [1.48, 0.45, 0.48, 0.21],
      [2.17, 0.3, 0.34, 0.15],
    ],
    main,
  )
  b.layer(
    [
      [-0.22, 1.108, -0.19],
      [0.22, 1.108, -0.19],
      [0.205, 0.975, 0.45],
      [0, 0.746, 1.19],
      [-0.205, 0.975, 0.45],
    ],
    orange,
    0.039,
    red,
  )
  b.hull(
    0,
    [
      [0.8, 0.56, 0.29, 0.172],
      [1.74, 0.44, 0.24, 0.166],
      [2.96, 0.28, 0.086, 0.128],
    ],
    carbon,
  )
  b.layer(
    [
      [-0.059, 0.75, 0.83],
      [0.059, 0.75, 0.83],
      [0.025, 0.417, 2.95],
      [-0.025, 0.417, 2.95],
    ],
    glow,
    0.018,
    steel,
    2,
  )
  b.tube(
    0,
    0.026,
    [
      [2.32, 0.34],
      [2.75, 0.34, steel],
      [2.83, 0.29, carbon],
      [2.78, 0.23, glow, 2],
      [2.72, 0.013, porcelain, 3],
    ],
    14,
  )

  for (const s of [-1, 1]) {
    const pt = (x, y, z) => [x * s, y, z]
    const wing = (x, z, h = 0) => pt(x, 0.067 * (x - 1) - 0.047 * (z - 0.5) + h, z)
    const surface = (ps, c, h = 0.018, thick = 0.03, ed = carbon, style = 0) =>
      b.layer(
        ps.map(([x, z]) => wing(x, z, h)),
        c,
        thick,
        ed,
        style,
      )
    // Tapered main spar and control surfaces.
    surface(
      [
        [0.77, -2.62],
        [1.39, -2.15],
        [5.49, 2.19],
        [5.41, 3.54],
        [2.3, 2.67],
        [0.75, 2.09],
      ],
      carbon,
      -0.09,
      0.21,
    )
    surface(
      [
        [0.83, -2.63],
        [1.32, -2.57],
        [5.65, 2.16],
        [5.41, 2.51],
        [2.18, 0.16],
      ],
      light,
      0.029,
      0.18,
      steel,
    )
    surface(
      [
        [1.22, -2.18],
        [5.54, 2.21],
        [5.31, 3.3],
        [2.08, 2.31],
      ],
      porcelain,
      0.075,
      0.11,
      carbon,
    )
    surface(
      [
        [2.02, -0.87],
        [3.32, 0.34],
        [4.12, 2.96],
        [2.25, 2.43],
      ],
      light,
      0.088,
    )
    surface(
      [
        [2.16, -0.51],
        [3.13, 0.37],
        [3.92, 2.74],
        [2.33, 2.34],
      ],
      porcelain,
      0.095,
    )
    surface(
      [
        [2.41, 2.5],
        [4.032, 2.961],
        [4.252, 3.335],
        [2.75, 3.05],
      ],
      steel,
      0.038,
      0.12,
    )
    surface(
      [
        [2.58, 2.61],
        [3.9, 2.989],
        [4.02, 3.196],
        [2.76, 2.969],
      ],
      carbon,
      0.059,
      0.02,
    )
    surface(
      [
        [2.68, 2.702],
        [3.91, 3.057],
        [3.982, 3.14],
        [2.77, 2.87],
      ],
      glow,
      0.081,
      0.017,
      black,
      2,
    )
    // Ceremonial double stripe and the white chevron cut out of it.
    surface(
      [
        [3.8, 0.39],
        [4.79, 1.35],
        [5.22, 3.346],
        [4.54, 3.14],
      ],
      orange,
      0.118,
      0.023,
      red,
    )
    surface(
      [
        [3.47, 0.15],
        [3.705, 0.376],
        [4.409, 3.083],
        [4.203, 3.033],
      ],
      orange,
      0.117,
      0.019,
      red,
    )
    surface(
      [
        [4.17, 1.035],
        [4.76, 1.62],
        [4.96, 2.48],
        [4.68, 2.2],
      ],
      porcelain,
      0.133,
      0.012,
      light,
    )
    surface(
      [
        [4.17, 1.035],
        [4.68, 2.2],
        [4.47, 2.03],
      ],
      porcelain,
      0.132,
      0.011,
      light,
    )
    surface(
      [
        [5.16, 1.72],
        [5.68, 2.06],
        [5.84, 3.68],
        [5.18, 3.38],
      ],
      carbon,
      0.148,
      0.31,
    )
    surface(
      [
        [5.22, 1.82],
        [5.58, 2.1],
        [5.71, 3.48],
        [5.39, 3.21],
      ],
      porcelain,
      0.163,
      0.018,
    )
    surface(
      [
        [5.4, 2.18],
        [5.56, 2.29],
        [5.65, 3.38],
        [5.53, 3.3],
      ],
      orange,
      0.178,
      0.018,
    )
    b.tube(
      5.545 * s,
      0.16,
      [
        [2.19, 0.132],
        [3.72, 0.129, carbon],
        [3.77, 0.093, glow, 2],
        [3.758, 0.001, porcelain, 3],
      ],
      10,
    )
    // The front canards frame the canopy.
    b.layer(
      [pt(0.3, 0.15, -4.12), pt(2.07, 0.05, -2.36), pt(1.82, 0.08, -2.05), pt(0.48, 0.28, -2.43)],
      porcelain,
      0.089,
      carbon,
    )
    b.layer(
      [
        pt(1.62, 0.107, -2.772),
        pt(2.1, 0.067, -2.36),
        pt(1.832, 0.092, -2.04),
        pt(1.52, 0.146, -2.17),
      ],
      orange,
      0.037,
      red,
    )
    b.hull(
      s * 1.51,
      [
        [-2.67, 0.015, 0.091, 0.149],
        [-1.92, 0.05, 0.497, 0.46],
        [-0.36, 0.018, 0.761, 0.71],
        [1.7, 0.01, 0.811, 0.686],
        [2.6, 0.01, 0.662, 0.616],
      ],
      main,
    )
    b.hull(
      s * 1.51,
      [
        [-1.76, 0.453, 0.17, 0.13],
        [-0.35, 0.544, 0.51, 0.265],
        [0.39, 0.583, 0.438, 0.248],
        [1.93, 0.56, 0.45, 0.158],
      ],
      porcelain,
    )
    b.hull(
      s * 1.51,
      [
        [1.54, 0.56, 0.479, 0.203],
        [1.92, 0.54, 0.5, 0.194],
        [2.19, 0.47, 0.39, 0.166],
      ],
      orange,
    )
    b.hull(
      s * 1.51,
      [
        [2.06, 0.47, 0.39, 0.163],
        [2.37, 0.451, 0.36, 0.158],
        [2.65, 0.402, 0.26, 0.09],
      ],
      carbon,
    )
    for (let i = 0; i < 6; i++) {
      const z = 0.14 + i * 0.193,
        y = 0.852 - (z - 0.12) * 0.067
      b.layer(
        [
          pt(1.18, y, z),
          pt(1.82, y, z),
          pt(1.75, y + 0.036, z + 0.103),
          pt(1.25, y + 0.036, z + 0.103),
        ],
        i === 0 ? orange : carbon,
        0.046,
        steel,
      )
    }
    // Canted stabilisers. Painted tips, dark ribs and trailing-edge lamps.
    const fin = (a, z, extra = 0) => pt(2.025 + 0.983 * a + extra, 0.34 + 1.966 * a, z)
    function finPanel(c, ps, off = 0, style = 0) {
      b.face(
        ps.map(([a, z]) => fin(a, z, off)),
        c,
        style,
      )
    }
    for (const face of [-1, 1]) {
      const off = face * 0.068
      finPanel(
        carbon,
        [
          [0, -0.14],
          [1, 1.86],
          [1, 2.96],
          [0.028, 2.5],
        ],
        off,
      )
      finPanel(
        porcelain,
        [
          [0.047, 0.082],
          [0.983, 1.95],
          [0.962, 2.73],
          [0.22, 2.227],
        ],
        off * 1.06,
      )
      finPanel(
        orange,
        [
          [0.611, 1.204],
          [1, 1.852],
          [1, 2.974],
          [0.77, 2.796],
        ],
        off * 1.12,
      )
      finPanel(
        orange,
        [
          [0.474, 1.039],
          [0.56, 1.171],
          [0.69, 2.641],
          [0.596, 2.592],
        ],
        off * 1.115,
      )
      finPanel(
        carbon,
        [
          [0.206, 0.61],
          [0.325, 1.21],
          [0.384, 2.03],
          [0.297, 1.89],
        ],
        off * 1.16,
      )
    }
    b.quad(
      fin(0.03, 2.5, -0.069),
      fin(0.03, 2.5, 0.069),
      fin(1, 2.96, 0.069),
      fin(1, 2.96, -0.069),
      carbon,
    )
    b.quad(
      fin(0.4, 2.686, -0.042),
      fin(0.4, 2.686, 0.042),
      fin(1, 2.98, 0.042),
      fin(1, 2.98, -0.042),
      orange,
      3,
    )
    b.quad(
      fin(1, 1.855, -0.073),
      fin(1, 1.855, 0.073),
      fin(1, 2.99, 0.073),
      fin(1, 2.99, -0.073),
      porcelain,
    )
    // Turbine bell, radiator petals, emissive rings and inner core.
    b.tube(
      1.51 * s,
      0,
      [
        [1.96, 0.67],
        [2.23, 0.695, carbon],
        [2.42, 0.651, light],
        [2.49, 0.649, orange],
        [2.62, 0.59, carbon],
        [2.67, 0.6, glow, 2],
        [2.96, 0.65, steel],
        [3.21, 0.598, carbon],
        [3.24, 0.55, light],
        [3.18, 0.47, black],
        [3.16, 0.434, glow, 2],
        [3.11, 0.366, porcelain, 3],
        [3.06, 0.29, glow, 2],
        [3.049, 0.001, porcelain, 3],
      ],
      28,
    )
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2
      const blade = (o, r, z) => [1.51 * s + r * Math.cos(a + o), r * Math.sin(a + o), z]
      b.quad(
        blade(0.02, 0.635, 2.71),
        blade(0.384, 0.635, 2.71),
        blade(0.32, 0.649, 3.115),
        blade(0.08, 0.649, 3.115),
        i % 2 === 0 ? steel : carbon,
      )
    }
    for (let j = 0; j < 3; j++) {
      const z = 0.6 + j * 0.29
      surface(
        [
          [2.61, z],
          [2.78, z + 0.17],
          [2.85, z + 0.4],
          [2.684, z + 0.24],
        ],
        carbon,
        0.137,
        0.018,
      )
    }
  }
  return b.make(uni)
}

const flameVert = `varying vec2 vUv;
  void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const flameFrag =
  shared +
  `
  varying vec2 vUv;
  void main(){
    float t=vUv.y,r=abs(vUv.x-.5)*2.;
    float core=1.-smoothstep(.0,.41,r+.19*t);
    float plume=pow(1.-r,2.)*(1.-t);
    float beat=sin(t*39.-uTime*30.)*.053+.947;
    vec3 col=mix(uGlow,vec3(1.),core*(1.-t)*.85);
    gl_FragColor=vec4(col,beat*(.75*plume+.52*core*pow(1.-t,1.55)));
  }`
function flame(uni) {
  const group = new T.Group()
  const m = new T.ShaderMaterial({
    uniforms: uni,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: flameVert,
    fragmentShader: flameFrag,
  })
  m.forceSinglePass = true
  for (const dir of [1, -1]) {
    const geo = new T.PlaneGeometry(1, 1)
    const p = geo.attributes.position,
      uv = geo.attributes.uv
    for (let i = 0; i < p.count; i++) {
      const t = uv.getY(i)
      p.setXYZ(i, p.getX(i) * (2.55 + 0.31 * t), p.getX(i) * dir * 1.65, t)
    }
    const mesh = new T.Mesh(geo, m)
    mesh.renderOrder = 8
    group.add(mesh)
  }
  return group
}

export function radialTexture() {
  const s = 96,
    pix = new Uint8Array(s * s * 4)
  for (let i = 0; i < s * s; i++) {
    const r = Math.hypot(((i % s) + 0.5) / s - 0.5, (Math.floor(i / s) + 0.5) / s - 0.5) * 2
    pix.set([255, 255, 255, Math.round(255 * Math.exp(-4.4 * r * r) * Math.max(0, 1 - r))], 4 * i)
  }
  const tex = new T.DataTexture(pix, s, s)
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

export function ship(scene, u) {
  const group = new T.Group()
  group.add(frame(u))
  const engines = [],
    lamps = [],
    map = radialTexture()
  for (const [x, y, z, r] of [
    [-1.51, 0, 3.27, 1],
    [1.51, 0, 3.27, 1],
    [0, 0.025, 2.84, 0.5],
    [-5.545, 0.16, 3.81, 0.2],
    [5.545, 0.16, 3.81, 0.2],
  ]) {
    const jet = flame(u)
    jet.position.set(x, y, z)
    group.add(jet)
    jet.scale.set(r, r, 1)
    engines.push(jet)
    const lamp = new T.Sprite(
      new T.SpriteMaterial({
        map,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    lamp.renderOrder = 10
    lamp.position.set(x, y + 0.045, z + 0.11)
    group.add(lamp)
    lamps.push(lamp)
  }
  group.traverse(o => o.layers.set(1))
  scene.add(group)
  return {
    group,
    update(state) {
      const { x, y, roll, vy, boost, time, idle } = state
      group.position.set(x, y + Math.sin(time * 1.62) * (0.11 + 0.12 * idle), 0)
      group.rotation.set(
        vy * 0.0037 + Math.sin(time * 1.33) * 0.011 + 0.03 * idle,
        roll * 0.25 + idle * 0.26,
        roll + idle * (0.215 + 0.055 * Math.cos(time * 0.7)),
        'YXZ',
      )
      const pulse = 1 + boost * 0.42 + Math.sin(30 * time) * 0.039 + Math.sin(91 * time) * 0.024
      for (const [i, engine] of engines.entries()) {
        const r = engine.scale.x
        engine.scale.z = (7.1 + boost * 7.7 + idle * 1.15) * r * pulse
        const l = lamps[i]
        l.material.color.setRGB(u.uGlow.value.x, u.uGlow.value.y, u.uGlow.value.z)
        l.material.opacity = 0.864 * pulse
        l.scale.set(r * 5.2 * pulse, r * 4.25 * pulse, 1)
      }
    },
  }
}
