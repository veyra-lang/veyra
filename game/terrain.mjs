import * as T from 'three'
import { random, shared } from './sky.mjs'

const rockVert =
  shared +
  `
  varying vec3 vP,vN,vLocal;
  varying float vRock;
  attribute float kind;
  void main(){
    vP=(modelMatrix*vec4(position,1.)).xyz;
    vLocal=position;vRock=kind;
    vN=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
  }`
const rockFrag =
  shared +
  `
  varying vec3 vP,vN,vLocal;
  varying float vRock;
  void main(){
    if(vP.y<-.65) discard;
    vec3 n=normalize(vN);
    vec3 face=normalize(cross(dFdx(vP),dFdy(vP)));
    if(dot(n,face)<0.) n=-n;
    n=normalize(mix(n,face,.40));
    vec3 ray=normalize(vP-cameraPosition);
    float h=vP.y;
    float s=dot(n,normalize(vec3(-.72,.45,-.58)));
    float light=smoothstep(-.26,.62,s);
    vec2 uv=vec2(vLocal.x+.64*vLocal.z,vLocal.y);
    float plates=turbulent(uv*vec2(.083,.017));
    float stone=noise(uv*vec2(.37,.14))*.6+noise(uv*vec2(.09,.29))*.4;
    float layer=uv.y+.18*uv.x+plates*11.;
    float strata=noise(vec2(layer*.45,45.));
    float detail=.58*plates+.32*stone+.1*strata;
    vec3 base=zone(vec3(.017,.041,.093),vec3(.081,.059,.174),vec3(.047,.13,.202));
    vec3 sun=zone(vec3(.77,.37,.295),vec3(.74,.223,.348),vec3(.54,.44,.535));
    vec3 col=mix(base, sun,light*(.27+.54*detail));
    col+=vec3(.085,.123,.14)*(n.y*.52+.52)*(.6+detail);
    col*=.47+detail*.78+smoothstep(.59,.77,stone)*.09;
    float turf=smoothstep(.35,.68,n.y+.4*(plates-.5)-.08);
    turf*=smoothstep(3.,11.,h);
    vec3 grass=zone(mix(vec3(.025,.245,.242),vec3(.81,.512,.226),light),
                   mix(vec3(.174,.132,.308),vec3(.984,.3,.366),light),
                   mix(vec3(.28,.537,.722),vec3(.96,.84,.838),light));
    col=mix(col,grass*(.67+.55*stone),turf);
    float snow=smoothstep(122.,178.,h+detail*53.)*smoothstep(.18,.66,n.y+plates*.4);
    col=mix(col,mix(vec3(.355,.445,.656),vec3(1.,.809,.67),light),snow);
    float striation=(1.-smoothstep(.02,.07,abs(fract(layer*.08)-.45)));
    col+=vec3(.25,.13,.11)*striation*max(0.,s)*.8;
    float coast=(1.-smoothstep(-.6,5.,h+stone*2.7));
    col+=vec3(.13,.41,.42)*coast;
    float rim=pow(sat(1.+dot(n,ray)),4.);
    col+=vec3(.6,.319,.166)*rim*light*.4;
    if(vRock>.5) {
      vec3 panel=mix(vec3(.1,.14,.23),vec3(.85,.76,.675),sat(n.y+.38+.4*light));
      col=vRock<1.5?panel : vRock<2.5?vec3(1.,.29,.135):vRock<3.5?vec3(.14,1.,1.):vec3(.056,.116,.184);
    }
    gl_FragColor=vec4(fog(col,vP,.00106+smoothstep(400.,1700.,length(vP-cameraPosition))*.00094),1.);
  }`

