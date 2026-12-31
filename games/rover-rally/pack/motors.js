// Written by sound/make.mjs from sound/worklet.js. Do not edit.
const AT = {
  V: 8,
  CYL: 8,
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
  AIM: 24,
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
  MODES: 6,
}
const MAP = { spec: 0, aim: 2048, out: 4352 }
// The motors on the audio thread. One processor, eight outputs: one per rover,
// the last one for the garage. All the sound comes from motors.wasm.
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
    this.out = new Float32Array(heap, MAP.out, AT.V * AT.QUANTUM)
    // 0 off, 1 on, more: quanta that are left to fade out.
    this.state = new Int32Array(AT.V)
    this.open = true
    this.port.onmessage = e => this.hear(e.data)
  }
  hear(message) {
    if (message instanceof Float32Array) {
      this.aim.set(message.subarray(0, this.aim.length))
      return
    }
    const v = message.voice
    if (message.close) this.open = false
    else if (message.build) {
      this.spec.set(message.build.spec, v * AT.SPEC)
      message.build.seats.forEach((s, k) => this.lib.seat(v, k, ...s))
      message.build.rings.forEach((r, k) => this.lib.ring(v, k, ...r))
      if (message.aim) this.aim.set(message.aim, v * AT.AIM)
      if (!message.keep) this.lib.clear(v)
      this.state[v] = 1
    } else if (message.bang) {
      if (this.state[v]) this.lib.bang(v, message.bang)
    } else if (message.off) this.state[v] = Math.max(this.state[v], this.state[v] ? 40 : 0)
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
      this.lib.render(v)
      const at = v * AT.QUANTUM
      outputs[v][0].set(this.out.subarray(at, at + AT.QUANTUM))
    }
    return this.open
  }
}
registerProcessor('rover-motors', Motors)
