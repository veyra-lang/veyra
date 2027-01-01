// Written by sound/make.mjs from sound/things.mjs. Do not edit.
// The short sounds of things: coins, a gong, bells, horns, a switch, a peeled sticker.
//
// Every sound is worked out from what happens to the thing: something is struck and
// its tones die away one by one, paper cracks in many small places, a bubble closes,
// a reed opens and shuts. No oscillators that slide, no swells. The result is a
// buffer; nothing here knows the browser, so tests can measure all of it.
export const RATE = 32000

function dice(seed) {
  let s = (seed * 2654435761) | 1
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0
    return (s >>> 0) / 4294967296
  }
}
const room = seconds => new Float32Array(Math.ceil(seconds * RATE))

/**
 * Something is struck: `tones` = [Hz, seconds until 60 dB down, level]. `soft` is
 * how long the two touch, in seconds: the longer, the fewer high tones it wakes.
 */
function strike(out, at, tones, soft, level = 1, bend = 0) {
  const from = Math.round(at * RATE)
  for (const [hz, ring, loud] of tones) {
    if (hz > RATE * 0.46) continue
    const x = 2 * hz * soft
    const wake = Math.abs(1 - x * x) < 0.02 ? 0.785 : Math.cos((Math.PI * x) / 2) / (1 - x * x)
    const a = level * loud * Math.abs(wake)
    if (a < 1e-4) continue
    const fall = Math.exp(-6.9 / (ring * RATE))
    const n = Math.min(out.length - from, Math.ceil(ring * RATE * 1.1))
    const rise = Math.max(1, soft * RATE)
    let e = a
    let phase = 0
    for (let i = 0; i < n; i++) {
      phase += (2 * Math.PI * hz * (1 + bend * Math.exp(-i / (0.012 * RATE)))) / RATE
      out[from + i] += Math.sin(phase) * e * (i < rise ? i / rise : 1)
      e *= fall
    }
  }
}

/** Air or grit between two edges of the spectrum, with its own rise and fall. */
function rush(out, at, low, high, rise, fall, level, random) {
  const from = Math.round(at * RATE)
  const a = 1 - Math.exp((-2 * Math.PI * high) / RATE)
  const b = 1 - Math.exp((-2 * Math.PI * low) / RATE)
  let x = 0
  let y = 0
  let z = 0
  const up = rise * RATE
  const n = Math.min(out.length - from, Math.ceil((rise + fall * 7) * RATE))
  for (let i = 0; i < n; i++) {
    x += (random() * 2 - 1 - x) * a
    y += (x - y) * a
    z += (y - z) * b
    out[from + i] += (y - z) * level * (i < up ? i / up : Math.exp((up - i) / (fall * RATE)))
  }
}

/** Paper or film: many small folds snap, few of them loud. */
function crackle(out, at, length, count, low, high, level, random, shape = u => u) {
  for (let k = 0; k < count; k++) {
    const t = at + shape(random()) * length
    const hz = low * (high / low) ** random()
    const size = level * (0.08 + 0.92 * random() ** 4)
    strike(
      out,
      t,
      [
        [hz, 0.006 + 0.01 * random(), 1],
        [hz * 1.83, 0.005, 0.6],
      ],
      0.00004,
      size,
    )
  }
}

/** The boxy sound of a plastic shell with a parcel in it. */
const SHELL = [
  [126, 0.1, 0.5],
  [212, 0.11, 0.9],
  [338, 0.1, 1],
  [527, 0.08, 0.95],
  [861, 0.055, 0.8],
  [1410, 0.035, 0.6],
  [2290, 0.02, 0.45],
]
/** The bowl of a small bell: pairs of tones that lie side by side make it shimmer. */
const bowl = hz => [
  [hz, 0.95, 1],
  [hz * 1.004, 0.9, 0.5],
  [hz * 2.51, 0.6, 0.62],
  [hz * 2.523, 0.55, 0.3],
  [hz * 4.43, 0.32, 0.36],
  [hz * 6.7, 0.16, 0.2],
]
/** A thick disc of metal, held nowhere: each tone twice, a hair apart. */
const disc = hz => [
  [hz, 0.6, 1],
  [hz * 1.003, 0.55, 0.45],
  [hz * 1.73, 0.4, 0.62],
  [hz * 2.33, 0.34, 0.5],
  [hz * 3.91, 0.2, 0.42],
  [hz * 5.98, 0.1, 0.3],
]
const steel = hz => [
  [hz, 0.12, 1],
  [hz * 1.47, 0.1, 0.8],
  [hz * 2.09, 0.09, 0.7],
  [hz * 2.93, 0.06, 0.6],
  [hz * 4.4, 0.035, 0.5],
  [hz * 6.1, 0.02, 0.4],
]
const wood = hz => [
  [hz, 0.05, 1],
  [hz * 1.58, 0.045, 0.7],
  [hz * 2.71, 0.03, 0.5],
  [hz * 4.3, 0.016, 0.3],
]

