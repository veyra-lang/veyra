// Real in-engine frames captured with a fixed simulation step. This is a
// visual tour of the demos. Recording speed is not frame-rate evidence.
import { chromium } from 'playwright-core'
import {
  readFileSync as read,
  writeFileSync as write,
  mkdirSync as mkdir,
  copyFileSync as copy,
} from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { Resvg } from '@resvg/resvg-js'
import { program } from './brand.mjs'
import { cuts, motion } from '../brand/motion.mjs'

const ffmpeg = process.env.FFMPEG || 'ffmpeg'
const root = pathToFileURL(resolve('docs')).href + '/'
const fps = 30
const scenes = [
  ['play', 120, 'Skyline Rush', '20,832 demonstrations. A 244-byte pilot.'],
  ['rail', 90, 'Last Train Home', 'Lock the points until the last carriage clears.'],
  ['silk', 105, 'Red Thread', 'Rope physics with four seconds of rewind.'],
  ['wind', 90, 'Wind Works', '6,800 tracers on a 432 × 216 fluid grid.'],
  ['runes', 96, 'Runeweaver', 'Draw a glyph. Retrain the model locally.'],
  ['islands', 120, 'Skyloam', '2,048,000 cells. Rebuild only dirty chunks.'],
  ['deep', 99, 'Below the Blue', 'Track nine jellyfish in three dimensions.'],
  ['orbit', 120, 'Tidal Arms', 'One update rule for 131,072 stellar tracers.'],
]
const browser = await chromium.launch(
  process.platform === 'darwin'
    ? { headless: true, channel: 'chromium', args: ['--use-angle=metal'] }
    : { headless: true },
)
const fonts = ['manrope-latin-800', 'ibm-plex-mono-latin-500'].map(name =>
  read('docs/assets/' + name + '-normal.woff2').toString('base64'),
)
const out = resolve('.tmp/reel')
mkdir(out, { recursive: true })
const args = process.argv.slice(2),
  test = args.includes('--test')
