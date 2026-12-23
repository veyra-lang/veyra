import { chromium, webkit } from 'playwright-core'
import { resolve } from 'node:path'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const webkitMode = process.argv.includes('--webkit')
const driver = webkitMode ? webkit : chromium
const browser = await driver.launch(
  !webkitMode && process.platform === 'darwin'
    ? { headless: true, channel: 'chromium', args: ['--use-angle=metal'] }
    : { headless: true },
)
try {
  const bundle = await build({
    entryPoints: ['src/index.mjs'],
    format: 'iife',
    globalName: 'Veyra',
    platform: 'browser',
    write: false,
    bundle: true,
  })
  const page = await browser.newPage()
  const errors = []
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })
  mkdirSync('.tmp', { recursive: true })
  writeFileSync('.tmp/gpu-test.html', '<!doctype html><meta charset=utf-8>')
  await page.goto(pathToFileURL(resolve('.tmp/gpu-test.html')).href)
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const inputs = [
    { name: 'advance', source: readFileSync('examples/compute.vey', 'utf8'), repeat: 15 },
    {
      name: 'batch',
      source:
        'tensor samples[127,23] tensor w[65,23] tensor b[65] tensor out[127,65] kernel fn batch(){ affine(samples,w,b,out) }',
    },
    {
      name: 'cancel',
      source:
        'tensor samples[1,4] tensor w[1,4] tensor b[1] tensor out[1,1] kernel fn cancel(){ affine(samples,w,b,out) }',
      values: { samples: [33554432, 1, -33554432, 1], w: [1, 1, 1, 1], b: [0] },
    },
    {
      name: 'tail',
      source:
        'tensor samples[1,3] tensor w[1,3] tensor b[1] tensor out[1,1] kernel fn tail(){ affine(samples,w,b,out) }',
      values: { samples: [7, -2, -1], w: [1, 1, 1], b: [3] },
    },
    {
      name: 'mul',
      source:
        'tensor a[35,19] tensor b[19,31] tensor out[35,31] kernel fn mul() { matmul(a,b,out) }',
    },
    {
      name: 'storm',
      source:
        'state power=0.25 field spark[1027]{x:real,y:real} kernel fn storm(){each p in spark{let x=sqr(p.x) p.y=mix(x,p.y,power) p.x=sat(p.y)}}',
    },
    {
      name: 'drift',
      source:
        'const MOTES=65_536\n' +
        readFileSync('game/swarm.vey', 'utf8').replace('pub fn drift', 'pub kernel fn drift'),
      args: [0.01, 0.5, 4, 50, 315, 0.4],
    },
  ]
  const fallback = process.argv.includes('--check-fallback')
  const result = await page.evaluate(
    async ({ tests, fallback }) => {
      if (!navigator.gpu && !fallback) return { error: 'WebGPU is not available in this browser' }
      const adapter = await navigator.gpu?.requestAdapter()
      if (fallback && adapter)
        throw Error('Use a browser without an adapter to test the automatic fallback')
      if (!fallback && !adapter) return { error: 'No adapter' }
      const device = await adapter?.requestDevice()
      const info = adapter?.info || {}
      const results = {
        backend: fallback ? 'automatic Wasm fallback' : 'WebGPU',
        adapter: adapter ? [info.vendor, info.architecture, info.device, info.description] : null,
        tests: [],
      }
      for (const test of tests) {
        const cpu = Veyra.load(test.source),
          gpu = Veyra.load(test.source)
        for (const key of Object.keys(cpu.arrays)) {
          const arr = cpu.arrays[key]
          for (let i = 0; i < arr.length; i++) arr[i] = Math.sin(i * 2.83 + 0.41) * 0.41
          if (test.values?.[key]) arr.set(test.values[key])
          gpu.arrays[key].set(arr)
        }
        const fn = gpu.manifest.compute[0]
        const shader = device?.createShaderModule({ code: fn.wgsl })
        const msgs = await shader?.getCompilationInfo?.()
        if (msgs && msgs.messages.some(m => m.type === 'error'))
          throw Error(fn.wgsl + '\n' + msgs.messages.map(m => m.message).join('\n'))
        const a = await Veyra.prepareCompute(cpu, test.name, { backend: 'wasm' })
        const b = await Veyra.prepareCompute(
          gpu,
          test.name,
          fallback ? {} : { device, backend: 'webgpu' },
        )
        if (fallback && (b.backend !== 'wasm' || !b.reason))
          throw Error('Missing explicit fallback reason')
        for (const k of [a, b]) await k.repeat(test.repeat || 1, ...(test.args ?? []))
        if (test.name === 'cancel' && cpu.arrays.out[0] !== 0)
          throw Error('Incorrect pairwise reduction')
        if (test.name === 'tail' && cpu.arrays.out[0] !== 7) throw Error('Incorrect scalar tail')
        let max = 0,
          n = 0,
          scaledMax = 0
        for (const key of fn.writes) {
          const x = cpu.arrays[key],
            y = gpu.arrays[key]
          for (let i = 0; i < x.length; i++) {
            const error = Math.abs(x[i] - y[i])
            max = Math.max(max, error)
            scaledMax = Math.max(scaledMax, error / Math.max(1, Math.abs(x[i])))
            n++
          }
        }
        results.tests.push({ name: test.name, values: n, max, scaledMax })
        a.dispose()
        b.dispose()
      }
      device?.destroy()
      return results
    },
    { tests: inputs, fallback },
  )
  console.log(result, errors.slice(0, 2))
  assert.ok(!result.error, result.error)
  assert.ok(result.tests.every(r => (fallback ? r.max === 0 : r.scaledMax < 1e-5)))
  assert.deepEqual(errors, [])
  writeFileSync(
    '.tmp/gpu-' + driver.name() + '.json',
    JSON.stringify({ name: driver.name(), version: browser.version(), ...result }, null, 2) + '\n',
  )
} finally {
  await browser.close()
}
