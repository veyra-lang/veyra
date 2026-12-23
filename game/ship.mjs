import * as T from 'three'
import {shared} from './sky.mjs'

// A single, faceted airframe. Positions are in metres, nose along -Z.
const porcelain=0xf2eee6, light=0xc6d2d8, steel=0x768695, carbon=0x1e2939, black=0x0d1524,
  orange=0xff4b20, red=0xe92c14, amber=0xffb03a, glow=0x59efff, glass=0x123353
const xyz=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
class Shell {
  pos=[];col=[];style=[]
  vertex(p,c,s) {this.pos.push(...p);this.col.push((c>>16)/255,((c>>8)&255)/255,(c&255)/255);this.style.push(s)}
  tri(a,b,c,k=porcelain,s=0) {this.vertex(a,k,s);this.vertex(b,k,s);this.vertex(c,k,s)}
  quad(a,b,c,d,k,s=0) {this.tri(a,b,c,k,s);this.tri(a,c,d,k,s)}
  face(points,c,s=0) {for(let j=2;j<points.length;j++)this.tri(points[0],points[j-1],points[j],c,s)}
  layer(points,c,depth,edge=carbon,s=0) {
    this.face(points,c,s)
    const lower=points.map(([x,y,z])=>[x,y-depth,z])
    this.face(lower,edge)
    points.forEach((v,i)=>{const j=(i+1)%points.length;this.quad(v,points[j],lower[j],lower[i],edge)})
  }
  hull(x,profiles,colors,s=0) {
    let last
    for(const [z,y,w,h,taper=.61] of profiles) {
      const row=[[1,0],[.86,.52],[taper,1],[-taper,1],[-.86,.52],[-1,0],[-.81,-.68],
        [-.58,-.91],[.58,-.91],[.81,-.68]].map(([a,b])=>[x+a*w,y+b*h,z])
      if(last) {
        for(let i=0;i<row.length;i++){
          const j=(i+1)%row.length
          const c=Array.isArray(colors)?colors[i]:colors
          this.quad(last[i],last[j],row[j],row[i],c,s)
        }
      } else this.face(row,black)
      last=row
    }
    this.face(last,carbon)
  }
  tube(x,y,profiles,segments=22) {
    let last
    for(const [z,r,color,style=0] of profiles) {
      const next=[]
      for(let j=0;j<segments;j++){
        const a=j/segments*Math.PI*2
        next.push([x+r*Math.cos(a),y+r*Math.sin(a),z])
      }
      if(last) {
        for(let i=0;i<segments;i++){
          const j=(i+1)%segments
          this.quad(last[i],last[j],next[j],next[i],color===steel && i%4===0?carbon:color,style)
        }
      }
      last=next
    }
  }
  make(uniforms) {
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geometry.setAttribute('paint',new T.Float32BufferAttribute(this.col,3))
    geometry.setAttribute('style',new T.Float32BufferAttribute(this.style,1))
    geometry.computeVertexNormals()
    const m=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
      vertexShader:`attribute vec3 paint;
        attribute float style;
        varying vec3 vPaint,vN,vP; varying float vStyle;
        void main(){
          vPaint=paint;vStyle=style;vN=mat3(modelMatrix)*normal;
          vP=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
        }`,
      fragmentShader:shared+`
        varying vec3 vPaint,vN,vP; varying float vStyle;
        void main(){
          vec3 n=normalize(vN),v=normalize(cameraPosition-vP);
          if(dot(v,n)<0.)n=-n;
          float sky=clamp(.5*n.y+.54,0.,1.);
          float rim=pow(1.-sat(dot(v,n)),3.);
          vec3 l=normalize(vec3(-.78,.53,-.42));
          float diffuse=sat(dot(n,l));
          vec3 spec=reflect(-v,n);
          vec3 light=mix(vec3(.33,.41,.58),vec3(.61,.70,.84),sky)+
             zone(vec3(.512,.328,.169),vec3(.56,.29,.315),vec3(.48,.43,.33))*diffuse;
          vec3 paint=vPaint*light;
          float shine=pow(sat(dot(spec,l)),22.);
          float horizon=exp(-abs(spec.y-.09)*8.);
          vec3 env=vec3(.103,.14,.245)*(1.+spec.y)+vec3(1.,.616,.352)*horizon;
          env+=vec3(1.,.70,.47)*shine*1.25;
          float f=.094+.49*rim;
          paint+=env*f;
          paint+=vec3(.047,.108,.16)*pow(sat(dot(n,normalize(vec3(.82,.24,.31)))),3.);
          if(vStyle>.5 && vStyle<1.5) {
            paint=vPaint*.61+env*(.38+rim)+vec3(.03,.25,.36)*sky+.33*shine;
          }
          if(vStyle>1.5) paint=vStyle<2.5?mix(uGlow,vec3(1.),.42):vPaint*1.16;
          paint+=.25*uFlash*vec3(.63,.9,1.);
          gl_FragColor=vec4(paint,1.);
        }`})
    return new T.Mesh(geometry,m)
  }
}

