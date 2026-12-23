import height from './gen/height.mjs'
import scene from './gen/scene.mjs'
import keys from './gen/keys.mjs'
import {engine,integer,finite} from './runtime.mjs'

export function planner(){
  let vm
  return function plan(previous) {
    const n=integer(previous.length,0,1048576)
    if(!vm||vm.capacity<n)vm=engine(keys,n)
    const {e,a}=vm
    a.old.set(previous)
    e.reconcile(n)
    return {moves:e.moves.value,inserts:e.inserts.value,keep:a.keep.slice(0,n)}
  }
}
export function planKeys(before,after){
  const indices=new Map()
  for(let i=0;i<before.length;i++){
    if(indices.has(before[i]))throw Error('Duplicate key')
    indices.set(before[i],i)
  }
  if(new Set(after).size!==after.length)throw Error('Duplicate key')
  const previous=Int32Array.from(after,key=>indices.get(key)??-1)
  const result=planner()(previous)
  return {previous,...result,removed:before.length-after.length+result.inserts}
}

function size(h){
  if(finite(h)<=0||h>1048576)throw RangeError('Invalid row height')
  return h
}
export function rowLayout(n,initial=32){
  integer(n,1,1048576)
  const {e,bytes}=engine(height,n)
  e.init(n,size(initial))
  const check=i=>integer(i,0,n-1)
  return {
    bytes,length:n,
    get total(){return e.offset(n)},
    measure(i,h,anchor=0){
      check(i);check(anchor);size(h)
      const delta=h-e.height(i)
      e.measure(i,h)
      return i<anchor?delta:0
    },
    height:i=>e.height(check(i)),
    offset:i=>e.offset(integer(i,0,n)),index:y=>e.index(finite(y)),
    window(top,height,extra=3){
      integer(extra,0,1048576);finite(top);size(height)
      const start=Math.max(0,e.index(top)-extra)
      const end=Math.min(n,e.index(top+height)+1+extra)
      return {start,end,y:e.offset(start)}
    }
  }
}

export function pointLayout(x,y){
  const n=integer(x.length,0,1048576)
  if(y.length!==n)throw RangeError('Expected equal numbers of x and y coordinates')
  const {e,a,bytes}=engine(scene,n)
  for(let i=0;i<n;i++){a['dotData.x'][i]=finite(x[i]);a['dotData.y'][i]=finite(y[i])}
  return {bytes,length:n,
    map([x0,x1,y0,y1],width,height){
      ;[x0,x1,y0,y1,width,height].forEach(finite)
      if(x0>=x1||y0>=y1||width<=0||height<=0)throw RangeError('Empty display range')
      e.layout(n,x0,x1,y0,y1,width,height)
      const m=e.visible.value
      return {length:m,x:a['point.x'].subarray(0,m),y:a['point.y'].subarray(0,m),rows:a['point.row'].subarray(0,m)}
    },
    pick:(x,y,radius=8)=>e.pick(finite(x),finite(y),size(radius))
  }
}
