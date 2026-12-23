import {renderers} from './renderers.ts'

const makers=Object.entries(renderers)
const assert=(ok,comment)=>{if(!ok)throw Error(comment)}
function workload(n) {
  const base=Array.from({length:n},(_,id)=>({id,label:'Record '+id}))
  const changed=({id})=>({id,label:'Edited '+id})
  let seed=32791
  const shuffled=base.slice()
  for(let i=n-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const j=Math.floor(seed/4294967296*(i+1))
    ;[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]
  }
  const swap=base.slice()
  ;[swap[2],swap[n-3]]=[swap[n-3],swap[2]]
  return {base,tasks:[
    ['Mount',base],['Edit one',base.map(r=>r.id===n/2?changed(r):r)],
    ['Edit all',base.map(changed)],['Move last to first',[base[n-1],...base.slice(0,-1)]],
    ['Move first to last',[...base.slice(1),base[0]]],['Swap two',swap],
    ['Shuffle',shuffled],['Reverse',base.slice().reverse()],
    ['Replace 10%',base.map(r=>r.id%10===0?{id:n+r.id,label:'Record '+(n+r.id)}:r)]
  ]}
}
const sample=()=>({ms:[],commit:[],moves:undefined})
const tick=()=>new Promise(requestAnimationFrame)
const rounded=x=>+x.toFixed(5)

function attach(){
  const host=document.createElement('ul')
  document.body.appendChild(host)
  void host.offsetHeight
  return host
}
function snapshot(host){
  return new Map(Array.from(host.children,el=>[+el.getAttribute('data-id'),el]))
}
function verify(host,expected,before){
  const elements=Array.from(host.children)
  assert(elements.length===expected.length,'Row count')
  for(const [i,{id,label}] of expected.entries()){
    const el=elements[i]
    assert(el.nodeName==='LI'&&el.getAttribute('data-id')===String(id)&&el.textContent===label,'Output at '+i)
    if(before.has(id))assert(el===before.get(id),'Replaced retained node '+id)
  }
}
function one(make,base,rows,checkMoves,batch){
  const count=checkMoves?1:batch
  const group=Array.from({length:count},()=>{
    const host=attach()
    let api
    if(rows!==base){
      api=make(host)
      api.render(base)
      assert(host.offsetHeight===base.length*20,'Base layout')
    }
    return {host,api,before:snapshot(host)}
  })
  const {host,before}=group[0]
  const inspector=checkMoves?new MutationObserver(()=>{}):null
  inspector?.observe(host,{childList:true})
  const start=performance.now()
  for(const entry of group){
    entry.api??=make(entry.host)
    entry.api.render(rows)
  }
  const commit=performance.now()
  let height=0
  for(const entry of group)height+=entry.host.offsetHeight
  const end=performance.now()
  const records=inspector?.takeRecords()
  inspector?.disconnect()
  assert(height===count*rows.length*20,'Final layout')
  const moves=records?.flatMap(r=>Array.from(r.addedNodes)).filter(el=>before.get(+el.dataset.id)===el).length
  for(const {api,host,before} of group){
    verify(host,rows,before)
    api.unmount()
    assert(!host.firstChild,'Unmount')
    host.remove()
  }
  return {commit:rounded((commit-start)/count),ms:rounded((end-start)/count),moves}
}
async function presentation(make,base,rounds) {
  const host=attach(),api=make(host)
  api.render(base)
  const reference=snapshot(host)
  const frames=[]
  let rows=base
  await tick()
  for(let i=0;i<rounds+3;i++){
    rows=[rows.at(-1),...rows.slice(0,-1)]
    await tick()
    const start=performance.now()
    api.render(rows)
    void host.offsetHeight
    const committed=performance.now()
    await tick()
    const next=performance.now()
    verify(host,rows,reference)
    if(i>2)frames.push([rounded(committed-start),rounded(next-start)])
  }
  api.unmount();host.remove()
  return frames
}
window.run=async function(n,rounds,frames) {
  const {base,tasks}=workload(n)
  const batch=n===120?40:4
  const results=tasks.map(([name])=>({name,versions:Object.fromEntries(makers.map(([title])=>[title,sample()]))}))
  // Rotate both operation and engine order. Take mutation counts separately.
  for(let round=-4;round<rounds;round++){
    for(let j=0;j<tasks.length;j++){
      const i=(j+round+tasks.length)%tasks.length
      for(let k=0;k<makers.length;k++){
        const [title,make]=makers[(k+round+i+6)%makers.length]
        const data=one(make,base,tasks[i][1],round===-4,batch)
        const dest=results[i].versions[title]
        if(round===-4)dest.moves=data.moves
        if(round>=0){dest.ms.push(data.ms);dest.commit.push(data.commit)}
      }
    }
    if(round%3===0)await tick()
  }
  const nextFrame={}
  if(frames)for(const [title,make] of makers)nextFrame[title]=await presentation(make,base,frames)
  return {n,batch,results,nextFrame}
}
