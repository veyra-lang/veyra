// Written by sound/make.mjs from sound/worklet.js. Do not edit.
const AT = {
  V: 8,
  CYL: 12,
  QUANTUM: 128,
  SPEC: 64,
  P_KIND: 0,
  P_CYL: 1,
  P_BANKS: 2,
  P_OPENS: 3,
  P_SOFT: 4,
  P_EDGE: 5,
  P_SHARP: 6,
  P_PUSH: 7,
  P_ROUGH: 8,
  P_EVEN: 9,
  P_LATE: 10,
  P_SKIP: 11,
  P_JOIN: 12,
  P_BOX: 13,
  P_PACK: 14,
  P_MOUTH: 15,
  P_STEEP: 16,
  P_HISS: 17,
  P_ASIDE: 18,
  P_EXHAUST: 19,
  P_INTAKE: 20,
  P_BLOCK: 21,
  P_TICK: 22,
  P_KNOCK: 23,
  P_WHINE: 24,
  P_WHINE_AT: 25,
  P_CHARGER: 26,
  P_CHARGER_AT: 27,
  P_BLOWER: 28,
  P_POPS: 29,
  P_LEVEL: 30,
  P_BASS: 31,
  P_LOPE: 32,
  P_HARD: 33,
  P_COLLECT: 34,
  P_MUFFLER: 35,
  P_TAIL: 36,
  P_THROAT: 37,
  P_JET: 38,
  P_JET_TONE: 39,
  P_TOP: 40,
  P_COILS: 41,
  P_TEETH: 42,
  P_TWIN: 43,
  P_THIN: 44,
  P_JET_LEVEL: 46,
  P_SIMPLE: 47,
  P_QUIET: 45,
  P_RESONANCE: 48,
  P_ORDER: 49,
  P_PARTIAL: 50,
  AIM: 41,
  A_REV: 0,
  A_AIR: 1,
  A_LOAD: 2,
  A_CUT: 3,
  A_OVER: 4,
  A_ON: 5,
  A_GAIN: 6,
  A_FAR: 7,
  A_GROUND: 8,
  A_SPIN: 9,
  A_BURN: 10,
  A_LITE: 11,
  A_CRANK: 12,
  A_WHEEL: 13,
  A_BODY: 19,
  A_EDGE: 20,
  A_HURT: 21,
  A_SURGE: 22,
  A_REGEN: 23,
  A_SPEED: 24,
  A_WEIGHT: 25,
  A_SLIP: 26,
  A_MUD: 27,
  A_SNOW: 28,
  A_GRIT: 29,
  A_WET: 30,
  A_ICE: 31,
  A_WOOD: 32,
  A_BRICK: 33,
  A_STONE: 34,
  A_TREAD: 35,
  A_WAKE: 36,
  A_CRACKLE: 37,
  A_VANE: 38,
  A_BOOM: 39,
  A_BRAKE: 40,
  MODES: 6,
}
const MAP = { spec: 0, aim: 2048, out: 5984, contact: 10080 }
// A pair of real, phase-closed pressure beds for each engine. Combustion
// timing, gear, load, boost and mechanical faults still come from the crank.
// Kept self-contained: make.mjs also embeds this in the real-time processor.
class Exhaust {
  static crop(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x
  }
  static names = ['petrol', 'diesel', 'v6', 'v8', 'v10', 'v12']
  static read(bytes) {
    if (bytes.byteLength !== 44 + 6 * 2 * 4096 * 2) return null
    const v = new DataView(bytes)
    if (
      v.getUint32(0) !== 0x52494646 ||
      v.getUint32(8) !== 0x57415645 ||
      v.getUint32(36) !== 0x64617461 ||
      v.getUint16(20, true) !== 1 ||
      v.getUint16(22, true) !== 1 ||
      v.getUint32(24, true) !== 16000 ||
      v.getUint16(34, true) !== 16 ||
      v.getUint32(40, true) !== bytes.byteLength - 44
    )
      return null
    return new Int16Array(bytes, 44)
  }
  constructor(rate) {
    this.step = 16000 / rate
    this.ease = 1 - Math.exp(-1 / (rate * 0.018))
    this.fit(null)
  }
  fit(name) {
    this.base = Exhaust.names.indexOf(name) * 8192
    this.a = this.b = this.drive = this.level = this.speed = this.blend = 0
  }
  // One featured engine per listener. Same cost in a duel and a 201-rover grid.
  mix(data, out, offset, aim, k, at, top) {
    if (!data || this.base < 0 || !(top > 0)) return
    const crop = Exhaust.crop
    const speed = crop(aim[k + at.A_REV] / top)
    const air = crop(aim[k + at.A_AIR]),
      load = crop(aim[k + at.A_LOAD])
    const over = crop(aim[k + at.A_OVER]),
      spool = crop(aim[k + at.A_SURGE])
    const on = aim[k + at.A_ON] > 0 && aim[k + at.A_CRANK] <= 0
    const level = on ? crop(aim[k + at.A_GAIN]) * (1 - 0.76 * crop(aim[k + at.A_CUT])) : 0
    const want =
      level *
      crop(air * 0.4 + load * 0.62 + over * 0.15 + spool * 0.22) *
      crop((speed - 0.06) * 3.75)
    const mix = crop((speed - 0.38) * 2.6)
    const goal = mix * mix * (3 - 2 * mix)
    const s = this.step,
      e = this.ease
    let a = this.a,
      b = this.b,
      drive = this.drive,
      blend = this.blend,
      rpm = this.speed
    const first = this.base,
      second = first + 4096
    for (let i = offset; i < offset + at.QUANTUM; i++) {
      drive += (want - drive) * e
      rpm += (speed - rpm) * e
      blend += (goal - blend) * e
      const lo = a | 0,
        hi = b | 0
      const x = data[first + lo] + (data[first + ((lo + 1) & 4095)] - data[first + lo]) * (a - lo)
      const y =
        data[second + hi] + (data[second + ((hi + 1) & 4095)] - data[second + hi]) * (b - hi)
      const low = 1 - blend
      const note = x * low * (1 + 0.43 * blend) + y * blend * (1 + 0.43 * low)
      out[i] = out[i] * (1 - drive * 0.29) + note * (0.53 / 32768) * drive
      a += s * Math.min(1.79, 0.48 + 1.39 * rpm)
      b += s * (0.23 + 1.0 * rpm)
      if (a >= 4096) a -= 4096
      if (b >= 4096) b -= 4096
    }
    this.drive = drive
    this.blend = blend
    this.speed = rpm
    this.a = a
    this.b = b
  }
}

