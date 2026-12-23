import assert from 'node:assert/strict'
export async function auditDemo(p, meta, mobile) {
  const tap = selector => p.locator(selector).click()
  const shot = label =>
    p.screenshot({
      path: '.tmp/gallery/' + meta.id + '-' + label + (mobile ? '-mobile' : '') + '.png',
    })
  const tick = (frames = 1, dt = 1 / 60) =>
    p.evaluate(
      ({ frames, dt }) => {
        for (let i = 0; i < frames; i++) window.sample.draw(dt)
      },
      { frames, dt },
    )
  const read = k => p.evaluate(k => window.sample.app.e[k].value, k)
  const slider = (id, v) =>
    p.locator('#' + id).evaluate((el, n) => {
      el.value = n
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, v)
  const key = k => p.keyboard.press(k)
  const val = (field, index = 0) =>
    p.evaluate(([field, index]) => window.sample.app.a[field][index], [field, index])
  async function path(points) {
    const box = await p.locator('#canvas').boundingBox()
    for (const [[x, y], j] of points.map((a, i) => [a, i])) {
      await p.mouse.move(box.x + x * box.width, box.y + y * box.height)
      if (!j) await p.mouse.down()
    }
    await p.mouse.up()
    await tick()
  }
  async function download(id, suffix) {
    const [file] = await Promise.all([p.waitForEvent('download'), tap('#' + id)])
    assert.ok(file.suggestedFilename().endsWith(suffix))
    const { statSync } = await import('node:fs')
    const bytes = statSync(await file.path()).size
    assert.ok(bytes > 32)
    return bytes
  }
  switch (meta.id) {
    case 'rail': {
      await tap('#points0')
      assert.equal(await read('west'), 1)
      await tap('#dispatch')
      await tap('#brake')
      assert.equal(await read('rescue'), 1)
      await p.evaluate(() => {
        for (let i = 0; i < 925; i++) window.sample.scene.update(1 / 60)
      })
      await tick()
      assert.equal(await read('delivered'), 1)
      await shot('shift')
      return { first: true, points: await read('score') }
    }
    case 'deep': {
      await tap('#shoot')
      assert.equal(await read('found'), 1)
      await tap('#lamp')
      await p.evaluate(() => {
        for (let i = 0; i < 180; i++) window.sample.scene.update(1 / 60)
      })
      await tick()
      assert.ok((await read('dark')) > 0.9)
      await p.keyboard.down('ArrowLeft')
      await p.evaluate(() => {
        for (let i = 0; i < 48; i++) window.sample.scene.update(1 / 60)
      })
      await p.keyboard.up('ArrowLeft')
      await tick()
      await shot('night')
      return { photo: await download('contactsheet', '.png'), yaw: await read('yaw') }
    }
    case 'glass': {
      for (let j = 0; j < 7; j++) {
        await p.locator('#room').selectOption(String(j))
        assert.equal(await read('complete'), 0)
        const n = await read('perfect')
        for (let i = 0; i < n; i++) {
          await tap('#clue')
          await key('Space')
        }
        await tick()
        assert.equal(await read('complete'), 1)
        await tap('#undo')
        assert.equal(await read('complete'), 0)
      }
      return { levels: 7, hints: true, undo: true }
    }
    case 'frost': {
      await tap('#build2')
      assert.equal(await read('coins'), 60)
      await tap('#improve')
      assert.equal(await val('post.level'), 2)
      await tap('#wave')
      await p.locator('#fast').selectOption('4')
      await tick(29, 0.05)
      await shot('first')
      assert.ok((await read('caught')) > 0)
      return { wave: await read('wave'), caught: await read('caught') }
    }
    case 'radio': {
      const k = await p.evaluate(() => Array.from(window.sample.app.a['station.khz']))
      for (const f of k) {
        await slider('dial', f)
        await tick(8, 0.11)
      }
      assert.equal(await read('bearings'), 3)
      await shot('chart')
      const aim = await p.evaluate(() => {
        const { w, h, phone } = window.sample.app
        const scale = Math.min((w - 26) / (phone ? 500 : 1070), (h - 20) / (phone ? 1100 : 568))
        return [
          (w / 2 + ((phone ? -250 : 35) + 286) * scale) / w,
          (h / 2 + ((phone ? -10 : -284) + 206) * scale) / h,
        ]
      })
      await path([aim])
      assert.equal(await read('rescued'), 1)
      return { carriers: k, located: true }
    }
    case 'cards': {
      const bit = await val('legal'),
        move = 1 + Math.log2(bit & -bit)
      await key('Digit' + move)
      await key('Space')
      await tick()
      assert.ok((await read('roundNo')) > 1)
      await key('KeyZ')
      assert.equal(await read('roundNo'), 1)
      return { hand: bit, action: move, undo: true }
    }
    case 'runes': {
      await tap('#teach')
      await path(
        Array.from({ length: 50 }, (_, j) => [
          (mobile ? 0.5 : 0.714) + Math.cos(j * 0.124) * 0.081,
          (mobile ? 0.615 : 0.483) + Math.sin(j * 0.124) * 0.09,
        ]),
      )
      assert.equal(await read('edits'), 1)
      return { taught: true }
    }
    case 'echo': {
      const direction = mobile ? 'ArrowUp' : 'KeyD'
      await p.keyboard.down(direction)
      await tick(12, 0.034)
      await p.keyboard.up(direction)
      assert.ok((await val('actor.x')) > 53)
      assert.ok((await read('tick')) > 10)
      await tap('#cut')
      assert.equal(await read('take'), 1)
      await tap('#undo')
      assert.equal(await read('take'), 0)
      return { recorded: true, undo: true }
    }
    case 'silk': {
      await p.keyboard.down('Space')
      await tick(11, 0.037)
      assert.ok((await read('catches')) >= 1)
      await p.keyboard.up('Space')
      await tick()
      assert.equal(await read('attached'), -1)
      await tap('#watch')
      await tick(21, 0.03)
      return { distance: await read('x') }
    }
    case 'ink': {
      const n = await read('strokes')
      await slider('pitch', 9)
      await tick()
      assert.notEqual(await read('strokes'), n)
      await p.locator('#pen').selectOption('2')
      return { sample: n, svg: await download('svg', '.svg') }
    }
    case 'routes': {
      assert.equal(await read('served'), 9)
      await tap('#bridge1')
      await tick()
      assert.equal(await read('served'), 8)
      await tap('#bridge0')
      await tap('#bridge2')
      await tick()
      assert.equal(await read('served'), 4)
      await p.locator('#fleet').selectOption('1')
      await tick()
      assert.ok((await read('served')) <= 4)
      return { all: 9, centreClosed: 8, allClosed: 4, csv: await download('export', '.csv') }
    }
    case 'sound': {
      assert.ok((await read('difference')) > 28)
      await slider('hz', 50)
      assert.equal(await read('hz'), 50)
      await slider('hz', 60)
      const size = await download('save', '.wav')
      assert.equal(size, 8 * 24000 * 2 + 44)
      return { db: await read('difference'), bytes: size }
    }
    case 'stack': {
      const after = await read('rms')
      await slider('frames', 1)
      const before = await read('rms')
      assert.ok(after < before * 0.5)
      await slider('frames', 8)
      await tap('#align')
      assert.ok((await read('rms')) > after)
      await tap('#align')
      return { before, after, png: await download('save', '.png') }
    }
    case 'attention': {
      assert.equal(await val('weights', 7), 0)
      await p.locator('#mask').selectOption('0')
      assert.ok((await val('weights', 7)) > 0)
      const before = await val('output', 18)
      await p.locator('#token').selectOption('1')
      assert.notEqual(await val('output', 18), before)
      return { causal: true, edited: true, csv: await download('save', '.csv') }
    }
    case 'draw': {
      await tap('#blank')
      await path(
        Array.from({ length: 75 }, (_, i) => [
          0.29 + Math.cos(i * 0.085) * 0.095,
          (mobile ? 0.25 : 0.45) + Math.sin(i * 0.085) * 0.083,
        ]),
      )
      const item = await p.evaluate(() => window.sample.scene.items[0]?.k)
      assert.equal(item, 0)
      await tap('#shape1')
      assert.equal(await read('corrections'), 1)
      const svg = await download('export', '.svg')
      return { circle: item, correct: true, svg, weights: await download('weights', '.vyn') }
    }
    case 'loom': {
      await p.locator('#pattern').selectOption('4')
      assert.equal(await read('longest'), 1)
      await tap('#mirror')
      await tap('#invert')
      await tap('#undo')
      await p.locator('#pattern').selectOption('5')
      assert.ok((await read('broken')) > 0)
      return { float: await read('longest'), csv: await download('csv', '.csv') }
    }
    case 'rows': {
      const n = await read('rows')
      assert.equal(n, 1048576)
      const chooser = p.waitForEvent('filechooser')
      await tap('#open')
      await (
        await chooser
      ).setFiles({
        name: 'events.csv',
        mimeType: 'text/csv',
        buffer: Buffer.from('x,y,name\n3.5,1,Pat\n8.5,2,"A, B"\n6,4,Li\n'),
      })
      await p.waitForFunction(() => window.sample.app.e.rows.value === 3)
      assert.equal(await read('selected'), 3)
      return { sample: n, file: 3, bytes: await download('export', '.csv') }
    }
    case 'wind': {
      const first = await read('frame')
      await tap('#body1')
      await slider('speed', 0.089)
      await tick(8, 0.04)
      assert.ok((await read('frame')) > 0)
      assert.equal(await read('repairs'), 0)
      return { first, wing: await read('frame'), png: await download('save', '.png') }
    }
    case 'loop': {
      await p.locator('#pattern').selectOption('2')
      await slider('tempo', 125)
      assert.equal(await read('bpm'), 125)
      const size = await download('export', '.wav')
      assert.equal(2 * (await read('frames')) + 44, size)
      return { bytes: size }
    }
    case 'orbit': {
      await slider('force', 1.25)
      assert.equal(await read('gravity'), 1.25)
      await tick(4)
      return { time: await read('time'), png: await download('save', '.png') }
    }

    case 'link': {
      await tap('#connect')
      await p.waitForFunction(() => !document.getElementById('connect').disabled)
      const active = await p.evaluate(() => window.sample.scene.active)
      if (!active) {
        assert.equal(await p.locator('#transport').inputValue(), 'tab')
        await tap('#connect')
        await p.waitForFunction(() => window.sample.scene.active)
      }
      for (let j = 0; j < 20; j++) {
        await tick(1, 0.04)
        await p.waitForTimeout(8)
      }
      await p.waitForFunction(() => window.sample.app.e.arrived.value > 10)
      const n = await read('arrived')
      if (active) await p.locator('#policy').selectOption('0')
      await p.waitForFunction(() => window.sample.scene.active)
      for (let j = 0; j < 20; j++) {
        await tick(1, 0.04)
        await p.waitForTimeout(8)
      }
      await p.waitForFunction(() => window.sample.app.e.arrived.value > 10)
      const m = await read('arrived')
      if (p.url().startsWith('http')) {
        await tap('#probe')
        await p.waitForFunction(() =>
          document.querySelector('#message').textContent.includes('#41'),
        )
      }
      await shot('connected')
      await tap('#connect')
      return active
        ? { webrtc: true, reliable: n, datagram: m }
        : {
            webrtc: false,
            inTab: m,
            reason: await p.locator('#canvas').getAttribute('data-transport-error'),
          }
    }
    case 'islands': {
      await tap('#adventure')
      await tick(4)
      await shot('play')
      assert.equal(await read('awake'), 0)
      if (mobile) await tap('#place')
      else await p.keyboard.press('KeyB')
      await tick(2)
      assert.equal(await read('awake'), 1)
      await tap('#book')
      await shot('pack')
      await tap('#recipe-0')
      assert.equal(await read('recipes'), 1)
      await tap('#exitBook')
      await tap('#map')
      await shot('map')
      await tap('#exitBook')
      await tap('#stow')
      await tap('#leave')
      await tap('#continueGame')
      await tick()
      assert.equal(await read('awake'), 1)
      assert.equal(await read('recipes'), 1)
      await tap('#stow')
      await tap('#leave')
      await tap('#creative')
      await tick()
      assert.equal(await read('creative'), 1)
      return { craft: true, resume: true, beacon: true }
    }
    default:
      return null
  }
}
