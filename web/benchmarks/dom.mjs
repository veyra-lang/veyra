import {page,html,repo,number,file,code} from '../site/base.mjs'
import {text} from '../../tools/build.mjs'

const median=values=>values.slice().sort((a,b)=>a-b)[values.length>>1]
const names=['Veyra DOM','React DOM','TypeScript']
const header=s=>s[0].toUpperCase()+s.slice(1)
const display=n=>n===0?'Below timer resolution':n.toFixed(n<1?3:2)+' ms'
function table({n,batch,results,nextFrame},metric) {
  const values=results.map(row=>({name:row.name,points:Object.values(row.versions).map(s=>metric==='moves'?s.moves:median(s[metric]))}))
  const max=Math.max(...values.flatMap(d=>d.points))
  const frame=Object.values(nextFrame)
  return `<p class="sub explain">${metric==='moves'?'Counts of retained list items inserted again. New and removed items are excluded.':'Median per list, in milliseconds. One timed batch contains '+batch+' separate lists of '+number(n)+' rows.'} Each row uses the same scale.</p>
    <div class="domrow head"><span>Operation</span>${names.map(label=>'<b>'+label+'</b>').join('')}</div>
    ${values.map(({name,points})=>`<div class="domrow"><b>${name}</b>
      ${points.map((v,i)=>`<div class="domstat"><span class="visually">${names[i]} </span><span>${metric==='moves'?number(v):display(v)}</span><i style="width:${v/max*100}%" aria-hidden="true"></i></div>`).join('')}</div>`).join('')}
    ${frame.length?`<h2>When did the browser call back?</h2>
      <p>On a separate last-to-first rotation, the median wait from the start of the update until the next animation frame callback was ${frame.map((items,i)=>display(median(items.map(x=>x[1])))+' for '+names[i]).join(', ')}. This includes scheduling. A callback timestamp does not tell us when pixels reached the display.</p>`:''}`
}
export function buildDOM(){
  const data=JSON.parse(text('results/dom.json'))
  file('benchmarks/dom.json',text('results/dom.json'))
  const groups=[]
  const metrics=[['ms','Commit and layout'],['commit','Commit only'],['moves','DOM moves']]
  for(const [i,engine] of data.engines.entries()){
    for(const test of engine.tests){
      for(const [id,title] of metrics){
        const open=i===0&&test.n===1200&&id==='ms'
        groups.push(`<section class="domtable" data-key="${engine.name}-${test.n}-${id}" ${open?'':'hidden'}>
          <h2>${header(engine.name)} · ${number(test.n)} rows · ${title}</h2>
          ${table(test,id)}
        </section>`)
      }
    }
  }
  const opts=(s,arr)=>`<label>${s}<select>${arr.map(([k,t])=>`<option value="${k}">${t}</option>`).join('')}</select></label>`
  const body=`<section class="frame bench dom-bench">
    <a class="text-link" href="index.html">← 120 algorithm benchmarks</a>
    <h1>Moving 1,200 rows</h1>
    <p class="intro">Move the last item to the front. One renderer moves one node, another moves 1,199. Move the first item to the end and both move just one. Compare the cost of each strategy across nine updates.</p>
    <nav class="bench-links" aria-label="DOM benchmark resources"><a href="../workshop/renderer.html">Try the renderer ↗</a><a href="#method">Method ↓</a><a href="dom.json" download>Raw samples ↓</a><a href="${repo}/tree/main/bench/dom">Source ↗</a></nav>
    <div class="filters" id="dom-controls">
    ${opts('Engine',data.engines.map(e=>[e.name,header(e.name)]))}
    ${opts('Rows',[[1200,'1,200'],[120,'120']])}
    ${opts('Measure',metrics)}
    </div>
    <div id="dom-results" aria-live="polite">${groups.join('')}</div>
    <article id="method">
    <h2>What each version does</h2>
    <p>Veyra DOM is a small JavaScript renderer. The Veyra part finds a longest increasing subsequence of existing keys in WebAssembly. Nodes in that sequence stay in place. React DOM ${html(data.react)} runs in production mode. We use <a href="https://react.dev/reference/react-dom/flushSync">flushSync</a> so both updates commit before the timer stops. This prevents React from deferring work as it normally could.</p>
    <p>The TypeScript version updates list elements directly. It uses the same subsequence strategy as Veyra, with typed arrays and no component layer. It is a useful baseline for a single list. These implementations do not offer identical features. Use React for its full component model, scheduling and server support.</p>
    <p>All three produce the same ordered list of keyed <code>li</code> elements. After every timed batch, the harness checks the text, positions, total height and object identity of retained nodes. A separate observer measures moves without adding overhead to the timing runs.</p>
    <p>Four warm-up rounds precede ${data.rounds} timed rounds. Each round rotates the implementation and operation order. Empty list containers and input data are prepared in advance. Mount includes creating the root. Updates start from a mounted, laid-out list. Commit time includes element creation, reconciliation and synchronous writes. The layout measurement additionally reads the list heights. Module download, initial script evaluation, verification, unmounting and painting are excluded.</p>
    <p>The two sizes use different batch lengths to reduce timer rounding. Small differences near the clock resolution are inconclusive. The separate frame run uses a single mounted list with 1,200 rows and ${data.frames} samples. These headless tests do not measure display latency or native UI speed.</p>
    <p>${html(data.cpu)} · ${html(data.os)} · ${data.when.slice(0,10)} UTC<br>${data.engines.map(e=>header(e.name)+' '+html(e.version)).join(' · ')}</p>
    ${code('npm ci\nnpx playwright-core install chromium webkit\nnpm run bench:dom','Shell')}
    </article>
    </section>`
  const styles=text('web/benchmarks/style.css')+text('web/benchmarks/dom.css')
  const js=`const choices=Array.from(document.querySelectorAll('#dom-controls select'))
    function show(){
      const key=choices.map(el=>el.value).join('-')
      document.querySelectorAll('.domtable').forEach(el=>{el.hidden=el.dataset.key!==key})
    }
    for(const el of choices)el.addEventListener('change',show)
    show()`
  page('benchmarks/dom.html',{title:'Keyed lists',active:'Benchmarks',body,description:'Nine list updates tested with Veyra DOM, React DOM and a direct TypeScript implementation in Chromium and WebKit.',styles,js})
}