function frame(uni) {
  const b=new Shell()
  const main=[carbon,light,porcelain,light,carbon,steel,carbon,black,carbon,steel]
  b.hull(0,[[-5.86,-.1,.024,.044],[-4.34,.0,.395,.268],[-2.65,.03,.81,.50],[-.88,0,1.22,.67],[1.13,0,1.17,.54],[2.67,.02,.57,.324]],main)
  b.hull(0,[[-3.29,.40,.16,.07],[-2.23,.54,.53,.44],[-1.16,.52,.62,.643],[-.32,.56,.52,.534],[.22,.6,.35,.27]],black)
  b.hull(0,[[-3.20,.42,.12,.08],[-2.22,.576,.497,.455],[-1.137,.556,.568,.642],[-.40,.591,.50,.53],[.075,.62,.316,.25]],glass,1)
  b.hull(0,[[-.55,.65,.52,.38],[-.18,.68,.54,.41],[.24,.57,.61,.41],[1.48,.45,.48,.21],[2.17,.30,.34,.15]],main)
  b.layer([[-.22,1.108,-.19],[.22,1.108,-.19],[.205,.975,.45],[0,.746,1.19],[-.205,.975,.45]],orange,.039,red)
  b.hull(0,[[.8,.56,.29,.172],[1.74,.44,.24,.166],[2.96,.28,.086,.128]],carbon)
  b.layer([[-.059,.75,.83],[.059,.75,.83],[.025,.417,2.95],[-.025,.417,2.95]],glow,.018,steel,2)
  b.tube(0,.026,[[2.32,.34],[2.75,.34,steel],[2.83,.29,carbon],[2.78,.23,glow,2],[2.72,.013,porcelain,3]],14)

  for(const s of [-1,1]) {
    const pt=(x,y,z)=>[x*s,y,z]
    const wing=(x,z,h=0)=>pt(x,.067*(x-1)-.047*(z-.5)+h,z)
    const surface=(ps,c,h=.018,thick=.03,ed=carbon,style=0)=>b.layer(ps.map(([x,z])=>wing(x,z,h)),c,thick,ed,style)
    // Tapered main spar and control surfaces.
    surface([[.77,-2.62],[1.39,-2.15],[5.49,2.19],[5.41,3.54],[2.3,2.67],[.75,2.09]],carbon,-.09,.21)
    surface([[.83,-2.63],[1.32,-2.57],[5.65,2.16],[5.41,2.51],[2.18,.16]],light,.029,.18,steel)
    surface([[1.22,-2.18],[5.54,2.21],[5.31,3.3],[2.08,2.31]],porcelain,.075,.11,carbon)
    surface([[2.02,-.87],[3.32,.34],[4.12,2.96],[2.25,2.43]],light,.088)
    surface([[2.16,-.51],[3.13,.37],[3.92,2.74],[2.33,2.34]],porcelain,.095)
    surface([[2.41,2.50],[4.032,2.961],[4.252,3.335],[2.75,3.05]],steel,.038,.12)
    surface([[2.58,2.61],[3.90,2.989],[4.02,3.196],[2.76,2.969]],carbon,.059,.02)
    surface([[2.68,2.702],[3.91,3.057],[3.982,3.14],[2.77,2.87]],glow,.081,.017,black,2)
    // Ceremonial double stripe and the white chevron cut out of it.
    surface([[3.80,.39],[4.79,1.35],[5.22,3.346],[4.54,3.14]],orange,.118,.023,red)
    surface([[3.47,.15],[3.705,.376],[4.409,3.083],[4.203,3.033]],orange,.117,.019,red)
    surface([[4.17,1.035],[4.76,1.62],[4.96,2.48],[4.68,2.2]],porcelain,.133,.012,light)
    surface([[4.17,1.035],[4.68,2.2],[4.47,2.03]],porcelain,.132,.011,light)
    surface([[5.16,1.72],[5.68,2.06],[5.84,3.68],[5.18,3.38]],carbon,.148,.31)
    surface([[5.22,1.82],[5.58,2.1],[5.71,3.48],[5.39,3.21]],porcelain,.163,.018)
    surface([[5.40,2.18],[5.56,2.29],[5.65,3.38],[5.53,3.30]],orange,.178,.018)
    b.tube(5.545*s,.16,[[2.19,.132],[3.72,.129,carbon],[3.77,.093,glow,2],[3.758,.001,porcelain,3]],10)
    // The front canards frame the canopy.
    b.layer([pt(.3,.15,-4.12),pt(2.07,.05,-2.36),pt(1.82,.08,-2.05),pt(.48,.28,-2.43)],porcelain,.089,carbon)
    b.layer([pt(1.62,.107,-2.772),pt(2.1,.067,-2.36),pt(1.832,.092,-2.04),pt(1.52,.146,-2.17)],orange,.037,red)
    b.hull(s*1.51,[[-2.67,.015,.091,.149],[-1.92,.05,.497,.46],[-.36,.018,.761,.71],[1.7,.01,.811,.686],[2.6,.01,.662,.616]],main)
    b.hull(s*1.51,[[-1.76,.453,.17,.13],[-.35,.544,.51,.265],[.39,.583,.438,.248],[1.93,.56,.45,.158]],porcelain)
    b.hull(s*1.51,[[1.54,.56,.479,.203],[1.92,.54,.50,.194],[2.19,.47,.39,.166]],orange)
    b.hull(s*1.51,[[2.06,.47,.39,.163],[2.37,.451,.36,.158],[2.65,.402,.26,.09]],carbon)
    for(let i=0;i<6;i++) {
      const z=.14+i*.193,y=.852-(z-.12)*.067
      b.layer([pt(1.18,y,z),pt(1.82,y,z),pt(1.75,y+.036,z+.103),pt(1.25,y+.036,z+.103)],i===0?orange:carbon,.046,steel)
    }
    // Canted stabilisers. Painted tips, dark ribs and trailing-edge lamps.
    const fin=(a,z,extra=0)=>pt(2.025+.983*a+extra,.34+1.966*a,z)
    function finPanel(c,ps,off=0,style=0) {b.face(ps.map(([a,z])=>fin(a,z,off)),c,style)}
    for(const face of [-1,1]) {
      const off=face*.068
      finPanel(carbon,[[0,-.14],[1,1.86],[1,2.96],[.028,2.5]],off)
      finPanel(porcelain,[[.047,.082],[.983,1.95],[.962,2.73],[.22,2.227]],off*1.06)
      finPanel(orange,[[.611,1.204],[1,1.852],[1,2.974],[.77,2.796]],off*1.12)
      finPanel(orange,[[.474,1.039],[.56,1.171],[.69,2.641],[.596,2.592]],off*1.115)
      finPanel(carbon,[[.206,.61],[.325,1.21],[.384,2.03],[.297,1.89]],off*1.16)
    }
    b.quad(fin(.03,2.5,-.069),fin(.03,2.5,.069),fin(1,2.96,.069),fin(1,2.96,-.069),carbon)
    b.quad(fin(.4,2.686,-.042),fin(.4,2.686,.042),fin(1,2.98,.042),fin(1,2.98,-.042),orange,3)
    b.quad(fin(1,1.855,-.073),fin(1,1.855,.073),fin(1,2.99,.073),fin(1,2.99,-.073),porcelain)
    // Turbine bell, radiator petals, emissive rings and inner core.
    b.tube(1.51*s,0,[[1.96,.67],[2.23,.695,carbon],[2.42,.651,light],[2.49,.649,orange],[2.62,.59,carbon],
      [2.67,.6,glow,2],[2.96,.65,steel],[3.21,.598,carbon],[3.24,.55,light],[3.18,.47,black],
      [3.16,.434,glow,2],[3.11,.366,porcelain,3],[3.06,.29,glow,2],[3.049,.001,porcelain,3]],28)
    for(let i=0;i<14;i++) {
      const a=i/14*Math.PI*2
      const blade=(o,r,z)=>[1.51*s+r*Math.cos(a+o),r*Math.sin(a+o),z]
      b.quad(blade(.02,.635,2.71),blade(.384,.635,2.71),blade(.32,.649,3.115),blade(.08,.649,3.115),i%2===0?steel:carbon)
    }
    for(let j=0;j<3;j++) {
      const z=.6+j*.29
      surface([[2.61,z],[2.78,z+.17],[2.85,z+.40],[2.684,z+.24]],carbon,.137,.018)
    }
  }
  return b.make(uni)
}

