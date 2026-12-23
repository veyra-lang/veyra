import { generated, fail } from './parser.mjs'

// A test is a single instance. The generated inputs are a pure function of
// the seed, trial and parameter position so replay needs no ambient state.
export function generator() {
  const [helper] = generated(
    `fn sampleValue(at:int, seed:int, slot:int)->int {
    if at<8 {
      return match (at+slot)&7 {
        0=>0, 1=>1, 2=>-1, 3=>2147483647, 4=>-2147483648,
        5=>31, 6=>32, _=>255
      }
    }
    var x=(seed ^ (slot*69069)) + at*1664525 + 1013904223
    x ^= x << 13
    x ^= x >>> 17
    x ^= x << 5
    return x
  }`,
    '<samples>',
  )
  helper.id.text = '$sampleValue'
  return helper
}
export function generateCases(def) {
  function checkControl(body, inside = false) {
    for (const s of body) {
      if (s.kind === 'return' || (s.kind === 'break' && !inside))
        fail(s.t, 'Do not end a sampled test early. Use continue to skip this input.')
      if (s.body) checkControl(s.body, true)
      if (s.yes) {
        checkControl(s.yes, inside)
        checkControl(s.no, inside)
      }
    }
  }
  checkControl(def.body)
  const { count, seed, inputs } = def.samples
  const t = def.t,
    id = { ...t, text: '$sample' }
  const num = value => ({ kind: 'num', t, type: 'integer', value })
  const read = { kind: 'id', t: id, name: id.text }
  const lets = inputs.map((input, i) => ({
    kind: 'let',
    id: input,
    t: input,
    ty: 'int',
    x: {
      kind: 'call',
      t: { ...input, text: '$sampleValue' },
      name: '$sampleValue',
      args: [read, num(seed), num(i)].map(x => ({ x })),
    },
  }))
  def.body = [
    {
      kind: 'range',
      t,
      id,
      start: num(0),
      end: num(count),
      inclusive: false,
      body: [...lets, ...def.body],
    },
  ]
  return { count, seed, inputs: inputs.map(v => v.text) }
}