class Formation {
  pos = []
  tri = []
  kind = []
  vertex(x, y, z, kind = 0) {
    this.pos.push(x, y, z)
    this.kind.push(kind)
  }
  // Uneven layers, split ridges and a bent centreline keep the silhouettes irregular.
  rock(rand, x, base, z, rx, rz, h, detail = 1, fly = false) {
    const slices = detail === 2 ? 47 : detail === 1 ? 25 : 11,
      levels = detail === 2 ? 26 : detail === 1 ? 16 : 6
    const off = this.kind.length,
      twist = rand() - 0.5,
      shift = rand() * 6.28,
      tilt = (rand() - 0.55) * 0.61
    const ridge = Array.from({ length: slices }, () => 0.89 + rand() * 0.22)
    for (let j = 0; j <= levels; j++) {
      const t = j / levels
      const r = fly
        ? Math.max(0.018, Math.sin(t * Math.PI) ** 0.62 * (0.49 + t * 0.77))
        : Math.max(
            0.002,
            Math.pow(1 - t, 0.82) * (0.93 + 0.087 * Math.cos(8 * t + shift) + 0.083 * rand()),
          )
      const step = 1 + 0.09 * Math.sin(t * 21 + shift) * Math.sin(t * 4)
      for (let i = 0; i < slices; i++) {
        const a = (i * Math.PI * 2) / slices
        const norm =
          1 +
          0.14 * Math.cos(a * 3 + shift) +
          0.065 * Math.cos(a * 7 - t * 0.92) +
          0.14 * Math.sin(a * 2 + shift + t * 1.94)
        const rad = r * step * norm * ridge[i] * (0.985 + 0.042 * rand())
        const px = x + rx * (Math.cos(a + twist * t) * rad + tilt * t)
        const py =
          base +
          h *
            (t +
              Math.sin(t * Math.PI) * (0.06 * Math.sin(a * 3 + shift) + 0.046 * (rand() - 0.5)) +
              0.04 * t * (1 - t) * Math.cos(6 * a))
        const pz = z + rz * (Math.sin(a + twist * t) * rad + twist * t * 0.62)
        this.vertex(px, py, pz)
        if (j > 0) {
          const left = off + (j - 1) * slices + i,
            right = off + (j - 1) * slices + ((i + 1) % slices)
          this.tri.push(left, left + slices, right, right, left + slices, right + slices)
        }
      }
    }
  }
  prism(x, y, z, r, h, top, kind = 1, lean = 0, steps = 6) {
    const off = this.kind.length
    for (let j = 0; j < 2; j++) {
      const w = j ? top : r
      for (let i = 0; i < steps; i++) {
        const a = (i * Math.PI * 2) / steps
        this.vertex(x + Math.cos(a) * w + j * lean, y + j * h, z + Math.sin(a) * w, kind)
        if (j) {
          const p = off + i,
            q = off + ((i + 1) % steps)
          this.tri.push(p, p + steps, q, q, p + steps, q + steps)
        }
      }
    }
    for (let i = 1; i < steps - 1; i++)
      this.tri.push(off + steps, off + steps + i + 1, off + steps + i)
  }
  beacon(x, z, size, hue) {
    this.prism(x, -3, z, size * 0.093, size * 0.24, size * 0.06, 4)
    this.prism(x, size * 0.2, z, size * 0.059, size * 0.46, size * 0.035, 1)
    this.prism(x, size * 0.66, z, size * 0.037, size * 0.064, size * 0.036, hue)
    this.prism(x, size * 0.725, z, size * 0.036, size * 0.27, size * 0.016, 4)
    this.prism(x, size * 0.985, z, size * 0.016, size * 0.073, 0.06, hue)
    this.prism(x + size * 0.038, size * 0.38, z, size * 0.011, size * 0.48, size * 0.01, 2)
  }
  geometry() {
    const geo = new T.BufferGeometry()
    geo.setIndex(this.tri)
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('kind', new T.Float32BufferAttribute(this.kind, 1))
    geo.computeVertexNormals()
    return geo
  }
}

function mountainGroup(i, material) {
  const rand = random(8133 + i * 63013)
  const g = new Formation()
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      const z = -(rand() * 0.41 + j) * 165
      const r = 55 + rand() * 74
      const x = sign * (133 + r * 1.4 + rand() * 46)
      let h = 40 + rand() ** 1.5 * 186
      if (i === 0 && j < 2) h = sign === 1 ? (j === 0 ? 79 : 102) : j === 1 ? 168 : 64
      const rz = 49 + r * rand() * 0.76
      g.rock(rand, x, -13, z, r, rz, h, 2)
      for (let s = 0; s < 4; s++) {
        const sideR = r * (0.18 + 0.45 * rand())
        g.rock(
          rand,
          x + sign * r * (rand() - 0.54),
          -12,
          z + rz * (rand() - 0.49) * 1.4,
          sideR,
          sideR * 1.24,
          h * (0.18 + 0.72 * rand()),
          1,
        )
      }
      const subx = sign * (151 + rand() * 35),
        subz = z + rand() * 90
      g.rock(rand, subx, -4, subz, 13 + rand() * 11, 26, 8 + rand() * 25, 1)
      if ((j + sign + i) % 3 === 0) g.beacon(subx, subz, 55 + rand() * 46, 3)
      if (j % 2 === 0) {
        const peak = sign * (555 + 170 * rand())
        g.rock(rand, peak, -12, z, 329, 309, 178 + rand() * 300, 1)
        g.rock(rand, peak * 0.88, -12, z + 155, 176, 139, 112 + rand() * 235, 1)
      }
    }
    // Debris held in the air near the cliffs, outside the playable corridor.
    for (let j = 0; j < 3; j++) {
      const z = -(80 + rand() * 540),
        x = sign * (116 + rand() * 110),
        r = 3 + rand() ** 3 * 16
      const y = 68 + rand() * 100
      g.rock(rand, x, y, z, r, r * 0.79, r * 1.79, 1, true)
      for (let s = 0; s < 4; s++) {
        const rr = r * (0.05 + 0.19 * rand())
        g.rock(
          rand,
          x + r * 3 * (rand() - 0.5),
          y - 13 * rand(),
          z + r * 3 * (rand() - 0.5),
          rr,
          rr,
          rr * 1.9,
          0,
          true,
        )
      }
    }
  }
  return new T.Mesh(g.geometry(), material)
}
export function terrain(scene, u) {
  const material = new T.ShaderMaterial({
    uniforms: u,
    vertexShader: rockVert,
    fragmentShader: rockFrag,
    side: T.DoubleSide,
  })
  const chunks = Array.from({ length: 5 }, (_, i) => mountainGroup(i, material))
  for (const c of chunks) scene.add(c)
  return distance => {
    for (let i = 0; i < chunks.length; i++) {
      const c = chunks[i]
      const z = distance - i * 660
      c.position.z = z - Math.floor((z + 2390) / 3300) * 3300
      c.visible = c.position.z > -2070 && c.position.z < 900
    }
  }
}