/**
 * A horn that air drives: a membrane opens and shuts `hz` times a second, a bell
 * mouth lets the high part out. `bright` 0..1, `rough` = how uneven each beat is.
 */
function horn(
  out,
  at,
  hz,
  length,
  level,
  {
    bright = 0.5,
    rough = 0.004,
    rise = 0.03,
    fall = 0.05,
    mouth = 1300,
    sag = 0,
    seat = 0.03,
    breath = 0.03,
  },
  random,
) {
  const from = Math.round(at * RATE)
  const n = Math.min(out.length - from, Math.ceil((length + fall * 6) * RATE))
  const w = 2 * Math.PI * (mouth / RATE)
  const q = 0.42
  let phase = random()
  let beat = 1
  let a = 0
  let b = 0
  let a2 = 0
  let b2 = 0
  let dc = 0
  let old = 0
  const w2 = Math.min(1.1, w * 2.1)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const press =
      t < length
        ? 1 - Math.exp(-t / rise)
        : Math.exp((length - t) / fall) * (1 - Math.exp(-length / rise))
    // It starts a little low and finds its tone; at the end it sags.
    const tone =
      hz *
      (1 -
        seat * Math.exp(-t / (rise * 1.3)) -
        sag * (t > length ? 1 - Math.exp((length - t) / fall) : 0))
    phase += (tone * beat) / RATE
    if (phase >= 1) {
      phase -= 1
      beat = 1 + rough * (random() * 2 - 1) * 2
    }
    // The gap between membrane and seat: it opens softly and slams shut.
    const open = 0.55 - 0.22 * bright * press
    const shut = 0.24 - 0.19 * bright * press
    const gap =
      phase < open
        ? Math.sin((Math.PI * phase) / (2 * open)) ** 2
        : phase < open + shut
          ? 1 - (phase - open) / shut
          : 0
    const flow = press * (gap + breath * (random() * 2 - 1) * (0.3 + gap))
    dc += (flow - dc) * 0.004
    const x = flow - dc
    // A small mouth sends out the change of the flow, so high tones leave best.
    const edge = x - old
    old = x
    a += w * b
    b += w * (x - a - q * b)
    a2 += w2 * b2
    b2 += w2 * (x - a2 - 0.5 * b2)
    out[from + i] += level * (0.35 * a + 0.7 * b + (0.7 * b2 + 1.6 * edge) * bright)
  }
}

/**
 * A long wire is struck: high tones run faster in it than low ones, so the ear
 * gets them first, and once more after every way to the far end and back.
 */
function wire(out, at, k, level, times) {
  const from = Math.round(at * RATE)
  for (let e = 0; e < times; e++) {
    const way = k * (2 * e + 1)
    const loud = level * 0.62 ** e
    const start = way / Math.sqrt(9500)
    const n = out.length - from
    for (let i = Math.ceil(start * RATE); i < n; i++) {
      const t = i / RATE
      const hz = (way / t) ** 2
      if (hz < 90) break
      const age = t - start
      const edge = Math.min(1, age / 0.002) * Math.min(1, (hz - 90) / 120)
      out[from + i] +=
        Math.sin((-2 * Math.PI * way * way) / t) *
        loud *
        edge *
        Math.exp(-age * 5.5) *
        Math.min(1, (700 / hz) ** 0.35 * 1.5)
    }
  }
}

/** Cloth that snaps in the wind. */
function flap(out, at, level, random) {
  rush(out, at, 160, 900, 0.012, 0.022, level, random)
  rush(out, at + 0.011, 900, 5200, 0.0012, 0.009, level * 0.8, random)
}

