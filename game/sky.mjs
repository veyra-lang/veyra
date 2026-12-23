import * as T from 'three'

// All procedural materials produce display-referred colours; no external textures.
export function random(seed = 73841) {
  return () => {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return (seed >>> 0) / 4294967296
  }
}

export function uniforms() {
  const rand = random(48015)
  const data = Uint8Array.from({ length: 256 * 256 * 4 }, () => Math.floor(256 * rand()))
  const noise = new T.DataTexture(data, 256, 256, T.RGBAFormat)
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.magFilter = T.LinearFilter
  noise.minFilter = T.LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  return {
    uTime: { value: 0 },
    uTravel: { value: 0 },
    uStage: { value: 0 },
    uMirror: { value: 0 },
    uNoise: { value: noise },
    uSun: { value: new T.Vector3(-0.25, 0.102, -1).normalize() },
    uRatio: { value: 1 },
    uHeight: { value: 800 },
    uAspect: { value: 1.6 },
    uBoost: { value: 0 },
    uGlow: { value: new T.Vector3(0.11, 0.84, 1) },
    uFinish: { value: 0 },
    uFlash: { value: 0 },
  }
}

export const shared = `
  uniform sampler2D uNoise;
  uniform float uTime,uTravel,uStage,uMirror,uBoost,uHeight,uRatio,uAspect,uFinish,uFlash;
  uniform vec3 uSun,uGlow;
  float sat(float x){return clamp(x,0.,1.);}
  vec3 zone(vec3 a,vec3 b,vec3 c){return mix(mix(a,b,min(1.,uStage)),c,max(0.,uStage-1.));}
  float noise(vec2 p){return texture2D(uNoise,p*(1./256.)).r;}
  float turbulent(vec2 p){
    mat2 r=mat2(1.38,1.56,-1.56,1.38);
    float v=.52*noise(p);
    p=r*p+16.;v+=.26*noise(p);
    p=r*p+41.;v+=.13*noise(p);
    p=r*p+72.;v+=.063*noise(p);
    p=r*p;v+=.027*noise(p);
    return v;
  }
  vec3 horizon(vec3 d){
    float g=pow(sat(dot(normalize(d.xz), normalize(uSun.xz))*.96+.04),9.);
    return zone(mix(vec3(.69,.69,.83),vec3(1.,.79,.596),g),
                mix(vec3(.64,.42,.76),vec3(.99,.48,.56),g),
                mix(vec3(.42,.806,.88),vec3(1.,.699,.538),g));
  }
  vec3 fog(vec3 col,vec3 p,float strength){
    vec3 ray=p-cameraPosition;
    float d=length(ray);
    float h=max(0.,p.y*.002);
    float a=1.-exp(-d*strength/(1.+h));
    vec3 mist=horizon(ray);
    mist=mix(mist,zone(vec3(.36,.43,.69),vec3(.33,.22,.59),vec3(.19,.42,.58)),sat(h*1.6));
    return mix(col,mist,a);
  }
  float hash(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*.1031);
    p3+=dot(p3,p3.yzx+33.33);
    return fract((p3.x+p3.y)*p3.z);
  }
`

