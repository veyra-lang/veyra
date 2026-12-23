// Check authored sources only. Published HTML and generated modules have
// their own deterministic builders. The Veyra files use the Veyra formatter.
import { readFileSync as read, writeFileSync as write, readdirSync as ls } from 'node:fs'
import { format } from 'prettier'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const options = JSON.parse(read('package.json', 'utf8')).prettier
const roots = [
  'bench',
  'brand',
  'editor',
  'examples',
  'gallery',
  'game',
  'packages',
  'src',
  'tests',
  'tools',
  'web',
]
function* sources(dir) {
  for (const entry of ls(dir, { withFileTypes: true })) {
    if (
      entry.name.startsWith('.') ||
      ['node_modules', 'generated', 'prebuilt', 'dist', 'gen'].includes(entry.name)
    )
      continue
    const name = dir + '/' + entry.name
    if (entry.isDirectory()) yield* sources(name)
    else if (entry.isFile() && /\.(?:mjs|js|mts|ts|jsx|tsx|css)$/.test(name)) yield name
  }
}
const update = process.argv.includes('--write')
let count = 0,
  changed = 0
for (const root of roots)
  for (const path of sources(root)) {
    count++
    const before = read(path, 'utf8')
    const after = await format(before, { ...options, filepath: path })
    if (after === before) continue
    changed++
    if (update) write(path, after)
    else console.log(path)
  }
console.log(count, 'authored files checked,', changed, update ? 'formatted' : 'need formatting')
if (changed && !update) process.exitCode = 1
