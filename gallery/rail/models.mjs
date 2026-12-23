import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {rng} from '../paint.mjs'
const UP=new T.Vector3(0,1,0)
const random=rng(11384)
export const colors=['#27ab79','#ffb433','#ee473a']
const wood='#8b5042',cream='#fff0c9',navy='#253b4a'
const material=new T.MeshStandardMaterial({roughness:.89,flatShading:true,vertexColors:true})
let parts=[]
function add(geo,c,x,y,z,yaw=0,roll=0,pitch=0){
  if(geo.index)geo=geo.toNonIndexed()
  geo.deleteAttribute('uv')
  const rgb=new T.Color(c),arr=new Float32Array(geo.attributes.position.count*3)
  for(let i=0;i<arr.length;i+=3)rgb.toArray(arr,i)
  geo.setAttribute('color',new T.BufferAttribute(arr,3))
  geo.rotateX(pitch);geo.rotateZ(roll);geo.rotateY(yaw);geo.translate(x,y,z)
  parts.push(geo)
}
function box(x,y,z,w,h,d,c,a=0,r=0,p=0){add(new T.BoxGeometry(w,h,d),c,x,y,z,a,r,p)}
function tube(x,y,z,top,base,h,c,s=8,p=0){add(new T.CylinderGeometry(top,base,h,s),c,x,y,z,0,0,p)}
function ball(x,y,z,r,c,h=1){add(new T.DodecahedronGeometry(r).scale(1,h,1),c,x,y,z)}
function combine(){
  const m=new T.Mesh(mergeGeometries(parts,false),material)
  parts.forEach(p=>p.dispose());parts=[]
  m.castShadow=true;m.receiveShadow=true;return m
}
function fir(x,z,h,y=0){
  const k=h*(.84+.25*random())
  tube(x,y+k*.17,z,k*.043,k*.065,k*.34,wood,5)
  const p=Math.floor(random()*4)
  tube(x,y+k*.48,z,0,k*.3,k*.62,['#267766','#186857','#136057','#61a254'][p],7)
  tube(x,y+k*.7,z,0,k*.241,k*.54,['#419954','#398c60','#338269','#91bd55'][p],7)
  tube(x,y+k*.88,z,0,k*.165,k*.45,['#75b847','#60b565','#5ca776','#acca56'][p],7)
}
function house(x,z,k=1,col='#df5331'){
  box(x,.42*k,z,1.35*k,.88*k,.96*k,cream)
  for(const s of [-1,1]){
    box(x,1.04*k,z+s*.343*k,1.61*k,.13*k,.89*k,col,0,0,s*.60)
    for(const v of [-1,1])box(x+v*.42*k,.53*k,z+s*.49*k,.23*k,.3*k,.045,navy)
    box(x,.29*k,z+s*.487*k,.26*k,.58*k,.049,wood)
  }
  box(x+.46*k,1.33*k,z-.08*k,.18*k,.65*k,.2*k,wood)
}
const pts=[
  [[-15,-1],[-12,-1],[-9,-1],[-6,-1]],
  [[-6,-1],[-2,-1],[-3,-6.3],[1,-6.3],[5.3,-6.3]],
  [[-6,-1],[-3,-1],[-.5,1.6],[3,1.6]],
  [[3,1.6],[5,1.6],[8,-2.8],[10,-3.6],[14.5,-3.6]],
  [[3,1.6],[5.5,1.6],[7,5.7],[10,6.2],[13.2,6.2]]
]
const tracks=pts.map(path=>new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z))))
const lengths=[9,12.8,9,12.7,11.2]
export function locate(path,s){
  const idx=s<9?0:path===0?1:s<18?2:path===2?4:3
  const curve=tracks[idx],u=T.MathUtils.clamp((s-[0,9,9,18,18][idx])/lengths[idx],0,1)
  const p=curve.getPointAt(u),t=curve.getTangentAt(u)
  return [p.x,p.z,-Math.atan2(t.z,t.x)]
}
export function linePath(route){
  const list=[]
  const a=route<2?9:18
  for(let i=0;i<36;i++){
    const [x,z]=locate(route===0?0:route===3?2:1,a+.15+i*.092)
    list.push(new T.Vector3(x,.23,z))
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(list),20,.085,6)
}
export function world(){
  const moss='#98bf58',river='#47b9c9'
  // Painted ash base and inlaid river.
  box(0,-1.23,0,33.2,.36,20.2,'#633c38')
  box(0,-.8,0,33,.58,20,'#b9714a')
  box(0,-.5,0,32.96,.14,19.96,'#edb265')
  box(0,-.292,0,32.88,.32,19.87,river)
  for(const s of [-1,1]){
    box(s*8.92,-.26,0,14.95,.49,19.92,moss)
    for(let i=0;i<21;i++){
      const z=-9.44+i*.94
      ball(s*1.52,-.04,z,.36+random()*.23,i%3?'#648c76':'#b2b273',.5)
      ball(s*1.92,-.02,z,.31+random()*.38,'#9cc668',.48)
    }
  }
  for(let i=0;i<75;i++){
    box(random()*2.2-1.08,-.115,random()*19.7-9.85,.022,.005,.12+random()*.69,i%3?'#88dce5':'#e0f8e9',.04)
  }
  // Railway embankments and bridges.
  const posts=[]
  for(const curve of tracks){
    const len=curve.getLength(),n=Math.ceil(len/.36)
    for(let i=0;i<=n;i++){
      const p=curve.getPointAt(i/n),t=curve.getTangentAt(i/n),a=-Math.atan2(t.z,t.x)
      const {x,z}=p
      posts.push([x,z])
      if(Math.abs(x)<1.9){
        box(x,.02,z,.52,.18,1.07,wood,a)
        if(i%4===0)for(const d of [-1,1])box(x-t.z*.4*d,-.08,z+t.x*.4*d,.2,.48,.2,'#733634',a)
        for(const d of [-1,1])box(x-t.z*.52*d,.181,z+t.x*.52*d,.55,.24,.085,'#dc543f',a)
      }else box(x,.017,z,.56,.091,1.03,'#999081',a)
      box(x,.084,z,.183,.095,.85,'#684337',a)
      for(const d of [-1,1]){
        const u=x-t.z*.258*d,v=z+t.x*.258*d
        box(u,.145,v,.5,.067,.067,'#263b4a',a)
        box(u,.178,v,.51,.025,.048,'#f8e9bf',a)
      }
    }
  }
  for(let i=0;i<16;i++){
    const x=-15.6+random()*11.1,z=-7.65+random()*3.2,r=1+random()*2.2
    tube(x,1.6,z,.11,r,4.0,'#5e8a79',6)
    if(i%2===0)tube(x,3.015,z,.026,r*.36,1.24,'#edf6ec',6)
  }
  for(let i=0;i<740;i++){
    const x=random()*31.8-15.9,z=random()*18.9-9.45
    if(Math.abs(x)<1.95||x>2&&z< -4.5&&x<8||x>11&&z< -1.35&&z> -6||x>9.6&&z>3.1||x< -6&&z>1.3&&z<7.8||x>5&&x<10&&z> -8&&z< -3)continue
    if(posts.some(([a,b])=>(x-a)**2+(z-b)**2<1.46))continue
    if(i%3===0)fir(x,z,.85+random()*1.8)
    else if(i%4===1)ball(x,0,z,.21+random()*.25,'#559946',.9)
    else tube(x,.006,z,.15+random()*.4,.2,.018,i%2?'#76af54':'#b5cb65',6)
  }
  for(const [x,z,k] of [[-13,2.1,1],[-10,2.6,.88],[-11.6,4.3,.96],[-8.9,5.5,.9],[-14,6,1.2],[-12.6,7.3,.75],[8.1,-6,1],[9.9,-6.7,.78],[7.1,-7.8,.85]])house(x,z,k,k>.95?'#db4e30':'#34627a')
  for(let i=0;i<10;i++)box(-6+i*.34,.02,5.9,.28,.053,3.6,i%2?'#e7b738':'#ffce4d',.02)
  for(let i=0;i<18;i++)box(-7.1,.11,1.8+i*.35,.43,.075,.36,cream,Math.sin(i)*.08)
  // Portal and clock at the west entrance.
  box(-15,.65,-1,1,1.3,1.87,'#46535a')
  box(-14.97,1.25,-1,1.25,.25,2.1,'#e1cf9d')
  box(-14.43,.57,-1,.1,1.12,1.08,navy)
  tube(-15,1.78,-1,.08,1.8,1.14,'#5d9272',7)
  for(const [i,[x,z]] of [[4.56,-6.3],[13.34,-3.6],[12.32,6.2]].entries()){
    const s=i===2?1:-1
    box(x-.46,.1,z+s*1.51,4,.28,1.76,'#ebd3a1')
    box(x-.46,.32,z+s*.73,4,.1,.085,colors[i])
    house(x,z+s*1.58,1.4,colors[i])
    for(const dx of [-1.76,-1.49]){
      tube(x+dx,.94,z+s*1.49,.05,.05,1.52,navy)
      box(x+dx,1.64,z+s*1.49,.26,.17,1.28,colors[i])
    }
    for(let j=0;j<4;j++)ball(x-1.75+j*.3,.58,z+s*.96,.094,[navy,cream,wood,colors[2]][j],1.7)
  }
  // Crossing lights and line poles.
  for(const [x,z] of [[-6,0],[3,2.57],[-7,-1.96],[2,.54]]){
    tube(x,.42,z,.053,.074,.9,navy)
    box(x,.98,z,.31,.43,.15,navy)
    ball(x,1.05,z+.1,.071,'#ffec72')
    ball(x,.89,z+.1,.071,'#ec4634')
  }
  return combine()
}
export function carriage(color,front=false){
  box(0,.327,0,1.05,.17,.654,navy)
  for(const x of [-.32,.32])tube(x,.3,0,.165,.165,.69,'#192e42',10,Math.PI/2)
  box(0,.51,0,1.03,.22,.59,color)
  const roof=front?-.225:0,w=front?.54:1
  box(roof,.747,0,w,.4,.576,cream)
  for(let i=0;i<(front?1:3);i++)box(roof+(i-(front?0:1))*.3,.753,0,.206,.244,.608,'#364c58')
  box(roof,.979,0,w+.09,.11,.73,color)
  if(front){
    box(.253,.675,0,.51,.27,.54,color)
    tube(.35,.91,0,.125,.1,.33,navy)
    ball(.536,.59,0,.103,'#fffcad')
  }
  return combine()
}
