import { chromium, webkit } from 'playwright-core'
import { mkdirSync, readFileSync as read } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { compile, instantiate } from '../src/index.mjs'

const root = process.argv[2] || 'http://127.0.0.1:42173/'
mkdirSync('.tmp/terms', { recursive: true })
for (const type of [chromium, webkit]) {
  const browser = await type.launch({ headless: true })
  const errors = []
  try {
    for (const width of [1440, 390, 320]) {
      const mobile = width < 600,
        tag = type.name() + '-' + width
      const page = await browser.newPage({
        viewport: { width, height: mobile ? 840 : 945 },
        isMobile: mobile,
        hasTouch: mobile,
      })
      page.setDefaultTimeout(7500)
      page.on('pageerror', err => errors.push(err.message))
      const pop = page.locator('#term-help')
      const shot = id => page.screenshot({ path: '.tmp/terms/' + tag + '-' + id + '.png' })
      await page.goto(root + 'guide/learning.html')
      const program = page.locator('.listing').first()
      const original = await program.locator('pre').first().textContent()
      const show = async (word, check) => {
        const token = page.locator('[data-v="' + word + '"]').first()
        await token.scrollIntoViewIfNeeded()
        if (mobile) await token.tap()
        else await token.hover()
        await pop.waitFor()
        await page.waitForFunction(
          text => document.getElementById('term-help')?.textContent.includes(text),
          check,
        )
        const box = await pop.boundingBox()
        assert.ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 0.5, JSON.stringify(box))
      }
      await show('net', 'trainable parameters')
      await shot('net')
      await page.keyboard.press('Escape')
      await show('net.train', 'optimizer.step()')
      await shot('train')
      assert.equal(await program.locator('pre').first().textContent(), original)
      await page.keyboard.press('Escape')
      await program.locator('pre').first().focus()
      await page.keyboard.press('Enter')
      await pop.waitFor()
      assert.equal(await pop.locator('b').textContent(), 'net')
      await page.keyboard.press('ArrowRight')
      assert.equal(await pop.locator('b').textContent(), 'Dial')
      await page.keyboard.press('Escape')
      await page.goto(root + 'guide/games.html')
      await program.locator('.run-program').click()
      await page.waitForFunction(() =>
        document.querySelector('.listing output').textContent.startsWith('Returned'),
      )
      assert.match(await program.locator('output').textContent(), /Returned · 10\.767/)
      await shot('run')
      if (width === 1440) {
        const [file] = await Promise.all([
          page.waitForEvent('download'),
          program.locator('.compiled-file').click(),
        ])
        assert.equal(file.suggestedFilename(), 'motion.wasm')
        const binary = read(await file.path())
        assert.equal(instantiate(binary).call('main'), 10.767119407653809)
        assert.deepEqual(
          binary,
          Buffer.from(
            compile([
              {
                name: 'motion.vey',
                source: (await program.locator('pre').first().textContent()) + '\n',
              },
            ]).bytes,
          ),
        )
        await page.goto(root + 'lab/index.html#collections')
        await page.waitForFunction(() => document.querySelector('#syntax [data-v="ring"]'))
        const ring = page.locator('#syntax [data-v="ring"]').first(),
          point = await ring.boundingBox()
        await page.mouse.move(point.x + 9, point.y + 9)
        await pop.waitFor()
        assert.match(await pop.textContent(), /oldest slot/)
        await page.keyboard.press('Escape')
        await page.locator('#editor').focus()
        await page
          .locator('#editor')
          .evaluate(el =>
            el.setSelectionRange(el.value.indexOf('tryPush'), el.value.indexOf('tryPush')),
          )
        await page.keyboard.press('F1')
        await pop.waitFor()
        assert.match(await pop.textContent(), /tryPush/)
        await page.keyboard.press('Escape')
      }
      await page.goto(root + 'd/echo/index.html?lang=en')
      await page.click('#code')
      await show('const', 'compile time')
      assert.equal(await page.locator('dialog[open] #term-help').count(), 1)
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('dialog[open]').count(), 1)
      await page.close()
      console.log(tag, 'hover, pin, keys, source, output and gallery passed')
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
