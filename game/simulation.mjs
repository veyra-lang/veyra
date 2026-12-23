import { LiveModule, load, Timeline } from '../src/index.mjs'

const cap = (n, lo, hi) => Math.max(lo, Math.min(hi, n))
function verify(vm) {
  const f = vm.exports
  if (
    ![f.x, f.y, f.vx, f.vy, f.speed, f.distance, f.clock, f.roll, f.energy, f.boost].every(v =>
      Number.isFinite(v.value),
    ) ||
    Math.abs(f.x.value) > 108.1 ||
    f.y.value < 6 ||
    f.y.value > 76 ||
    f.gate.value < 0 ||
    f.gate.value > 24 ||
    f.stage.value < 0 ||
    f.stage.value > 2 ||
    f.speed.value < 0 ||
    f.speed.value > 351
  )
    throw Error('Invalid flight state')
}
function probe(vm) {
  const f = vm.exports
  // Check all phases in a disposable instance, including full boost and a stopped engine.
  for (let stage = 0; stage < 3; stage++) {
    f.reset()
    f.stage.value = stage
    const out = [f.cruise(stage), f.turbo(), f.turn(), f.assist(), f.tint(0), f.tint(9.4)]
    if (!out.every(Number.isFinite)) throw Error('Expected finite profile values')
    for (let i = 0; i < 5; i++) {
      f.fly(0.4, -0.23, i & 1, 0)
      verify(vm)
    }
  }
}
export const densities = [16384, 65536, 262144, 1048576]
export class Flight {
  constructor(sources, { density = 65536, simd, onError = () => {} } = {}) {
    this.sources = sources
    this.onError = onError
    this.simd = simd
    this.arrays = {}
    this.live = new LiveModule(this.program(sources.profile), {
      probe,
      budget: 24000,
      maxBytes: 131072,
      simd,
      validate: verify,
    })
    this.bind()
    this.time = 0
    this.idle = 1
    this.zone = 0
    this.reset()
    this.resize(density)
    this.advance(0, null)
  }
  program(profile) {
    const files = [
      { name: 'profile.vey', source: profile },
      { name: 'flight.vey', source: this.sources.flight },
      { name: 'bridge.vey', source: this.sources.bridge },
    ]
    if (this.sources.bot) files.push({ name: 'bot.vey', source: this.sources.bot })
    return files
  }
  bind() {
    this.f = this.live.vm.exports
    Object.assign(this.arrays, this.live.vm.arrays)
    this.profile = this.live.source[0].source
    this.history = new Timeline(this.live.vm)
    this.recordable = false
  }
  replace(profile) {
    if (profile.length > 12288) throw RangeError('Maximum profile length is 12 KiB')
    this.live.replace(this.program(profile))
    this.bind()
  }
  undo() {
    const ok = this.live.undo()
    this.bind()
    return ok
  }
  resize(n) {
    if (!densities.includes(n)) throw RangeError('Unsupported particle count')
    const source = 'const MOTES = ' + n + '\n' + this.sources.swarm
    const swarm = load(source, {
      file: 'swarm.vey',
      ...(this.simd === undefined ? {} : { simd: this.simd }),
    })
    swarm.exports.create()
    this.motes = swarm
    this.density = n
    this.hot = false
    this.lightChange = true
  }
  // Recover a failed edit in the same frame. The guard keeps the last successful tick.
  safe(name, ...args) {
    try {
      return this.live.call(name, ...args)
    } catch (e) {
      this.bind()
      if (!e.reverted || this.broken) throw e
      this.broken = true
      this.onError(e)
      try {
        return this.live.call(name, ...args)
      } finally {
        this.broken = false
      }
    }
  }
  reset(course = 0) {
    this.course = course
    this.safe('course', course)
    this.steps = 0
    this.accumulator = 0
    this.tape = []
    this.playback = null
    this.cursor = 0
    this.recordable = true
    this.zone = 0
    this.history.clear()
    this.idle = 1
    this.state = this.read()
  }
  replay() {
    if (this.profile !== this.sources.profile || !this.recordable || !this.tape.length) return false
    const recorded = this.tape
    this.reset(this.course)
    this.playback = recorded
    this.tape = recorded
    return true
  }
  read() {
    const f = this.f
    return {
      x: f.x.value,
      y: f.y.value,
      vx: f.vx.value,
      vy: f.vy.value,
      roll: f.roll.value,
      speed: f.speed.value,
      distance: f.distance.value,
      clock: f.clock.value,
      gate: f.gate.value,
      hits: f.hits.value,
      clean: f.clean.value,
      boost: f.boost.value,
      energy: f.energy.value,
      shield: f.shield.value,
      score: f.points.value,
      chain: f.streak.value,
      best: f.bestStreak.value,
      stage: f.stage.value,
      outcome: f.outcome.value,
      lastEvent: f.lastEvent.value,
      award: f.lastAward.value,
      flash: f.flash.value,
      locked: !!f.locked.value,
      multiplier: f.multiplier(),
      remaining: f.nextDistance(),
      finish: f.finish(),
      tint: this.tint ?? 0.53,
      zone: this.zone,
      idle: this.idle,
      time: this.time,
    }
  }
  advance(elapsed, input) {
    const dt = cap(elapsed, 0, 0.1)
    this.time += dt
    if (input && !this.f.outcome.value) {
      this.idle = Math.max(0, this.idle - dt * 1.6)
      if (input.rewind && !this.playback) {
        const back = this.history.rewind(Math.max(1, Math.round(dt * 240)))
        this.tape.length = Math.max(0, this.tape.length - back * 4)
        this.steps -= back
        this.accumulator = 0
        this.zone = Math.min(this.zone, this.f.stage.value)
      } else this.accumulator += dt
      const ax = cap(input.x || 0, -1, 1),
        ay = cap(input.y || 0, -1, 1)
      while (this.accumulator >= 1 / 120 && !this.f.outcome.value) {
        if (this.playback) {
          if (this.cursor >= this.playback.length) throw Error('Replay exhausted')
          const i = this.cursor,
            a = this.playback
          if (a[i + 3] === 2) this.safe('botTick', a[i], a[i + 1], a[i + 2])
          else this.safe('fly', a[i], a[i + 1], a[i + 2], a[i + 3])
          this.cursor += 4
        } else {
          this.history.save()
          let args
          if (input.brain) {
            const [dx, dy] = input.brain.steer(this.f, this.arrays)
            if (!Number.isFinite(dx) || !Number.isFinite(dy)) throw Error('Invalid pilot output')
            const boost = +(this.steps % 642 > 372)
            args = [dx, dy, boost, 2]
            this.safe('botTick', dx, dy, boost)
          } else {
            args = [Math.fround(ax), Math.fround(ay), +!!input.boost, +!!input.auto]
            this.safe('fly', ...args)
          }
          if (this.recordable) {
            if (this.tape.length >= 120 * 180 * 4) this.recordable = false
            else this.tape.push(...args)
          }
        }
        this.steps++
        this.accumulator -= 1 / 120
      }
      this.zone = Math.min(this.f.stage.value, this.zone + dt * 0.43)
    }
    const hue = this.safe('tint', this.time)
    this.tint = hue - Math.floor(hue)
    const s = (this.state = this.read())
    this.lightChange = this.hot !== s.boost > 0.44
    if (this.lightChange) {
      this.hot = s.boost > 0.44
      this.motes.exports.selectLights(this.hot)
    }
    // Keep the spring stable if a tab is briefly starved of frames.
    const steps = Math.max(1, Math.ceil(dt * 30))
    for (let i = 0; i < steps; i++)
      this.motes.exports.drift(dt / steps, this.time, s.x, s.y, s.distance, s.boost)
    return s
  }
}
