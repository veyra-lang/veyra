import {chromium,webkit} from 'playwright-core'
import {writeFileSync as write,readFileSync as read} from 'node:fs'
import {cpus,arch,platform,release} from 'node:os'
import {bundle} from '../../tools/build.mjs'
import assert from 'node:assert/strict'

const source=await bundle('bench/dom/client.mjs',{'process.env.NODE_ENV':'"production"'})
const quick=process.argv.includes('--quick')
const sizes=quick?[120]:[120,1200],rounds=quick?3:21,frames=quick?0:21
const report={when:new Date().toISOString(),cpu:cpus()[0]?.model,os:[platform(),arch(),release()].join(' '),
  react:JSON.parse(read('node_modules/react-dom/package.json')).version,rounds,frames,unit:'ms',
  definitions:'commit = root creation (mount only), element creation, reconciliation and synchronous DOM commit. ms = commit plus forced layout. moves = existing list items added again in a separate observed run. nextFrame = [ms, time until next requestAnimationFrame] on right rotations, no paint guarantee.',
  engines:[]}
const median=values=>values.slice().sort((a,b)=>a-b)[values.length>>1]
for(const type of [chromium,webkit]){
  const browser=await type.launch({headless:true})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:800}})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.setContent('<!doctype html><meta charset="utf-8"><style>body,ul,li{margin:0;padding:0;list-style:none}ul{contain:layout style}li{font:14px/20px sans-serif}</style><body></body>')
    await page.addScriptTag({content:source})
    const tests=[]
    for(const size of sizes){
      const test=await page.evaluate(args=>window.run(...args),[size,rounds,size===sizes.at(-1)?frames:0])
      tests.push(test)
      console.log(type.name(),size,'rows / Veyra, React DOM, TypeScript (ms / moves)')
      for(const row of test.results){
        for(const v of Object.values(row.versions))assert.equal(v.ms.length,rounds)
        assert.equal(row.versions.Veyra.moves,row.versions.TypeScript.moves)
        console.log(row.name,...Object.values(row.versions).map(s=>median(s.ms).toFixed(2)+'/'+s.moves))
      }
      if(frames&&size===sizes.at(-1))console.log('Frame callback',Object.values(test.nextFrame).map(a=>median(a.map(r=>r[1]))))
      assert.deepEqual(errors,[])
    }
    report.engines.push({name:type.name(),version:browser.version(),tests})
  }finally{await browser.close()}
}
if(!quick)write('results/dom.json',JSON.stringify(report,null,2)+'\n')
