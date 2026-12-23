import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { mkdirSync } from 'node:fs'

const url = new URL('tour/index.html', process.argv[2] || 'http://127.0.0.1:42173/')
mkdirSync('.tmp/tour', { recursive: true })
for (const type of [chromium, webkit]) {
  const browser = await type.launch({ headless: true })
  const errors = []
  try {
    for (const width of [1440, 390]) {
      const p = await browser.newPage({
        viewport: { width, height: width > 500 ? 960 : 840 },
        isMobile: width < 500,
      })
      const large = []
      p.on('request', req => {
        if (req.url().endsWith('veyra.mp4')) large.push(req.url())
      })
      p.on('pageerror', e => errors.push(e.message))
      p.setDefaultTimeout(16000)
      await p.goto(url.href)
      assert.equal(await p.locator('video').getAttribute('preload'), 'none')
      const loaded = large.length
      await p.screenshot({ path: '.tmp/tour/' + type.name() + width + '.png' })
      assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      const video = p.locator('#reel')
      if (await video.evaluate(v => !!v.canPlayType('video/mp4; codecs="avc1.640028"'))) {
        await p.locator('[data-seek="16.7"]').click()
        await p.waitForFunction(() => document.querySelector('video').currentTime > 16.8)
        const state = await video.evaluate(v => {
          v.pause()
          return [v.videoWidth, v.videoHeight, v.duration, v.currentTime, v.muted]
        })
        assert.equal(state[0], 1600)
        assert.equal(state[1], 900)
        assert.ok(Math.abs(state[2] - 30) < 0.2 && state[3] < 20.7 && state[4])
        await p.locator('[data-seek="4"]').click()
        await p.waitForFunction(() => {
          const t = document.querySelector('video').currentTime
          return t >= 4 && t < 7
        })
        console.log(type.name(), width, 'initial requests', loaded, 'decoded and sought', state)
      } else console.log(type.name(), width, 'H.264 unavailable in this player')
      await p.close()
    }
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