const skyFrag =
  shared +
  `
varying vec3 vDir;
float stars(vec2 p,float s,float th) {
  vec2 q=p*s;
  vec2 id=floor(q);float h=hash(id);
  vec2 offset=vec2(fract(h*223.21),fract(h*331.11));
  float d=length(fract(q)-.2-.60*offset);
  float aa=max(.012,s/uHeight*.56);
  float rays=max(0.,1.-d*3.);
  return step(th,h)*(1.-smoothstep(0.,aa*1.75+.016,d)+.04*rays)*(0.55+.45*fract(512.31*h));
}
vec3 world(vec3 base, vec3 rd, vec3 center, float R){
  float t=dot(rd,center);
  vec3 p=rd*t-center;
  float delta=R*R-dot(p,p),dst=length(p)/R;
  if(t<=0.) return base;
  float hit=t-sqrt(max(0.,delta));
  vec3 axis=normalize(vec3(-.355,.94,.045));
  float ringDist=dot(center,axis)/dot(rd,axis);
  vec3 c=base;
  float rimOuter=exp(-max(0.,dst-1.)*20.);
  c+=vec3(.90,.47,.38)*rimOuter*.22;
  if(delta>=0.){
    vec3 n=normalize(rd*hit-center);
    vec3 light=normalize(vec3(-.90,.43,.18));
    float l=dot(n,light);
    float lat=dot(n,axis);
    vec2 uv=vec2(n.x*2.+n.z,n.y+lat*3.);
    float distort=turbulent(uv*3.)-.5;
    float band=lat+.028*distort+.012*sin(6.*n.x+lat);
    float stripes=.65*noise(vec2(band*74.,3.23))+.23*noise(vec2(band*320.,5.))+.12*noise(vec2(band*620.,19.));
    float q=.6+.2*cos(band*9.+.5)+.2*sin(band*15.)+.38*(stripes-.5);
    vec3 warm=zone(vec3(1.,.397,.24),vec3(.97,.19,.54),vec3(.57,.60,1.));
    vec3 ice=zone(vec3(1.12,.936,.70),vec3(1.,.72,.47),vec3(1.,.75,.71));
    vec3 albedo=mix(warm,ice,sat(q*.91+.13*distort));
    vec3 shade=zone(vec3(.225,.227,.442),vec3(.17,.083,.32),vec3(.126,.24,.46));
    float illum=smoothstep(-.35,.76,l);
    float edge=pow(1.-sat(dot(n,-rd)),3.);
    vec3 gas=mix(shade*(.86+.25*q),albedo,illum);
    gas+=vec3(1.,.70,.47)*edge*(.35+.60*illum);
    gas+=vec3(.24,.32,.6)*pow(1.-sat(dot(n,-rd)),1.6)*(1.-illum)*.47;
    gas=mix(gas,base,.12+.4*pow(1.-sat(rd.y*2.),3.));
    c=mix(c,gas,smoothstep(0.,.004,1.-dst));
  }
  if(ringDist>0. && (delta<0. || ringDist<hit)) {
    vec3 r=rd*ringDist-center;
    float k=length(r)/R;
    float bands=smoothstep(1.20,1.25,k)*(1.-smoothstep(1.74,1.77,k));
    bands+=smoothstep(1.785,1.79,k)*(1.-smoothstep(1.98,2.0,k))*.57;
    bands+=smoothstep(2.07,2.074,k)*(1.-smoothstep(2.09,2.1,k))*.54;
    float groove=.42+.31*noise(vec2(k*85.,3.1))+.21*noise(vec2(k*290.,12.8))+.09*sin(k*310.);
    float dark=smoothstep(.35,1.17,dot(normalize(r),normalize(vec3(1.,-.43,-.18))));
    vec3 ring=mix(vec3(1.05,.80,.62),vec3(.32,.23,.49),dark*.76);
    c=mix(c,ring,sat(bands*groove*.83));
    c+=vec3(.96,.75,.68)*bands*(.045+.08*groove);
  }
  return c;
}
void main() {
  vec3 d=normalize(vDir);
  float alt=sat(d.y);
  float day=dot(uSun,d);
  float sd=length(d-uSun);
  vec3 h=horizon(d);
  vec3 mid=zone(vec3(.27,.302,.604),vec3(.27,.151,.52),vec3(.13,.33,.567));
  vec3 top=zone(vec3(.022,.056,.205),vec3(.023,.037,.171),vec3(.016,.052,.161));
  vec3 col=mix(h,mid,smoothstep(-.06,.33,alt));
  col=mix(col,top,smoothstep(.105,.485,alt));
  col+=zone(vec3(.10,.024,.044),vec3(.1,.022,.069),vec3(0.,.05,.105))*exp(-abs(alt-.136)*10.);
  vec2 pano=vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));
  float dust=turbulent(pano*vec2(3.3,5.)+vec2(87.,22.));
  col+=vec3(.36,.13,.43)*max(0.,dust-.48)*.8;
  float star=stars(pano,105.,.961)+stars(pano,39.,.970)*1.46;
  col+=vec3(.93,.95,1.)*star*smoothstep(.09,.42,alt);
  if(uStage>1.) {
    float wave=.31+sin(pano.x*3.+.15*uTime)*.095;
    float g=abs(alt-wave-.12*(noise(vec2(pano.x*7.+uTime*.05,8.))-.5));
    col+=vec3(.10,.7,.52)*(.5+.5*noise(vec2(pano.x*103.,3.)))*exp(-g*10.)*(uStage-1.)*.61;
  }
  vec3 center=normalize(vec3( .266+.15*min(1.,uStage),.276+.036*uStage,-1.));
  col=world(col,d,center,.168);
  // A small companion moon.
  vec3 moon=normalize(vec3(-.71,.283,-1.));
  float dm=length(d-moon);
  col=mix(col,vec3(1.,.83,.72),.87*(1.-smoothstep(.030,.032,dm))*
          smoothstep(.024,.031,length(d-normalize(moon+vec3(-.014,.006,0.)))));
  col+=vec3(.46,.19,.105)*exp(-sd*5.);
  col+=vec3(.68,.35,.13)*exp(-sd*14.);
  col+=vec3(1.,.68,.46)*(1.-smoothstep(.040,.042,sd));
  // Wind-stretched cloud decks. They pass in front of the orbit.
  vec2 cp=d.xz/(max(d.y,.001)+.095);
  cp*=vec2(1.28,1.92);
  cp.x+=uTime*.014;
  float clouds=turbulent(cp+vec2(46.,9.1));
  float veil=smoothstep(.47,.73,clouds)*smoothstep(.006,.085,alt)*(1.-smoothstep(.16,.42,alt));
  vec3 cl=mix(zone(vec3(.55,.45,.65),vec3(.33,.19,.47),vec3(.21,.36,.54)),
              zone(vec3(1.15,.70,.46),vec3(1.,.43,.57),vec3(.94,.59,.56)),sat(.36+1.4*exp(-sd*2.)-2.7*(clouds-.5)));
  col=mix(col,cl,veil*.84);
  col+=zone(vec3(1.,.57,.32),vec3(.97,.25,.58),vec3(.31,.67,1.))*.195*
       smoothstep(.54,.70,turbulent(cp*vec2(.55,2.)+18.6))*smoothstep(.045,.15,alt)*(1.-smoothstep(.15,.43,alt));
  // Distant mountain silhouettes.
  for(int j=0;j<3;j++){
    float s=float(j);
    float az=pano.x+1.59*s;
    float ht=.011+(.22-.049*s)*pow(turbulent(vec2(az*8.,s*26.)),2.0);
    ht*=.75+.50*smoothstep(.02,.70,abs(pano.x));
    vec3 rock=mix(h,mid,.36+.21*s);
    if(d.y<ht) col=mix(col,rock,.75+.078*s);
  }
  gl_FragColor=vec4(col,1.);
}`

