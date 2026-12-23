import { chromium, webkit } from 'playwright-core'
import { writeFileSync as write, readFileSync as read } from 'node:fs'
import { cpus, arch, platform, release } from 'node:os'
import assert from 'node:assert/strict'
import { domBundle, prev } from './bundle.mjs'

const source = await domBundle()
const quick = process.argv.includes('--quick')
const sizes = quick ? [1200] : [120, 1200],
  rounds = quick ? 6 : 36,
  frames = quick ? 0 : 21
const report = {
  when: new Date().toISOString(),
  cpu: cpus()[0]?.model,
  os: [platform(), arch(), release()].join(' '),
  baseline: prev.integrity,
  previous: prev.version,
  veyra: '0.1.2',
  react: JSON.parse(read('node_modules/react-dom/package.json')).version,
  rounds,
  frames,
  unit: 'ms',
  definitions:
    'commit = root creation (mount only), element creation, reconciliation and synchronous DOM commit. ms = commit plus forced layout. moves = existing list items added again in a separate observed run. nextFrame = [ms, time until next requestAnimationFrame] on right rotations, no paint guarantee.',
  engines: [],
}
const median = values => {
  const v = values.slice().sort((a, b) => a - b)
  return (v[v.length >> 1] + v[(v.length - 1) >> 1]) / 2
}
for (const type of quick ? [chromium] : [chromium, webkit]) {
  const browser = await type.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    page.on('pageerror', err => errors.push(err.message))
    await page.setContent(
      '<!doctype html><meta charset="utf-8"><style>body,ul,li{margin:0;padding:0;list-style:none}ul{contain:layout style}li{font:14px/20px sans-serif}</style><body></body>',
    )
    await page.addScriptTag({ content: source })
    const tests = []
    for (const size of sizes) {
      const test = await page.evaluate(
        args => window.runVeyraLists(...args),
        [size, rounds, size === sizes.at(-1) ? frames : 0],
      )
      tests.push(test)
      console.log(
        type.name(),
        size,
        'rows / Veyra, React DOM, TypeScript, Rows, ClassicTS, Previous (layout ms / commit ms / moves)',
      )
      for (const row of test.results) {
        for (const v of Object.values(row.versions)) assert.equal(v.ms.length, rounds)
        for (const entry of ['Veyra', 'Previous', 'ClassicTS', 'Rows'])
          assert.equal(
            row.versions[entry].moves,
            row.versions.TypeScript.moves,
            entry + ' ' + row.name,
          )
        console.log(
          row.name,
          ...Object.values(row.versions).map(
            s => median(s.ms).toFixed(3) + '/' + median(s.commit).toFixed(3) + '/' + s.moves,
          ),
        )
      }
      if (frames && size === sizes.at(-1))
        console.log(
          'Frame callback',
          Object.values(test.nextFrame).map(a => median(a.map(r => r[1]))),
        )
      assert.deepEqual(errors, [])
    }
    report.engines.push({ name: type.name(), version: browser.version(), tests })
  } finally {
    await browser.close()
  }
}
if (!quick) write('results/dom-0.1.2.json', JSON.stringify(report, null, 2) + '\n')