const ids = args.filter(s => !s.startsWith('--'))
const file = id => out + '/' + id + '.mp4'
function encoder(id, type = 'jpeg') {
  const fmt =
    type === 'jpeg'
      ? ['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps)]
      : ['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', '1944x1080', '-r', String(fps)]
  const p = spawn(
    ffmpeg,
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      ...fmt,
      '-i',
      '-',
      '-an',
      '-vf',
      'crop=1920:1080,setsar=1,scale=out_color_matrix=bt709',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-threads',
      '4',
      '-preset',
      'fast',
      '-crf',
      '16',
      '-profile:v',
      'high',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      file(id),
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] },
  )
  const done = once(p, 'close')
  return {
    async frame(data) {
      if (!p.stdin.write(data)) await once(p.stdin, 'drain')
    },
    async close() {
      p.stdin.end()
      assert.equal((await done)[0], 0)
    },
  }
}
async function clip([id, duration, title, pitch], index) {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 936 },
    deviceScaleFactor: 1,
    locale: 'en-US',
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.setDefaultTimeout(18000)
  page.on('pageerror', e => errors.push(e.message))
  await page.goto(root + (id === 'play' ? 'play' : 'd/' + id) + '/index.html?capture=1&lang=en')
  await page.waitForFunction(() => window.demo || window.sample)
  if (id === 'play') {
    await page.click('#ai')
    await page.click('#teach')
    await page.waitForFunction(() => !document.getElementById('teach').disabled)
    await page.click('#deploy')
  }
  await page.evaluate(
    async ({ fonts, id, index, pitch, title, duration }) => {
      const font = async (family, data) => {
        const face = new FontFace(family, 'url(data:font/woff2;base64,' + data + ')')
        document.fonts.add(await face.load())
      }
      await Promise.all([font('Book', fonts[0]), font('Technical', fonts[1])])
      const surface = document.createElement('canvas'),
        c = surface.getContext('2d', { alpha: false })
      surface.width = 1920
      surface.height = 1080
      const base = window.sample || window.demo,
        { draw, scene, app } = base
      const main = id === 'play'
      const viewport = document.getElementById(main ? 'flight' : 'canvas')
      if (!main) {
        document.getElementById('area').style.cssText =
          'position:fixed;inset:0!important;width:100vw!important;height:100vh!important;max-width:none;transform:none'
        base.resize()
      }
      const click = name => document.getElementById(name).click()
      if (main) for (let n = 0; n < 11; n++) base.advance(0.1)
      if (id === 'wind') for (let n = 0; n < 24; n++) draw(1 / 60)
      if (id === 'rail') {
        click('routeA')
        click('dispatch')
        for (let n = 0; n < 330; n++) scene.update(1 / 60)
      }
      if (id === 'silk') {
        click('watch')
        for (let n = 0; n < 30; n++) scene.update(1 / 60)
      }
      if (id === 'deep') {
        for (let n = 0; n < 55; n++) scene.update(1 / 60)
      }
      if (id === 'orbit') {
        for (let n = 0; n < 58; n++) scene.update(1 / 30)
        scene.press({ x: 0, y: 0 })
      }
      if (id === 'runes') click('teach')
      const unit = t => {
        t = Math.min(1, Math.max(0, t))
        return t * t * (3 - 2 * t)
      }
      const number = String(index + 1).padStart(2, '0')
      const accent = '#ff5427'
      function footer(n) {
        c.save()
        c.fillStyle = '#f8f6ef'
        c.fillRect(0, 936, 1920, 144)
        c.fillStyle = accent
        c.fillRect(0, 936, (1920 * (index + n / duration)) / 8, 5)
        const u = unit(n / 8)
        c.translate(0, 11 * (1 - u))
        c.fillStyle = '#171915'
        c.font = '27px Technical'
        c.fillText(number, 63, 1019)
        c.fillStyle = accent
        c.beginPath()
        c.arc(138, 1009, 6, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = '#171915'
        c.font = '46px Book'
        c.fillText(title, 173, 1026)
        const x = 670
        c.fillStyle = '#42483e'
        c.font = '31px Book'
        c.fillText(pitch, x, 1021)
        c.translate(1662, 1009)
        c.fillStyle = '#171915'
        c.save()
        c.scale(1.38, 1.38)
        for (let j = 0; j < 3; j++) {
          c.beginPath()
          c.moveTo(-5, -5)
          c.quadraticCurveTo(-4, -20, 14, -21)
          c.lineTo(7, -5)
          c.closePath()
          c.fill()
          c.rotate((2 * Math.PI) / 3)
        }
        c.restore()
        c.font = '32px Book'
        c.letterSpacing = '3px'
        c.fillText('VEYRA', 50, 12)
        c.restore()
      }
      window.capture = (n, copy = true) => {
        const phase = n / duration
        if (main) base.advance(1 / 30)
        else if (id === 'islands') {
          const t = 2.2 + phase * 7.7
          const view = scene.view
          view.draw(t, 'title')
          const theta = 0.79 - phase * 0.88,
            r = 34 - 8 * phase
          view.camera.position.set(
            80 + Math.sin(theta) * r,
            48.6 - 5 * phase,
            74 + Math.cos(theta) * r,
          )
          view.camera.lookAt(76, 38, 76)
          view.renderer.render(view.scene, view.camera)
        } else {
          if (id === 'deep') {
            app.e.lens(1.03 + unit(phase) * 0.72)
            app.e.aim(0.001 * Math.cos(phase * Math.PI), 0)
          }
          if (id === 'rail') {
            if (n === 14) click('routeA')
            if (n === 32) click('routeB')
            scene.update(1 / 30)
          }
          if (id === 'orbit') {
            scene.move({ x: phase * 123, y: Math.sin(phase * Math.PI) * 42 })
            if (n % 2 === 0) scene.wheel({}, -6)
          }
          if (id === 'silk') {
            if (n === 47) app.keys.add('KeyR')
            if (n === 59) app.keys.delete('KeyR')
          }
          if (id === 'runes') {
            const { x, y, r } = scene.ring
            const a = Math.PI * 2 * unit((n - 10) / 54)
            const p = { x: x + Math.cos(a) * r * 0.58, y: y + Math.sin(a) * r * 0.58 }
            if (n === 10) scene.press(p)
            else if (n > 10 && n <= 64) scene.move(p)
            else if (n === 65) scene.release(p)
          }
          if (id === 'wind') draw(1 / 60)
          draw(id === 'wind' ? 1 / 60 : 1 / 30)
        }
        if (!copy) return
        c.drawImage(viewport, 0, 0, 1920, 936)
        footer(n)
        let zoom
        if (window.__veyraPreview) {
          zoom = document.createElement('canvas')
          zoom.width = 640
          zoom.height = 360
          zoom.getContext('2d').drawImage(surface, 0, 0, 640, 360)
        }
        return (window.__veyraPreview ? zoom : surface).toDataURL('image/jpeg', 0.965).split(',')[1]
      }
    },
    { fonts, id, index, pitch, title, duration },
  )
  const target = test ? null : encoder(id)
  if (test) await page.evaluate(() => (window.__veyraPreview = true))
  try {
    for (let i = 0; i < duration; i++) {
      const preview = i === Math.floor(duration * 0.54)
      const data = await page.evaluate(
        ([i, copy]) => window.capture(i, copy),
        [i, !test || preview],
      )
      if (preview)
        write(out + '/' + id + (test ? '-proof' : '-frame') + '.jpg', Buffer.from(data, 'base64'))
      if (!test) await target.frame(Buffer.from(data, 'base64'))
      if (test && preview) break
    }
    const status = await page.evaluate(
      () =>
        window.demo?.sim.state.hits ?? [
          window.sample.app.px,
          window.sample.app.py,
          window.sample.app.e.edits?.value || 0,
        ],
    )
    console.log(id, duration, status, errors)
    assert.deepEqual(errors, [])
  } finally {
    if (target) await target.close()
    await page.close()
  }
}
try {
  for (const [index, s] of scenes.entries())
    if (!ids.length || ids.includes(s[0])) await clip(s, index)
} finally {
  await browser.close()
}
if (!test && (!ids.length || ids.includes('end'))) {
  const module = motion(program),
    film = encoder('end', 'raw')
  for (let n = 0; n < 60; n++) {
    const t = Math.min(1, ((n + 1) * 1000) / (fps * cuts[9][1]))
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1944" height="1080" viewBox="-360 -200 720 400">${module.frame(9, t)}</svg>`
    await film.frame(new Resvg(svg).render().pixels)
  }
  await film.close()
}
if (!test && (!ids.length || args.includes('--join'))) {
  const list = [...scenes.map(s => s[0]), 'end'].map(key => "file '" + key + ".mp4'").join('\n')
  write(out + '/list.txt', list + '\n')
  execFileSync(
    ffmpeg,
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'concat',
      '-safe',
      '1',
      '-i',
      'list.txt',
      '-c',
      'copy',
      '-movflags',
      '+faststart',
      'veyra.mp4',
    ],
    { cwd: out, stdio: 'inherit' },
  )
  mkdir('web/static/tour', { recursive: true })
  mkdir('dist/press', { recursive: true })
  copy(out + '/play-frame.jpg', 'web/static/tour/poster.jpg')
  copy(out + '/veyra.mp4', 'dist/press/veyra-master.mp4')
  execFileSync(
    ffmpeg,
    [
      '-loglevel',
      'error',
      '-y',
      '-i',
      out + '/veyra.mp4',
      '-an',
      '-vf',
      'scale=1600:900:flags=lanczos',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-threads',
      '5',
      '-crf',
      '21',
      '-pix_fmt',
      'yuv420p',
      '-g',
      '60',
      '-movflags',
      '+faststart',
      'web/static/tour/veyra.mp4',
    ],
    { stdio: 'inherit' },
  )
  console.log('Finished', 'web/static/tour/veyra.mp4')
}
