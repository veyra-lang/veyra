// An independent small DOM renderer. The React binding in index.mjs has
// separate hooks and keeps React's own scheduler and hydration path.
import {createElement,Fragment} from './jsx-runtime.mjs'
import {planner} from './layout.mjs'
export {createElement,Fragment}
// Small siblings use a shared, single-page workspace. The planner copies
// the result before returning and never runs user code. A larger workspace
// belongs to its root and can be collected when the root is released.
const smallPlan=planner()
const TEXT=Symbol('text')
let rendering
function depsEqual(prev,now){
  return !!prev&&!!now&&prev.length===now.length&&prev.every((value,i)=>Object.is(value,now[i]))
}
function hook(kind,init){
  if(!rendering)throw Error('Hooks can only run inside a Veyra DOM component.')
  const component=rendering
  const i=component.cursor++
  if(!component.hooks[i])component.hooks[i]={kind,...init(component)}
  if(component.hooks[i].kind!==kind)throw Error('Hook order changed')
  return component.hooks[i]
}
export function useState(initial){
  const h=hook('state',component=>{
    const slot={value:typeof initial==='function'?initial():initial}
    return {slot,set(next){
      if(component.disposed)return
      const value=typeof next==='function'?next(slot.value):next
      if(!Object.is(value,slot.value)){slot.value=value;component.root.schedule()}
    }}
  })
  return [h.slot.value,h.set]
}
export function useReducer(reduce,initial,init){
  const [value,set]=useState(()=>init?init(initial):initial)
  const ref=useRef(reduce);ref.current=reduce
  return [value,useCallback(action=>set(v=>ref.current(v,action)),[set])]
}
export function useRef(initial){
  return hook('ref',()=>({box:{current:initial}})).box
}
export function useMemo(create,inputs){
  const h=hook('memo',()=>({}))
  if(!depsEqual(h.inputs,inputs)){h.value=create();h.inputs=inputs}
  return h.value
}
export function useCallback(fn,inputs){return useMemo(()=>fn,inputs)}
function effect(create,inputs,layout){
  const component=rendering
  const h=hook(layout?'layout':'effect',()=>({token:0}))
  if(depsEqual(h.inputs,inputs))return
  h.inputs=inputs
  const token=++h.token
  component.root[layout?'layout':'passive'].push(()=>{
    if(token!==h.token||component.disposed)return
    if(typeof h.dispose==='function')h.dispose()
    h.dispose=create()
  })
}
export function useEffect(create,inputs){effect(create,inputs,false)}
export function useLayoutEffect(create,inputs){effect(create,inputs,true)}
function ref(target,value){
  if(typeof target==='function')target(value)
  else if(target!=null)target.current=value
}
function children(value,list=[]){
  if(Array.isArray(value)){for(const child of value)children(child,list)}
  else if(value?.type===Fragment)children(value.props.children,list)
  else if(value==null||typeof value==='boolean')return list
  else if(['string','number','bigint'].includes(typeof value))list.push({type:TEXT,key:null,props:String(value)})
  else if(value.type&&value.props)list.push(value)
  else throw TypeError('Expected text or an element')
  return list
}
function cleanup(node){
  if(node.disposed)return
  node.disposed=true
  if(node.hooks){
    for(const slot of node.hooks)if(typeof slot.dispose==='function')slot.dispose()
  }else if(node.props?.ref)ref(node.props.ref,null)
  for(const child of node.children)cleanup(child)
}
const html='http://www.w3.org/1999/xhtml',svg='http://www.w3.org/2000/svg'
const forbidden=new Set(['script','iframe','object','embed','style','link','base','meta','foreignobject'])
function prop(el,name,value,old){
  if(['children','key','ref'].includes(name))return
  if(/^on/i.test(name)){
    if(value!=null&&typeof value!=='function')throw TypeError('Event handlers must be functions')
    const event=name.slice(2).toLowerCase()
    if(old)el.removeEventListener(event,old)
    if(value)el.addEventListener(event,value)
    return
  }
  if(name==='style'){
    if(value!=null&&(typeof value!=='object'||Array.isArray(value)))throw TypeError('Style must be an object')
    for(const k of Object.keys(old||{}))if(!value||!Object.hasOwn(value,k)){if(k.startsWith('--'))el.style.removeProperty(k);else el.style[k]=''}
    if(value)for(const [k,v] of Object.entries(value)){
      if(['__proto__','constructor','prototype'].includes(k))throw Error('Unsupported style key')
      if(k.startsWith('--'))el.style.setProperty(k,v??'')
      else el.style[k]=v??''
    }
    return
  }
  if(['value','checked','selected','muted'].includes(name)&&el.namespaceURI===html){
    el[name]=value??(name==='value'?'':false);return
  }
  if(name==='className')name='class'
  if(name==='htmlFor')name='for'
  if(!/^[a-zA-Z_][\w:-]*$/.test(name)||/^(srcdoc|innerhtml|outerhtml|dangerouslysetinnerhtml)$/i.test(name))
    throw Error('Unsupported attribute '+name)
  if(/^(?:href|xlink:href|src|action|formaction)$/i.test(name)&&/^(javascript|vbscript|data):/i.test(String(value).replace(/[\u0000-\u0020]+/g,'')))
    throw Error('Unsupported URL scheme')
  if(value==null||value===false&&!/^(aria|data)-/.test(name))el.removeAttribute(name)
  else el.setAttribute(name,value===true&&!/^(aria|data)-/.test(name)?'':String(value))
}

