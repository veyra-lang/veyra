import { buildNetwork } from '../web/network/build.mjs'
import { fileURLToPath } from 'node:url'
import { common, file, url } from '../web/site/base.mjs'
import { tour } from '../web/site/tour.mjs'
import { landing } from '../web/site/landing.mjs'
import { chapters } from '../web/guide/catalog.mjs'
import { buildGuide } from '../web/guide/build.mjs'
import { buildLab } from '../web/lab/build.mjs'
import { buildCases } from '../web/case/build.mjs'
import { buildCharts } from '../web/benchmarks/build.mjs'
import { buildWorkshop } from '../web/workshop/build.mjs'
import { buildMotion } from './motion.mjs'
import { readdirSync, cpSync } from 'node:fs'
import { verifyExamples } from './doc-examples.mjs'
export async function site() {
  verifyExamples()
  cpSync('web/static', 'docs', {
    recursive: true,
    filter: path => !path.split(/[\\/]/).at(-1).startsWith('.'),
  })
  await common()
  await buildGuide()
  await landing(chapters.map(c => c[0]))
  tour()
  await buildNetwork()
  await buildLab()
  await buildCharts()
  await buildWorkshop()
  await buildMotion()
  buildCases()
  const paths = readdirSync('docs', { recursive: true })
    .filter(p => p.endsWith('.html'))
    .sort()
  file(
    'sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      paths
        .map(p => '<url><loc>' + url + p.replace(/index\.html$/, '') + '</loc></url>')
        .join('\n') +
      '\n</urlset>\n',
  )
  console.log('Built', paths.length, 'HTML pages')
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await site()
