// Intentionally short enough to include in a code generation prompt.
import { describe } from './reference.mjs'
const topics = {
  start: `pub fn main(x: int = 6) -> int = x * 7
test "answer" { assert main() == 42 }`,
  properties: `fn high(a: int, b: int) -> int = max(a, b)
test "upper bound" for a, b in samples(256, seed: 7) {
    assert high(a, b) >= a
    assert high(a, b) >= b
}`,
  types: `// int = signed i32 with wrapping addition. real = f32. double = f64.
// bool = true or false. byte is buffer storage. Convert explicitly.
const DT = 16ms
state elapsed = 0.0
pub fn tick(frames: int) -> real {
    let count = max(0, frames)
    var t = elapsed
    repeat count { t += DT }
    elapsed = t
    return t
}`,
  flow: `// Exclusive .., inclusive ..= . No automatic conversion to bool.
pub fn score(n: int) -> int {
    guard n >= 0 else { return -1 }
    var sum = 0
    for i in 0..n {
        unless i % 2 == 0 { continue }
        sum += i
    }
    return sum |> clamp(0, 100)
}`,
  arrays: `buffer samples: real[256]
mask active[256]
field bodies[256] { x: real, vx: real }
pub kernel fn step(dt: real) {
    each body in bodies { body.x += body.vx * dt }
}
pub fn gather() {
    for i in active { samples[i] = bodies[i].x }
}`,
  ai: `net Pilot[4] { 16 tanh 1 tanh }
tensor query[4]
tensor key[4]
pub fn similarity() -> real = dot(query, key)`,
  world: `world Land[32, 16, 32] chunk 16 { air, rock }
pub fn build() {
    for x, z in Land { Land[x, 0, z] = 1 }
}`,
  packet: `packet Move[17] { id: int, x: real, y: real, jump: bool }
pub fn encode() -> int = Move_pack(7, 0.5, 1.0, false)`,
  collections: `list events: int[16]
ring recent: real[120]
text label[48]
pub fn main() -> int {
    events.tryPush(42)
    recent.push(.5)
    label.set("Score ")
    label.appendInt(events.last())
    return label.len
}`,
  bytes: `buffer out: byte[64]
pub fn length() -> int = writeText(out, 0, "Hello")`,
}
const preface = `Veyra 0.1. Write one .vey file. Each listing below stands alone.
Use typed functions, state, list, ring, UTF-8 text and fixed buffers. Declare
capacities at compile time. Use tryPush or tryAppend to handle full storage.
No object heap, imports, implicit I/O or inline JavaScript.
Use pub for host entry points. The host supplies rendering and I/O. Use vm.call
for defaults and vm.arrays["bodies.x"] for a zero-copy view. Write a test.
Check with veyra check file.vey --json, then veyra test file.vey --coverage --json.
Use veyra fmt file.vey for consistent layout. It writes the result to stdout.
Replay with veyra debug file.vey main 6 --step 1 --json. Steps start at 1.
Build with veyra build file.vey -o app.wasm or --native -o app. Run only trusted
source locally. The debug budget counts calls and loop iterations, not time.`
export function guide(topic) {
  if (topic && !Object.hasOwn(topics, topic) && describe(topic)) {
    const info = describe(topic)
    return {
      format: 'veyra.term.1',
      ...info,
      text: [topic, info.meaning, info.lowering, info.example].join('\n\n'),
    }
  }
  if (topic && !Object.hasOwn(topics, topic))
    throw Error('Available topics: ' + Object.keys(topics).join(', '))
  const examples = topic ? { [topic]: topics[topic] } : topics
  return {
    format: 'veyra.guide.1',
    examples,
    text:
      preface +
      '\n\n' +
      Object.entries(examples)
        .map(([name, s]) => '## ' + name + '\n' + s)
        .join('\n\n'),
  }
}