/** A thunderclap: each piece of a crooked channel sends its own short pulse. */
function thunder(out, random) {
  const pieces = 420
  let x = 0
  let y = 60
  let z = 0
  let dx = 0
  let dz = 0
  const air = new Float32Array(out.length)
  const far = 520 + 260 * random()
  let first = Infinity
  const list = []
  for (let k = 0; k < pieces; k++) {
    dx = dx * 0.72 + (random() - 0.5) * 22
    dz = dz * 0.72 + (random() - 0.5) * 22
    x += dx
    z += dz
    y += 7
    const r = Math.hypot(far + x, y, z)
    first = Math.min(first, r)
    list.push([r, 0.5 + random()])
  }
  for (const [r, power] of list) {
    const at = Math.round(((r - first) / 343 + 0.01) * RATE)
    // The pulse: a jump up, a straight way down, a jump back; longer when farther.
    const n = Math.round(0.0034 * RATE * (0.5 + 0.8 * power))
    const a = power * (first / r) ** 1.6
    for (let i = 0; i < n && at + i < air.length; i++) air[at + i] += a * (1 - (2 * i) / n)
  }
  // Way through the air takes the high part, and hills send the rest back.
  let l = 0
  let m = 0
  let slow = 0
  for (let i = 0; i < out.length; i++) {
    const t = i / RATE
    const k = 1 - Math.exp((-2 * Math.PI * (420 + 4200 * Math.exp(-t * 3.4))) / RATE)
    const d1 = i - Math.round(0.61 * RATE)
    const d2 = i - Math.round(1.13 * RATE)
    const v = air[i] + (d1 > 0 ? out[d1] * 0.32 : 0) + (d2 > 0 ? out[d2] * 0.25 : 0)
    l += (v - l) * k
    m += (l - m) * k
    slow += (m - slow) * 0.014
    out[i] = m - slow
  }
}