export function sky(scene, uniforms) {
  const sphere = new T.Mesh(
    new T.SphereGeometry(1000, 48, 32),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec3 vDir;
      void main(){
        vDir=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
      fragmentShader: skyFrag,
    }),
  )
  sphere.frustumCulled = false
  sphere.renderOrder = -2000
  scene.add(sphere)
  return sphere
}

const waterVert =
  shared +
  `
  varying vec3 vP;
  varying vec4 vReflect;
  uniform mat4 uMatrix;
  void main(){
    vec3 p=position;
    p.x+=cameraPosition.x;
    float z=p.z-uTravel;
    p.y=.19*sin(.58*p.x+.38*z+uTime*1.94)+.32*sin(p.x*.21-z*.13+uTime*.72)
        +.11*sin(z*.95-.22*p.x+uTime*2.7)+.62*sin(p.x*.078+z*.09+uTime*.67);
    vP=p;
    vReflect=uMatrix*vec4(p.x,0.,p.z,1.);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`
const waterFrag =
  shared +
  `
  uniform sampler2D uReflection;
  uniform float uReflect;
  varying vec3 vP;
  varying vec4 vReflect;
  void main(){
    vec3 ray=vP-cameraPosition;
    float range=length(ray);
    vec3 d=ray/range;
    vec2 p=vec2(vP.x,vP.z-uTravel);
    float t=uTime;
    vec2 a=texture2D(uNoise,p*vec2(.0038,.011)+t*vec2(.0031,-.0052)).rg-.5;
    vec2 b=texture2D(uNoise,p*vec2(.0091,.025)-t*.011).ba-.5;
    vec2 c=texture2D(uNoise,p*vec2(.019,.065)+t*.017).rg-.5;
    vec2 wind=(a*.108+b*.079+c*.057)*(.6+.4*exp(-range*.002));
    float p1=cos(.58*p.x+.38*p.y+t*1.94);
    float p2=cos(.21*p.x-.13*p.y+t*.72);
    float p3=cos(.95*p.y-.22*p.x+t*2.7);
    float p4=cos(.078*p.x+.09*p.y+t*.67);
    vec3 n=normalize(vec3(wind.x-.043*p1-.028*p2+.009*p3-.017*p4,1.,
                         wind.y-.029*p1+.017*p2-.04*p3-.023*p4));
    float facing=sat(dot(n,-d));
    float fr=.155+.845*pow(1.-facing,3.8);
    vec3 under=zone(vec3(.008,.144,.283),vec3(.08,.106,.27),vec3(.023,.27,.374));
    vec3 crest=zone(vec3(.082,.55,.628),vec3(.23,.24,.55),vec3(.09,.65,.76));
    vec3 base=mix(under,crest,sat(.27+vP.y*.32+wind.x*1.42+wind.y*.67));
    vec2 uv=vReflect.xy/vReflect.w*.5+.5;
    uv+=n.xz*vec2(.17,.335);
    vec3 refl=texture2D(uReflection,clamp(uv,.002,.998)).rgb;
    if(uReflect<.5) refl=mix(horizon(d),vec3(.17,.24,.47),sat(facing*1.32));
    vec3 col=mix(base,refl*vec3(.92,.91,1.),fr);
    vec3 rd=reflect(d,n);
    float spec=sat(dot(rd,uSun));
    float glitter=pow(spec,1050.)*1.44+.60*pow(spec,245.)+.21*pow(spec,44.);
    col+=zone(vec3(1.,.64,.32),vec3(1.,.42,.34),vec3(1.,.75,.55))*glitter;
    float foam=smoothstep(.88,1.12,vP.y+wind.x*1.97+wind.y*2.8);
    col=mix(col,vec3(.76,.95,1.),.62*foam);
    col=mix(col,horizon(d),smoothstep(520.,2210.,range)*.86);
    gl_FragColor=vec4(col,1.);
  }`

