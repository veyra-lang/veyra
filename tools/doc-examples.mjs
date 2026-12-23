import { compile, instantiate } from '../src/index.mjs'
import { readdirSync, readFileSync as read } from 'node:fs'
import { fileURLToPath } from 'node:url'

export function verifyExamples() {
  let count = 0,
    passed = 0
  const files = [
    'README.md',
    ...readdirSync('manual')
      .filter(x => x.endsWith('.md'))
      .map(x => 'manual/' + x),
    ...readdirSync('packages').map(x => 'packages/' + x + '/README.md'),
  ]
  for (const name of files) {
    const inputs = new Map()
    for (const m of read(name, 'utf8').matchAll(/^```veyra([^\n]*)\n([\s\S]*?)^```/gm)) {
      count++
      const file = { name, source: m[2] },
        tag = m[1].match(/with=(\w+)/)
      const list = tag ? [inputs.get(tag[1]), file] : [file]
      const short = file.source.match(/^\/\/ (\w+)\.vey/)
      if (short) inputs.set(short[1], file)
      try {
        for (const options of [{ tests: true, debug: true, fuel: 100000000 }, { tests: true }]) {
          const artifact = compile(list, options)
          const main = artifact.manifest.functions.find(f => f.name === 'main')
          if (main?.params.every(p => 'default' in p)) instantiate(artifact).call('main')
          for (const t of artifact.manifest.tests) instantiate(artifact).call(t.name)
        }
        passed++
      } catch (error) {
        console.error(name, file.source.split('\n')[0], String(error))
      }
    }
  }
  console.log(passed, 'of', count, 'listings checked in both builds')
  if (count !== passed || !count) throw Error('Documentation checks failed')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) verifyExamples()
