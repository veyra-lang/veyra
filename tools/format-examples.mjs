import { readFileSync as read, writeFileSync as write, readdirSync as ls } from 'node:fs'
import { displaySource } from './style.mjs'
import { compile, format } from '../src/index.mjs'
import assert from 'node:assert/strict'
const changes = new Map()
const files = ['gallery', 'game', 'web', 'brand', 'examples', 'packages', 'bench'].flatMap(dir =>
  ls(dir, { recursive: true })
    .filter(
      p => p.endsWith('.vey') && !/(?:^|\/)(?:generated|prebuilt|node_modules|dist|gen)\//.test(p),
    )
    .map(p => dir + '/' + p),
)
const module = source => Buffer.from(compile(source, { metadata: false }).bytes)
let longest = 0,
  large = 0
for (const file of files) {
  const before = read(file, 'utf8'),
    after = displaySource(before, file)
  const lengths = after.split('\n').map(l => l.length)
  longest = Math.max(longest, ...lengths)
  large += lengths.filter(n => n > 88).length
  assert.ok(
    format(after) === after && displaySource(after, file) === after,
    'Unstable listing ' + file,
  )
  if (before === after) continue
  if (!file.startsWith('game/'))
    assert.ok(module(before).equals(module(after)), 'Executable changed in ' + file)
  changes.set(file, after)
}
for (const names of [
  ['profile', 'flight', 'bridge', 'bot'],
  ['flight', 'bot', 'demonstrations', 'policy'],
  ['swarm'],
]) {
  const code = pretty =>
    (names.length === 1 ? 'const MOTES=65536\n' : '') +
    names
      .map(id => {
        const f = 'game/' + id + '.vey'
        return pretty && changes.has(f) ? changes.get(f) : read(f, 'utf8')
      })
      .join('\n')
  assert.ok(module(code(false)).equals(module(code(true))), 'Game logic changed')
}
if (process.argv.includes('--write')) {
  for (const [file, s] of changes) write(file, s)
} else if (changes.size)
  throw Error('Run node tools/format-examples.mjs --write for ' + [...changes.keys()].join(', '))
console.log(
  files.length,
  'demo files,',
  changes.size,
  'changed, longest line',
  longest,
  large,
  'longer than 88',
)