const flameVert=`varying vec2 vUv;
  void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const flameFrag=shared+`
  varying vec2 vUv;
  void main(){
    float t=vUv.y,r=abs(vUv.x-.5)*2.;
    float core=1.-smoothstep(.0,.41,r+.19*t);
    float plume=pow(1.-r,2.)*(1.-t);
    float beat=sin(t*39.-uTime*30.)*.053+.947;
    vec3 col=mix(uGlow,vec3(1.),core*(1.-t)*.85);
    gl_FragColor=vec4(col,beat*(.75*plume+.52*core*pow(1.-t,1.55)));
  }`
function flame(uni) {
  const group=new T.Group()
  const m=new T.ShaderMaterial({uniforms:uni,transparent:true,side:T.DoubleSide,depthWrite:false,
    blending:T.AdditiveBlending,vertexShader:flameVert,fragmentShader:flameFrag})
  m.forceSinglePass=true
  for(const dir of [1,-1]) {
    const geo=new T.PlaneGeometry(1,1)
    const p=geo.attributes.position,uv=geo.attributes.uv
    for(let i=0;i<p.count;i++) {
      const t=uv.getY(i)
      p.setXYZ(i,p.getX(i)*(2.55+.31*t),p.getX(i)*dir*1.65,t)
    }
    const mesh=new T.Mesh(geo,m)
    mesh.renderOrder=8
    group.add(mesh)
  }
  return group
}

export function radialTexture(){
  const s=96,pix=new Uint8Array(s*s*4)
  for(let i=0;i<s*s;i++) {
    const r=Math.hypot((i%s+.5)/s-.5,(Math.floor(i/s)+.5)/s-.5)*2
    pix.set([255,255,255,Math.round(255*Math.exp(-4.4*r*r)*Math.max(0,1-r))],4*i)
  }
  const tex=new T.DataTexture(pix,s,s);tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  return tex
}

export function ship(scene,u) {
  const group=new T.Group()
  group.add(frame(u))
  const engines=[],lamps=[],map=radialTexture()
  for (const [x,y,z,r] of [[-1.51,0,3.27,1],[1.51,0,3.27,1],[0,.025,2.84,.5],[-5.545,.16,3.81,.20],[5.545,.16,3.81,.20]]) {
    const jet=flame(u)
    jet.position.set(x,y,z);group.add(jet)
    jet.scale.set(r,r,1)
    engines.push(jet)
    const lamp=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
    lamp.renderOrder=10;lamp.position.set(x,y+.045,z+.11);group.add(lamp);lamps.push(lamp)
  }
  group.traverse(o=>o.layers.set(1))
  scene.add(group)
  return {
    group,
    update(state){
      const {x,y,roll,vy,boost,time,idle}=state
      group.position.set(x,y+Math.sin(time*1.62)*(.11+.12*idle),0)
      group.rotation.set(vy*.0037+Math.sin(time*1.33)*.011+.03*idle,roll*.25+idle*.26,roll+idle*(.215+.055*Math.cos(time*.7)),'YXZ')
      const pulse=1+boost*.42+Math.sin(30*time)*.039+Math.sin(91*time)*.024
      for(const [i,engine] of engines.entries()) {
        const r=engine.scale.x
        engine.scale.z=(7.1+boost*7.7+idle*1.15)*r*pulse
        const l=lamps[i]
        l.material.color.setRGB(u.uGlow.value.x,u.uGlow.value.y,u.uGlow.value.z)
        l.material.opacity=.864*pulse
        l.scale.set(r*5.2*pulse,r*4.25*pulse,1)
      }
    }
  }
}
