import { chromium, webkit } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { listings } from '../web/lab/build.mjs'
const engine = process.argv.includes('--webkit') ? webkit : chromium
const browser = await engine.launch({ headless: true })
const root =
  process.argv.find(s => /^https?:\/\//.test(s)) || pathToFileURL(resolve('docs')).href + '/'
const errors = []
try {
  const p = await browser.newPage({ viewport: { width: 1370, height: 875 } })
  p.on('pageerror', msg => errors.push(String(msg)))
  await p.goto(root + 'lab/index.html')
  await p.evaluate(() => document.fonts.ready)
  const click = async selector => {
    await p.locator('#' + selector).click()
    await p.waitForFunction(() => !document.getElementById('execute').disabled)
    return p.locator('#status').textContent()
  }
  mkdirSync('.tmp/lab', { recursive: true })
  const snap = id => p.screenshot({ path: '.tmp/lab/' + id + '.png' })
  for (const [i, s] of listings.entries()) {
    await p.locator('#example').selectOption(String(i))
    if (s.id === 'debug') {
      await click('step')
      await click('step')
      await click('step')
      assert.match(await p.locator('#out').textContent(), /step = 1/)
      await snap('debug')
      await click('back')
      await p.locator('#args').fill('8')
      assert.match(await click('execute'), /36/)
      const code = await p.locator('#editor').inputValue()
      await p.locator('#editor').fill(code.replace(/walk\(3\)\s*==\s*6/, 'walk(3) == 7'))
      assert.equal(await click('test'), 'Stopped')
      const details = await p.locator('#out').textContent()
      assert.match(details, /Snapshot from three steps/)
      assert.match(details, /total = 6/)
      assert.match(details, /distance\[8\]\s+1 2 3/)
    } else {
      const answer = await click('execute')
      console.log(s.name, answer)
      if (answer === 'Stopped' || !answer.match(/→|tokens/))
        errors.push([s.name, answer, (await p.locator('#out').textContent()).slice(0, 200)])
      if (s.id === 'properties') {
        assert.match(await click('test'), /passed/)
        assert.match(await p.locator('#out').textContent(), /512 samples.*seed 37/)
        assert.match(await p.locator('#out').textContent(), /statements reached/)
        const src = await p.locator('#editor').inputValue()
        await p.locator('#editor').fill(src.replace('clamp(n, 0, 255)', 'clamp(n, 0, 256)'))
        assert.equal(await click('test'), 'Stopped')
        assert.match(await p.locator('#out').textContent(), /2147483647/)
      }
      if (s.id === 'hello') {
        await snap('home')
        assert.match(await click('test'), /passed/)
      }
    }
  }
  await p.locator('#example').selectOption('0')
  await p.locator('#editor').fill('pub fn main()->int=notFound')
  assert.equal(await click('check'), 'Stopped')
  assert.match(await p.locator('#out').textContent(), /V2102/)
  await p.locator('#editor').fill('pub fn main() {while true {}}')
  assert.equal(await click('execute'), 'Stopped')
  await p.locator('#editor').fill('pub fn main()->int = 6 * 7')
  assert.match(await click('format'), /^Formatted/)
  assert.equal(await p.locator('#editor').inputValue(), 'pub fn main() -> int = 6 * 7\n')
  assert.match(await click('execute'), /42/)
  await p.setViewportSize({ width: 390, height: 844 })
  await snap('phone')
  assert.equal(await p.evaluate(() => document.body.scrollWidth), 390)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