export function createRoot(container){
  if(!container?.ownerDocument)throw TypeError('Expected a container element')
  const doc=container.ownerDocument
  const plan=planner()
  let queued=false,dead=false,view,current=[]
  const stats={moves:0,created:0,removed:0,text:0,updates:0}
  const root={layout:[],passive:[],
    schedule(){if(!queued&&!dead){queued=true;queueMicrotask(()=>{if(queued&&!dead)render(view)})}}
  }
  function patch(parent,node,vnode){
    const {type,key,props}=vnode
    const fresh=!node
    if(fresh)node={type,key,root,children:[],props:null}
    if(type===TEXT){
      if(fresh)node.el=doc.createTextNode(props)
      else if(node.props!==props){node.el.data=props;stats.text++}
    }else if(typeof type==='function'){
      const prev=rendering
      node.hooks??=[];node.cursor=0
      let out
      try{rendering=node;out=children(type(props))}
      finally{rendering=prev}
      if(node.cursor!==node.hooks.length)throw Error('Hook order changed')
      if(out.length>1)throw Error('A component must return one root element or null')
      const child=out[0]??{type:TEXT,props:'',key:null}
      let old=node.children[0]
      if(old&&(old.type!==child.type||old.key!==child.key)){cleanup(old);old=undefined}
      const item=patch(parent,old,child)
      if(!fresh&&item.el!==node.el&&node.el.parentNode===parent)parent.replaceChild(item.el,node.el)
      node.children=[item];node.el=item.el
    }else{
      if(fresh){
        if(typeof type!=='string'||!/^[a-zA-Z][\w-]*$/.test(type)||forbidden.has(type.toLowerCase()))throw Error('Unsupported tag')
        node.el=parent.namespaceURI===svg||type==='svg'?doc.createElementNS(svg,type):doc.createElement(type)
        stats.created++
      }
      const old=node.props||{}
      for(const k of Object.keys(old))if(!Object.hasOwn(props,k))prop(node.el,k,null,old[k])
      for(const k of Object.keys(props))if(!Object.is(old[k],props[k])||k==='checked')prop(node.el,k,props[k],old[k])
      const value=props.children
      if(node.children.length===1&&node.children[0].type===TEXT&&
        (typeof value==='string'||typeof value==='number'||typeof value==='bigint')){
        const text=String(value),child=node.children[0]
        if(child.props!==text){child.el.data=text;child.props=text;stats.text++}
      }else if(old.children!==value||node.children.length)node.children=reconcile(node.el,node.children,children(value))
      if(type==='select'&&props.value!=null)node.el.value=props.value
      if(old.ref!==props.ref){
        if(old.ref)ref(old.ref,null)
        if(props.ref)root.layout.push(()=>{if(!node.disposed)ref(props.ref,node.el)})
      }
    }
    node.props=props
    return node
  }
  function reconcile(parent,old,items){
    if(old.length===items.length&&items.every((item,i)=>item.type===old[i].type&&item.key===old[i].key)){
      for(let i=0;i<items.length;i++)patch(parent,old[i],items[i])
      return old
    }
    const map=new Map(),used=new Set()
    old.forEach((v,i)=>{if(v.key!=null)map.set(v.key,i)})
    for(const item of items)if(item.key!=null){
      if(used.has(item.key))throw Error('Duplicate key')
      used.add(item.key)
    }
    const indices=new Int32Array(items.length),live=new Uint8Array(old.length)
    let changed=false,prev=-1
    const result=items.map((v,i)=>{
      const j=v.key!=null?map.get(v.key):i
      const reuse=j!=null&&old[j]?.key===v.key&&old[j].type===v.type
      indices[i]=reuse?j:-1
      if(reuse){live[j]=1;if(j<prev)changed=true;prev=j}
      return patch(parent,reuse?old[j]:null,v)
    })
    for(let i=0;i<old.length;i++)if(!live[i]){
      cleanup(old[i]);old[i].el.remove();stats.removed++
    }
    const keep=changed?(indices.length<=4096?smallPlan:plan)(indices).keep:null
    let anchor=null
    for(let i=result.length-1;i>=0;i--){
      const el=result[i].el
      if(indices[i]<0||keep&&!keep[i]){
        if(indices[i]>=0)stats.moves++
        parent.insertBefore(el,anchor)
      }
      anchor=el
    }
    return result
  }
  function render(next){
    if(dead)throw Error('This root is unmounted')
    queued=false;view=next
    for(const k of Object.keys(stats))if(k!=='updates')stats[k]=0
    if(stats.updates++===0)container.replaceChildren()
    current=reconcile(container,current,children(view))
    for(const fn of root.layout.splice(0))fn()
    const after=root.passive.splice(0)
    if(after.length)queueMicrotask(()=>after.forEach(fn=>fn()))
    return {...stats}
  }
  return {render,unmount(){
    dead=true;queued=false
    current.forEach(cleanup);current=[];view=null;container.replaceChildren()
  },get stats(){return {...stats}}}
}
