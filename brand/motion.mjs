export const cuts = [
  ['Slipstream', 610, 0.54],
  ['Fold', 720, 0.62],
  ['Aperture', 680, 0.425],
  ['Impact', 560, 0.506],
  ['Bricks', 760, 0.58],
  ['Compass', 840, 0.51],
  ['Cut', 520, 0.675],
  ['Type', 700, 0.48],
  ['Orbit', 810, 0.47],
  ['Vortex', 790, 0.46],
]
const ink = '#101112',
  chalk = '#f6f4eb',
  fire = '#ff4d21',
  apricot = '#ffaf78'
const palettes = [
  [ink, chalk, fire],
  [chalk, ink, fire],
  [fire, ink, chalk],
  [ink, fire, chalk],
  [chalk, ink, fire],
  [chalk, ink, fire],
  [fire, chalk, ink],
  [chalk, ink, fire],
  [ink, fire, chalk],
  [ink, chalk, fire],
]
const tau = Math.PI * 2,
  num = n => Math.round(n * 100) / 100
const clamp = t => Math.max(0, Math.min(1, t))
function ease(t, a = 0, b = 1) {
  t = clamp((t - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const xy = (x, y) => num(x) + ' ' + num(y)
const path = (d, c, p = 1, opt = '') =>
  p < 0.001 ? '' : `<path fill="${c}" opacity="${num(p)}" d="${d}" ${opt}/>`
const stroke = (d, c, w, p = 1, attr = '') =>
  w < 0.02 ? '' : path(d, 'none', p, `stroke="${c}" stroke-width="${num(w)}" ${attr}`)
const dot = (x, y, r, c, p = 1) =>
  r < 0.04 || p < 0.001
    ? ''
    : `<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" fill="${c}" opacity="${num(p)}"/>`
const ring = (r, c, w, p = 1, y = -28) =>
  w < 0.02 || r < 0.1
    ? ''
    : `<circle cx="0" cy="${y}" r="${num(r)}" fill="none" stroke="${c}" stroke-width="${num(w)}" opacity="${num(p)}"/>`
const group = (spec, body, p = 1) => `<g transform="${spec}" opacity="${num(p)}">${body}</g>`
// Custom lettering. The diagonals repeat the pitch of the folded sails.
const name = [
  'M0 0H7.4L14.2 17 21 0H28.4L18 25H10.4Z',
  'M0 0H22L19.7 5.5H6.5V9.8H19.2L17.1 15H6.5V19.5H22V25H0Z',
  'M0 0H8L14 10 20 0H28L17.35 16V25H10.65V16Z',
  'M0 0H14C27 0 27 13 19 16L25 25H17.2L12 17H6.5V25H0ZM6.5 5.5V11.8H13.4C18.6 11.8 18.6 5.5 13.4 5.5Z',
  'M0 25L10.4 0H18L28.4 25H21L19.4 20.7H9L7.4 25ZM11 15H17.4L14.2 6.8Z',
]
function letters(t, c, mode, a) {
  let out = ''
  for (let i = 0; i < 5; i++) {
    const u = ease(
      t,
      (mode === 7 ? 0.085 : 0.542) + i * 0.046,
      (mode === 7 ? 0.674 : 0.805) + i * 0.046,
    )
    if (u < 0.001) continue
    const z = 1 - u,
      x = [-74, -40, -12, 21, 51][i]
    const tx = mode === 7 ? x * (1 + 2 * z) : x - (mode === 0 ? 78 * z : 0)
    const ty = mode === 7 ? 106 - z * (i % 2 === 0 ? 190 : 95) : 106 + 14 * z
    const trans = `translate(${xy(tx, ty)}) scale(${num(1 + (mode === 7 ? 1.9 * z : 0))} ${num(1 + (mode === 7 ? 6 * z : -z))})`
    out += group(
      trans,
      path(name[i], mode === 7 && z > 0.25 ? a : c, 1, 'fill-rule="evenodd"'),
      mode === 7 ? Math.min(u * 4, 1) : u,
    )
  }
  return out
}
export function motion(program) {
  const wasm = new WebAssembly.Instance(new WebAssembly.Module(program), { math: Math }).exports
  const p = new Float32Array(wasm.memory.buffer, 0, 8)
  const d = () => `M${xy(p[0], p[1])}Q${xy(p[2], p[3])} ${xy(p[4], p[5])}L${xy(p[6], p[7])}Z`
  function pose(id, i, t) {
    wasm.pose(id, i, t)
    return d()
  }
  const final = [0, 1, 2].map(i => pose(0, i, 1)),
    mark = final.join('')
  const outline = []
  for (let i = 0; i < 3; i++) {
    pose(0, i, 1)
    const points = []
    for (let n = 0; n <= 36; n++) {
      const u = n / 36,
        v = 1 - u
      points.push([
        p[0] * v * v + 2 * p[2] * v * u + p[4] * u * u,
        p[1] * v * v + 2 * p[3] * v * u + p[5] * u * u,
      ])
    }
    for (const [a, b] of [
      [4, 6],
      [6, 0],
    ])
      for (let n = 1; n <= 12; n++) {
        const u = n / 12
        points.push([p[a] * (1 - u) + p[b] * u, p[a + 1] * (1 - u) + p[b + 1] * u])
      }
    outline.push(points)
  }
  const bricks = []
  for (let blade = 0; blade < 3; blade++) {
    for (let i = -1; i < 13; i++)
      for (let j = 1; j <= 12; j++) {
        const x = i * 2 - 7,
          y = 4 - j * 2
        if (y > -5 || x > (-y - 5) * 0.4375 + 7) continue
        const u = Math.max(0, Math.min(1, (15 - Math.sqrt(Math.max(0, 225 + 14 * (y + 5)))) / 14))
        if (x < -5 + 2 * u + 17 * u * u - 1) continue
        const a = (blade * tau) / 3
        bricks.push([
          21 + 4.65 * (x * Math.cos(a) - y * Math.sin(a)),
          -28 + 4.65 * (x * Math.sin(a) + y * Math.cos(a)),
        ])
      }
  }
  function frame(id, t, { symbol = false, surface } = {}) {
    t = clamp(t)
    const [bg, fg, accent] =
      surface === 'light'
        ? [chalk, ink, fire]
        : surface === 'dark'
          ? [ink, chalk, fire]
          : palettes[id]
    let body = ''
    const tri = fn => [0, 1, 2].map(fn).join('')
    const opening = ease(t, 0, 0.135),
      ending = ease(t, 0.83, 0.977)
    const scale = (k, s, theta = 0) =>
      group(`translate(0 -28) rotate(${num(theta)}) scale(${num(k)}) translate(0 28)`, s)
    if (t >= 0.9999) body = path(mark, fg)
    else
      switch (id) {
        case 0: {
          for (let i = 0; i < 3; i++) {
            const h = 1 - ease(t, 0.56, 0.86)
            for (let k = 3; k > 0; k--)
              body += path(pose(id, i, t - k * 0.063), accent, h * (1.12 - 0.26 * k))
            body += path(pose(id, i, t), fg)
            const end = 240 - (i + 1) * 32 - 690 * (1 - ease(t, 0.03, 0.57))
            body += stroke('M' + xy(end - 200, -106 + 54 * i) + 'h200', accent, 1.6 * h, h)
          }
          break
        }
        case 1: {
          body = tri(i => {
            const shape = pose(id, i, t),
              side = wasm.side
            const q = 1 - ease(t, 0.16, 0.71 + i * 0.085)
            const under = group('translate(' + xy(8 * q, 16 * q) + ')', path(shape, ink, 0.17 * q))
            return (
              under +
              path(shape, side < 0 ? fire : fg, opening) +
              path(
                shape,
                side < 0 ? apricot : fire,
                Math.max(0, 1 - Math.abs(side)) * 0.87 * opening,
              )
            )
          })
          break
        }
        case 2: {
          const x = ease(t, 0.016, 0.32),
            z = ease(t, 0.26, 0.81)
          body = dot(0, -28, 119 * x * (1 - z), fg)
          body += ring(147 * ease(t, 0.03, 0.47), accent, 3.8 * (1 - z), 1 - z)
          body += dot(0, -28, 71 * ease(t, 0.09, 0.38) * (1 - z), accent)
          body += tri(i => path(pose(id, i, t), fg, ease(t, 0.16, 0.36)))
          body += dot(0, -28, 24 * ease(t, 0.035, 0.196) * (1 - ease(t, 0.199, 0.388)), bg)
          for (let j = 0; j < 3; j++)
            body += group(
              `rotate(${num(120 * j + 180 * x)} 0 -28)`,
              stroke('M0 -28L0 -161', bg, 7, ease(t, 0, 0.16) * (1 - ease(t, 0.34, 0.62))),
            )
          break
        }
        case 3: {
          const q = ease(t, 0.02, 0.29),
            s = ease(t, 0.264, 0.73)
          for (let i = 0; i < 3; i++) {
            const a = tau * (i / 3 - 0.13) + 0.6 * q
            const r = 321 * (1 - q)
            body += group(
              `translate(0 -28) rotate(${num((a * 180) / Math.PI)})`,
              path(`M${num(r)} 0l82 -17 28 17-28 17Z`, accent, 1 - ease(t, 0.263, 0.335)),
            )
          }
          body += dot(0, -28, 62 * opening * (1 - s), fg, 0.97)
          body += ring(256 * s, accent, 32 * (1 - s), s < 1 ? 0.96 : 0)
          for (let i = 0; i < 18; i++) {
            const r = 272 * s * (0.42 + (0.59 * ((i * 7) % 13)) / 13)
            body += group(
              `rotate(${20 * i} 0 -28)`,
              stroke(
                `M0 ${num(-r - 28)}v${num(-32 * (1 - s))}`,
                i % 3 ? accent : fg,
                2.4,
                s > 0 && s < 1 ? 0.82 : 0,
              ),
            )
          }
          body += tri(i => path(pose(id, i, t), fg))
          break
        }
        case 4: {
          const q = ease(t, 0.57, 0.772)
          if (q < 1) {
            for (let i = 0; i < bricks.length; i++) {
              const [x, y] = bricks[i]
              wasm.tile(i, t, x, y)
              const a = p[0],
                b = p[1],
                r = 4.5 * Math.sqrt(p[2]),
                h = p[3]
              if (r < 0.1) continue
              const s = xy(a - r, b - r)
              body += path(
                `M${s}l${xy(h, -h)}h${num(2 * r)}v${num(2 * r)}l${xy(-h, h)}h${num(-2 * r)}Z`,
                accent,
                1 - q,
              )
              body += path(`M${s}h${num(2 * r)}v${num(2 * r)}h${num(-2 * r)}Z`, fg, 1 - q)
            }
          }
          body += path(mark, fg, q)
          break
        }
        case 5: {
          const q = ease(t, 0.59, 0.9),
            vis = opening * (1 - q)
          body += ring(126 * ease(t, 0.02, 0.28), accent, 1.4 * vis, 0.8, -28)
          body += ring(40 * ease(t, 0.05, 0.22), accent, 1.4 * vis, 0.8, -28)
          for (let i = 0; i < 3; i++) {
            const l = ease(t, 0.073 * i, 0.61 + 0.06 * i)
            const pts = outline[i].slice(0, Math.floor(l * 60) + 1)
            const [x, y] = pts.at(-1)
            const s = 1 - ease(t, 0.46 + i * 0.075, 0.71 + i * 0.099)
            body += stroke('M' + xy(-360, y) + 'h720 M' + xy(x, -200) + 'v400', fg, 0.7 * vis, 0.3)
            body += stroke('M21 -28 L' + xy(x, y), accent, 1.5 * vis)
            body += stroke('M' + pts.map(([x, y]) => xy(x, y)).join('L'), fg, 3 * vis)
            body += dot(x, y, 5.6 * vis, accent)
            body += path(final[i], fg, 1 - s)
          }
          break
        }
        case 6: {
          for (let i = 0; i < 3; i++) {
            const s = ease(t, -0.164 + i * 0.056, 0.475 + i * 0.066)
            const u = 1 - ease(t, 0.48, 0.792)
            body += group(
              `rotate(${i * 120 - 29} 0 -28)`,
              path(`M-720 ${num(560 - 635 * s)}h1440v66H-720Z`, accent, u),
            )
          }
          body += tri(i => path(pose(id, i, t), fg))
          break
        }
        case 7: {
          for (let i = 0; i < 3; i++) {
            const u = ease(t, 0.056 + 0.064 * i, 0.36 + 0.044 * i),
              w = 1 - ease(t, 0.41, 0.69)
            body += stroke(`M${num(151 - 151 * i)} 218v${num(-u * (334 - i * 30))}`, accent, 3, w)
            body += path(pose(id, i, t), fg)
          }
          break
        }
        case 8: {
          const r = 1 - ease(t, 0.44, 0.74)
          body = ring(76, fg, 1.25 * r, r * 0.38) + ring(117, fg, 1 * r, r * 0.23)
          for (let i = 0; i < 3; i++) {
            const dots = []
            for (let k = 20; k >= 0; k--) {
              wasm.orbit(i, t - 0.0079 * k)
              dots.push([p[0], p[1], p[2]])
            }
            const [x, y, z] = dots.at(-1),
              d = 'M' + dots.map(([x, y]) => xy(x, y)).join('L')
            body += stroke(d, accent, (5.3 + z) * r, r * 0.83, 'stroke-linecap="round"')
            body += dot(x, y, (12 + 4 * z) * opening * r, accent)
            body += path(pose(id, i, t), fg)
          }
          break
        }
        case 9: {
          const vanish = 1 - ease(t, 0.46, 0.91)
          for (let i = 21; i > 0; i--) {
            const w = 1 - i / 22,
              at = t - i * 0.011
            const reveal = ease(at, 0, 0.25) * vanish
            const k = 1 + (0.11 + 0.023 * i) * i * 0.25 * vanish
            const d = stroke(mark, i % 4 ? fg : accent, i % 4 ? 1 : 2.4, reveal * (0.3 + 0.68 * w))
            body += scale(k, d, (1 - ease(at, 0.09, 0.76)) * (82 + i * 4.3))
          }
          body += tri(i => path(pose(id, i, t), fg))
          break
        }
      }
    const paper = symbol ? '' : `<path fill="${bg}" d="M-360 -200h720v400H-360z"/>`
    if (symbol && id === 7 && t < 0.8)
      body =
        group('scale(.6) translate(0 -38)', letters(t, fg, id, accent), 1 - ease(t, 0.49, 0.8)) +
        body
    return paper + body + (symbol ? '' : letters(t, fg, id, accent))
  }
  return { frame, pose, final, mark }
}