// The motors on the audio thread. One processor, two mono outputs per rover,
// the last one for the garage. The exhaust textures follow motors.wasm.
class Motors extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super()
    const { bytes } = processorOptions
    const wasm = new WebAssembly.Instance(new WebAssembly.Module(bytes), { math: Math })
    this.lib = wasm.exports
    this.lib.begin(sampleRate)
    const heap = this.lib.memory.buffer
    this.spec = new Float32Array(heap, MAP.spec, AT.V * AT.SPEC)
    this.aim = new Float32Array(heap, MAP.aim, AT.V * AT.AIM)
    // Views are stable for the lifetime of this fixed-size WASM heap.
    // Rebuilding them on each 128-sample callback puts pressure on GC.
    const channels = at =>
      Array.from(
        { length: AT.V },
        (_, v) => new Float32Array(heap, at + v * AT.QUANTUM * 4, AT.QUANTUM),
      )
    this.out = channels(MAP.out)
    this.road = channels(MAP.contact)
    // 0 off, 1 on, more: quanta that are left to fade out.
    this.state = new Int32Array(AT.V)
    this.open = true
    this.startup = null
    this.exhaust = Array.from({ length: AT.V }, () => new Exhaust(sampleRate))
    this.pcm = null
    this.port.onmessage = e => this.hear(e.data)
  }
  hear(message) {
    if (message instanceof Float32Array) {
      if (message.length === this.aim.length) this.aim.set(message)
      return
    }
    if (message.pcm) {
      this.pcm = message.pcm
      return
    }
    const v = message.voice
    if (message.close) this.open = false
    else if (message.build) {
      this.exhaust[v].fit(message.exhaust)
      this.spec.set(message.build.spec, v * AT.SPEC)
      message.build.seats.forEach((s, k) => this.lib.seat(v, k, ...s))
      message.build.rings.forEach((r, k) => this.lib.ring(v, k, ...r))
      if (message.aim) this.aim.set(message.aim, v * AT.AIM)
      if (v === AT.V - 1)
        this.startup = message.curve
          ? { curve: message.curve, frame: 0, pace: message.hz / sampleRate }
          : null
      if (!message.keep) this.lib.clear(v)
      this.state[v] = 1
    } else if (message.bang) {
      if (this.state[v]) this.lib.bang(v, message.bang)
    } else if (message.off) {
      if (v === AT.V - 1) this.startup = null
      this.state[v] = Math.max(this.state[v], this.state[v] ? 40 : 0)
    }
  }
  process(_, outputs) {
    for (let v = 0; v < AT.V; v++) {
      if (!this.state[v] || !outputs[v]?.length) continue
      if (this.state[v] > 1) {
        this.aim[v * AT.AIM + AT.A_GAIN] = 0
        if (--this.state[v] === 1) {
          this.state[v] = 0
          continue
        }
      }
      if (v === AT.V - 1 && this.startup) {
        const s = this.startup
        const offset = Math.min(Math.floor(s.frame * s.pace) * AT.AIM, s.curve.length - AT.AIM)
        for (let j = 0; j < AT.AIM; j++) this.aim[v * AT.AIM + j] = s.curve[offset + j]
        s.frame += AT.QUANTUM
        if (offset + AT.AIM >= s.curve.length) this.startup = null
      }
      this.lib.render(v)
      if (this.pcm && this.exhaust[v].base >= 0)
        this.exhaust[v].mix(
          this.pcm,
          this.out[v],
          0,
          this.aim,
          v * AT.AIM,
          AT,
          this.spec[v * AT.SPEC + AT.P_TOP],
        )
      outputs[v][0].set(this.out[v])
      if (outputs[AT.V + v]?.length) outputs[AT.V + v][0].set(this.road[v])
    }
    return this.open
  }
}
registerProcessor('rover-motors', Motors)

// An optional stereo tap for the lab's own output only. It receives no
// microphone, race master or music bus. No allocation in the audio callback.
class Take extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super()
    const size = Math.min(Math.floor(sampleRate * 8), processorOptions.frames)
    this.left = new Float32Array(size)
    this.right = new Float32Array(size)
    this.at = 0
  }
  process(inputs) {
    const left = inputs[0][0]
    const right = inputs[0][1] ?? left
    if (!left) return true
    const n = Math.min(this.left.length - this.at, left.length)
    for (let k = 0; k < n; k++) {
      this.left[this.at] = left[k]
      this.right[this.at++] = right[k]
    }
    if (this.at < this.left.length) return true
    this.port.postMessage({ left: this.left, right: this.right }, [
      this.left.buffer,
      this.right.buffer,
    ])
    return false
  }
}
registerProcessor('rover-take', Take)
