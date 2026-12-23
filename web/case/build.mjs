import {page,html,code,number,size,repo,file} from '../site/base.mjs'
import {text} from '../../tools/build.mjs'
import {catalog} from '../../gallery/catalog.mjs'
import {studies} from '../../gallery/studies.mjs'
import {fileURLToPath} from 'node:url'

const styles=`.case{padding:42px 0 75px}.trail{display:flex;align-items:center;justify-content:space-between;font-size:14px;gap:12px;margin-bottom:37px}.case .top{display:grid;grid-template-columns:42% 56%;gap:2%;align-items:center;margin-bottom:52px}.case .top img{width:100%;height:auto;border-radius:4px}.case .top h1{font-size:clamp(48px,5vw,81px)}.case .intro{max-width:38ch}.case .top .row{margin-top:22px;gap:23px}
.case .numbers{display:grid;grid-template-columns:repeat(4,1fr);margin:38px 0;border-block:1px solid var(--hair);padding:24px 0;gap:23px}
.numbers b{font:500 clamp(20px,2.2vw,34px)/1.2 var(--mono);display:block}.numbers small{font-size:14px;color:var(--sub)}
.case .body{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:8%}
.case h2{font-size:clamp(27px,2.2vw,35px);margin:30px 0 14px}
.case .body p{margin:0 0 17px;line-height:1.75;max-width:66ch}
.case aside h2{font-size:26px}.bar{height:13px;margin:6px 0 20px;background:#d6d7cd}
.bar i{display:block;background:var(--col);height:100%}
.case .spread{display:flex;align-items:center;justify-content:space-between;font-size:14px}
.case .source{margin-top:36px;border-top:1px solid var(--hair)}
.case summary{font-weight:800;padding:11px 0}.case pre{max-height:58vh}
.case .next{margin-top:50px;border-top:1px solid var(--hair);padding-top:27px}
@media(max-width:850px){.case .top{grid-template-columns:1fr;gap:35px;margin-bottom:15px}.case .top .intro{max-width:55ch}.case .numbers{grid-template-columns:1fr 1fr}.case .body{grid-template-columns:1fr;gap:16px}.case{padding-top:24px}.trail{margin-bottom:26px}.case .top .row{gap:16px}.case .next{flex-wrap:wrap;gap:18px}}
`
export function buildCases(){
  const all=JSON.parse(text('results/proof.json'))
  file('case/evidence.json',JSON.stringify(all))
  for(const [i,meta] of catalog.entries()){
    const s=all[meta.id],m=all._meta,[entry,design,alternative,experiment,limit]=studies[meta.id]
    const next=catalog[(i+1)%catalog.length]
    const rows=[['Default',s.optimized,'#247254'],['Scalar, optimiser off',s.scalar,'#808579']]
    const value=typeof s.value==='number'?number(+s.value.toPrecision(6)):s.value
    const source=s.paths.map(p=>`<details><summary>${html(p)}</summary>${code(text(p),'Veyra','<a href="'+repo+'/blob/main/'+p+'">GitHub ↗</a>')}</details>`).join('')
    const body=`<article class="frame case">
      <div class="trail"><a href="../index.html#gallery">← Demos</a><span class="eyebrow sub">${meta.genre} / ${String(i+1).padStart(2,'0')}</span></div>
      <section class="top"><div><h1>${meta.name}</h1><p class="intro">${meta.pitch}</p><div class="row"><a class="btn" href="../${meta.url}index.html">${meta.game?'Play':'Open'} ${meta.name} ↗</a><a href="#source" class="text-link">Source ↓</a></div></div>
      <a href="../${meta.url}index.html" aria-label="Launch ${meta.name}"><img width="1120" height="630" alt="${meta.name} in a browser" src="../assets/${meta.id}.jpg"></a></section>
      <div class="numbers">${[[number(s.lines),'Veyra code lines'],[number(s.bytes)+' B','Wasm with metadata'],[size(s.footprint.payload),'Declared array data'],[size(s.memory),'Fixed linear memory']].map(([n,k])=>`<div><b>${n}</b><small>${k}</small></div>`).join('')}</div>
      <div class="body">
        <section><h2>${entry}</h2><p>${design}</p><h2>What to try</h2><p>${experiment}</p>
          ${meta.id==='link'?'<p><a href="../network/index.html">Try client prediction and rollback →</a></p>':''}<h2>When to choose it</h2><p>${alternative}</p><h2>Limits</h2><p>${limit}</p>
        </section>
        <aside><h2>One measured operation</h2><p>${s.work}. The result was <strong>${value} ${s.unit}</strong>.</p>
          ${rows.map(([title,n,color])=>`<div class="spread"><span>${title}</span><b>${n>=1000?(n/1000).toFixed(2)+' ms':n.toFixed(3)+' µs'}</b></div><div class="bar"><i style="--col:${color};width:${100*n/Math.max(s.optimized,s.scalar)}%"></i></div>`).join('')}
          <p class="sub small">Median of ${m.rounds} rounds with ${number(s.batch)} call${s.batch===1?'':'s'} per timed batch on ${m.cpu}, Node ${m.node}. Both versions use WebAssembly. Outputs, globals and linear memory matched. Graphics, compilation and file I/O are excluded.</p>
          <p class="sub small">${s.footprint.pages} linear memory pages include ${number(s.footprint.alignment)} bytes of alignment and ${number(s.footprint.unused)} unused bytes. The browser, renderer and runtime have other costs. Line counts exclude blank lines and standalone comments.</p>
          <div class="row"><a class="text-link" href="evidence.json" download>Raw samples ↓</a><a class="text-link" href="${repo}/blob/main/tools/lib/demo-work.mjs">Workloads ↗</a></div>
        </aside>
      </div>
      <section id="source" class="source"><h2>Read the program</h2>${source}</section>
      <div class="next spread"><a href="../index.html#gallery">All 23 demos</a><a href="${next.id}.html">Next · ${next.name} →</a></div>
    </article>`
    page('case/'+meta.id+'.html',{title:meta.name+' case study',active:'Demos',description:meta.pitch,body,styles})
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url))buildCases()
