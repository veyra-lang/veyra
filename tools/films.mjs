import { Resvg } from '@resvg/resvg-js'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, writeFileSync as write } from 'node:fs'
import { program } from './brand.mjs'
import { motion, cuts } from '../brand/motion.mjs'

const k = motion(program),
  folder = 'web/static/mark/'
mkdirSync(folder, { recursive: true })
const frame = (i, t) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="400" viewBox="-360 -200 720 400" overflow="hidden">${k.frame(i, t)}</svg>`
const paint = (data, width) => new Resvg(data, { fitTo: { mode: 'width', value: width } }).render()
if (process.argv.includes('--sheet')) {
  let cells = ''
  for (let i = 0; i < 10; i++)
    for (const [j, t] of [0.16, 0.32, 0.49, 0.665, 0.925].entries())
      cells += `<g transform="translate(${720 * j} ${i * 400})">${frame(i, t)}</g>`
  write(
    '.tmp/cuts.png',
    paint(
      `<svg xmlns="http://www.w3.org/2000/svg" width="3600" height="4000">${cells}</svg>`,
      1485,
    ).asPng(),
  )
} else {
  const args = process.argv.slice(2)
  const ids = cuts.map((_, i) => i).filter(i => !args.length || args.includes('' + (i + 1)))
  async function film(i) {
    const [label, duration] = cuts[i]
    const path = folder + label.toLowerCase().replaceAll(' ', '-') + '.mp4'
    const proc = spawn(
      process.env.FFMPEG || 'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgba',
        '-s',
        '1944x1080',
        '-r',
        '60',
        '-i',
        '-',
        '-an',
        '-vf',
        'crop=1920:1080',
        '-c:v',
        'libx264',
        '-threads',
        '3',
        '-preset',
        'fast',
        '-crf',
        '14',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        path,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const done = once(proc, 'close')
    let last
    for (let n = 0; n < Math.ceil(duration * 0.06) + 38; n++) {
      const t = Math.min(1, (n * 1000) / (60 * duration))
      last ??= paint(frame(i, t), 1944).pixels
      if (!proc.stdin.write(last)) await once(proc.stdin, 'drain')
      if (t < 1) last = undefined
    }
    proc.stdin.end()
    if ((await done)[0]) throw Error(path)
    console.log(path, duration)
  }
  for (const i of ids) await film(i)
}