// name: [seconds, how loud the loudest point is, how many versions, how]
const THINGS = {
  // ---- on the road ----
  // A thick coin is struck and rings: eight notes of a scale of five tones.
  coin: [
    0.62,
    0.4,
    8,
    (o, r, v) => {
      const hz = 1046.5 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][v] / 12)
      strike(o, 0, disc(hz), 0.00008, 0.8)
      // It hops once on the lid.
      strike(o, 0.045, disc(hz * 1.004), 0.00005, 0.34)
    },
  ],
  // A row without a gap: a hand of coins falls into the box.
  coins: [
    1.05,
    0.5,
    2,
    (o, r) => {
      let t = 0
      for (let k = 0; k < 17; k++) {
        const hz = 1046.5 * 2 ** ([12, 14, 16, 19, 21, 24][Math.floor(r() * 6)] / 12)
        strike(o, t, disc(hz), 0.00005, (0.5 + 0.5 * r()) * (1 - k / 22))
        t += 0.016 + 0.05 * r() * (0.6 + k / 17)
      }
    },
  ],
  // The big one: a gong. Its deep tone comes first and the shimmer opens after it.
  gong: [
    2.7,
    0.62,
    1,
    (o, r) => {
      const deep = 146.8
      strike(
        o,
        0,
        [
          [deep, 2.6, 1],
          [deep * 1.006, 2.5, 0.7],
          [deep * 1.5, 2.1, 0.75],
          [deep * 1.98, 1.9, 0.6],
          [deep * 2.51, 1.5, 0.42],
          [deep * 3.02, 1.2, 0.3],
        ],
        0.0011,
        1,
        0.02,
      )
      for (let k = 0; k < 14; k++) {
        const hz = deep * (3.6 + k * 0.93 + 0.4 * r())
        const tone = [
          [hz, 1.3 - 0.05 * k, 0.17 - 0.008 * k],
          [hz * 1.004, 1.2 - 0.05 * k, 0.12 - 0.006 * k],
        ]
        strike(o, 0.02 + 0.014 * k, tone, 0.0004, 1)
      }
      rush(o, 0.02, 1800, 5200, 0.12, 0.2, 0.05, r)
    },
  ],
  // Rubber bites: it sticks and slips many times a second.
  grip: [
    0.34,
    0.42,
    2,
    (o, r) => {
      let t = 0.004
      let k = 0
      while (t < 0.23) {
        const u = t / 0.23
        const hz = 1180 - 420 * u
        strike(
          o,
          t,
          [
            [960, 0.012, 1],
            [1740, 0.01, 0.8],
            [2900, 0.006, 0.5],
          ],
          0.00012,
          0.34 * Math.sin(Math.PI * Math.min(1, u * 1.15 + 0.05)) * (0.6 + 0.8 * r()),
        )
        t += (1 / hz) * (0.8 + 0.4 * r())
        k++
      }
      rush(o, 0, 500, 3400, 0.02, 0.05, 0.3, r)
    },
  ],
  // One flap of a score board falls.
  flap: [
    0.09,
    0.3,
    4,
    (o, r, v) => {
      strike(o, 0, wood(1020 + 90 * v), 0.0002, 0.7)
      strike(o, 0.006 + 0.003 * r(), wood(1640 + 120 * v), 0.00012, 0.5)
      rush(o, 0, 1200, 7000, 0.001, 0.006, 0.25, r)
    },
  ],
  ding: [1, 0.3, 1, o => strike(o, 0, bowl(1244), 0.00016, 1)],
  // A crate falls over.
  crate: [
    0.5,
    0.5,
    2,
    (o, r) => {
      let t = 0
      let level = 0.8
      for (let k = 0; k < 3; k++) {
        const side = 380 + 110 * r()
        strike(o, t, [[150 + 45 * r(), 0.08, 0.5], ...wood(side)], 0.0007, level)
        t += (k ? 0.06 : 0.11) + 0.05 * r()
        level *= 0.5
      }
      crackle(o, 0.01, 0.2, 14, 900, 4200, 0.18, r)
    },
  ],
  // The main switch of a rover opens, its shell shakes.
  off: [
    0.9,
    0.6,
    1,
    (o, r) => {
      strike(o, 0, steel(620), 0.0003, 0.8)
      strike(o, 0.019, steel(488), 0.0004, 0.6)
      strike(o, 0.02, SHELL, 0.0016, 0.8)
      strike(
        o,
        0.24,
        [
          [96, 0.25, 1],
          [143, 0.22, 0.7],
          [221, 0.16, 0.4],
        ],
        0.004,
        0.55,
      )
      rush(o, 0.02, 300, 2600, 0.004, 0.05, 0.22, r)
    },
  ],
  // A clock: the wheel falls against the anchor.
  clock: [
    0.12,
    0.34,
    2,
    (o, r, v) => {
      for (const [t, l] of [
        [0, 0.4],
        [0.005, 0.75],
        [0.0125, 1],
      ])
        strike(
          o,
          t,
          [
            [v ? 2350 : 2680, 0.022, 1],
            [4120, 0.016, 0.8],
            [6350, 0.01, 0.5],
            [940, 0.03, 0.4],
          ],
          0.00008,
          0.6 * l,
        )
    },
  ],
  knock: [
    0.3,
    0.62,
    3,
    (o, r, v) => {
      strike(
        o,
        0,
        SHELL.map(([hz, t, l]) => [
          hz * (1 + 0.06 * (v - 1)) * (0.98 + 0.04 * r()),
          t,
          l * (0.7 + 0.6 * r()),
        ]),
        0.0009,
        1,
      )
      strike(
        o,
        0.028 + 0.02 * r(),
        SHELL.map(([hz, t, l]) => [hz * 1.07, t * 0.8, l]),
        0.0014,
        0.3,
      )
      rush(o, 0, 900, 6000, 0.001, 0.008, 0.3, r)
    },
  ],
  thunder: [5.2, 0.8, 2, (o, r) => thunder(o, r)],
  // Only for a browser that cannot run the motors: fuel lights behind the rover.
  burner: [
    0.9,
    0.5,
    1,
    (o, r) => {
      rush(o, 0, 60, 420, 0.006, 0.16, 1, r)
      rush(o, 0, 300, 1500, 0.004, 0.1, 0.5, r)
    },
  ],
  // ---- the start and the end ----
  // The plate of a starting lamp drops: heavy wood and a contact.
  lamp: [
    0.2,
    0.55,
    2,
    (o, r, v) => {
      strike(o, 0, wood(540 + 14 * v), 0.0005, 0.9)
      strike(o, 0.002, wood(803), 0.0004, 0.6)
      strike(o, 0.011, steel(1720), 0.0001, 0.2)
    },
  ],
  // All of them at once, and two short horns.
  start: [
    0.8,
    0.6,
    1,
    (o, r) => {
      strike(o, 0, wood(540), 0.0005, 0.35)
      const how = { bright: 0.6, rise: 0.014, fall: 0.035, mouth: 1500 }
      horn(o, 0, 466, 0.42, 0.5, how, r)
      horn(o, 0.006, 587, 0.42, 0.42, how, r)
    },
  ],
  flag: [
    0.75,
    0.45,
    1,
    (o, r) => {
      for (const [t, l] of [
        [0, 0.7],
        [0.11, 1],
        [0.235, 0.8],
        [0.34, 0.9],
        [0.48, 0.5],
      ])
        flap(o, t, l, r)
    },
  ],
  // ---- rewards ----
  // A bicycle bell, two pushes of the lever.
  bell: [
    1.7,
    0.42,
    1,
    (o, r) => {
      const cups = [1865, 2093].map(hz => {
        const one = room(1.2)
        strike(one, 0, bowl(hz), 0.00014)
        return one
      })
      for (const from of [0, 0.33])
        for (let k = 0; k < 7; k++) {
          const at = Math.round((from + k * 0.029) * RATE)
          const level = (0.5 + 0.12 * k) * (0.9 + 0.2 * r())
          const cup = cups[k % 2]
          for (let i = Math.min(cup.length, o.length - at) - 1; i >= 0; i--)
            o[at + i] += cup[i] * level
        }
    },
  ],
  // A sticker comes off its paper and is pressed on.
  sticker: [
    0.5,
    0.42,
    2,
    (o, r) => {
      let t = 0
      while (t < 0.21) {
        const u = t / 0.21
        const hz = 1700 + 1500 * r()
        strike(
          o,
          t,
          [
            [hz, 0.008, 1],
            [hz * 1.9, 0.006, 0.8],
            [hz * 0.4, 0.008, 0.4],
          ],
          0.00006,
          0.3 * (0.3 + r()) * (0.6 + 0.4 * u),
        )
        t += (1 / (120 + 230 * u)) * (0.6 + 0.8 * r())
      }
      strike(
        o,
        0.27,
        [
          [174, 0.07, 1],
          [289, 0.05, 0.6],
          [512, 0.03, 0.3],
        ],
        0.003,
        1,
      )
      rush(o, 0.27, 500, 3200, 0.002, 0.012, 0.3, r)
    },
  ],
  // ---- the shed ----
  bolt: [
    0.3,
    0.45,
    2,
    (o, r, v) => {
      strike(o, 0, steel(905 + 60 * v), 0.00022, 0.5)
      strike(
        o,
        0.002,
        [
          [156, 0.09, 1],
          [262, 0.07, 0.7],
          [431, 0.05, 0.4],
        ],
        0.0016,
        0.8,
      )
    },
  ],
  // ---- horns ----
  // Two membrane horns under the lid.
  stock: [
    0.55,
    0.6,
    1,
    (o, r) => {
      const how = { bright: 0.75, rise: 0.012, fall: 0.012, mouth: 2300, seat: 0.05, breath: 0.01 }
      horn(o, 0, 415, 0.32, 0.5, how, r)
      horn(o, 0.004, 498, 0.32, 0.45, how, r)
    },
  ],
  // A rubber ball on a reed, pressed twice.
  duck: [
    0.62,
    0.6,
    1,
    (o, r) => {
      const how = {
        bright: 0.9,
        rough: 0.012,
        rise: 0.016,
        fall: 0.03,
        mouth: 1050,
        seat: 0.22,
        sag: 0.3,
        breath: 0.09,
      }
      horn(o, 0, 292, 0.11, 0.6, how, r)
      horn(o, 0.21, 276, 0.17, 0.65, how, r)
    },
  ],
  ship: [
    2.5,
    0.7,
    1,
    (o, r) => {
      const how = {
        bright: 0.5,
        rough: 0.003,
        rise: 0.09,
        fall: 0.11,
        mouth: 520,
        seat: 0.06,
        breath: 0.05,
      }
      horn(o, 0, 123.5, 1.15, 0.6, how, r)
      horn(o, 0.03, 155.6, 1.12, 0.5, how, r)
      horn(o, 0.05, 185, 1.1, 0.35, how, r)
      // The other shore answers.
      const late = Math.round(0.72 * RATE)
      let l = 0
      for (let i = o.length - 1; i >= late; i--) {
        l += (o[i - late] - l) * 0.11
        o[i] += 0.16 * l
      }
    },
  ],
  // Five trumpets on one air bottle.
  tune: [
    1.15,
    0.6,
    1,
    (o, r) => {
      const how = { bright: 0.6, rise: 0.01, fall: 0.022, mouth: 1700, seat: 0.04 }
      ;[0, 4, 7, 4, 12].forEach((n, k) =>
        horn(o, k * 0.13, 392 * 2 ** (n / 12), k === 4 ? 0.36 : 0.1, 0.5, how, r),
      )
    },
  ],
  laser: [
    1,
    0.55,
    1,
    o => {
      strike(o, 0, steel(2300), 0.00006, 0.12)
      wire(o, 0, 1.05, 0.9, 4)
    },
  ],
  // Entry into a fresh patch: groups of crystals break under the tread,
  // a pocket of mud releases air, or a bow wave reaches the wheel well.
  powder: [
    0.22,
    0.43,
    2,
    (o, r) => {
      rush(o, 0, 150, 1150, 0.011, 0.031, 0.56, r)
      crackle(o, 0.003, 0.15, 115, 1450, 7600, 0.32, r, u => u * u)
      rush(o, 0.045, 1600, 4700, 0.013, 0.029, 0.17, r)
    },
  ],
  squelch: [
    0.23,
    0.49,
    2,
    (o, r) => {
      rush(o, 0, 46, 480, 0.009, 0.048, 1.1, r)
      for (let i = 0; i < 11; i++) {
        const hz = 89 + 340 * r()
        strike(
          o,
          0.004 + 0.105 * r(),
          [
            [hz, 0.048, 0.82],
            [1.64 * hz, 0.025, 0.39],
          ],
          0.00052,
          0.16 + r() * 0.43,
          -0.46,
        )
      }
      rush(o, 0.071, 350, 1880, 0.014, 0.029, 0.33, r)
    },
  ],
  spray: [
    0.24,
    0.46,
    2,
    (o, r) => {
      rush(o, 0, 76, 610, 0.012, 0.046, 1.4, r)
      rush(o, 0.015, 370, 5500, 0.025, 0.034, 0.58, r)
      crackle(o, 0.038, 0.15, 68, 800, 5400, 0.3, r)
    },
  ],
  pebble: [
    0.12,
    0.37,
    2,
    (o, r) => {
      for (let i = 0; i < 5; i++)
        strike(o, r() * 0.074, steel(550 + r() * 2180), 0.00023, r() * 0.36)
      rush(o, 0, 540, 3200, 0.003, 0.014, 0.4, r)
    },
  ],
  clutch: [
    0.1,
    0.46,
    2,
    (o, r) => {
      strike(
        o,
        0,
        [
          [91, 0.091, 0.9],
          [268, 0.052, 0.35],
          [433, 0.04, 0.42],
        ],
        0.00063,
        0.8,
      )
      strike(o, 0.012 + r() * 0.01, steel(1200 + r() * 540), 0.00017, 0.13)
    },
  ],
}

