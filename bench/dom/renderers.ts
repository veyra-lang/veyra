import {createElement as h, createRoot as veyraRoot} from '../../packages/react/dom.mjs'
import {createElement as react} from 'react'
import {createRoot as reactRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'

type Row={id:number, label:string}
type Render=(rows:Row[])=>void
type Implementation=(host:HTMLElement)=>{render:Render,unmount:()=>void}

const veyra:Implementation=host=>{
  const root=veyraRoot(host)
  return {
    render: rows=>root.render(rows.map(({id,label})=>h('li',{key:id,'data-id':id},label))),
    unmount:()=>root.unmount()
  }
}
const reactDOM:Implementation=host=>{
  const root=reactRoot(host)
  return {
    render: rows=>flushSync(()=>root.render(rows.map(({id,label})=>react('li',{key:id,'data-id':id},label)))),
    unmount:()=>root.unmount()
  }
}

// A specialised typed DOM reconciler. Use the same longest increasing
// subsequence strategy as the Veyra planner. No virtual components.
function increasing(order:Int32Array){
  const keep=new Uint8Array(order.length)
  const tails=new Int32Array(order.length),prev=new Int32Array(order.length)
  let n=0
  for(let i=0;i<order.length;i++){
    const x=order[i]
    if(x===-1)continue
    let lo=0,hi=n
    while(lo<hi){
      const m=(lo+hi)>>1
      if(order[tails[m]]<x)lo=m+1
      else hi=m
    }
    prev[i]=lo?tails[lo-1]:-1
    tails[lo]=i
    if(lo===n)n++
  }
  for(let i=n?tails[n-1]:-1;i>=0;i=prev[i])keep[i]=1
  return keep
}
type NodeInfo={el:HTMLLIElement,label:string,position:number}
const direct:Implementation=host=>{
  let nodes=new Map<number,NodeInfo>()
  return {render(rows){
    let changed=false,previous=-1
    const order=new Int32Array(rows.length),next=new Map<number,NodeInfo>()
    const elements=new Array<HTMLLIElement>(rows.length)
    for(let i=0;i<rows.length;i++){
      const {id,label}=rows[i]
      let node=nodes.get(id)
      if(!node){
        const el=document.createElement('li')
        el.setAttribute('data-id',String(id))
        el.textContent=label
        node={el,label,position:i}
        order[i]=-1
      }else{
        order[i]=node.position
        if(node.position<previous)changed=true
        previous=node.position
        node.position=i
        if(label!==node.label){
          node.el.firstChild!.nodeValue=label
          node.label=label
        }
      }
      elements[i]=node.el
      next.set(id,node)
    }
    for(const [id,old] of nodes)if(!next.has(id))old.el.remove()
    nodes=next
    const keep=changed?increasing(order):undefined
    let anchor:HTMLLIElement|null=null
    for(let i=rows.length-1;i>=0;i--){
      if(order[i]===-1||keep&&!keep[i])host.insertBefore(elements[i],anchor)
      anchor=elements[i]
    }
  },unmount(){host.replaceChildren();nodes.clear()}}
}
export const renderers={Veyra:veyra,React:reactDOM,TypeScript:direct}
