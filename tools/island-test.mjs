import { chromium, webkit } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const engine = process.argv.includes('--webkit') ? webkit : chromium
const root = process.argv.find(s => s.startsWith('http')) || 'http://127.0.0.1:4173/'
const browser = await engine.launch({ headless: true })
const issues = []
mkdirSync('.tmp/site', { recursive: true })
try {
  for (const [w, h] of [
    [1440, 938],
    [970, 820],
    [390, 844],
    [320, 670],
  ]) {
    const touch = w < 500
    const p = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: touch ? 'reduce' : 'no-preference',
    })
    p.setDefaultTimeout(7500)
    p.on('pageerror', msg => issues.push(msg.message))
    const shot = label =>
      p.screenshot({ path: '.tmp/site/' + engine.name() + '-land-' + w + '-' + label + '.png' })
    await p.goto(root)
    await p.evaluate(() => document.fonts.ready)
    const land = p.locator('#wind')
    const count = async () =>
      parseInt((await p.locator('#blocks').textContent()).replaceAll(',', ''))
    await land.waitFor()
    await p.waitForTimeout(140)
    await shot('initial')
    assert.equal(await count(), 11215)
    await land.scrollIntoViewIfNeeded()
    let box = await land.boundingBox()
    const point = (x, y) => [box.x + (x * box.width) / 780, box.y + (y * box.height) / 550]
    const press = async ([x, y]) => (touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y))
    const cursor = () => land.evaluate(n => getComputedStyle(n).cursor)
    await p.mouse.move(...point(22, 25))
    assert.equal(await cursor(), 'default')
    let target
    for (const [x, y] of [
      [337, 226],
      [339, 217],
      [318, 208],
      [299, 202],
      [475, 242],
      [494, 255],
      [262, 205],
    ]) {
      const xy = point(x, y)
      await p.mouse.move(...xy)
      if ((await cursor()) === 'pointer' && Number(await land.getAttribute('data-pick')) > 0) {
        target = xy
        break
      }
    }
    assert.ok(target, 'No editable tile')
    await shot('focus')
    await press(target)
    assert.equal(await count(), 11216)
    await p.locator('#land-undo').click()
    assert.equal(await count(), 11215)
    const offset = box.y
    box = await land.boundingBox()
    target[1] += box.y - offset
    const before = await land.getAttribute('data-turn')
    await p.mouse.move(...target)
    await p.mouse.down()
    await p.mouse.move(target[0] + box.width * 0.22, target[1] + 4, { steps: 7 })
    await p.mouse.up()
    await p.waitForTimeout(170)
    assert.notEqual(await land.getAttribute('data-turn'), before)
    assert.equal(await count(), 11215)
    await shot('turn')
    await p.locator('[data-sculpt="2"]').click()
    await land.press('ArrowDown')
    await land.press('Enter')
    assert.equal(await p.locator('#land-undo').isEnabled(), true)
    await land.press('z')
    assert.equal(await p.locator('#land-undo').isEnabled(), false)
    await p.locator('#grow').click()
    assert.notEqual(await count(), 11215)
    assert.ok(await p.evaluate(() => document.body.scrollWidth <= innerWidth))
    console.log(w, h, 'edited, turned and undone')
    await p.close()
  }
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
