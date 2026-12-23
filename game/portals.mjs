import * as T from 'three'
import {shared} from './sky.mjs'

const arcColor=`
  uniform float uLead, uWin;
  vec3 coreColor(){
    return mix(mix(vec3(.11,.76,1.),vec3(.11,1.,.945),uLead),vec3(1.,.68,.125),uWin);
  }`
function archGeometry() {
  const pos=[],kind=[]
  function band(r1,r2,z1,z2,id,from=0,to=Math.PI*2,n=112) {
    for(let i=0;i<n;i++) {
      const t=from+(to-from)*i/n, q=t+(to-from)/n
      const emit=(angle,r,z)=>{pos.push(Math.cos(angle)*r,Math.sin(angle)*r,z);kind.push(id)}
      emit(t,r1,z1);emit(t,r2,z2);emit(q,r2,z2)
      emit(q,r2,z2);emit(q,r1,z1);emit(t,r1,z1)
    }
  }
  band(1.005,1.005,-.037,.044,3)
  band(1.,1.129,.034,.034,1)
  band(1.127,1.127,-.037,.035,0)
  band(1,1.128,-.037,-.037,1)
  band(1.,1.03,.047,.047,3)
  band(1.03,1.039,.047,.036,2)
  band(1.078,1.092,.039,.039,3)
  for(let i=0;i<24;i++) {
    const a=i/24*Math.PI*2, b=a+Math.PI/12
    band(1.042,1.115,.063,.071,0,a+.006,b-.006,6)
    band(1.115,1.144,.071,.02,2,a+.006,b-.006,6)
    band(1.039,1.042,.035,.063,2,a+.006,b-.006,6)
    band(1.061,1.084,.07,.07,1,a+.031,b-.031,6)
    band(1.067,1.081,.072,.072,(i%3===0?4:3),a+.038,b-.038,6)
    if(i%3===2) {
      band(1.036,1.142,.092,.096,2,b-.036,b+.036,3)
      band(1.104,1.193,.098,.039,0,b-.059,b+.059,3)
      band(1.166,1.195,.065,.037,4,b-.053,b+.053,3)
      band(1.033,1.148,.103,.101,1,b-.022,b+.022,2)
      band(1.04,1.14,.11,.11,3,b-.011,b+.011,1)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('kind',new T.Float32BufferAttribute(kind,1))
  geo.computeVertexNormals()
  return geo
}
const rimVert=`
  attribute float kind;
  varying float vK;
  varying vec3 vN,vP;
  void main(){
    vP=(modelMatrix*vec4(position,1.)).xyz;
    vK=kind;vN=normal;
    gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
  }`
const rimFrag=shared+arcColor+`
  varying float vK;
  varying vec3 vN,vP;
  void main(){
    vec3 n=normalize(vN);
    float lint=abs(dot(n,normalize(vec3(-.66,.47,-.56))));
    vec3 body=vK<.5?vec3(.69,.75,.81):vK<1.5?vec3(.062,.103,.156):vec3(.21,.32,.412);
    vec3 light=mix(vec3(.37,.47,.68),vec3(1.,.83,.65),lint);
    vec3 c=vK<2.5?body*light:(vK>3.5?vec3(1.,.39,.076):coreColor()*1.23);
    if(vK>2.5 && vK<3.5) c+=vec3(.44,.25,.23)*uLead;
    gl_FragColor=vec4(fog(c,vP,vK>2.5?.00067:.0018),1.);
  }`
const fieldVert=`
  varying vec2 v;varying float range;
  void main(){
    v=position.xy;
    vec4 p=modelViewMatrix*vec4(position,1.);
    range=-p.z;
    gl_Position=projectionMatrix*p;
  }`
const fieldFrag=shared+arcColor+`
  varying vec2 v;varying float range;
  void main(){
    float r=length(v);
    float t=atan(v.y,v.x)/6.2831853;
    float aa=max(.002,fwidth(r));
    float inner=abs(r-.994);
    float halo=.37*exp(-inner*12.)+.5*exp(-inner*46.);
    float dashes=step(.51,fract(t*54.-uTime*.62));
    float dashedRing=1.-smoothstep(.0,.009+aa,abs(r-.94));
    float wave=fract(r*4.+uTime*.69);
    float intensity=halo+.95*dashedRing*dashes;
    float f=smoothstep(.72,1.0,r)*(1.-smoothstep(.97,1.02,r));
    intensity+=f*.21*(wave*wave);
    intensity+=.27*exp(-abs(r-1.144)*31.);
    float arm=abs(fract(t*8.+.50)-.5);
    float flare=exp(-arm*23.-abs(r-1.12)*8.);
    intensity+=flare*.96;
    // Floating aiming marks point into the aperture.
    float wing=abs(fract(t*4.+.5)-.5);
    float q=.795+wing*1.03;
    float corner=(1.-smoothstep(.006,.016+aa,abs(q-r)))*(1.-smoothstep(.045,.07,wing));
    intensity+=corner*.92*uLead;
    vec3 col=coreColor();
    col+=.73*corner+flare;
    float fade=(1.-smoothstep(530.,1250.,range))*smoothstep(3.,16.,range);
    gl_FragColor=vec4(col,fade*intensity*mix(.57,1.03,uLead));
  }`

export function portals(scene,u,arrays) {
  const arch=archGeometry(),plane=new T.PlaneGeometry(3,3)
  const list=Array.from({length:7},()=>{
    const uniforms={...u,uLead:{value:0},uWin:{value:0}}
    const ring=new T.Mesh(arch,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:rimVert,fragmentShader:rimFrag}))
    const field=new T.Mesh(plane,new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,
      depthWrite:false,blending:T.AdditiveBlending,vertexShader:fieldVert,fragmentShader:fieldFrag}))
    field.material.forceSinglePass=true
    field.renderOrder=2
    field.position.z=.123
    ring.add(field);scene.add(ring)
    return ring
  })
  const at=new T.Vector3()
  return state=>{
    const lead=Math.min(state.gate,23)
    for(let i=0;i<list.length;i++) {
      const m=list[i],j=i+lead-1
      const depth=arrays['ring.depth'][j]-state.distance
      m.visible=j>=0 && j<24 && depth>-22 && depth<1350
      if(!m.visible) continue
      m.position.set(arrays['ring.x'][j],arrays['ring.y'][j],-depth)
      m.scale.setScalar(arrays['ring.radius'][j])
      m.material.uniforms.uLead.value=+(j===lead)
      m.material.uniforms.uWin.value=+(j===23)
      m.rotation.z=Math.sin(state.time*.42+j)*.139
      if(j===lead) at.copy(m.position)
    }
    return at
  }
}
