// Track authored Veyra files even before Linguist recognises the extension.
import { readFileSync as read, readdirSync as ls } from 'node:fs'
import { extname } from 'node:path'
const totals = new Map()
function* walk(path) {
  for (const entry of ls(path, { withFileTypes: true })) {
    if (
      entry.name.startsWith('.') ||
      ['node_modules', 'generated', 'prebuilt', 'dist', 'gen', 'build'].includes(entry.name)
    )
      continue
    if (entry.isDirectory()) yield* walk(path + '/' + entry.name)
    else if (entry.isFile()) yield entry
  }
}
function* authored() {
  const roots = new Set(
    'bench brand compiler editor examples gallery game packages src tests tools web'.split(' '),
  )
  for (const entry of ls('.', { withFileTypes: true }))
    if (roots.has(entry.name) && entry.isDirectory()) yield* walk(entry.name)
}
const files = authored()
for (const file of files) {
  if (!file.isFile()) continue
  const path = file.parentPath.replaceAll('\\', '/').replace(/^\.\//, '')
  if (
    !/^(bench|brand|compiler|editor|examples|gallery|game|packages|src|tests|tools|web)(?:\/|$)/.test(
      path,
    )
  )
    continue
  if (/(?:^|\/)(?:generated|prebuilt|gen|node_modules|\.tmp|dist|build)(?:\/|$)/.test(path))
    continue
  const group = path.split('/')[0]
  const ext = extname(file.name)
  const key =
    ext === '.vey'
      ? 'veyra'
      : ext === '.mjs' || ext === '.js'
        ? 'js'
        : /\.[cm]?tsx?$/.test(ext)
          ? 'ts'
          : undefined
  if (!key) continue
  let row = totals.get(group)
  if (!row) {
    row = { veyra: 0, js: 0, ts: 0, veyraFiles: 0 }
    totals.set(group, row)
  }
  row[key] += read(path + '/' + file.name).length
  if (key === 'veyra') row.veyraFiles++
}
const rows = Object.fromEntries([...totals.entries()].sort())
const total = Object.values(rows).reduce((a, r) => {
  for (const k of Object.keys(r)) a[k] = (a[k] ?? 0) + r[k]
  return a
}, {})
if (process.argv.includes('--json'))
  console.log(JSON.stringify({ unit: 'bytes', rows, total }, null, 2))
else console.table({ ...rows, total })