export function sea(scene, sharedUniforms) {
  const geo = new T.PlaneGeometry(1, 1, 160, 222)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) * 2,
      z = pos.getY(i) * 2
    pos.setXYZ(i, 145 * x + 2600 * x ** 5, 0, -281 * z - 2452 * z ** 5)
  }
  // The reflecting camera is mirrored across the mean water plane.
  const target = new T.WebGLRenderTarget(800, 450, { depthBuffer: true })
  const mirror = new T.PerspectiveCamera(),
    look = new T.Vector3(),
    up = new T.Vector3()
  const u = {
    ...sharedUniforms,
    uMatrix: { value: new T.Matrix4() },
    uReflection: { value: target.texture },
    uReflect: { value: 1 },
  }
  const water = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: waterVert,
      fragmentShader: waterFrag,
      side: T.DoubleSide,
    }),
  )
  water.frustumCulled = false
  scene.add(water)
  return (renderer, camera, quality) => {
    u.uReflect.value = quality ? 1 : 0
    if (!quality) return
    const width = Math.round(Math.min(930, renderer.domElement.width * 0.52))
    target.setSize(Math.max(100, width), Math.max(100, Math.round(width / camera.aspect)))
    camera.updateMatrixWorld()
    camera.getWorldDirection(look)
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    mirror.position.copy(camera.position)
    mirror.position.y *= -1
    look.y *= -1
    up.y *= -1
    mirror.up.copy(up)
    mirror.lookAt(look.add(mirror.position))
    mirror.projectionMatrix.copy(camera.projectionMatrix)
    mirror.updateMatrixWorld()
    u.uMatrix.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    water.visible = false
    u.uMirror.value = 1
    renderer.setRenderTarget(target)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(null)
    water.visible = true
    u.uMirror.value = 0
  }
}
