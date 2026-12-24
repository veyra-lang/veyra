import { chromium, webkit } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import {
  writeFileSync as write,
  existsSync,
  mkdirSync,
  readFileSync as read,
  readdirSync as ls,
} from 'node:fs'
import { resolve } from 'node:path'
import { entries, route } from '../web/workshop/entries.mjs'
import assert from 'node:assert/strict'
const has = k => process.argv.includes('--' + k)
const engine = has('webkit') ? webkit : chromium
const root =
  process.argv.find(s => s.startsWith('http')) || pathToFileURL(resolve('docs')).href + '/'
const browser = await engine.launch({ headless: true })
const checks = [],
  problems = []
const selector = has('only') ? process.argv[process.argv.indexOf('--only') + 1] : ''
const axe = read('node_modules/axe-core/axe.min.js', 'utf8')
mkdirSync('.tmp/site', { recursive: true })
const tests = [
  [
    'index.html',
    async p => {
      const loc = p.locator('#blocks')
      const before = await loc.textContent()
      await p.click('#grow')
      assert.notEqual(before, await loc.textContent())
      for (const n of [0, 1, 2]) {
        await p.click('[data-case="' + n + '"]')
        for (const lang of ['Rust', 'TypeScript', 'C++', 'Go', 'Python']) {
          await p
            .locator('[data-lang="' + lang + '"]')
            .first()
            .click()
          assert.ok((await p.locator('#second').textContent()).includes(lang))
        }
        await p.click('#execute')
        assert.equal(
          await p.locator('#answer').textContent(),
          'main() → ' + [2, 341, 14][n] + '   ✓',
        )
      }
      await p.click('[data-filter=game]')
      assert.equal(await p.locator('.demo-entry:visible').count(), 12)
      const drive = p.locator('#demo-leonida-drive')
      assert.equal(await drive.locator('a').count(), 1)
      assert.equal(await drive.locator('a').getAttribute('href'), 'https://leonida-drive.io/')
      assert.equal((await drive.textContent()).trim(), 'Leonida Drive')
      await p.fill('#find-demo', 'leonida')
      assert.equal(await p.locator('.demo-entry:visible').count(), 1)
      assert.ok(await drive.isVisible())
      await p.fill('#find-demo', '')
      await p.click('[data-filter=app]')
      assert.ok(await drive.isHidden())
      assert.equal(await p.locator('.demo-entry:visible').count(), 12)
      await p.fill('#find-demo', 'wind works')
      assert.equal(await p.locator('.demo-entry:visible').count(), 1)
      await p.fill('#find-demo', '')
      await p.click('[data-filter=all]')
    },
  ],
  [
    'benchmarks/index.html',
    async p => {
      assert.equal(await p.locator('.task').count(), 120)
      await p.locator('#order').selectOption('slowest')
      await p.locator('#language').selectOption('Python')
      await p.locator('.task').first().click()
      assert.equal(await p.locator('#timings tr').count(), 6)
      assert.match(await p.locator('#other-src').textContent(), /def /)
      await p.locator('#second-lang').selectOption('C++')
      assert.match(await p.locator('#other-src').textContent(), /extern/)
      await p.click('#close')
      await p.click('[data-mode=native]')
      assert.equal(await p.locator('#language option').count(), 3)
      await p.locator('#group').selectOption('Images')
      assert.equal(await p.locator('.task').count(), 10)
      await p.click('#reset')
      assert.equal(await p.locator('.task').count(), 120)
      await p.locator('.task').first().click()
      assert.equal(await p.locator('#timings tr').count(), 4)
      await p.keyboard.press('Escape')
    },
  ],
  [
    'network/index.html',
    async p => {
      await p.locator('#delay').press('End')
      await p.uncheck('#jitter')
      await p.click('#pause')
      assert.equal(await p.locator('#delay').inputValue(), '48')
      assert.equal(await p.locator('#jitter').isChecked(), false)
      await p.click('#pause')
      await p.click('#reset')
      await p.click('#gust')
      await p.click('#once')
      assert.notEqual(await p.locator('#error').textContent(), '0.00%')
      await p.locator('#once').evaluate(b => {
        for (let i = 0; i < 36; i++) b.click()
      })
      assert.equal(await p.locator('#error').textContent(), '0.00%')
      assert.match(await p.locator('#note').textContent(), /Caught up/)
      await p.click('#hold')
      await p.locator('#once').evaluate(b => {
        for (let i = 0; i < 96; i++) b.click()
      })
      assert.equal(await p.locator('#pending').textContent(), '90 / 90')
      await p.click('#hold')
      assert.equal(await p.locator('#pending').textContent(), '0 / 90')
      await p.locator('#flight').press('ArrowDown')
      await p.click('#reset')
    },
  ],
  [
    'benchmarks/dom.html',
    async p => {
      const selects = p.locator('#dom-controls select')
      for (const engine of ['chromium', 'webkit'])
        for (const n of [1200, 120]) {
          await selects.nth(0).selectOption(engine)
          await selects.nth(1).selectOption(String(n))
          for (const metric of ['ms', 'commit', 'moves']) {
            await selects.nth(2).selectOption(metric)
            const table = p.locator('.domtable:visible')
            assert.equal(await table.getAttribute('data-key'), engine + '-' + n + '-' + metric)
            assert.equal(await table.locator('.domrow').count(), 10)
            if (metric === 'moves') {
              const row = table.locator('.domrow').filter({ hasText: 'Move last to first' })
              assert.deepEqual(
                await row.locator('.domstat:visible>span:nth-child(2)').allTextContents(),
                ['1', '1', (n - 1).toLocaleString('en-US'), '1'],
              )
            }
          }
        }
    },
  ],
  [
    'lab/index.html',
    async p => {
      await p.click('#execute')
      await p.waitForFunction(() => document.getElementById('status').textContent.includes('385'))
    },
  ],
  [
    'mark/index.html',
    async p => {
      await p.click('[data-index="1"],[data-cut="1"]')
      await p.waitForFunction(() => document.getElementById('track').value === '1000')
    },
  ],
]
for (const [id] of entries)
  tests.push([
    'workshop/' + route(id),
    async p => {
      const sample = p.locator('#sample'),
        button = s => sample.getByRole('button', { name: s, exact: true })
      const press = async v => {
        await sample.locator('input[type=range]').first().press(v)
        await p.waitForTimeout(70)
      }
      switch (id) {
        case 'sheet': {
          await press('ArrowRight')
          assert.match(await sample.textContent(), /3 \/ 65,536 cells/)
          const list = sample.getByRole('listbox')
          await list.press('End')
          await p.waitForFunction(
            () => document.querySelector('#sample h2').textContent === 'Item 16384',
          )
          assert.equal(
            await list.locator('[aria-selected=true]').getAttribute('aria-posinset'),
            '16384',
          )
          assert.ok((await list.getByRole('option').count()) <= 18)
          await list.press('Home')
          break
        }
        case 'graph':
          await button('Remove cycle').click()
          await button('Introduce cycle').waitFor()
          break
        case 'text':
          await sample.locator('input[type=search]').fill('gravity')
          await p.waitForTimeout(60)
          break
        case 'join':
          await sample.locator('textarea').first().fill('X\nY\nZ')
          await p.waitForTimeout(60)
          assert.equal(await sample.locator('.measure strong').first().textContent(), '0')
          break
        case 'diff':
          await sample.locator('textarea').last().fill('new')
          await p.waitForTimeout(60)
          assert.match(await sample.locator('.changes').textContent(), /\+ new/)
          break
        case 'series':
          await button('Go to peak').click()
          await p.waitForTimeout(60)
          assert.match(await sample.textContent(), /173.8 ms/)
          break
        case 'atlas': {
          await press('ArrowRight')
          const [image] = await Promise.all([
            p.waitForEvent('download'),
            button('Save PNG').click(),
          ])
          assert.ok((await image.path()).length)
          break
        }
        case 'rig':
          await button('Play').click()
          await button('Pause').click()
          break
        case 'vectors': {
          const initial = await sample.locator('.ranked').textContent()
          await press('End')
          assert.notEqual(initial, await sample.locator('.ranked').textContent())
          break
        }
        case 'profile': {
          const data = {
            nodes: [{ id: 1, callFrame: { functionName: 'custom' } }],
            samples: [1],
            timeDeltas: [720],
          }
          await sample
            .locator('input[type=file]')
            .last()
            .setInputFiles({
              name: 'trace.cpuprofile',
              mimeType: 'application/json',
              buffer: Buffer.from(JSON.stringify(data)),
            })
          await p.waitForFunction(() =>
            document.querySelector('#sample tbody').textContent.includes('custom'),
          )
          break
        }
        case 'renderer': {
          await p.locator('.tag').first().click()
          await p.click('#shift')
          assert.equal(await p.locator('.tag').nth(1).textContent(), 'A · 1')
          assert.match(await sample.locator('output').textContent(), /1 DOM move/)
          await sample.locator('summary').first().click()
          await button('Next').click()
          await button('13').click()
          await p.waitForFunction(() =>
            document.querySelector('figure [role=status]').textContent.includes('13 / 320'),
          )
          break
        }
      }
    },
  ])