export const NAMES = Object.keys(THINGS)
// What the first minute needs comes first.
const FIRST = ['lamp', 'start', 'bolt', 'stock', 'coin', 'grip', 'clock', 'coins', 'gong']
export const ORDER = [...FIRST, ...NAMES.filter(n => !FIRST.includes(n))].flatMap(name =>
  Array.from({ length: THINGS[name][2] }, (_, version) => [name, version]),
)
export const versions = name => THINGS[name][2]

/** One version of a sound: { data, rate }. Its loudest point is what the table says. */
export function thing(name, version = 0) {
  const [seconds, peak, , make] = THINGS[name]
  const data = room(seconds)
  const random = dice(NAMES.indexOf(name) * 31 + version * 7 + 5)
  random()
  make(data, random, version)
  // No sound pushes the speaker to one side.
  let low = 0
  let top = 1e-9
  for (let i = 0; i < data.length; i++) {
    low += (data[i] - low) * 0.004
    data[i] -= low
    top = Math.max(top, Math.abs(data[i]))
  }
  // The end fades, so that no buffer stops with a click.
  const fade = Math.min(data.length, Math.round(0.02 * RATE))
  const k = peak / top
  for (let i = 0; i < data.length; i++) data[i] *= k * Math.min(1, (data.length - 1 - i) / fade)
  return { data, rate: RATE }
}

// As a worker it makes everything once, sends it and is done.
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  for (const [name, version] of ORDER) {
    const { data, rate } = thing(name, version)
    postMessage({ name, version, data, rate }, [data.buffer])
  }
  postMessage(null)
}
