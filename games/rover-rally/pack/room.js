// Shared by the AudioWorklet and the offline replay. Only reflected sound
// leaves this processor. The direct path remains on the native graph, so
// a late module, an unsupported browser or an idle return never mutes play.
const clamp = (x, a, b) => Math.max(a, Math.min(b, x))
const lengths = [0.02287, 0.03043, 0.03773, 0.04391]
const near = (x, a, b, fallback) => (Number.isFinite(x) ? clamp(x, a, b) : fallback)
function read(memory, mask, p) {
  const k = Math.floor(p)
  return memory[k & mask] + (memory[(k + 1) & mask] - memory[k & mask]) * (p - k)
}

export class Reflections {
  constructor(rate = 48000, light = false) {
    this.rate = rate
    this.light = light
    this.ring = new Float32Array(2 ** Math.ceil(Math.log2(rate * 0.091 + 4)))
    this.lines = lengths
      .slice(0, light ? 2 : 4)
      .map(sec => new Float32Array(Math.round(rate * sec) | 1))
    this.cursor = new Uint32Array(4)
    this.target = new Float64Array(15)
    this.level = new Float64Array(15)
    this.shape = new Float64Array(4)
    this.hp = 1 - Math.exp((-Math.PI * 2 * 84) / rate)
    this.hold = 1 - Math.exp(-1 / (rate * 0.056))
    this.fade = 1 - Math.exp(-1 / (rate * 0.023))
    this.reset()
  }
  get bytes() {
    return (
      this.ring.byteLength +
      this.lines.reduce((sum, line) => sum + line.byteLength, 0) +
      this.cursor.byteLength +
      this.target.byteLength +
      this.level.byteLength +
      this.shape.byteLength
    )
  }
  reset() {
    this.ring.fill(0)
    for (const line of this.lines) line.fill(0)
    this.cursor.fill(0)
    this.shape.fill(0)
    this.at = this.low = this.smooth = this.silence = 0
    this.fresh = true
  }
  set(p) {
    const t = this.target
    const rate = this.rate
    t[0] = near(p.left, 0.001, 0.086, 0.019) * rate
    t[1] = near(p.right, 0.001, 0.086, 0.024) * rate
    t[2] = near(p.top, 0.001, 0.086, 0.015) * rate
    const amount = near(p.amount, 0, 1, 1)
    t[3] = near(p.l, 0, 0.46, 0) * amount
    t[4] = near(p.r, 0, 0.46, 0) * amount
    t[5] = near(p.t, 0, 0.32, 0) * amount
    t[6] = near(p.tail, 0, 0.31, 0) * amount
    t[7] = near(p.side, -1, 1, 1) * 0.4
    t[8] = 1 - Math.exp((-Math.PI * 2 * near(p.cut, 1200, 11500, 4500)) / rate)
    const decay = near(p.decay, 0.08, 2.4, 0.31)
    // The energy-preserving feedback matrix uses a separate attenuation
    // for each path. -60 dB is reached at the same time despite the
    // different prime-spaced delays. No resizing when a portal is crossed.
    for (let i = 0; i < this.lines.length; i++)
      t[9 + i] = Math.pow(0.001, this.lines[i].length / (decay * rate))
    // The side walls answer first. Further down the workshop the door
    // and the row of bays return separate, darker copies of the exhaust.
    t[14]=p.name==='garage' ? .235*amount : 0
    t[13] = 1 - Math.exp((-Math.PI * 2 * near(p.cut, 1200, 11500, 4500) * 0.57) / rate)
    if (this.fresh) {
      this.level.set(t)
      this.fresh = false
    }
  }
  render(left, right, outL, outR, frames = outL.length) {
    if (this.silence > this.rate * 2.6 && left) {
      for (let i = 0; i < frames; i++)
        if (left[i] || right?.[i]) {
          this.silence = 0
          break
        }
    }
    if (this.fresh || this.silence > this.rate * 2.6) {
      outL.fill(0, 0, frames)
      outR.fill(0, 0, frames)
      return
    }
    const p = this.level,
      t = this.target,
      c = this.cursor,
      m = this.ring,
      mask = m.length - 1
    const a = this.lines[0],
      b = this.lines[1],
      f = this.lines[2],
      g = this.lines[3]
    const z = this.shape
    const light = this.light
    let at = this.at,
      low = this.low,
      smooth = this.smooth
    let silent = true
    const hp = this.hp,
      hold = this.hold,
      fade = this.fade
    const block = 1 - Math.pow(1 - fade, 16)
    for (let i = 0; i < frames; i++) {
      const l = left ? left[i] : 0
      const r = right ? right[i] : l
      if (l || r) silent = false
      // Keep delay slews slow enough not to whistle when a rover crosses
      // from one acoustic volume into another. Gains follow on a shorter time.
      if (!(i & 15)) for (let j = 3; j < 15; j++) p[j] += (t[j] - p[j]) * block
      p[0] += clamp((t[0] - p[0]) * hold, -0.083, 0.083)
      p[1] += clamp((t[1] - p[1]) * hold, -0.083, 0.083)
      p[2] += clamp((t[2] - p[2]) * hold, -0.083, 0.083)
      const mono = (l + r) * 0.5
      low += hp * (mono - low)
      smooth += p[8] * (mono - low - smooth)
      m[at] = smooth
      const u = read(m, mask, at - p[0]) * p[3]
      const v = read(m, mask, at - p[1]) * p[4]
      const ceiling = p[5] > 0.00001 ? read(m, mask, at - p[2]) * p[5] : 0
      at = (at + 1) & mask
      const across = (u - v) * p[7]
      const common = 0.58 * (u + v) + 0.66 * ceiling
      const side = (l - r) * 0.115
      let xl, xr
      // A damped orthogonal feedback network. No allocations or calls to
      // the UI thread are needed to fill an audio quantum.
      const a0 = (z[0] += p[13] * (a[c[0]] - z[0]))
      const a1 = (z[1] += p[13] * (b[c[1]] - z[1]))
      if (light) {
        a[c[0]] = 0.71 * smooth + side + p[9] * 0.70710678 * (a0 + a1)
        b[c[1]] = 0.69 * smooth - side + p[10] * 0.70710678 * (a0 - a1)
        xl = 0.82 * a0 + 0.18 * a1
        xr = 0.82 * a1 - 0.18 * a0
      } else {
        const a2 = (z[2] += p[13] * (f[c[2]] - z[2]))
        const a3 = (z[3] += p[13] * (g[c[3]] - z[3]))
        const ab = a0 + a1,
          ba = a0 - a1,
          fg = a2 + a3,
          gf = a2 - a3
        a[c[0]] = 0.49 * smooth + side + p[9] * 0.5 * (ab + fg)
        b[c[1]] = -0.51 * smooth + side + p[10] * 0.5 * (ba + gf)
        f[c[2]] = 0.42 * smooth - side + p[11] * 0.5 * (ab - fg)
        g[c[3]] = 0.56 * smooth - side + p[12] * 0.5 * (ba - gf)
        xl = 0.72 * a0 - 0.45 * a1 + 0.42 * a2 + 0.26 * a3
        xr = 0.25 * a0 - 0.35 * a1 - 0.48 * a2 + 0.77 * a3
        if (++c[2] === f.length) c[2] = 0
        if (++c[3] === g.length) c[3] = 0
      }
      if (++c[0] === a.length) c[0] = 0
      if (++c[1] === b.length) c[1] = 0
      outL[i] = common + across + xl * p[6]
      outR[i] = common - across + xr * p[6]
      if(p[14]>.0001){
        const nearDoor = p[14]*read(m,mask,at-this.rate*.0513)
        const farDoor = p[14]*read(m,mask,at-this.rate*.0788)
        outL[i]+=nearDoor+.29*farDoor
        outR[i]+=.28*nearDoor+.86*farDoor
      }
    }
    this.at = at
    this.low = low
    this.smooth = smooth
    this.silence = silent ? this.silence + frames : 0
    if (this.silence > this.rate * 2.6) {
      this.reset()
      this.silence = this.rate * 3
      this.fresh = false
    }
  }
}

if (typeof registerProcessor === 'function' && typeof AudioWorkletProcessor !== 'undefined') {
  registerProcessor(
    'rover-room',
    class extends AudioWorkletProcessor {
      constructor(options) {
        super()
        this.dsp = new Reflections(sampleRate, options.processorOptions?.light)
        this.running = true
        this.port.onmessage = ({ data }) => {
          if (data?.close) this.running = false
          else if (data?.reset) this.dsp.reset()
          else if (data) this.dsp.set(data)
        }
      }
      process(inputs, outputs) {
        if (!this.running) return false
        const output = outputs[0]
        if (output?.length === 2)
          this.dsp.render(inputs[0]?.[0], inputs[0]?.[1], output[0], output[1])
        return true
      }
    },
  )
}