if (existsSync('docs/guide/index.html'))
  tests.push([
    'guide/index.html',
    async p => {
      await p.locator('#search-docs').fill('GPU')
      await p.waitForTimeout(60)
      assert.ok((await p.locator('#matches a').count()) > 0)
    },
  ])
if (existsSync('docs/case/islands.html'))
  tests.push([
    'case/islands.html',
    async p => {
      assert.ok((await p.locator('main').textContent()).includes('19,400'))
    },
  ])
if (has('all'))
  for (const dir of ['case', 'guide']) {
    for (const file of ls('docs/' + dir)
      .filter(f => f.endsWith('.html'))
      .sort()) {
      const path = dir + '/' + file
      if (!tests.some(([k]) => k === path))
        tests.push([
          path,
          async p => {
            assert.equal(await p.locator('main h1').count(), 1)
            assert.ok((await p.locator('main').textContent()).trim().length > 280)
          },
        ])
    }
  }
try {
  for (const size of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width: size, height: size === 390 ? 844 : 920 },
      reducedMotion: 'reduce',
      isMobile: size < 500,
      hasTouch: size < 500,
    })
    p.on('pageerror', msg => problems.push([p.url(), 'uncaught', msg.message.slice(0, 200)]))
    p.on('console', m => {
      if (m.type() === 'error') problems.push([p.url(), 'console', m.text().slice(0, 180)])
    })
    if (has('axe')) await p.addInitScript({ content: axe })
    p.setDefaultTimeout(10000)
    for (const [path, test] of tests) {
      if (selector && !path.includes(selector)) continue
      try {
        await p.goto(root + path)
        await p.evaluate(() => document.fonts.ready)
        await p.waitForTimeout(80)
        await test(p)
        const width = await p.evaluate(() => document.body.scrollWidth)
        if (width > size + 1) problems.push([path, size, 'Horizontal overflow ' + width])
        let violations = []
        if (has('axe')) {
          violations = await p.evaluate(async () => {
            const { violations } = await window.axe.run({
              runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
            })
            return violations.map(v => ({
              id: v.id,
              impact: v.impact,
              count: v.nodes.length,
              nodes: v.nodes
                .slice(0, 3)
                .map(n => [n.target.join(','), n.failureSummary.slice(0, 140)]),
            }))
          })
        }
        checks.push({ path, size, violations })
        console.log(size, path, 'ok', violations.map(v => v.id).join(' '))
      } catch (error) {
        problems.push([path, size, error.message.slice(0, 225)])
        console.error(problems.at(-1))
      }
    }
    await p.close()
  }
  const p = await browser.newPage({ javaScriptEnabled: false })
  for (const [id] of entries) {
    await p.goto(root + 'workshop/' + route(id))
    assert.ok((await p.locator('main').textContent()).length > 300)
    if (id === 'renderer') assert.equal(await p.locator('tbody tr').count(), 12)
  }
  console.log('SSR inspected with JavaScript disabled')
  write(
    '.tmp/site/' + engine.name() + '-checks.json',
    JSON.stringify({ checks, problems }, null, 2),
  )
  assert.deepEqual(problems, [])
  assert.deepEqual(
    checks.filter(c => c.violations.length).map(x => x.path),
    [],
  )
} finally {
  await browser.close()
}
