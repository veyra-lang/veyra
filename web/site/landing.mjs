import {common,page,file,html,highlight,code,number,size,repo} from './base.mjs'
import {text,bundle} from '../../tools/build.mjs'
import {catalog} from '../../gallery/catalog.mjs'
import {samples,languages} from './examples.mjs'
import {compile,instantiate} from '../../src/index.mjs'
import {copyFileSync as copy,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
const icon=d=>`<svg aria-hidden="true" viewBox="0 0 46 36" fill="none" stroke="currentColor" stroke-width="2">${d}</svg>`
const cards=[
  ['Voxel worlds','islands','Describe the grid and its materials once. Edit cells, cast rays and mesh only the chunks you changed.',icon('<path d="M22 1 4 11v16l18 8 18-8V11ZM4 11l18 9 18-9M22 20v15M13 6l18 9v16M31 6l-18 9v16M4 19l18 9 18-9"/>')],
  ['Local learning','draw','Train a small network from a sketch. Inspect its weights, correct a prediction and export the model.',icon('<path d="M7 9 23 4 39 18 23 32 7 9m0 18L23 4M7 27l16 5M7 9l16 9H39M7 27l16-9"/><g fill="currentColor"><circle cx="7" cy="9" r="3"/><circle cx="7" cy="27" r="3"/><circle cx="23" cy="4" r="3"/><circle cx="23" cy="18" r="3"/><circle cx="23" cy="32" r="3"/><circle cx="39" cy="18" r="3"/></g>')],
  ['Data in motion','orbit','Write one update for 131,072 stars. Compare WebAssembly and WebGPU with the same initial conditions.',icon('<path d="M2 7h28m-19 11h30M3 29h29M24 1l6 6-6 6m11-1 6 6-6 6m-9-1 6 6-6 6"/>')]
]
const colors=['#267355','#bcbdb3','#f5562a']
function miniScore(rows,key){
  const n=rows.filter(r=>r[key].ci[0]>1).length,l=rows.filter(r=>r[key].ci[1]<1).length,m=rows.length-n-l
  return `<article><strong>${key==='web'?'WebAssembly':'Native'}</strong><b>${n} / ${m} / ${l}</b>
  <div class="bar" aria-hidden="true">${[n,m,l].map((v,i)=>`<i style="flex:${v};background:${colors[i]}"></i>`).join('')}</div></article>`
}
const rel=(id,link)=>'case/'+id+'.html'
const data=s=>Buffer.from(compile(s,{simd:false,metadata:false}).bytes).toString('base64')
export async function landing(guides=[]){
  const demos=catalog.slice().sort((a,b)=>{
    const order=['rail','ink','deep','islands','radio','play','wind','cards','orbit','stack','silk','loom']
    const rank=x=>order.indexOf(x.id)<0?200+x.index:order.indexOf(x.id)
    return rank(a)-rank(b)
  })
  const articles=demos.map((m,i)=>`<article class="demo-entry" id="demo-${m.id}" data-type="${m.game?'game':'app'}">
  <a href="${m.url}index.html"><figure><img alt="" width="1120" height="630" loading="lazy" decoding="async" src="assets/${m.id}.jpg"></figure><h3>${m.name} ↗</h3></a>
  <p>${html(m.pitch)}</p><div class="case-link"><span>${m.genre}</span><a href="${rel(m.id)}" aria-label="Why Veyra for ${m.name}">Why Veyra?</a></div></article>`).join('')
  const atlas=JSON.parse(text('results/atlas.json'))
  const examples=samples.map(({id,name,description,Veyra,result,...other})=>{
    if(instantiate(compile(Veyra)).call('main')!==result)throw Error(id)
    return {id,name,description,result,wasm:data(Veyra),listings:Object.fromEntries(Object.entries({Veyra,...other}).map(([k,v])=>[k,code(v,k)]))}
  })
  file('assets/terrain.vey',text('web/site/terrain.vey'))
  const terrain=compile(text('web/site/terrain.vey'))
  const js=await bundle('web/site/home.mjs',{__TERRAIN__:JSON.stringify(Buffer.from(terrain.bytes).toString('base64')),
    __GUIDES__:JSON.stringify(guides),__LISTINGS__:JSON.stringify(examples)})
  const main=`<div class="frame"><section class="hero"><div class="hero-text">
  <h1>Veyra</h1>
  <p class="stretch">A programming language for real‑time software.</p>
  <p class="sub">Build a game, train a small model or process a million rows. Compile to WebAssembly or native code. Run parallel loops on WebGPU.</p>
  <div class="row"><a class="btn" href="lab/index.html">Try Veyra <span>↗</span></a><a class="btn secondary" href="guide/index.html">Read the guide</a></div>
  <div class="install"><button data-copy="npm i https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.1.tgz" title="npm i https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.1.tgz">Copy npm install command <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="7" y="7" width="11" height="11" rx="1"/><path d="M13 5V2H2v11h3"/></svg></button><a href="downloads/veyra-lang-veyra-0.1.1.tgz" download>0.1.1 ↓</a></div>
  </div>
  <figure><div class="island"><canvas id="land" role="img" aria-label="A red windmill on a chain of floating islands"></canvas><canvas id="wind" tabindex="0" role="application" aria-label="Island editor. Use the arrows to select a tile, Enter to edit, A and D to turn, Z to undo." aria-describedby="land-hint"></canvas><img id="static-isle" hidden alt="A windmill on a floating island" src="assets/island.png"></div>
  <figcaption id="wind-help"><div class="land-readout"><span id="land-hint">Click a block · Drag to turn</span><span id="blocks" aria-live="polite"></span></div>
  <div class="land-tools"><div class="land-mode" role="group" aria-label="Edit tool">
  <button data-sculpt="0" aria-pressed="true">Raise</button><button data-sculpt="1" aria-pressed="false">Lower</button><button data-sculpt="2" aria-pressed="false">Tree</button></div>
  <button id="land-undo" disabled>Undo</button><button id="land-turn">Turn</button><button id="grow">New island</button><button id="motion" aria-pressed="false">Pause</button><a href="lab/index.html#island-art">Source ↗</a></div></figcaption></figure></section>
  <section class="focus-list" aria-label="Language features">${cards.map(([name,id,s,icon])=>`<a href="case/${id}.html">${icon}<strong>${name} <span class="go">↗</span></strong><p>${s}</p></a>`).join('')}</section>
  <section class="block rule" id="compare"><div class="section-top"><h2>Side by side</h2>
  <div class="tabs">${samples.map((v,i)=>`<button data-case="${i}" aria-pressed="${!i}">${v.name}</button>`).join('')}</div></div>
  <p class="intro" id="question">${samples[0].description}</p>
  <div class="grid2 pair"><div class="tabs" id="choose-lang">${languages.map((v,i)=>`<button data-lang="${v}" aria-pressed="${!i}">${v}</button>`).join('')}</div>
  <div class="slot" id="first">${examples[0].listings.Veyra}</div><div class="slot" id="second">${examples[0].listings.Rust}</div></div>
  <div class="row runline"><button class="btn" id="execute">Run Veyra ▷</button><output class="mono" id="answer">Expected 2</output><a class="text-link" id="edit" href="lab/index.html#motion">Edit in playground ↗</a></div></section>
  <section id="gallery" class="rule block"><div class="heading"><h2>Built with Veyra</h2><div class="row"><span class="mono sub">11 games · 12 applications</span><a class="text-link" href="tour/index.html">Watch 30 seconds ▷</a></div></div>
  <div class="gallery-controls"><div class="tabs">${[['all','All'],['game','Games'],['app','Applications']].map(([key,title])=>`<button data-filter="${key}" aria-pressed="${key==='all'}">${title}</button>`).join('')}</div><div class="row"><output class="small sub" id="matches">23 results</output><input type="search" placeholder="Find a demo" id="find-demo" aria-label="Find a demo"></div></div>
  <p id="none" hidden>No matches. <button id="clear" class="text-link">Show all demos</button></p><div class="g-wall">${articles}</div></section></div>
  <section class="news"><div class="frame block callout"><div><h2>Use it in a web app</h2><p class="intro">Keep your React components and TypeScript project. Import a Veyra file or use a ready-made module for search, charts, sprites and more.</p><div class="row"><a href="workshop/index.html" class="btn accent">Open the workshop ↗</a><a href="guide/typescript.html" class="text-link">TypeScript guide</a></div></div>
  <div class="art"><img src="mark/vortex.svg" loading="lazy" alt="The three sails of Veyra"><a href="mark/index.html">10 motion studies ↗</a></div></div></section>
  <section class="frame block callout" id="benchmarks"><div><h2>120 tasks against Rust</h2>
  <p class="intro">Four inputs per task. Twenty-one timed rounds. Explore where each implementation wins and where the measurements are too close to call.</p>
  <a class="btn secondary" href="benchmarks/index.html">See every result →</a></div><div class="mini-score">
  ${miniScore(atlas.rows,'web')}${miniScore(atlas.rows,'native')}
  <small>${['Veyra faster','Unclear','Rust faster'].map((l,i)=>`<span style="--tone:${colors[i]}"></span>${l}`).join('')}</small>
  <small class="sub">${atlas.cpu} · 95% bootstrap intervals on paired rounds</small></div></section>`
  page('index.html',{title:'Veyra',body:main,description:'A programming language for games, small neural networks and simulations. Run in WebAssembly, build a native executable or compile a kernel for WebGPU.',styles:text('web/site/home.css'),js})
}
if(process.argv[1]===fileURLToPath(import.meta.url)){await common();await landing()}
