(()=>{var _o=Object.defineProperty;var UB=(i,A,e)=>()=>{if(e)throw e[0];try{return i&&(A=i(i=0)),A}catch(t){throw e=[t],t}};var Ko=(i,A)=>{for(var e in A)_o(i,e,{get:A[e],enumerable:!0})};function Xo(i){for(let A=i.length-1;A>=0;--A)if(i[A]>=65535)return!0;return!1}function qo(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function rn(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function kQ(){let i=rn("canvas");return i.style.display="block",i}function xg(...i){let A="THREE."+i.shift();Yi?Yi("log",A,...i):console.log(A,...i)}function YQ(i){let A=i[0];if(typeof A=="string"&&A.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function mA(...i){i=YQ(i);let A="THREE."+i.shift();if(Yi)Yi("warn",A,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(A)):console.warn(A,...i)}}function FA(...i){i=YQ(i);let A="THREE."+i.shift();if(Yi)Yi("error",A,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(A)):console.error(A,...i)}}function Bn(...i){let A=i.join(" ");A in GE||(GE[A]=!0,mA(...i))}function PQ(i,A,e){return new Promise(function(t,n){function s(){switch(i.clientWaitSync(A,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:n();break;case i.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:t()}}setTimeout(s,e)})}function Xi(){let i=Math.random()*4294967295|0,A=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0;return(me[i&255]+me[i>>8&255]+me[i>>16&255]+me[i>>24&255]+"-"+me[A&255]+me[A>>8&255]+"-"+me[A>>16&15|64]+me[A>>24&255]+"-"+me[e&63|128]+me[e>>8&255]+"-"+me[e>>16&255]+me[e>>24&255]+me[t&255]+me[t>>8&255]+me[t>>16&255]+me[t>>24&255]).toLowerCase()}function KA(i,A,e){return Math.max(A,Math.min(e,i))}function Ng(i,A){return(i%A+A)%A}function $o(i,A,e,t,n){return t+(i-A)*(n-t)/(e-A)}function Ar(i,A,e){return i!==A?(e-i)/(A-i):0}function En(i,A,e){return(1-e)*i+e*A}function er(i,A,e,t){return En(i,A,1-Math.exp(-e*t))}function tr(i,A=1){return A-Math.abs(Ng(i,A*2)-A)}function ir(i,A,e){return i<=A?0:i>=e?1:(i=(i-A)/(e-A),i*i*(3-2*i))}function nr(i,A,e){return i<=A?0:i>=e?1:(i=(i-A)/(e-A),i*i*i*(i*(i*6-15)+10))}function sr(i,A){return i+Math.floor(Math.random()*(A-i+1))}function Br(i,A){return i+Math.random()*(A-i)}function gr(i){return i*(.5-Math.random())}function Er(i){i!==void 0&&(HE=i);let A=HE+=1831565813;return A=Math.imul(A^A>>>15,A|1),A^=A+Math.imul(A^A>>>7,A|61),((A^A>>>14)>>>0)/4294967296}function Qr(i){return i*gn}function or(i){return i*Pi}function rr(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function Ir(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function kg(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Cr(i,A,e,t,n){let s=Math.cos,B=Math.sin,g=s(e/2),E=B(e/2),Q=s((A+t)/2),o=B((A+t)/2),C=s((A-t)/2),r=B((A-t)/2),I=s((t-A)/2),l=B((t-A)/2);switch(n){case"XYX":i.set(g*o,E*C,E*r,g*Q);break;case"YZY":i.set(E*r,g*o,E*C,g*Q);break;case"ZXZ":i.set(E*C,E*r,g*o,g*Q);break;case"XZX":i.set(g*o,E*l,E*I,g*Q);break;case"YXY":i.set(E*I,g*o,E*l,g*Q);break;case"ZYZ":i.set(E*l,E*I,g*o,g*Q);break;default:mA("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function Yg(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function vQ(i,A){if(A.constructor===Float32Array)return i;let e=Yg(A);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function bQ(i,A){if(A.constructor===Float32Array)return i;let e=Yg(A);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}function ar(){let i={enabled:!0,workingColorSpace:Qn,spaces:{},convert:function(n,s,B){return this.enabled===!1||s===B||!s||!B||(this.spaces[s].transfer===zA&&(n.r=mt(n.r),n.g=mt(n.g),n.b=mt(n.b)),this.spaces[s].primaries!==this.spaces[B].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[B].fromXYZ)),this.spaces[B].transfer===zA&&(n.r=Ui(n.r),n.g=Ui(n.g),n.b=Ui(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===rt?on:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,B){return n.copy(this.spaces[B].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},A=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],t=[.3127,.329];return i.define({[Qn]:{primaries:A,whitePoint:t,transfer:on,toXYZ:NE,fromXYZ:kE,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:He},outputColorSpaceConfig:{drawingBufferColorSpace:He}},[He]:{primaries:A,whitePoint:t,transfer:zA,toXYZ:NE,fromXYZ:kE,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:He}}}),i}function mt(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Ui(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}function kB(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Ti.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(mA("Texture: Unable to serialize Texture."),{})}function TB(i,A,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(A-i)*6*e:e<1/2?A:e<2/3?i+(A-i)*6*(2/3-e):i}function VB(i,A,e,t,n){for(let s=0,B=i.length-3;s<=B;s+=3){si.fromArray(i,s);let g=n.x*Math.abs(si.x)+n.y*Math.abs(si.y)+n.z*Math.abs(si.z),E=A.dot(si),Q=e.dot(si),o=t.dot(si);if(Math.max(-Math.max(E,Q,o),Math.min(E,Q,o))>g)return!1}return!0}function Fr(i,A,e,t,n,s,B,g){let E;if(A.side===Ne?E=t.intersectTriangle(B,s,n,!0,g):E=t.intersectTriangle(n,s,B,A.side===Xt,g),E===null)return null;As.copy(g),As.applyMatrix4(i.matrixWorld);let Q=e.ray.origin.distanceTo(As);return Q<e.near||Q>e.far?null:{distance:Q,point:As.clone(),object:i}}function es(i,A,e,t,n,s,B,g,E,Q){i.getVertexPosition(g,Wn),i.getVertexPosition(E,Xn),i.getVertexPosition(Q,qn);let o=Fr(i,A,e,t,Wn,Xn,qn,VE);if(o){let C=new T;Jt.getBarycoord(VE,Wn,Xn,qn,C),n&&(o.uv=Jt.getInterpolatedAttribute(n,g,E,Q,C,new OA)),s&&(o.uv1=Jt.getInterpolatedAttribute(s,g,E,Q,C,new OA)),B&&(o.normal=Jt.getInterpolatedAttribute(B,g,E,Q,C,new T),o.normal.dot(t.direction)>0&&o.normal.multiplyScalar(-1));let r={a:g,b:E,c:Q,normal:new T,materialIndex:0};Jt.getNormal(Wn,Xn,qn,r.normal),o.face=r,o.barycoord=C}return o}function hi(i){let A={};for(let e in i){A[e]={};for(let t in i[e]){let n=i[e][t];if(zE(n))n.isRenderTargetTexture?(mA("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),A[e][t]=null):A[e][t]=n.clone();else if(Array.isArray(n))if(zE(n[0])){let s=[];for(let B=0,g=n.length;B<g;B++)s[B]=n[B].clone();A[e][t]=s}else A[e][t]=n.slice();else A[e][t]=n}}return A}function Ue(i){let A={};for(let e=0;e<i.length;e++){let t=hi(i[e]);for(let n in t)A[n]=t[n]}return A}function zE(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Gr(i){let A=[];for(let e=0;e<i.length;e++)A.push(i[e].clone());return A}function Pg(i){let A=i.getRenderTarget();return A===null?i.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:_A.workingColorSpace}function Si(i,A){return!i||i.constructor===A?i:typeof A.BYTES_PER_ELEMENT=="number"?new A(i):Array.prototype.slice.call(i)}function is(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function KQ(i,A,e,t,n){let s=1-i;return s*s*s*A+3*s*s*i*e+3*s*i*i*t+i*i*i*n}function Nr(i,A,e,t,n){let s=1-i;return 3*s*s*(e-A)+6*s*i*(t-e)+3*i*i*(n-t)}function kr(i,A,e,t,n){let s=(i-A)/(n-A);for(let B=0;B<8;B++){let g=KQ(s,A,e,t,n)-i;if(Math.abs(g)<1e-10)break;let E=Nr(s,A,e,t,n);if(Math.abs(E)<1e-10)break;s=Math.max(0,Math.min(1,s-g/E))}return s}function WE(i,A){for(let e=0,t=i.length;e!==t;e+=2)i[e]+=A}function XE(i,A){for(let e=0,t=i.length;e!==t;e+=2)i[e]*=A}function iQ(i,A){return i.distance-A.distance}function Bg(i,A,e,t){let n=!0;if(i.layers.test(A.layers)&&i.raycast(A,e)===!1&&(n=!1),n===!0&&t===!0){let s=i.children;for(let B=0,g=s.length;B<g;B++)Bg(s[B],A,e,!0)}}function bg(i,A,e,t){let n=Or(t);switch(e){case mg:return i*A;case Lg:return i*A/n.components*n.byteLength;case bs:return i*A/n.components*n.byteLength;case qt:return i*A*2/n.components*n.byteLength;case Js:return i*A*2/n.components*n.byteLength;case Sg:return i*A*3/n.components*n.byteLength;case _e:return i*A*4/n.components*n.byteLength;case _s:return i*A*4/n.components*n.byteLength;case Mn:case mn:return Math.floor((i+3)/4)*Math.floor((A+3)/4)*8;case Sn:case Ln:return Math.floor((i+3)/4)*Math.floor((A+3)/4)*16;case Os:case Vs:return Math.max(i,16)*Math.max(A,8)/4;case Ks:case Zs:return Math.max(i,8)*Math.max(A,8)/2;case js:case zs:case Xs:case qs:return Math.floor((i+3)/4)*Math.floor((A+3)/4)*8;case Ws:case Fn:case $s:return Math.floor((i+3)/4)*Math.floor((A+3)/4)*16;case AB:return Math.floor((i+3)/4)*Math.floor((A+3)/4)*16;case eB:return Math.floor((i+4)/5)*Math.floor((A+3)/4)*16;case tB:return Math.floor((i+4)/5)*Math.floor((A+4)/5)*16;case iB:return Math.floor((i+5)/6)*Math.floor((A+4)/5)*16;case nB:return Math.floor((i+5)/6)*Math.floor((A+5)/6)*16;case sB:return Math.floor((i+7)/8)*Math.floor((A+4)/5)*16;case BB:return Math.floor((i+7)/8)*Math.floor((A+5)/6)*16;case gB:return Math.floor((i+7)/8)*Math.floor((A+7)/8)*16;case EB:return Math.floor((i+9)/10)*Math.floor((A+4)/5)*16;case QB:return Math.floor((i+9)/10)*Math.floor((A+5)/6)*16;case oB:return Math.floor((i+9)/10)*Math.floor((A+7)/8)*16;case rB:return Math.floor((i+9)/10)*Math.floor((A+9)/10)*16;case IB:return Math.floor((i+11)/12)*Math.floor((A+9)/10)*16;case CB:return Math.floor((i+11)/12)*Math.floor((A+11)/12)*16;case aB:case cB:case hB:return Math.ceil(i/4)*Math.ceil(A/4)*16;case lB:case fB:return Math.ceil(i/4)*Math.ceil(A/4)*8;case Un:case dB:return Math.ceil(i/4)*Math.ceil(A/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Or(i){switch(i){case Ye:case pg:return{byteLength:1,components:1};case Wi:case Rg:case ot:return{byteLength:2,components:1};case Ts:case vs:return{byteLength:2,components:4};case Et:case Ps:case Qt:return{byteLength:4,components:1};case yg:case Mg:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}var nQ,Eg,sQ,oi,BQ,Zi,Xt,Ne,et,ri,Vi,Qg,og,rg,gQ,Ii,EQ,QQ,oQ,rQ,IQ,CQ,aQ,cQ,Ig,Cg,hQ,lQ,fQ,dQ,wQ,uQ,DQ,pQ,RQ,Es,Qs,os,Gi,rs,Is,Cs,as,ag,yQ,MQ,lt,cg,hg,lg,fg,dg,wg,ug,Dg,Ci,ji,Ns,ks,Hi,We,xi,Ie,Ys,ai,pe,zi,gt,Ye,pg,Rg,Wi,Ps,Et,Qt,ot,Ts,vs,ci,yg,Mg,mg,Sg,_e,St,Ht,Lg,bs,qt,Js,_s,Mn,mn,Sn,Ln,Ks,Os,Zs,Vs,js,zs,Ws,Xs,qs,Fn,$s,AB,eB,tB,iB,nB,sB,BB,gB,EB,QB,oB,rB,IB,CB,aB,cB,hB,lB,fB,Un,dB,Ei,Ni,Bs,Ag,eg,tg,ig,mQ,wB,SQ,rt,He,Qn,on,zA,gs,LQ,FQ,UQ,GQ,Fg,HQ,xQ,Ug,Gg,NQ,Hg,Xe,ki,GE,Yi,TQ,ct,me,HE,gn,Pi,Gn,OA,$e,T,xB,xE,UA,NB,NE,kE,_A,fi,Ti,cr,Lt,hr,YB,xe,se,cs,be,In,hs,$A,di,it,lr,fr,Yt,vn,Pe,YE,PE,Ft,vi,dr,TE,wi,Dt,bn,en,wr,ur,vE,bE,JE,_E,Dr,ui,PB,Le,at,pr,bi,JQ,Pt,Jn,LA,Se,_t,nt,pt,vB,Rt,Di,pi,KE,bB,JB,_B,KB,OB,ZB,Jt,Kt,yt,st,_n,Ri,yi,Mi,Tt,vt,ni,tn,Kn,On,si,re,Zn,Rr,Ee,Cn,an,qe,yr,nn,jB,Ji,Mr,ze,zB,mi,Te,sn,we,ht,WB,mr,Sr,Bt,Lr,Ut,Mt,XB,Vn,jn,cn,ls,OE,Bi,zn,ZE,Wn,Xn,qn,qB,$n,VE,As,Fe,fs,gi,Ur,ts,Ot,jE,ds,Zt,hn,Gt,ln,fn,_i,Vt,dn,_Q,Hr,xr,At,ws,Ki,us,Ds,jt,ps,Rs,ys,Ms,Je,zt,ms,Ss,Ls,wn,Wt,Fs,Us,OQ,Gs,un,Dn,$B,qE,$E,Hs,ns,ss,Ct,pn,bt,AQ,eQ,ve,Qi,ng,Rn,Li,Fi,Oi,xs,Tg,Yr,vg,Pr,Tr,vr,br,Jr,_r,Kr,sg,jA,Uf,tQ,yn,gg,Jg=UB(()=>{nQ=0,Eg=1,sQ=2,oi=1,BQ=2,Zi=3,Xt=0,Ne=1,et=2,ri=0,Vi=1,Qg=2,og=3,rg=4,gQ=5,Ii=100,EQ=101,QQ=102,oQ=103,rQ=104,IQ=200,CQ=201,aQ=202,cQ=203,Ig=204,Cg=205,hQ=206,lQ=207,fQ=208,dQ=209,wQ=210,uQ=211,DQ=212,pQ=213,RQ=214,Es=0,Qs=1,os=2,Gi=3,rs=4,Is=5,Cs=6,as=7,ag=0,yQ=1,MQ=2,lt=0,cg=1,hg=2,lg=3,fg=4,dg=5,wg=6,ug=7,Dg=300,Ci=301,ji=302,Ns=303,ks=304,Hi=1e3,We=1001,xi=1002,Ie=1003,Ys=1004,ai=1005,pe=1006,zi=1007,gt=1008,Ye=1009,pg=1010,Rg=1011,Wi=1012,Ps=1013,Et=1014,Qt=1015,ot=1016,Ts=1017,vs=1018,ci=1020,yg=35902,Mg=35899,mg=1021,Sg=1022,_e=1023,St=1026,Ht=1027,Lg=1028,bs=1029,qt=1030,Js=1031,_s=1033,Mn=33776,mn=33777,Sn=33778,Ln=33779,Ks=35840,Os=35841,Zs=35842,Vs=35843,js=36196,zs=37492,Ws=37496,Xs=37488,qs=37489,Fn=37490,$s=37491,AB=37808,eB=37809,tB=37810,iB=37811,nB=37812,sB=37813,BB=37814,gB=37815,EB=37816,QB=37817,oB=37818,rB=37819,IB=37820,CB=37821,aB=36492,cB=36494,hB=36495,lB=36283,fB=36284,Un=36285,dB=36286,Ei=2300,Ni=2301,Bs=2302,Ag=2303,eg=2400,tg=2401,ig=2402,mQ=3200,wB=0,SQ=1,rt="",He="srgb",Qn="srgb-linear",on="linear",zA="srgb",gs=7680,LQ=519,FQ=512,UQ=513,GQ=514,Fg=515,HQ=516,xQ=517,Ug=518,Gg=519,NQ=35044,Hg="300 es",Xe=2e3,ki=2001;GE={},Yi=null;TQ={[Es]:Es,[os]:Cs,[rs]:rs,[Gi]:Is,[Qs]:Qs,[Cs]:os,[as]:as,[Is]:Gi},ct=class{addEventListener(A,e){this._listeners===void 0&&(this._listeners={});let t=this._listeners;t[A]===void 0&&(t[A]=[]),t[A].indexOf(e)===-1&&t[A].push(e)}hasEventListener(A,e){let t=this._listeners;return t===void 0?!1:t[A]!==void 0&&t[A].indexOf(e)!==-1}removeEventListener(A,e){let t=this._listeners;if(t===void 0)return;let n=t[A];if(n!==void 0){let s=n.indexOf(e);s!==-1&&n.splice(s,1)}}dispatchEvent(A){let e=this._listeners;if(e===void 0)return;let t=e[A.type];if(t!==void 0){A.target=this;let n=t.slice(0);for(let s=0,B=n.length;s<B;s++)n[s].call(this,A);A.target=null}}},me=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],HE=1234567,gn=Math.PI/180,Pi=180/Math.PI;Gn={DEG2RAD:gn,RAD2DEG:Pi,generateUUID:Xi,clamp:KA,euclideanModulo:Ng,mapLinear:$o,inverseLerp:Ar,lerp:En,damp:er,pingpong:tr,smoothstep:ir,smootherstep:nr,randInt:sr,randFloat:Br,randFloatSpread:gr,seededRandom:Er,degToRad:Qr,radToDeg:or,isPowerOfTwo:rr,ceilPowerOfTwo:Ir,floorPowerOfTwo:kg,setQuaternionFromProperEuler:Cr,normalize:bQ,denormalize:vQ},OA=class{static{this.prototype.isVector2=!0}constructor(A=0,e=0){this.x=A,this.y=e}get width(){return this.x}set width(A){this.x=A}get height(){return this.y}set height(A){this.y=A}set(A,e){return this.x=A,this.y=e,this}setScalar(A){return this.x=A,this.y=A,this}setX(A){return this.x=A,this}setY(A){return this.y=A,this}setComponent(A,e){switch(A){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+A)}return this}getComponent(A){switch(A){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+A)}}clone(){return new this.constructor(this.x,this.y)}copy(A){return this.x=A.x,this.y=A.y,this}add(A){return this.x+=A.x,this.y+=A.y,this}addScalar(A){return this.x+=A,this.y+=A,this}addVectors(A,e){return this.x=A.x+e.x,this.y=A.y+e.y,this}addScaledVector(A,e){return this.x+=A.x*e,this.y+=A.y*e,this}sub(A){return this.x-=A.x,this.y-=A.y,this}subScalar(A){return this.x-=A,this.y-=A,this}subVectors(A,e){return this.x=A.x-e.x,this.y=A.y-e.y,this}multiply(A){return this.x*=A.x,this.y*=A.y,this}multiplyScalar(A){return this.x*=A,this.y*=A,this}divide(A){return this.x/=A.x,this.y/=A.y,this}divideScalar(A){return this.multiplyScalar(1/A)}applyMatrix3(A){let e=this.x,t=this.y,n=A.elements;return this.x=n[0]*e+n[3]*t+n[6],this.y=n[1]*e+n[4]*t+n[7],this}min(A){return this.x=Math.min(this.x,A.x),this.y=Math.min(this.y,A.y),this}max(A){return this.x=Math.max(this.x,A.x),this.y=Math.max(this.y,A.y),this}clamp(A,e){return this.x=KA(this.x,A.x,e.x),this.y=KA(this.y,A.y,e.y),this}clampScalar(A,e){return this.x=KA(this.x,A,e),this.y=KA(this.y,A,e),this}clampLength(A,e){let t=this.length();return this.divideScalar(t||1).multiplyScalar(KA(t,A,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(A){return this.x*A.x+this.y*A.y}cross(A){return this.x*A.y-this.y*A.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(A){let e=Math.sqrt(this.lengthSq()*A.lengthSq());if(e===0)return Math.PI/2;let t=this.dot(A)/e;return Math.acos(KA(t,-1,1))}distanceTo(A){return Math.sqrt(this.distanceToSquared(A))}distanceToSquared(A){let e=this.x-A.x,t=this.y-A.y;return e*e+t*t}manhattanDistanceTo(A){return Math.abs(this.x-A.x)+Math.abs(this.y-A.y)}setLength(A){return this.normalize().multiplyScalar(A)}lerp(A,e){return this.x+=(A.x-this.x)*e,this.y+=(A.y-this.y)*e,this}lerpVectors(A,e,t){return this.x=A.x+(e.x-A.x)*t,this.y=A.y+(e.y-A.y)*t,this}equals(A){return A.x===this.x&&A.y===this.y}fromArray(A,e=0){return this.x=A[e],this.y=A[e+1],this}toArray(A=[],e=0){return A[e]=this.x,A[e+1]=this.y,A}fromBufferAttribute(A,e){return this.x=A.getX(e),this.y=A.getY(e),this}rotateAround(A,e){let t=Math.cos(e),n=Math.sin(e),s=this.x-A.x,B=this.y-A.y;return this.x=s*t-B*n+A.x,this.y=s*n+B*t+A.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},$e=class{constructor(A=0,e=0,t=0,n=1){this.isQuaternion=!0,this._x=A,this._y=e,this._z=t,this._w=n}static slerpFlat(A,e,t,n,s,B,g){let E=t[n+0],Q=t[n+1],o=t[n+2],C=t[n+3],r=s[B+0],I=s[B+1],l=s[B+2],w=s[B+3];if(C!==w||E!==r||Q!==I||o!==l){let a=E*r+Q*I+o*l+C*w;a<0&&(r=-r,I=-I,l=-l,w=-w,a=-a);let h=1-g;if(a<.9995){let u=Math.acos(a),M=Math.sin(u);h=Math.sin(h*u)/M,g=Math.sin(g*u)/M,E=E*h+r*g,Q=Q*h+I*g,o=o*h+l*g,C=C*h+w*g}else{E=E*h+r*g,Q=Q*h+I*g,o=o*h+l*g,C=C*h+w*g;let u=1/Math.sqrt(E*E+Q*Q+o*o+C*C);E*=u,Q*=u,o*=u,C*=u}}A[e]=E,A[e+1]=Q,A[e+2]=o,A[e+3]=C}static multiplyQuaternionsFlat(A,e,t,n,s,B){let g=t[n],E=t[n+1],Q=t[n+2],o=t[n+3],C=s[B],r=s[B+1],I=s[B+2],l=s[B+3];return A[e]=g*l+o*C+E*I-Q*r,A[e+1]=E*l+o*r+Q*C-g*I,A[e+2]=Q*l+o*I+g*r-E*C,A[e+3]=o*l-g*C-E*r-Q*I,A}get x(){return this._x}set x(A){this._x=A,this._onChangeCallback()}get y(){return this._y}set y(A){this._y=A,this._onChangeCallback()}get z(){return this._z}set z(A){this._z=A,this._onChangeCallback()}get w(){return this._w}set w(A){this._w=A,this._onChangeCallback()}set(A,e,t,n){return this._x=A,this._y=e,this._z=t,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(A){return this._x=A.x,this._y=A.y,this._z=A.z,this._w=A.w,this._onChangeCallback(),this}setFromEuler(A,e=!0){let t=A._x,n=A._y,s=A._z,B=A._order,g=Math.cos,E=Math.sin,Q=g(t/2),o=g(n/2),C=g(s/2),r=E(t/2),I=E(n/2),l=E(s/2);switch(B){case"XYZ":this._x=r*o*C+Q*I*l,this._y=Q*I*C-r*o*l,this._z=Q*o*l+r*I*C,this._w=Q*o*C-r*I*l;break;case"YXZ":this._x=r*o*C+Q*I*l,this._y=Q*I*C-r*o*l,this._z=Q*o*l-r*I*C,this._w=Q*o*C+r*I*l;break;case"ZXY":this._x=r*o*C-Q*I*l,this._y=Q*I*C+r*o*l,this._z=Q*o*l+r*I*C,this._w=Q*o*C-r*I*l;break;case"ZYX":this._x=r*o*C-Q*I*l,this._y=Q*I*C+r*o*l,this._z=Q*o*l-r*I*C,this._w=Q*o*C+r*I*l;break;case"YZX":this._x=r*o*C+Q*I*l,this._y=Q*I*C+r*o*l,this._z=Q*o*l-r*I*C,this._w=Q*o*C-r*I*l;break;case"XZY":this._x=r*o*C-Q*I*l,this._y=Q*I*C-r*o*l,this._z=Q*o*l+r*I*C,this._w=Q*o*C+r*I*l;break;default:mA("Quaternion: .setFromEuler() encountered an unknown order: "+B)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(A,e){let t=e/2,n=Math.sin(t);return this._x=A.x*n,this._y=A.y*n,this._z=A.z*n,this._w=Math.cos(t),this._onChangeCallback(),this}setFromRotationMatrix(A){let e=A.elements,t=e[0],n=e[4],s=e[8],B=e[1],g=e[5],E=e[9],Q=e[2],o=e[6],C=e[10],r=t+g+C;if(r>0){let I=.5/Math.sqrt(r+1);this._w=.25/I,this._x=(o-E)*I,this._y=(s-Q)*I,this._z=(B-n)*I}else if(t>g&&t>C){let I=2*Math.sqrt(1+t-g-C);this._w=(o-E)/I,this._x=.25*I,this._y=(n+B)/I,this._z=(s+Q)/I}else if(g>C){let I=2*Math.sqrt(1+g-t-C);this._w=(s-Q)/I,this._x=(n+B)/I,this._y=.25*I,this._z=(E+o)/I}else{let I=2*Math.sqrt(1+C-t-g);this._w=(B-n)/I,this._x=(s+Q)/I,this._y=(E+o)/I,this._z=.25*I}return this._onChangeCallback(),this}setFromUnitVectors(A,e){let t=A.dot(e)+1;return t<1e-8?(t=0,Math.abs(A.x)>Math.abs(A.z)?(this._x=-A.y,this._y=A.x,this._z=0,this._w=t):(this._x=0,this._y=-A.z,this._z=A.y,this._w=t)):(this._x=A.y*e.z-A.z*e.y,this._y=A.z*e.x-A.x*e.z,this._z=A.x*e.y-A.y*e.x,this._w=t),this.normalize()}angleTo(A){return 2*Math.acos(Math.abs(KA(this.dot(A),-1,1)))}rotateTowards(A,e){let t=this.angleTo(A);if(t===0)return this;let n=Math.min(1,e/t);return this.slerp(A,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(A){return this._x*A._x+this._y*A._y+this._z*A._z+this._w*A._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let A=this.length();return A===0?(this._x=0,this._y=0,this._z=0,this._w=1):(A=1/A,this._x=this._x*A,this._y=this._y*A,this._z=this._z*A,this._w=this._w*A),this._onChangeCallback(),this}multiply(A){return this.multiplyQuaternions(this,A)}premultiply(A){return this.multiplyQuaternions(A,this)}multiplyQuaternions(A,e){let t=A._x,n=A._y,s=A._z,B=A._w,g=e._x,E=e._y,Q=e._z,o=e._w;return this._x=t*o+B*g+n*Q-s*E,this._y=n*o+B*E+s*g-t*Q,this._z=s*o+B*Q+t*E-n*g,this._w=B*o-t*g-n*E-s*Q,this._onChangeCallback(),this}slerp(A,e){let t=A._x,n=A._y,s=A._z,B=A._w,g=this.dot(A);g<0&&(t=-t,n=-n,s=-s,B=-B,g=-g);let E=1-e;if(g<.9995){let Q=Math.acos(g),o=Math.sin(Q);E=Math.sin(E*Q)/o,e=Math.sin(e*Q)/o,this._x=this._x*E+t*e,this._y=this._y*E+n*e,this._z=this._z*E+s*e,this._w=this._w*E+B*e,this._onChangeCallback()}else this._x=this._x*E+t*e,this._y=this._y*E+n*e,this._z=this._z*E+s*e,this._w=this._w*E+B*e,this.normalize();return this}slerpQuaternions(A,e,t){return this.copy(A).slerp(e,t)}random(){let A=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),t=Math.random(),n=Math.sqrt(1-t),s=Math.sqrt(t);return this.set(n*Math.sin(A),n*Math.cos(A),s*Math.sin(e),s*Math.cos(e))}equals(A){return A._x===this._x&&A._y===this._y&&A._z===this._z&&A._w===this._w}fromArray(A,e=0){return this._x=A[e],this._y=A[e+1],this._z=A[e+2],this._w=A[e+3],this._onChangeCallback(),this}toArray(A=[],e=0){return A[e]=this._x,A[e+1]=this._y,A[e+2]=this._z,A[e+3]=this._w,A}fromBufferAttribute(A,e){return this._x=A.getX(e),this._y=A.getY(e),this._z=A.getZ(e),this._w=A.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(A){return this._onChangeCallback=A,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},T=class{static{this.prototype.isVector3=!0}constructor(A=0,e=0,t=0){this.x=A,this.y=e,this.z=t}set(A,e,t){return t===void 0&&(t=this.z),this.x=A,this.y=e,this.z=t,this}setScalar(A){return this.x=A,this.y=A,this.z=A,this}setX(A){return this.x=A,this}setY(A){return this.y=A,this}setZ(A){return this.z=A,this}setComponent(A,e){switch(A){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+A)}return this}getComponent(A){switch(A){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+A)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(A){return this.x=A.x,this.y=A.y,this.z=A.z,this}add(A){return this.x+=A.x,this.y+=A.y,this.z+=A.z,this}addScalar(A){return this.x+=A,this.y+=A,this.z+=A,this}addVectors(A,e){return this.x=A.x+e.x,this.y=A.y+e.y,this.z=A.z+e.z,this}addScaledVector(A,e){return this.x+=A.x*e,this.y+=A.y*e,this.z+=A.z*e,this}sub(A){return this.x-=A.x,this.y-=A.y,this.z-=A.z,this}subScalar(A){return this.x-=A,this.y-=A,this.z-=A,this}subVectors(A,e){return this.x=A.x-e.x,this.y=A.y-e.y,this.z=A.z-e.z,this}multiply(A){return this.x*=A.x,this.y*=A.y,this.z*=A.z,this}multiplyScalar(A){return this.x*=A,this.y*=A,this.z*=A,this}multiplyVectors(A,e){return this.x=A.x*e.x,this.y=A.y*e.y,this.z=A.z*e.z,this}applyEuler(A){return this.applyQuaternion(xE.setFromEuler(A))}applyAxisAngle(A,e){return this.applyQuaternion(xE.setFromAxisAngle(A,e))}applyMatrix3(A){let e=this.x,t=this.y,n=this.z,s=A.elements;return this.x=s[0]*e+s[3]*t+s[6]*n,this.y=s[1]*e+s[4]*t+s[7]*n,this.z=s[2]*e+s[5]*t+s[8]*n,this}applyNormalMatrix(A){return this.applyMatrix3(A).normalize()}applyMatrix4(A){let e=this.x,t=this.y,n=this.z,s=A.elements,B=1/(s[3]*e+s[7]*t+s[11]*n+s[15]);return this.x=(s[0]*e+s[4]*t+s[8]*n+s[12])*B,this.y=(s[1]*e+s[5]*t+s[9]*n+s[13])*B,this.z=(s[2]*e+s[6]*t+s[10]*n+s[14])*B,this}applyQuaternion(A){let e=this.x,t=this.y,n=this.z,s=A.x,B=A.y,g=A.z,E=A.w,Q=2*(B*n-g*t),o=2*(g*e-s*n),C=2*(s*t-B*e);return this.x=e+E*Q+B*C-g*o,this.y=t+E*o+g*Q-s*C,this.z=n+E*C+s*o-B*Q,this}project(A){return this.applyMatrix4(A.matrixWorldInverse).applyMatrix4(A.projectionMatrix)}unproject(A){return this.applyMatrix4(A.projectionMatrixInverse).applyMatrix4(A.matrixWorld)}transformDirection(A){let e=this.x,t=this.y,n=this.z,s=A.elements;return this.x=s[0]*e+s[4]*t+s[8]*n,this.y=s[1]*e+s[5]*t+s[9]*n,this.z=s[2]*e+s[6]*t+s[10]*n,this.normalize()}divide(A){return this.x/=A.x,this.y/=A.y,this.z/=A.z,this}divideScalar(A){return this.multiplyScalar(1/A)}min(A){return this.x=Math.min(this.x,A.x),this.y=Math.min(this.y,A.y),this.z=Math.min(this.z,A.z),this}max(A){return this.x=Math.max(this.x,A.x),this.y=Math.max(this.y,A.y),this.z=Math.max(this.z,A.z),this}clamp(A,e){return this.x=KA(this.x,A.x,e.x),this.y=KA(this.y,A.y,e.y),this.z=KA(this.z,A.z,e.z),this}clampScalar(A,e){return this.x=KA(this.x,A,e),this.y=KA(this.y,A,e),this.z=KA(this.z,A,e),this}clampLength(A,e){let t=this.length();return this.divideScalar(t||1).multiplyScalar(KA(t,A,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(A){return this.x*A.x+this.y*A.y+this.z*A.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(A){return this.normalize().multiplyScalar(A)}lerp(A,e){return this.x+=(A.x-this.x)*e,this.y+=(A.y-this.y)*e,this.z+=(A.z-this.z)*e,this}lerpVectors(A,e,t){return this.x=A.x+(e.x-A.x)*t,this.y=A.y+(e.y-A.y)*t,this.z=A.z+(e.z-A.z)*t,this}cross(A){return this.crossVectors(this,A)}crossVectors(A,e){let t=A.x,n=A.y,s=A.z,B=e.x,g=e.y,E=e.z;return this.x=n*E-s*g,this.y=s*B-t*E,this.z=t*g-n*B,this}projectOnVector(A){let e=A.lengthSq();if(e===0)return this.set(0,0,0);let t=A.dot(this)/e;return this.copy(A).multiplyScalar(t)}projectOnPlane(A){return xB.copy(this).projectOnVector(A),this.sub(xB)}reflect(A){return this.sub(xB.copy(A).multiplyScalar(2*this.dot(A)))}angleTo(A){let e=Math.sqrt(this.lengthSq()*A.lengthSq());if(e===0)return Math.PI/2;let t=this.dot(A)/e;return Math.acos(KA(t,-1,1))}distanceTo(A){return Math.sqrt(this.distanceToSquared(A))}distanceToSquared(A){let e=this.x-A.x,t=this.y-A.y,n=this.z-A.z;return e*e+t*t+n*n}manhattanDistanceTo(A){return Math.abs(this.x-A.x)+Math.abs(this.y-A.y)+Math.abs(this.z-A.z)}setFromSpherical(A){return this.setFromSphericalCoords(A.radius,A.phi,A.theta)}setFromSphericalCoords(A,e,t){let n=Math.sin(e)*A;return this.x=n*Math.sin(t),this.y=Math.cos(e)*A,this.z=n*Math.cos(t),this}setFromCylindrical(A){return this.setFromCylindricalCoords(A.radius,A.theta,A.y)}setFromCylindricalCoords(A,e,t){return this.x=A*Math.sin(e),this.y=t,this.z=A*Math.cos(e),this}setFromMatrixPosition(A){let e=A.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(A){let e=this.setFromMatrixColumn(A,0).length(),t=this.setFromMatrixColumn(A,1).length(),n=this.setFromMatrixColumn(A,2).length();return this.x=e,this.y=t,this.z=n,this}setFromMatrixColumn(A,e){return this.fromArray(A.elements,e*4)}setFromMatrix3Column(A,e){return this.fromArray(A.elements,e*3)}setFromEuler(A){return this.x=A._x,this.y=A._y,this.z=A._z,this}setFromColor(A){return this.x=A.r,this.y=A.g,this.z=A.b,this}equals(A){return A.x===this.x&&A.y===this.y&&A.z===this.z}fromArray(A,e=0){return this.x=A[e],this.y=A[e+1],this.z=A[e+2],this}toArray(A=[],e=0){return A[e]=this.x,A[e+1]=this.y,A[e+2]=this.z,A}fromBufferAttribute(A,e){return this.x=A.getX(e),this.y=A.getY(e),this.z=A.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let A=Math.random()*Math.PI*2,e=Math.random()*2-1,t=Math.sqrt(1-e*e);return this.x=t*Math.cos(A),this.y=e,this.z=t*Math.sin(A),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},xB=new T,xE=new $e,UA=class{static{this.prototype.isMatrix3=!0}constructor(A,e,t,n,s,B,g,E,Q){this.elements=[1,0,0,0,1,0,0,0,1],A!==void 0&&this.set(A,e,t,n,s,B,g,E,Q)}set(A,e,t,n,s,B,g,E,Q){let o=this.elements;return o[0]=A,o[1]=n,o[2]=g,o[3]=e,o[4]=s,o[5]=E,o[6]=t,o[7]=B,o[8]=Q,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(A){let e=this.elements,t=A.elements;return e[0]=t[0],e[1]=t[1],e[2]=t[2],e[3]=t[3],e[4]=t[4],e[5]=t[5],e[6]=t[6],e[7]=t[7],e[8]=t[8],this}extractBasis(A,e,t){return A.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),t.setFromMatrix3Column(this,2),this}setFromMatrix4(A){let e=A.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(A){return this.multiplyMatrices(this,A)}premultiply(A){return this.multiplyMatrices(A,this)}multiplyMatrices(A,e){let t=A.elements,n=e.elements,s=this.elements,B=t[0],g=t[3],E=t[6],Q=t[1],o=t[4],C=t[7],r=t[2],I=t[5],l=t[8],w=n[0],a=n[3],h=n[6],u=n[1],M=n[4],p=n[7],y=n[2],R=n[5],c=n[8];return s[0]=B*w+g*u+E*y,s[3]=B*a+g*M+E*R,s[6]=B*h+g*p+E*c,s[1]=Q*w+o*u+C*y,s[4]=Q*a+o*M+C*R,s[7]=Q*h+o*p+C*c,s[2]=r*w+I*u+l*y,s[5]=r*a+I*M+l*R,s[8]=r*h+I*p+l*c,this}multiplyScalar(A){let e=this.elements;return e[0]*=A,e[3]*=A,e[6]*=A,e[1]*=A,e[4]*=A,e[7]*=A,e[2]*=A,e[5]*=A,e[8]*=A,this}determinant(){let A=this.elements,e=A[0],t=A[1],n=A[2],s=A[3],B=A[4],g=A[5],E=A[6],Q=A[7],o=A[8];return e*B*o-e*g*Q-t*s*o+t*g*E+n*s*Q-n*B*E}invert(){let A=this.elements,e=A[0],t=A[1],n=A[2],s=A[3],B=A[4],g=A[5],E=A[6],Q=A[7],o=A[8],C=o*B-g*Q,r=g*E-o*s,I=Q*s-B*E,l=e*C+t*r+n*I;if(l===0)return this.set(0,0,0,0,0,0,0,0,0);let w=1/l;return A[0]=C*w,A[1]=(n*Q-o*t)*w,A[2]=(g*t-n*B)*w,A[3]=r*w,A[4]=(o*e-n*E)*w,A[5]=(n*s-g*e)*w,A[6]=I*w,A[7]=(t*E-Q*e)*w,A[8]=(B*e-t*s)*w,this}transpose(){let A,e=this.elements;return A=e[1],e[1]=e[3],e[3]=A,A=e[2],e[2]=e[6],e[6]=A,A=e[5],e[5]=e[7],e[7]=A,this}getNormalMatrix(A){return this.setFromMatrix4(A).invert().transpose()}transposeIntoArray(A){let e=this.elements;return A[0]=e[0],A[1]=e[3],A[2]=e[6],A[3]=e[1],A[4]=e[4],A[5]=e[7],A[6]=e[2],A[7]=e[5],A[8]=e[8],this}setUvTransform(A,e,t,n,s,B,g){let E=Math.cos(s),Q=Math.sin(s);return this.set(t*E,t*Q,-t*(E*B+Q*g)+B+A,-n*Q,n*E,-n*(-Q*B+E*g)+g+e,0,0,1),this}scale(A,e){return Bn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(NB.makeScale(A,e)),this}rotate(A){return Bn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(NB.makeRotation(-A)),this}translate(A,e){return Bn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(NB.makeTranslation(A,e)),this}makeTranslation(A,e){return A.isVector2?this.set(1,0,A.x,0,1,A.y,0,0,1):this.set(1,0,A,0,1,e,0,0,1),this}makeRotation(A){let e=Math.cos(A),t=Math.sin(A);return this.set(e,-t,0,t,e,0,0,0,1),this}makeScale(A,e){return this.set(A,0,0,0,e,0,0,0,1),this}equals(A){let e=this.elements,t=A.elements;for(let n=0;n<9;n++)if(e[n]!==t[n])return!1;return!0}fromArray(A,e=0){for(let t=0;t<9;t++)this.elements[t]=A[t+e];return this}toArray(A=[],e=0){let t=this.elements;return A[e]=t[0],A[e+1]=t[1],A[e+2]=t[2],A[e+3]=t[3],A[e+4]=t[4],A[e+5]=t[5],A[e+6]=t[6],A[e+7]=t[7],A[e+8]=t[8],A}clone(){return new this.constructor().fromArray(this.elements)}},NB=new UA,NE=new UA().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),kE=new UA().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);_A=ar();Ti=class{static getDataURL(A,e="image/png"){if(/^data:/i.test(A.src)||typeof HTMLCanvasElement>"u")return A.src;let t;if(A instanceof HTMLCanvasElement)t=A;else{fi===void 0&&(fi=rn("canvas")),fi.width=A.width,fi.height=A.height;let n=fi.getContext("2d");A instanceof ImageData?n.putImageData(A,0,0):n.drawImage(A,0,0,A.width,A.height),t=fi}return t.toDataURL(e)}static sRGBToLinear(A){if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap){let e=rn("canvas");e.width=A.width,e.height=A.height;let t=e.getContext("2d");t.drawImage(A,0,0,A.width,A.height);let n=t.getImageData(0,0,A.width,A.height),s=n.data;for(let B=0;B<s.length;B++)s[B]=mt(s[B]/255)*255;return t.putImageData(n,0,0),e}else if(A.data){let e=A.data.slice(0);for(let t=0;t<e.length;t++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[t]=Math.floor(mt(e[t]/255)*255):e[t]=mt(e[t]);return{data:e,width:A.width,height:A.height}}else return mA("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),A}},cr=0,Lt=class{constructor(A=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:cr++}),this.uuid=Xi(),this.data=A,this.dataReady=!0,this.version=0}getSize(A){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?A.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?A.set(e.displayWidth,e.displayHeight,0):e!==null?A.set(e.width||0,e.height||0,e.depth||0):A.set(0,0,0),A}set needsUpdate(A){A===!0&&this.version++}toJSON(A){let e=A===void 0||typeof A=="string";if(!e&&A.images[this.uuid]!==void 0)return A.images[this.uuid];let t={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let B=0,g=n.length;B<g;B++)n[B].isDataTexture?s.push(kB(n[B].image)):s.push(kB(n[B]))}else s=kB(n);t.url=s}return e||(A.images[this.uuid]=t),t}};hr=0,YB=new T,xe=class i extends ct{constructor(A=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,t=We,n=We,s=pe,B=gt,g=_e,E=Ye,Q=i.DEFAULT_ANISOTROPY,o=rt){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:hr++}),this.uuid=Xi(),this.name="",this.source=new Lt(A),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=t,this.wrapT=n,this.magFilter=s,this.minFilter=B,this.anisotropy=Q,this.format=g,this.internalFormat=null,this.type=E,this.offset=new OA(0,0),this.repeat=new OA(1,1),this.center=new OA(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new UA,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=o,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(A&&A.depth&&A.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(YB).x}get height(){return this.source.getSize(YB).y}get depth(){return this.source.getSize(YB).z}get image(){return this.source.data}set image(A){this.source.data=A}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(A,e){this.updateRanges.push({start:A,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(A){return this.name=A.name,this.source=A.source,this.mipmaps=A.mipmaps.slice(0),this.mapping=A.mapping,this.channel=A.channel,this.wrapS=A.wrapS,this.wrapT=A.wrapT,this.magFilter=A.magFilter,this.minFilter=A.minFilter,this.anisotropy=A.anisotropy,this.format=A.format,this.internalFormat=A.internalFormat,this.type=A.type,this.normalized=A.normalized,this.offset.copy(A.offset),this.repeat.copy(A.repeat),this.center.copy(A.center),this.rotation=A.rotation,this.matrixAutoUpdate=A.matrixAutoUpdate,this.matrix.copy(A.matrix),this.generateMipmaps=A.generateMipmaps,this.mipmapsAutoUpdate=A.mipmapsAutoUpdate,this.premultiplyAlpha=A.premultiplyAlpha,this.flipY=A.flipY,this.unpackAlignment=A.unpackAlignment,this.colorSpace=A.colorSpace,this.renderTarget=A.renderTarget,this.isRenderTargetTexture=A.isRenderTargetTexture,this.isPMREMTexture=A.isPMREMTexture,this.isArrayTexture=A.isArrayTexture,this.userData=JSON.parse(JSON.stringify(A.userData)),this.needsUpdate=!0,this}setValues(A){for(let e in A){let t=A[e];if(t===void 0){mA(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){mA(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&t&&n.isVector2&&t.isVector2||n&&t&&n.isVector3&&t.isVector3||n&&t&&n.isMatrix3&&t.isMatrix3?n.copy(t):this[e]=t}}toJSON(A){let e=A===void 0||typeof A=="string";if(!e&&A.textures[this.uuid]!==void 0)return A.textures[this.uuid];let t={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(A).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(t.userData=this.userData),e||(A.textures[this.uuid]=t),t}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(A){if(this.mapping!==Dg)return A;if(A.applyMatrix3(this.matrix),A.x<0||A.x>1)switch(this.wrapS){case Hi:A.x=A.x-Math.floor(A.x);break;case We:A.x=A.x<0?0:1;break;case xi:Math.abs(Math.floor(A.x)%2)===1?A.x=Math.ceil(A.x)-A.x:A.x=A.x-Math.floor(A.x);break}if(A.y<0||A.y>1)switch(this.wrapT){case Hi:A.y=A.y-Math.floor(A.y);break;case We:A.y=A.y<0?0:1;break;case xi:Math.abs(Math.floor(A.y)%2)===1?A.y=Math.ceil(A.y)-A.y:A.y=A.y-Math.floor(A.y);break}return this.flipY&&(A.y=1-A.y),A}set needsUpdate(A){A===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(A){A===!0&&this.pmremVersion++}};xe.DEFAULT_IMAGE=null;xe.DEFAULT_MAPPING=Dg;xe.DEFAULT_ANISOTROPY=1;se=class{static{this.prototype.isVector4=!0}constructor(A=0,e=0,t=0,n=1){this.x=A,this.y=e,this.z=t,this.w=n}get width(){return this.z}set width(A){this.z=A}get height(){return this.w}set height(A){this.w=A}set(A,e,t,n){return this.x=A,this.y=e,this.z=t,this.w=n,this}setScalar(A){return this.x=A,this.y=A,this.z=A,this.w=A,this}setX(A){return this.x=A,this}setY(A){return this.y=A,this}setZ(A){return this.z=A,this}setW(A){return this.w=A,this}setComponent(A,e){switch(A){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+A)}return this}getComponent(A){switch(A){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+A)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(A){return this.x=A.x,this.y=A.y,this.z=A.z,this.w=A.w!==void 0?A.w:1,this}add(A){return this.x+=A.x,this.y+=A.y,this.z+=A.z,this.w+=A.w,this}addScalar(A){return this.x+=A,this.y+=A,this.z+=A,this.w+=A,this}addVectors(A,e){return this.x=A.x+e.x,this.y=A.y+e.y,this.z=A.z+e.z,this.w=A.w+e.w,this}addScaledVector(A,e){return this.x+=A.x*e,this.y+=A.y*e,this.z+=A.z*e,this.w+=A.w*e,this}sub(A){return this.x-=A.x,this.y-=A.y,this.z-=A.z,this.w-=A.w,this}subScalar(A){return this.x-=A,this.y-=A,this.z-=A,this.w-=A,this}subVectors(A,e){return this.x=A.x-e.x,this.y=A.y-e.y,this.z=A.z-e.z,this.w=A.w-e.w,this}multiply(A){return this.x*=A.x,this.y*=A.y,this.z*=A.z,this.w*=A.w,this}multiplyScalar(A){return this.x*=A,this.y*=A,this.z*=A,this.w*=A,this}applyMatrix4(A){let e=this.x,t=this.y,n=this.z,s=this.w,B=A.elements;return this.x=B[0]*e+B[4]*t+B[8]*n+B[12]*s,this.y=B[1]*e+B[5]*t+B[9]*n+B[13]*s,this.z=B[2]*e+B[6]*t+B[10]*n+B[14]*s,this.w=B[3]*e+B[7]*t+B[11]*n+B[15]*s,this}divide(A){return this.x/=A.x,this.y/=A.y,this.z/=A.z,this.w/=A.w,this}divideScalar(A){return this.multiplyScalar(1/A)}setAxisAngleFromQuaternion(A){this.w=2*Math.acos(A.w);let e=Math.sqrt(1-A.w*A.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=A.x/e,this.y=A.y/e,this.z=A.z/e),this}setAxisAngleFromRotationMatrix(A){let e,t,n,s,E=A.elements,Q=E[0],o=E[4],C=E[8],r=E[1],I=E[5],l=E[9],w=E[2],a=E[6],h=E[10];if(Math.abs(o-r)<.01&&Math.abs(C-w)<.01&&Math.abs(l-a)<.01){if(Math.abs(o+r)<.1&&Math.abs(C+w)<.1&&Math.abs(l+a)<.1&&Math.abs(Q+I+h-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let M=(Q+1)/2,p=(I+1)/2,y=(h+1)/2,R=(o+r)/4,c=(C+w)/4,D=(l+a)/4;return M>p&&M>y?M<.01?(t=0,n=.707106781,s=.707106781):(t=Math.sqrt(M),n=R/t,s=c/t):p>y?p<.01?(t=.707106781,n=0,s=.707106781):(n=Math.sqrt(p),t=R/n,s=D/n):y<.01?(t=.707106781,n=.707106781,s=0):(s=Math.sqrt(y),t=c/s,n=D/s),this.set(t,n,s,e),this}let u=Math.sqrt((a-l)*(a-l)+(C-w)*(C-w)+(r-o)*(r-o));return Math.abs(u)<.001&&(u=1),this.x=(a-l)/u,this.y=(C-w)/u,this.z=(r-o)/u,this.w=Math.acos((Q+I+h-1)/2),this}setFromMatrixPosition(A){let e=A.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(A){return this.x=Math.min(this.x,A.x),this.y=Math.min(this.y,A.y),this.z=Math.min(this.z,A.z),this.w=Math.min(this.w,A.w),this}max(A){return this.x=Math.max(this.x,A.x),this.y=Math.max(this.y,A.y),this.z=Math.max(this.z,A.z),this.w=Math.max(this.w,A.w),this}clamp(A,e){return this.x=KA(this.x,A.x,e.x),this.y=KA(this.y,A.y,e.y),this.z=KA(this.z,A.z,e.z),this.w=KA(this.w,A.w,e.w),this}clampScalar(A,e){return this.x=KA(this.x,A,e),this.y=KA(this.y,A,e),this.z=KA(this.z,A,e),this.w=KA(this.w,A,e),this}clampLength(A,e){let t=this.length();return this.divideScalar(t||1).multiplyScalar(KA(t,A,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(A){return this.x*A.x+this.y*A.y+this.z*A.z+this.w*A.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(A){return this.normalize().multiplyScalar(A)}lerp(A,e){return this.x+=(A.x-this.x)*e,this.y+=(A.y-this.y)*e,this.z+=(A.z-this.z)*e,this.w+=(A.w-this.w)*e,this}lerpVectors(A,e,t){return this.x=A.x+(e.x-A.x)*t,this.y=A.y+(e.y-A.y)*t,this.z=A.z+(e.z-A.z)*t,this.w=A.w+(e.w-A.w)*t,this}equals(A){return A.x===this.x&&A.y===this.y&&A.z===this.z&&A.w===this.w}fromArray(A,e=0){return this.x=A[e],this.y=A[e+1],this.z=A[e+2],this.w=A[e+3],this}toArray(A=[],e=0){return A[e]=this.x,A[e+1]=this.y,A[e+2]=this.z,A[e+3]=this.w,A}fromBufferAttribute(A,e){return this.x=A.getX(e),this.y=A.getY(e),this.z=A.getZ(e),this.w=A.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},cs=class extends ct{constructor(A=1,e=1,t={}){super(),t=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:pe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},t),this.isRenderTarget=!0,this.width=A,this.height=e,this.depth=t.depth,this.scissor=new se(0,0,A,e),this.scissorTest=!1,this.viewport=new se(0,0,A,e),this.textures=[];let n=t.count;for(let s=0;s<n;s++)this.textures[s]=new xe({width:A,height:e,depth:t.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(t),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=t.depthTexture,this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture}_setTextureOptions(A={}){let e={minFilter:pe,generateMipmaps:!1,flipY:!1,internalFormat:null};A.mapping!==void 0&&(e.mapping=A.mapping),A.wrapS!==void 0&&(e.wrapS=A.wrapS),A.wrapT!==void 0&&(e.wrapT=A.wrapT),A.wrapR!==void 0&&(e.wrapR=A.wrapR),A.magFilter!==void 0&&(e.magFilter=A.magFilter),A.minFilter!==void 0&&(e.minFilter=A.minFilter),A.format!==void 0&&(e.format=A.format),A.type!==void 0&&(e.type=A.type),A.anisotropy!==void 0&&(e.anisotropy=A.anisotropy),A.colorSpace!==void 0&&(e.colorSpace=A.colorSpace),A.flipY!==void 0&&(e.flipY=A.flipY),A.generateMipmaps!==void 0&&(e.generateMipmaps=A.generateMipmaps),A.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=A.mipmapsAutoUpdate),A.internalFormat!==void 0&&(e.internalFormat=A.internalFormat);for(let t=0;t<this.textures.length;t++)this.textures[t].setValues(e)}get texture(){return this.textures[0]}set texture(A){this.textures[0]=A}set depthTexture(A){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),A!==null&&A.renderTarget===null&&(A.renderTarget=this),this._depthTexture=A}get depthTexture(){return this._depthTexture}setSize(A,e,t=1){if(this.width!==A||this.height!==e||this.depth!==t){this.width=A,this.height=e,this.depth=t;for(let n=0,s=this.textures.length;n<s;n++)this.textures[n].image.width=A,this.textures[n].image.height=e,this.textures[n].image.depth=t,this.textures[n].isData3DTexture!==!0&&(this.textures[n].isArrayTexture=this.textures[n].image.depth>1);this.dispose()}this.viewport.set(0,0,A,e),this.scissor.set(0,0,A,e)}clone(){return new this.constructor().copy(this)}copy(A){this.width=A.width,this.height=A.height,this.depth=A.depth,this.scissor.copy(A.scissor),this.scissorTest=A.scissorTest,this.viewport.copy(A.viewport),this.textures.length=0;for(let e=0,t=A.textures.length;e<t;e++){this.textures[e]=A.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},A.textures[e].image);this.textures[e].source=new Lt(n)}if(this.depthBuffer=A.depthBuffer,this.stencilBuffer=A.stencilBuffer,this.resolveColorBuffer=A.resolveColorBuffer,this.resolveDepthBuffer=A.resolveDepthBuffer,this.resolveStencilBuffer=A.resolveStencilBuffer,this.storeMultisampledColorBuffer=A.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=A.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=A.storeMultisampledStencilBuffer,A.depthTexture!==null)if(A.depthTexture.renderTarget===A){let e=A.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=A.depthTexture;else this.depthTexture=null;return this.samples=A.samples,this.multiview=A.multiview,this.useArrayDepthTexture=A.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},be=class extends cs{constructor(A=1,e=1,t={}){super(A,e,t),this.isWebGLRenderTarget=!0}},In=class extends xe{constructor(A=null,e=1,t=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:A,width:e,height:t,depth:n},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=We,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(A){return super.copy(A),this.wrapR=A.wrapR,this}addLayerUpdate(A){this.layerUpdates.add(A)}clearLayerUpdates(){this.layerUpdates.clear()}},hs=class extends xe{constructor(A=null,e=1,t=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:A,width:e,height:t,depth:n},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=We,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(A){return super.copy(A),this.wrapR=A.wrapR,this}},$A=class i{static{this.prototype.isMatrix4=!0}constructor(A,e,t,n,s,B,g,E,Q,o,C,r,I,l,w,a){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],A!==void 0&&this.set(A,e,t,n,s,B,g,E,Q,o,C,r,I,l,w,a)}set(A,e,t,n,s,B,g,E,Q,o,C,r,I,l,w,a){let h=this.elements;return h[0]=A,h[4]=e,h[8]=t,h[12]=n,h[1]=s,h[5]=B,h[9]=g,h[13]=E,h[2]=Q,h[6]=o,h[10]=C,h[14]=r,h[3]=I,h[7]=l,h[11]=w,h[15]=a,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(A){let e=this.elements,t=A.elements;return e[0]=t[0],e[1]=t[1],e[2]=t[2],e[3]=t[3],e[4]=t[4],e[5]=t[5],e[6]=t[6],e[7]=t[7],e[8]=t[8],e[9]=t[9],e[10]=t[10],e[11]=t[11],e[12]=t[12],e[13]=t[13],e[14]=t[14],e[15]=t[15],this}copyPosition(A){let e=this.elements,t=A.elements;return e[12]=t[12],e[13]=t[13],e[14]=t[14],this}setFromMatrix3(A){let e=A.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(A,e,t){return this.determinantAffine()===0?(A.set(1,0,0),e.set(0,1,0),t.set(0,0,1),this):(A.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),t.setFromMatrixColumn(this,2),this)}makeBasis(A,e,t){return this.set(A.x,e.x,t.x,0,A.y,e.y,t.y,0,A.z,e.z,t.z,0,0,0,0,1),this}extractRotation(A){if(A.determinantAffine()===0)return this.identity();let e=this.elements,t=A.elements,n=1/di.setFromMatrixColumn(A,0).length(),s=1/di.setFromMatrixColumn(A,1).length(),B=1/di.setFromMatrixColumn(A,2).length();return e[0]=t[0]*n,e[1]=t[1]*n,e[2]=t[2]*n,e[3]=0,e[4]=t[4]*s,e[5]=t[5]*s,e[6]=t[6]*s,e[7]=0,e[8]=t[8]*B,e[9]=t[9]*B,e[10]=t[10]*B,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(A){let e=this.elements,t=A.x,n=A.y,s=A.z,B=Math.cos(t),g=Math.sin(t),E=Math.cos(n),Q=Math.sin(n),o=Math.cos(s),C=Math.sin(s);if(A.order==="XYZ"){let r=B*o,I=B*C,l=g*o,w=g*C;e[0]=E*o,e[4]=-E*C,e[8]=Q,e[1]=I+l*Q,e[5]=r-w*Q,e[9]=-g*E,e[2]=w-r*Q,e[6]=l+I*Q,e[10]=B*E}else if(A.order==="YXZ"){let r=E*o,I=E*C,l=Q*o,w=Q*C;e[0]=r+w*g,e[4]=l*g-I,e[8]=B*Q,e[1]=B*C,e[5]=B*o,e[9]=-g,e[2]=I*g-l,e[6]=w+r*g,e[10]=B*E}else if(A.order==="ZXY"){let r=E*o,I=E*C,l=Q*o,w=Q*C;e[0]=r-w*g,e[4]=-B*C,e[8]=l+I*g,e[1]=I+l*g,e[5]=B*o,e[9]=w-r*g,e[2]=-B*Q,e[6]=g,e[10]=B*E}else if(A.order==="ZYX"){let r=B*o,I=B*C,l=g*o,w=g*C;e[0]=E*o,e[4]=l*Q-I,e[8]=r*Q+w,e[1]=E*C,e[5]=w*Q+r,e[9]=I*Q-l,e[2]=-Q,e[6]=g*E,e[10]=B*E}else if(A.order==="YZX"){let r=B*E,I=B*Q,l=g*E,w=g*Q;e[0]=E*o,e[4]=w-r*C,e[8]=l*C+I,e[1]=C,e[5]=B*o,e[9]=-g*o,e[2]=-Q*o,e[6]=I*C+l,e[10]=r-w*C}else if(A.order==="XZY"){let r=B*E,I=B*Q,l=g*E,w=g*Q;e[0]=E*o,e[4]=-C,e[8]=Q*o,e[1]=r*C+w,e[5]=B*o,e[9]=I*C-l,e[2]=l*C-I,e[6]=g*o,e[10]=w*C+r}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(A){return this.compose(lr,A,fr)}lookAt(A,e,t){let n=this.elements;return Pe.subVectors(A,e),Pe.lengthSq()===0&&(Pe.z=1),Pe.normalize(),Yt.crossVectors(t,Pe),Yt.lengthSq()===0&&(Math.abs(t.z)===1?Pe.x+=1e-4:Pe.z+=1e-4,Pe.normalize(),Yt.crossVectors(t,Pe)),Yt.normalize(),vn.crossVectors(Pe,Yt),n[0]=Yt.x,n[4]=vn.x,n[8]=Pe.x,n[1]=Yt.y,n[5]=vn.y,n[9]=Pe.y,n[2]=Yt.z,n[6]=vn.z,n[10]=Pe.z,this}multiply(A){return this.multiplyMatrices(this,A)}premultiply(A){return this.multiplyMatrices(A,this)}multiplyMatrices(A,e){let t=A.elements,n=e.elements,s=this.elements,B=t[0],g=t[4],E=t[8],Q=t[12],o=t[1],C=t[5],r=t[9],I=t[13],l=t[2],w=t[6],a=t[10],h=t[14],u=t[3],M=t[7],p=t[11],y=t[15],R=n[0],c=n[4],D=n[8],x=n[12],L=n[1],G=n[5],k=n[9],_=n[13],F=n[2],v=n[6],j=n[10],b=n[14],eA=n[3],O=n[7],q=n[11],$=n[15];return s[0]=B*R+g*L+E*F+Q*eA,s[4]=B*c+g*G+E*v+Q*O,s[8]=B*D+g*k+E*j+Q*q,s[12]=B*x+g*_+E*b+Q*$,s[1]=o*R+C*L+r*F+I*eA,s[5]=o*c+C*G+r*v+I*O,s[9]=o*D+C*k+r*j+I*q,s[13]=o*x+C*_+r*b+I*$,s[2]=l*R+w*L+a*F+h*eA,s[6]=l*c+w*G+a*v+h*O,s[10]=l*D+w*k+a*j+h*q,s[14]=l*x+w*_+a*b+h*$,s[3]=u*R+M*L+p*F+y*eA,s[7]=u*c+M*G+p*v+y*O,s[11]=u*D+M*k+p*j+y*q,s[15]=u*x+M*_+p*b+y*$,this}multiplyScalar(A){let e=this.elements;return e[0]*=A,e[4]*=A,e[8]*=A,e[12]*=A,e[1]*=A,e[5]*=A,e[9]*=A,e[13]*=A,e[2]*=A,e[6]*=A,e[10]*=A,e[14]*=A,e[3]*=A,e[7]*=A,e[11]*=A,e[15]*=A,this}determinant(){let A=this.elements,e=A[0],t=A[4],n=A[8],s=A[12],B=A[1],g=A[5],E=A[9],Q=A[13],o=A[2],C=A[6],r=A[10],I=A[14],l=A[3],w=A[7],a=A[11],h=A[15],u=E*I-Q*r,M=g*I-Q*C,p=g*r-E*C,y=B*I-Q*o,R=B*r-E*o,c=B*C-g*o;return e*(w*u-a*M+h*p)-t*(l*u-a*y+h*R)+n*(l*M-w*y+h*c)-s*(l*p-w*R+a*c)}determinantAffine(){let A=this.elements,e=A[0],t=A[4],n=A[8],s=A[1],B=A[5],g=A[9],E=A[2],Q=A[6],o=A[10];return e*(B*o-g*Q)-t*(s*o-g*E)+n*(s*Q-B*E)}transpose(){let A=this.elements,e;return e=A[1],A[1]=A[4],A[4]=e,e=A[2],A[2]=A[8],A[8]=e,e=A[6],A[6]=A[9],A[9]=e,e=A[3],A[3]=A[12],A[12]=e,e=A[7],A[7]=A[13],A[13]=e,e=A[11],A[11]=A[14],A[14]=e,this}setPosition(A,e,t){let n=this.elements;return A.isVector3?(n[12]=A.x,n[13]=A.y,n[14]=A.z):(n[12]=A,n[13]=e,n[14]=t),this}invert(){let A=this.elements,e=A[0],t=A[1],n=A[2],s=A[3],B=A[4],g=A[5],E=A[6],Q=A[7],o=A[8],C=A[9],r=A[10],I=A[11],l=A[12],w=A[13],a=A[14],h=A[15],u=e*g-t*B,M=e*E-n*B,p=e*Q-s*B,y=t*E-n*g,R=t*Q-s*g,c=n*Q-s*E,D=o*w-C*l,x=o*a-r*l,L=o*h-I*l,G=C*a-r*w,k=C*h-I*w,_=r*h-I*a,F=u*_-M*k+p*G+y*L-R*x+c*D;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let v=1/F;return A[0]=(g*_-E*k+Q*G)*v,A[1]=(n*k-t*_-s*G)*v,A[2]=(w*c-a*R+h*y)*v,A[3]=(r*R-C*c-I*y)*v,A[4]=(E*L-B*_-Q*x)*v,A[5]=(e*_-n*L+s*x)*v,A[6]=(a*p-l*c-h*M)*v,A[7]=(o*c-r*p+I*M)*v,A[8]=(B*k-g*L+Q*D)*v,A[9]=(t*L-e*k-s*D)*v,A[10]=(l*R-w*p+h*u)*v,A[11]=(C*p-o*R-I*u)*v,A[12]=(g*x-B*G-E*D)*v,A[13]=(e*G-t*x+n*D)*v,A[14]=(w*M-l*y-a*u)*v,A[15]=(o*y-C*M+r*u)*v,this}scale(A){let e=this.elements,t=A.x,n=A.y,s=A.z;return e[0]*=t,e[4]*=n,e[8]*=s,e[1]*=t,e[5]*=n,e[9]*=s,e[2]*=t,e[6]*=n,e[10]*=s,e[3]*=t,e[7]*=n,e[11]*=s,this}getMaxScaleOnAxis(){let A=this.elements,e=A[0]*A[0]+A[1]*A[1]+A[2]*A[2],t=A[4]*A[4]+A[5]*A[5]+A[6]*A[6],n=A[8]*A[8]+A[9]*A[9]+A[10]*A[10];return Math.sqrt(Math.max(e,t,n))}makeTranslation(A,e,t){return A.isVector3?this.set(1,0,0,A.x,0,1,0,A.y,0,0,1,A.z,0,0,0,1):this.set(1,0,0,A,0,1,0,e,0,0,1,t,0,0,0,1),this}makeRotationX(A){let e=Math.cos(A),t=Math.sin(A);return this.set(1,0,0,0,0,e,-t,0,0,t,e,0,0,0,0,1),this}makeRotationY(A){let e=Math.cos(A),t=Math.sin(A);return this.set(e,0,t,0,0,1,0,0,-t,0,e,0,0,0,0,1),this}makeRotationZ(A){let e=Math.cos(A),t=Math.sin(A);return this.set(e,-t,0,0,t,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(A,e){let t=Math.cos(e),n=Math.sin(e),s=1-t,B=A.x,g=A.y,E=A.z,Q=s*B,o=s*g;return this.set(Q*B+t,Q*g-n*E,Q*E+n*g,0,Q*g+n*E,o*g+t,o*E-n*B,0,Q*E-n*g,o*E+n*B,s*E*E+t,0,0,0,0,1),this}makeScale(A,e,t){return this.set(A,0,0,0,0,e,0,0,0,0,t,0,0,0,0,1),this}makeShear(A,e,t,n,s,B){return this.set(1,t,s,0,A,1,B,0,e,n,1,0,0,0,0,1),this}compose(A,e,t){let n=this.elements,s=e._x,B=e._y,g=e._z,E=e._w,Q=s+s,o=B+B,C=g+g,r=s*Q,I=s*o,l=s*C,w=B*o,a=B*C,h=g*C,u=E*Q,M=E*o,p=E*C,y=t.x,R=t.y,c=t.z;return n[0]=(1-(w+h))*y,n[1]=(I+p)*y,n[2]=(l-M)*y,n[3]=0,n[4]=(I-p)*R,n[5]=(1-(r+h))*R,n[6]=(a+u)*R,n[7]=0,n[8]=(l+M)*c,n[9]=(a-u)*c,n[10]=(1-(r+w))*c,n[11]=0,n[12]=A.x,n[13]=A.y,n[14]=A.z,n[15]=1,this}decompose(A,e,t){let n=this.elements;A.x=n[12],A.y=n[13],A.z=n[14];let s=this.determinantAffine();if(s===0)return t.set(1,1,1),e.identity(),this;let B=di.set(n[0],n[1],n[2]).length(),g=di.set(n[4],n[5],n[6]).length(),E=di.set(n[8],n[9],n[10]).length();s<0&&(B=-B),it.copy(this);let Q=1/B,o=1/g,C=1/E;return it.elements[0]*=Q,it.elements[1]*=Q,it.elements[2]*=Q,it.elements[4]*=o,it.elements[5]*=o,it.elements[6]*=o,it.elements[8]*=C,it.elements[9]*=C,it.elements[10]*=C,e.setFromRotationMatrix(it),t.x=B,t.y=g,t.z=E,this}makePerspective(A,e,t,n,s,B,g=Xe,E=!1){let Q=this.elements,o=2*s/(e-A),C=2*s/(t-n),r=(e+A)/(e-A),I=(t+n)/(t-n),l,w;if(E)l=s/(B-s),w=B*s/(B-s);else if(g===Xe)l=-(B+s)/(B-s),w=-2*B*s/(B-s);else if(g===ki)l=-B/(B-s),w=-B*s/(B-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+g);return Q[0]=o,Q[4]=0,Q[8]=r,Q[12]=0,Q[1]=0,Q[5]=C,Q[9]=I,Q[13]=0,Q[2]=0,Q[6]=0,Q[10]=l,Q[14]=w,Q[3]=0,Q[7]=0,Q[11]=-1,Q[15]=0,this}makeOrthographic(A,e,t,n,s,B,g=Xe,E=!1){let Q=this.elements,o=2/(e-A),C=2/(t-n),r=-(e+A)/(e-A),I=-(t+n)/(t-n),l,w;if(E)l=1/(B-s),w=B/(B-s);else if(g===Xe)l=-2/(B-s),w=-(B+s)/(B-s);else if(g===ki)l=-1/(B-s),w=-s/(B-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+g);return Q[0]=o,Q[4]=0,Q[8]=0,Q[12]=r,Q[1]=0,Q[5]=C,Q[9]=0,Q[13]=I,Q[2]=0,Q[6]=0,Q[10]=l,Q[14]=w,Q[3]=0,Q[7]=0,Q[11]=0,Q[15]=1,this}equals(A){let e=this.elements,t=A.elements;for(let n=0;n<16;n++)if(e[n]!==t[n])return!1;return!0}fromArray(A,e=0){for(let t=0;t<16;t++)this.elements[t]=A[t+e];return this}toArray(A=[],e=0){let t=this.elements;return A[e]=t[0],A[e+1]=t[1],A[e+2]=t[2],A[e+3]=t[3],A[e+4]=t[4],A[e+5]=t[5],A[e+6]=t[6],A[e+7]=t[7],A[e+8]=t[8],A[e+9]=t[9],A[e+10]=t[10],A[e+11]=t[11],A[e+12]=t[12],A[e+13]=t[13],A[e+14]=t[14],A[e+15]=t[15],A}},di=new T,it=new $A,lr=new T(0,0,0),fr=new T(1,1,1),Yt=new T,vn=new T,Pe=new T,YE=new $A,PE=new $e,Ft=class i{constructor(A=0,e=0,t=0,n=i.DEFAULT_ORDER){this.isEuler=!0,this._x=A,this._y=e,this._z=t,this._order=n}get x(){return this._x}set x(A){this._x=A,this._onChangeCallback()}get y(){return this._y}set y(A){this._y=A,this._onChangeCallback()}get z(){return this._z}set z(A){this._z=A,this._onChangeCallback()}get order(){return this._order}set order(A){this._order=A,this._onChangeCallback()}set(A,e,t,n=this._order){return this._x=A,this._y=e,this._z=t,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(A){return this._x=A._x,this._y=A._y,this._z=A._z,this._order=A._order,this._onChangeCallback(),this}setFromRotationMatrix(A,e=this._order,t=!0){let n=A.elements,s=n[0],B=n[4],g=n[8],E=n[1],Q=n[5],o=n[9],C=n[2],r=n[6],I=n[10];switch(e){case"XYZ":this._y=Math.asin(KA(g,-1,1)),Math.abs(g)<.9999999?(this._x=Math.atan2(-o,I),this._z=Math.atan2(-B,s)):(this._x=Math.atan2(r,Q),this._z=0);break;case"YXZ":this._x=Math.asin(-KA(o,-1,1)),Math.abs(o)<.9999999?(this._y=Math.atan2(g,I),this._z=Math.atan2(E,Q)):(this._y=Math.atan2(-C,s),this._z=0);break;case"ZXY":this._x=Math.asin(KA(r,-1,1)),Math.abs(r)<.9999999?(this._y=Math.atan2(-C,I),this._z=Math.atan2(-B,Q)):(this._y=0,this._z=Math.atan2(E,s));break;case"ZYX":this._y=Math.asin(-KA(C,-1,1)),Math.abs(C)<.9999999?(this._x=Math.atan2(r,I),this._z=Math.atan2(E,s)):(this._x=0,this._z=Math.atan2(-B,Q));break;case"YZX":this._z=Math.asin(KA(E,-1,1)),Math.abs(E)<.9999999?(this._x=Math.atan2(-o,Q),this._y=Math.atan2(-C,s)):(this._x=0,this._y=Math.atan2(g,I));break;case"XZY":this._z=Math.asin(-KA(B,-1,1)),Math.abs(B)<.9999999?(this._x=Math.atan2(r,Q),this._y=Math.atan2(g,s)):(this._x=Math.atan2(-o,I),this._y=0);break;default:mA("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,t===!0&&this._onChangeCallback(),this}setFromQuaternion(A,e,t){return YE.makeRotationFromQuaternion(A),this.setFromRotationMatrix(YE,e,t)}setFromVector3(A,e=this._order){return this.set(A.x,A.y,A.z,e)}reorder(A){return PE.setFromEuler(this),this.setFromQuaternion(PE,A)}equals(A){return A._x===this._x&&A._y===this._y&&A._z===this._z&&A._order===this._order}fromArray(A){return this._x=A[0],this._y=A[1],this._z=A[2],A[3]!==void 0&&(this._order=A[3]),this._onChangeCallback(),this}toArray(A=[],e=0){return A[e]=this._x,A[e+1]=this._y,A[e+2]=this._z,A[e+3]=this._order,A}_onChange(A){return this._onChangeCallback=A,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ft.DEFAULT_ORDER="XYZ";vi=class{constructor(){this.mask=1}set(A){this.mask=(1<<A|0)>>>0}enable(A){this.mask|=1<<A|0}enableAll(){this.mask=-1}toggle(A){this.mask^=1<<A|0}disable(A){this.mask&=~(1<<A|0)}disableAll(){this.mask=0}test(A){return(this.mask&A.mask)!==0}isEnabled(A){return(this.mask&(1<<A|0))!==0}},dr=0,TE=new T,wi=new $e,Dt=new $A,bn=new T,en=new T,wr=new T,ur=new $e,vE=new T(1,0,0),bE=new T(0,1,0),JE=new T(0,0,1),_E={type:"added"},Dr={type:"removed"},ui={type:"childadded",child:null},PB={type:"childremoved",child:null},Le=class i extends ct{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:dr++}),this.uuid=Xi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let A=new T,e=new Ft,t=new $e,n=new T(1,1,1);function s(){t.setFromEuler(e,!1)}function B(){e.setFromQuaternion(t,void 0,!1)}e._onChange(s),t._onChange(B),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:A},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:t},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new $A},normalMatrix:{value:new UA}}),this.matrix=new $A,this.matrixWorld=new $A,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new vi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(A){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(A),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(A){return this.quaternion.premultiply(A),this}setRotationFromAxisAngle(A,e){this.quaternion.setFromAxisAngle(A,e)}setRotationFromEuler(A){this.quaternion.setFromEuler(A,!0)}setRotationFromMatrix(A){this.quaternion.setFromRotationMatrix(A)}setRotationFromQuaternion(A){this.quaternion.copy(A)}rotateOnAxis(A,e){return wi.setFromAxisAngle(A,e),this.quaternion.multiply(wi),this}rotateOnWorldAxis(A,e){return wi.setFromAxisAngle(A,e),this.quaternion.premultiply(wi),this}rotateX(A){return this.rotateOnAxis(vE,A)}rotateY(A){return this.rotateOnAxis(bE,A)}rotateZ(A){return this.rotateOnAxis(JE,A)}translateOnAxis(A,e){return TE.copy(A).applyQuaternion(this.quaternion),this.position.add(TE.multiplyScalar(e)),this}translateX(A){return this.translateOnAxis(vE,A)}translateY(A){return this.translateOnAxis(bE,A)}translateZ(A){return this.translateOnAxis(JE,A)}localToWorld(A){return this.updateWorldMatrix(!0,!1),A.applyMatrix4(this.matrixWorld)}worldToLocal(A){return this.updateWorldMatrix(!0,!1),A.applyMatrix4(Dt.copy(this.matrixWorld).invert())}lookAt(A,e,t){A.isVector3?bn.copy(A):bn.set(A,e,t);let n=this.parent;this.updateWorldMatrix(!0,!1),en.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Dt.lookAt(en,bn,this.up):Dt.lookAt(bn,en,this.up),this.quaternion.setFromRotationMatrix(Dt),n&&(Dt.extractRotation(n.matrixWorld),wi.setFromRotationMatrix(Dt),this.quaternion.premultiply(wi.invert()))}add(A){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return A===this?(FA("Object3D.add: object can't be added as a child of itself.",A),this):(A&&A.isObject3D?(A.removeFromParent(),A.parent=this,this.children.push(A),A.dispatchEvent(_E),ui.child=A,this.dispatchEvent(ui),ui.child=null):FA("Object3D.add: object not an instance of THREE.Object3D.",A),this)}remove(A){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.remove(arguments[t]);return this}let e=this.children.indexOf(A);return e!==-1&&(A.parent=null,this.children.splice(e,1),A.dispatchEvent(Dr),PB.child=A,this.dispatchEvent(PB),PB.child=null),this}removeFromParent(){let A=this.parent;return A!==null&&A.remove(this),this}clear(){return this.remove(...this.children)}attach(A){return this.updateWorldMatrix(!0,!1),Dt.copy(this.matrixWorld).invert(),A.parent!==null&&(A.parent.updateWorldMatrix(!0,!1),Dt.multiply(A.parent.matrixWorld)),A.applyMatrix4(Dt),A.removeFromParent(),A.parent=this,this.children.push(A),A.updateWorldMatrix(!1,!0),A.dispatchEvent(_E),ui.child=A,this.dispatchEvent(ui),ui.child=null,this}getObjectById(A){return this.getObjectByProperty("id",A)}getObjectByName(A){return this.getObjectByProperty("name",A)}getObjectByProperty(A,e){if(this[A]===e)return this;for(let t=0,n=this.children.length;t<n;t++){let B=this.children[t].getObjectByProperty(A,e);if(B!==void 0)return B}}getObjectsByProperty(A,e,t=[]){this[A]===e&&t.push(this);let n=this.children;for(let s=0,B=n.length;s<B;s++)n[s].getObjectsByProperty(A,e,t);return t}getWorldPosition(A){return this.updateWorldMatrix(!0,!1),A.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(A){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(en,A,wr),A}getWorldScale(A){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(en,ur,A),A}getWorldDirection(A){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return A.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(A){A(this);let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].traverse(A)}traverseVisible(A){if(this.visible===!1)return;A(this);let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].traverseVisible(A)}traverseAncestors(A){let e=this.parent;e!==null&&(A(e),e.traverseAncestors(A))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let A=this.pivot;if(A!==null){let e=A.x,t=A.y,n=A.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*t-s[8]*n,s[13]+=t-s[1]*e-s[5]*t-s[9]*n,s[14]+=n-s[2]*e-s[6]*t-s[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(A){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||A)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,A=!0);let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].updateMatrixWorld(A)}updateWorldMatrix(A,e,t=!1){let n=this.parent;if(A===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0),e===!0){let s=this.children;for(let B=0,g=s.length;B<g;B++)s[B].updateWorldMatrix(!1,!0,t)}}toJSON(A){let e=A===void 0||typeof A=="string",t={};e&&(A={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},t.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(n.type="InstancedMesh",n.count=this.count,n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(g=>({...g,boundingBox:g.boundingBox?g.boundingBox.toJSON():void 0,boundingSphere:g.boundingSphere?g.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(g=>({...g})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(A),n.indirectTexture=this._indirectTexture.toJSON(A),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(A)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function s(g,E){return g[E.uuid]===void 0&&(g[E.uuid]=E.toJSON(A)),E.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(A).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(A).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(A.geometries,this.geometry);let g=this.geometry.parameters;if(g!==void 0&&g.shapes!==void 0){let E=g.shapes;if(Array.isArray(E))for(let Q=0,o=E.length;Q<o;Q++){let C=E[Q];s(A.shapes,C)}else s(A.shapes,E)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(A.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let g=[];for(let E=0,Q=this.material.length;E<Q;E++)g.push(s(A.materials,this.material[E]));n.material=g}else n.material=s(A.materials,this.material);if(this.children.length>0){n.children=[];for(let g=0;g<this.children.length;g++)n.children.push(this.children[g].toJSON(A).object)}if(this.animations.length>0){n.animations=[];for(let g=0;g<this.animations.length;g++){let E=this.animations[g];n.animations.push(s(A.animations,E))}}if(e){let g=B(A.geometries),E=B(A.materials),Q=B(A.textures),o=B(A.images),C=B(A.shapes),r=B(A.skeletons),I=B(A.animations),l=B(A.nodes);g.length>0&&(t.geometries=g),E.length>0&&(t.materials=E),Q.length>0&&(t.textures=Q),o.length>0&&(t.images=o),C.length>0&&(t.shapes=C),r.length>0&&(t.skeletons=r),I.length>0&&(t.animations=I),l.length>0&&(t.nodes=l)}return t.object=n,t;function B(g){let E=[];for(let Q in g){let o=g[Q];delete o.metadata,E.push(o)}return E}}clone(A){return new this.constructor().copy(this,A)}copy(A,e=!0){if(this.name=A.name,this.up.copy(A.up),this.position.copy(A.position),this.rotation.order=A.rotation.order,this.quaternion.copy(A.quaternion),this.scale.copy(A.scale),this.pivot=A.pivot!==null?A.pivot.clone():null,this.matrix.copy(A.matrix),this.matrixWorld.copy(A.matrixWorld),this.matrixAutoUpdate=A.matrixAutoUpdate,this.matrixWorldAutoUpdate=A.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=A.matrixWorldNeedsUpdate,this.layers.mask=A.layers.mask,this.visible=A.visible,this.castShadow=A.castShadow,this.receiveShadow=A.receiveShadow,this.frustumCulled=A.frustumCulled,this.renderOrder=A.renderOrder,this.static=A.static,this.animations=A.animations.slice(),this.userData=JSON.parse(JSON.stringify(A.userData)),e===!0)for(let t=0;t<A.children.length;t++){let n=A.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Le.DEFAULT_UP=new T(0,1,0);Le.DEFAULT_MATRIX_AUTO_UPDATE=!0;Le.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;at=class extends Le{constructor(){super(),this.isGroup=!0,this.type="Group"}},pr={type:"move"},bi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new at,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new at,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new T,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new T),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new at,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new T,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new T,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(A){return this._targetRay!==null&&this._targetRay.dispatchEvent(A),this._grip!==null&&this._grip.dispatchEvent(A),this._hand!==null&&this._hand.dispatchEvent(A),this}connect(A){if(A&&A.hand){let e=this._hand;if(e)for(let t of A.hand.values())this._getHandJoint(e,t)}return this.dispatchEvent({type:"connected",data:A}),this}disconnect(A){return this.dispatchEvent({type:"disconnected",data:A}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(A,e,t){let n=null,s=null,B=null,g=this._targetRay,E=this._grip,Q=this._hand;if(A&&e.session.visibilityState!=="visible-blurred"){if(Q&&A.hand){B=!0;for(let w of A.hand.values()){let a=e.getJointPose(w,t),h=this._getHandJoint(Q,w);a!==null&&(h.matrix.fromArray(a.transform.matrix),h.matrix.decompose(h.position,h.quaternion,h.scale),h.matrixWorldNeedsUpdate=!0,h.jointRadius=a.radius),h.visible=a!==null}let o=Q.joints["index-finger-tip"],C=Q.joints["thumb-tip"],r=o.position.distanceTo(C.position),I=.02,l=.005;Q.inputState.pinching&&r>I+l?(Q.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:A.handedness,target:this})):!Q.inputState.pinching&&r<=I-l&&(Q.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:A.handedness,target:this}))}else E!==null&&A.gripSpace&&(s=e.getPose(A.gripSpace,t),s!==null&&(E.matrix.fromArray(s.transform.matrix),E.matrix.decompose(E.position,E.quaternion,E.scale),E.matrixWorldNeedsUpdate=!0,s.linearVelocity?(E.hasLinearVelocity=!0,E.linearVelocity.copy(s.linearVelocity)):E.hasLinearVelocity=!1,s.angularVelocity?(E.hasAngularVelocity=!0,E.angularVelocity.copy(s.angularVelocity)):E.hasAngularVelocity=!1,E.eventsEnabled&&E.dispatchEvent({type:"gripUpdated",data:A,target:this})));g!==null&&(n=e.getPose(A.targetRaySpace,t),n===null&&s!==null&&(n=s),n!==null&&(g.matrix.fromArray(n.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,n.linearVelocity?(g.hasLinearVelocity=!0,g.linearVelocity.copy(n.linearVelocity)):g.hasLinearVelocity=!1,n.angularVelocity?(g.hasAngularVelocity=!0,g.angularVelocity.copy(n.angularVelocity)):g.hasAngularVelocity=!1,this.dispatchEvent(pr)))}return g!==null&&(g.visible=n!==null),E!==null&&(E.visible=s!==null),Q!==null&&(Q.visible=B!==null),this}_getHandJoint(A,e){if(A.joints[e.jointName]===void 0){let t=new at;t.matrixAutoUpdate=!1,t.visible=!1,A.joints[e.jointName]=t,A.add(t)}return A.joints[e.jointName]}},JQ={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pt={h:0,s:0,l:0},Jn={h:0,s:0,l:0};LA=class{constructor(A,e,t){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(A,e,t)}set(A,e,t){if(e===void 0&&t===void 0){let n=A;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(A,e,t);return this}setScalar(A){return this.r=A,this.g=A,this.b=A,this}setHex(A,e=He){return A=Math.floor(A),this.r=(A>>16&255)/255,this.g=(A>>8&255)/255,this.b=(A&255)/255,_A.colorSpaceToWorking(this,e),this}setRGB(A,e,t,n=_A.workingColorSpace){return this.r=A,this.g=e,this.b=t,_A.colorSpaceToWorking(this,n),this}setHSL(A,e,t,n=_A.workingColorSpace){if(A=Ng(A,1),e=KA(e,0,1),t=KA(t,0,1),e===0)this.r=this.g=this.b=t;else{let s=t<=.5?t*(1+e):t+e-t*e,B=2*t-s;this.r=TB(B,s,A+1/3),this.g=TB(B,s,A),this.b=TB(B,s,A-1/3)}return _A.colorSpaceToWorking(this,n),this}setStyle(A,e=He){function t(s){s!==void 0&&parseFloat(s)<1&&mA("Color: Alpha component of "+A+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(A)){let s,B=n[1],g=n[2];switch(B){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(g))return t(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(g))return t(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(g))return t(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:mA("Color: Unknown color model "+A)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(A)){let s=n[1],B=s.length;if(B===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(B===6)return this.setHex(parseInt(s,16),e);mA("Color: Invalid hex color "+A)}else if(A&&A.length>0)return this.setColorName(A,e);return this}setColorName(A,e=He){let t=JQ[A.toLowerCase()];return t!==void 0?this.setHex(t,e):mA("Color: Unknown color "+A),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(A){return this.r=A.r,this.g=A.g,this.b=A.b,this}copySRGBToLinear(A){return this.r=mt(A.r),this.g=mt(A.g),this.b=mt(A.b),this}copyLinearToSRGB(A){return this.r=Ui(A.r),this.g=Ui(A.g),this.b=Ui(A.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(A=He){return _A.workingToColorSpace(Se.copy(this),A),Math.round(KA(Se.r*255,0,255))*65536+Math.round(KA(Se.g*255,0,255))*256+Math.round(KA(Se.b*255,0,255))}getHexString(A=He){return("000000"+this.getHex(A).toString(16)).slice(-6)}getHSL(A,e=_A.workingColorSpace){_A.workingToColorSpace(Se.copy(this),e);let t=Se.r,n=Se.g,s=Se.b,B=Math.max(t,n,s),g=Math.min(t,n,s),E,Q,o=(g+B)/2;if(g===B)E=0,Q=0;else{let C=B-g;switch(Q=o<=.5?C/(B+g):C/(2-B-g),B){case t:E=(n-s)/C+(n<s?6:0);break;case n:E=(s-t)/C+2;break;case s:E=(t-n)/C+4;break}E/=6}return A.h=E,A.s=Q,A.l=o,A}getRGB(A,e=_A.workingColorSpace){return _A.workingToColorSpace(Se.copy(this),e),A.r=Se.r,A.g=Se.g,A.b=Se.b,A}getStyle(A=He){_A.workingToColorSpace(Se.copy(this),A);let e=Se.r,t=Se.g,n=Se.b;return A!==He?`color(${A} ${e.toFixed(3)} ${t.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(t*255)},${Math.round(n*255)})`}offsetHSL(A,e,t){return this.getHSL(Pt),this.setHSL(Pt.h+A,Pt.s+e,Pt.l+t)}add(A){return this.r+=A.r,this.g+=A.g,this.b+=A.b,this}addColors(A,e){return this.r=A.r+e.r,this.g=A.g+e.g,this.b=A.b+e.b,this}addScalar(A){return this.r+=A,this.g+=A,this.b+=A,this}sub(A){return this.r=Math.max(0,this.r-A.r),this.g=Math.max(0,this.g-A.g),this.b=Math.max(0,this.b-A.b),this}multiply(A){return this.r*=A.r,this.g*=A.g,this.b*=A.b,this}multiplyScalar(A){return this.r*=A,this.g*=A,this.b*=A,this}lerp(A,e){return this.r+=(A.r-this.r)*e,this.g+=(A.g-this.g)*e,this.b+=(A.b-this.b)*e,this}lerpColors(A,e,t){return this.r=A.r+(e.r-A.r)*t,this.g=A.g+(e.g-A.g)*t,this.b=A.b+(e.b-A.b)*t,this}lerpHSL(A,e){this.getHSL(Pt),A.getHSL(Jn);let t=En(Pt.h,Jn.h,e),n=En(Pt.s,Jn.s,e),s=En(Pt.l,Jn.l,e);return this.setHSL(t,n,s),this}setFromVector3(A){return this.r=A.x,this.g=A.y,this.b=A.z,this}applyMatrix3(A){let e=this.r,t=this.g,n=this.b,s=A.elements;return this.r=s[0]*e+s[3]*t+s[6]*n,this.g=s[1]*e+s[4]*t+s[7]*n,this.b=s[2]*e+s[5]*t+s[8]*n,this}equals(A){return A.r===this.r&&A.g===this.g&&A.b===this.b}fromArray(A,e=0){return this.r=A[e],this.g=A[e+1],this.b=A[e+2],this}toArray(A=[],e=0){return A[e]=this.r,A[e+1]=this.g,A[e+2]=this.b,A}fromBufferAttribute(A,e){return this.r=A.getX(e),this.g=A.getY(e),this.b=A.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Se=new LA;LA.NAMES=JQ;_t=class extends Le{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ft,this.environmentIntensity=1,this.environmentRotation=new Ft,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(A,e){return super.copy(A,e),this.background=A.background!==null?A.background.clone():null,this.environment=A.environment!==null?A.environment.clone():null,this.fog=A.fog!==null?A.fog.clone():null,this.backgroundBlurriness=A.backgroundBlurriness,this.backgroundIntensity=A.backgroundIntensity,this.backgroundRotation.copy(A.backgroundRotation),this.environmentIntensity=A.environmentIntensity,this.environmentRotation.copy(A.environmentRotation),this.overrideMaterial=A.overrideMaterial!==null?A.overrideMaterial.clone():null,this.matrixAutoUpdate=A.matrixAutoUpdate,this}toJSON(A){let e=super.toJSON(A);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},nt=new T,pt=new T,vB=new T,Rt=new T,Di=new T,pi=new T,KE=new T,bB=new T,JB=new T,_B=new T,KB=new se,OB=new se,ZB=new se,Jt=class i{constructor(A=new T,e=new T,t=new T){this.a=A,this.b=e,this.c=t}static getNormal(A,e,t,n){n.subVectors(t,e),nt.subVectors(A,e),n.cross(nt);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(A,e,t,n,s){nt.subVectors(n,e),pt.subVectors(t,e),vB.subVectors(A,e);let B=nt.dot(nt),g=nt.dot(pt),E=nt.dot(vB),Q=pt.dot(pt),o=pt.dot(vB),C=B*Q-g*g;if(C===0)return s.set(0,0,0),null;let r=1/C,I=(Q*E-g*o)*r,l=(B*o-g*E)*r;return s.set(1-I-l,l,I)}static containsPoint(A,e,t,n){return this.getBarycoord(A,e,t,n,Rt)===null?!1:Rt.x>=0&&Rt.y>=0&&Rt.x+Rt.y<=1}static getInterpolation(A,e,t,n,s,B,g,E){return this.getBarycoord(A,e,t,n,Rt)===null?(E.x=0,E.y=0,"z"in E&&(E.z=0),"w"in E&&(E.w=0),null):(E.setScalar(0),E.addScaledVector(s,Rt.x),E.addScaledVector(B,Rt.y),E.addScaledVector(g,Rt.z),E)}static getInterpolatedAttribute(A,e,t,n,s,B){return KB.setScalar(0),OB.setScalar(0),ZB.setScalar(0),KB.fromBufferAttribute(A,e),OB.fromBufferAttribute(A,t),ZB.fromBufferAttribute(A,n),B.setScalar(0),B.addScaledVector(KB,s.x),B.addScaledVector(OB,s.y),B.addScaledVector(ZB,s.z),B}static isFrontFacing(A,e,t,n){return nt.subVectors(t,e),pt.subVectors(A,e),nt.cross(pt).dot(n)<0}set(A,e,t){return this.a.copy(A),this.b.copy(e),this.c.copy(t),this}setFromPointsAndIndices(A,e,t,n){return this.a.copy(A[e]),this.b.copy(A[t]),this.c.copy(A[n]),this}setFromAttributeAndIndices(A,e,t,n){return this.a.fromBufferAttribute(A,e),this.b.fromBufferAttribute(A,t),this.c.fromBufferAttribute(A,n),this}clone(){return new this.constructor().copy(this)}copy(A){return this.a.copy(A.a),this.b.copy(A.b),this.c.copy(A.c),this}getArea(){return nt.subVectors(this.c,this.b),pt.subVectors(this.a,this.b),nt.cross(pt).length()*.5}getMidpoint(A){return A.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(A){return i.getNormal(this.a,this.b,this.c,A)}getPlane(A){return A.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(A,e){return i.getBarycoord(A,this.a,this.b,this.c,e)}getInterpolation(A,e,t,n,s){return i.getInterpolation(A,this.a,this.b,this.c,e,t,n,s)}containsPoint(A){return i.containsPoint(A,this.a,this.b,this.c)}isFrontFacing(A){return i.isFrontFacing(this.a,this.b,this.c,A)}intersectsBox(A){return A.intersectsTriangle(this)}closestPointToPoint(A,e){let t=this.a,n=this.b,s=this.c,B,g;Di.subVectors(n,t),pi.subVectors(s,t),bB.subVectors(A,t);let E=Di.dot(bB),Q=pi.dot(bB);if(E<=0&&Q<=0)return e.copy(t);JB.subVectors(A,n);let o=Di.dot(JB),C=pi.dot(JB);if(o>=0&&C<=o)return e.copy(n);let r=E*C-o*Q;if(r<=0&&E>=0&&o<=0&&E-o>0)return B=E/(E-o),e.copy(t).addScaledVector(Di,B);_B.subVectors(A,s);let I=Di.dot(_B),l=pi.dot(_B);if(l>=0&&I<=l)return e.copy(s);let w=I*Q-E*l;if(w<=0&&Q>=0&&l<=0)return g=Q/(Q-l),e.copy(t).addScaledVector(pi,g);let a=o*l-I*C;if(a<=0&&C-o>=0&&I-l>=0)return KE.subVectors(s,n),g=(C-o)/(C-o+(I-l)),e.copy(n).addScaledVector(KE,g);let h=1/(a+w+r);return B=w*h,g=r*h,e.copy(t).addScaledVector(Di,B).addScaledVector(pi,g)}equals(A){return A.a.equals(this.a)&&A.b.equals(this.b)&&A.c.equals(this.c)}},Kt=class{constructor(A=new T(1/0,1/0,1/0),e=new T(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=A,this.max=e}set(A,e){return this.min.copy(A),this.max.copy(e),this}setFromArray(A){this.makeEmpty();for(let e=0,t=A.length;e<t;e+=3)this.expandByPoint(st.fromArray(A,e));return this}setFromBufferAttribute(A){this.makeEmpty();for(let e=0,t=A.count;e<t;e++)this.expandByPoint(st.fromBufferAttribute(A,e));return this}setFromPoints(A){this.makeEmpty();for(let e=0,t=A.length;e<t;e++)this.expandByPoint(A[e]);return this}setFromCenterAndSize(A,e){let t=st.copy(e).multiplyScalar(.5);return this.min.copy(A).sub(t),this.max.copy(A).add(t),this}setFromObject(A,e=!1){return this.makeEmpty(),this.expandByObject(A,e)}clone(){return new this.constructor().copy(this)}copy(A){return this.min.copy(A.min),this.max.copy(A.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(A){return this.isEmpty()?A.set(0,0,0):A.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(A){return this.isEmpty()?A.set(0,0,0):A.subVectors(this.max,this.min)}expandByPoint(A){return this.min.min(A),this.max.max(A),this}expandByVector(A){return this.min.sub(A),this.max.add(A),this}expandByScalar(A){return this.min.addScalar(-A),this.max.addScalar(A),this}expandByObject(A,e=!1){A.updateWorldMatrix(!1,!1);let t=A.geometry;if(t!==void 0){let s=t.getAttribute("position");if(e===!0&&s!==void 0&&A.isInstancedMesh!==!0&&A.isBatchedMesh!==!0)for(let B=0,g=s.count;B<g;B++)A.isMesh===!0?A.getVertexPosition(B,st):st.fromBufferAttribute(s,B),st.applyMatrix4(A.matrixWorld),this.expandByPoint(st);else A.boundingBox!==void 0?(A.boundingBox===null&&A.computeBoundingBox(),_n.copy(A.boundingBox)):(t.boundingBox===null&&t.computeBoundingBox(),_n.copy(t.boundingBox)),_n.applyMatrix4(A.matrixWorld),this.union(_n)}let n=A.children;for(let s=0,B=n.length;s<B;s++)this.expandByObject(n[s],e);return this}containsPoint(A){return A.x>=this.min.x&&A.x<=this.max.x&&A.y>=this.min.y&&A.y<=this.max.y&&A.z>=this.min.z&&A.z<=this.max.z}containsBox(A){return this.min.x<=A.min.x&&A.max.x<=this.max.x&&this.min.y<=A.min.y&&A.max.y<=this.max.y&&this.min.z<=A.min.z&&A.max.z<=this.max.z}getParameter(A,e){return e.set((A.x-this.min.x)/(this.max.x-this.min.x),(A.y-this.min.y)/(this.max.y-this.min.y),(A.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(A){return A.max.x>=this.min.x&&A.min.x<=this.max.x&&A.max.y>=this.min.y&&A.min.y<=this.max.y&&A.max.z>=this.min.z&&A.min.z<=this.max.z}intersectsSphere(A){return this.clampPoint(A.center,st),st.distanceToSquared(A.center)<=A.radius*A.radius}intersectsPlane(A){let e,t;return A.normal.x>0?(e=A.normal.x*this.min.x,t=A.normal.x*this.max.x):(e=A.normal.x*this.max.x,t=A.normal.x*this.min.x),A.normal.y>0?(e+=A.normal.y*this.min.y,t+=A.normal.y*this.max.y):(e+=A.normal.y*this.max.y,t+=A.normal.y*this.min.y),A.normal.z>0?(e+=A.normal.z*this.min.z,t+=A.normal.z*this.max.z):(e+=A.normal.z*this.max.z,t+=A.normal.z*this.min.z),e<=-A.constant&&t>=-A.constant}intersectsTriangle(A){if(this.isEmpty())return!1;this.getCenter(tn),Kn.subVectors(this.max,tn),Ri.subVectors(A.a,tn),yi.subVectors(A.b,tn),Mi.subVectors(A.c,tn),Tt.subVectors(yi,Ri),vt.subVectors(Mi,yi),ni.subVectors(Ri,Mi);let e=[0,-Tt.z,Tt.y,0,-vt.z,vt.y,0,-ni.z,ni.y,Tt.z,0,-Tt.x,vt.z,0,-vt.x,ni.z,0,-ni.x,-Tt.y,Tt.x,0,-vt.y,vt.x,0,-ni.y,ni.x,0];return!VB(e,Ri,yi,Mi,Kn)||(e=[1,0,0,0,1,0,0,0,1],!VB(e,Ri,yi,Mi,Kn))?!1:(On.crossVectors(Tt,vt),e=[On.x,On.y,On.z],VB(e,Ri,yi,Mi,Kn))}clampPoint(A,e){return e.copy(A).clamp(this.min,this.max)}distanceToPoint(A){return this.clampPoint(A,st).distanceTo(A)}getBoundingSphere(A){return this.isEmpty()?A.makeEmpty():(this.getCenter(A.center),A.radius=this.getSize(st).length()*.5),A}intersect(A){return this.min.max(A.min),this.max.min(A.max),this.isEmpty()&&this.makeEmpty(),this}union(A){return this.min.min(A.min),this.max.max(A.max),this}applyMatrix4(A){return this.isEmpty()?this:(yt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(A),yt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(A),yt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(A),yt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(A),yt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(A),yt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(A),yt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(A),yt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(A),this.setFromPoints(yt),this)}translate(A){return this.min.add(A),this.max.add(A),this}equals(A){return A.min.equals(this.min)&&A.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(A){return this.min.fromArray(A.min),this.max.fromArray(A.max),this}},yt=[new T,new T,new T,new T,new T,new T,new T,new T],st=new T,_n=new Kt,Ri=new T,yi=new T,Mi=new T,Tt=new T,vt=new T,ni=new T,tn=new T,Kn=new T,On=new T,si=new T;re=new T,Zn=new OA,Rr=0,Ee=class extends ct{constructor(A,e,t=!1){if(super(),Array.isArray(A))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Rr++}),this.name="",this.array=A,this.itemSize=e,this.count=A!==void 0?A.length/e:0,this.normalized=t,this.usage=NQ,this.updateRanges=[],this.gpuType=Qt,this.version=0,this._normalizationScale=A!==void 0?Yg(A):void 0}onUploadCallback(){}set needsUpdate(A){A===!0&&this.version++}setUsage(A){return this.usage=A,this}addUpdateRange(A,e){this.updateRanges.push({start:A,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(A){return this.name=A.name,this.array=new A.array.constructor(A.array),this.itemSize=A.itemSize,this.count=A.count,this.normalized=A.normalized,this.usage=A.usage,this.gpuType=A.gpuType,this._normalizationScale=A._normalizationScale,this}copyAt(A,e,t){A*=this.itemSize,t*=e.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[A+n]=e.array[t+n];return this}copyArray(A){return this.array.set(A),this}applyMatrix3(A){if(this.itemSize===2)for(let e=0,t=this.count;e<t;e++)Zn.fromBufferAttribute(this,e),Zn.applyMatrix3(A),this.setXY(e,Zn.x,Zn.y);else if(this.itemSize===3)for(let e=0,t=this.count;e<t;e++)re.fromBufferAttribute(this,e),re.applyMatrix3(A),this.setXYZ(e,re.x,re.y,re.z);return this}applyMatrix4(A){for(let e=0,t=this.count;e<t;e++)re.fromBufferAttribute(this,e),re.applyMatrix4(A),this.setXYZ(e,re.x,re.y,re.z);return this}applyNormalMatrix(A){for(let e=0,t=this.count;e<t;e++)re.fromBufferAttribute(this,e),re.applyNormalMatrix(A),this.setXYZ(e,re.x,re.y,re.z);return this}transformDirection(A){for(let e=0,t=this.count;e<t;e++)re.fromBufferAttribute(this,e),re.transformDirection(A),this.setXYZ(e,re.x,re.y,re.z);return this}set(A,e=0){return this.array.set(A,e),this}getComponent(A,e){let t=this.array[A*this.itemSize+e];return this.normalized&&(t=this._denormalize(t)),t}setComponent(A,e,t){return this.normalized&&(t=this._normalize(t)),this.array[A*this.itemSize+e]=t,this}getX(A){let e=this.array[A*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(A,e){return this.normalized&&(e=this._normalize(e)),this.array[A*this.itemSize]=e,this}getY(A){let e=this.array[A*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(A,e){return this.normalized&&(e=this._normalize(e)),this.array[A*this.itemSize+1]=e,this}getZ(A){let e=this.array[A*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(A,e){return this.normalized&&(e=this._normalize(e)),this.array[A*this.itemSize+2]=e,this}getW(A){let e=this.array[A*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(A,e){return this.normalized&&(e=this._normalize(e)),this.array[A*this.itemSize+3]=e,this}setXY(A,e,t){return A*=this.itemSize,this.normalized&&(e=this._normalize(e),t=this._normalize(t)),this.array[A+0]=e,this.array[A+1]=t,this}setXYZ(A,e,t,n){return A*=this.itemSize,this.normalized&&(e=this._normalize(e),t=this._normalize(t),n=this._normalize(n)),this.array[A+0]=e,this.array[A+1]=t,this.array[A+2]=n,this}setXYZW(A,e,t,n,s){return A*=this.itemSize,this.normalized&&(e=this._normalize(e),t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[A+0]=e,this.array[A+1]=t,this.array[A+2]=n,this.array[A+3]=s,this}onUpload(A){return this.onUploadCallback=A,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let A={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return A.name=this.name,A.usage=this.usage,A.gpuType=this.gpuType,A}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(A){let e=this._normalizationScale;return e!==void 0?Math.max(A/e,-1):vQ(A,this.array)}_normalize(A){let e=this._normalizationScale;return e!==void 0?Math.round(A*e):bQ(A,this.array)}},Cn=class extends Ee{constructor(A,e,t){super(new Uint16Array(A),e,t)}},an=class extends Ee{constructor(A,e,t){super(new Uint32Array(A),e,t)}},qe=class extends Ee{constructor(A,e,t){super(new Float32Array(A),e,t)}},yr=new Kt,nn=new T,jB=new T,Ji=class{constructor(A=new T,e=-1){this.isSphere=!0,this.center=A,this.radius=e}set(A,e){return this.center.copy(A),this.radius=e,this}setFromPoints(A,e){let t=this.center;e!==void 0?t.copy(e):yr.setFromPoints(A).getCenter(t);let n=0;for(let s=0,B=A.length;s<B;s++)n=Math.max(n,t.distanceToSquared(A[s]));return this.radius=Math.sqrt(n),this}copy(A){return this.center.copy(A.center),this.radius=A.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(A){return A.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(A){return A.distanceTo(this.center)-this.radius}intersectsSphere(A){let e=this.radius+A.radius;return A.center.distanceToSquared(this.center)<=e*e}intersectsBox(A){return A.intersectsSphere(this)}intersectsPlane(A){return Math.abs(A.distanceToPoint(this.center))<=this.radius}clampPoint(A,e){let t=this.center.distanceToSquared(A);return e.copy(A),t>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(A){return this.isEmpty()?(A.makeEmpty(),A):(A.set(this.center,this.center),A.expandByScalar(this.radius),A)}applyMatrix4(A){return this.center.applyMatrix4(A),this.radius=this.radius*A.getMaxScaleOnAxis(),this}translate(A){return this.center.add(A),this}expandByPoint(A){if(this.isEmpty())return this.center.copy(A),this.radius=0,this;nn.subVectors(A,this.center);let e=nn.lengthSq();if(e>this.radius*this.radius){let t=Math.sqrt(e),n=(t-this.radius)*.5;this.center.addScaledVector(nn,n/t),this.radius+=n}return this}union(A){return A.isEmpty()?this:this.isEmpty()?(this.copy(A),this):(this.center.equals(A.center)===!0?this.radius=Math.max(this.radius,A.radius):(jB.subVectors(A.center,this.center).setLength(A.radius),this.expandByPoint(nn.copy(A.center).add(jB)),this.expandByPoint(nn.copy(A.center).sub(jB))),this)}equals(A){return A.center.equals(this.center)&&A.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(A){return this.radius=A.radius,this.center.fromArray(A.center),this}},Mr=0,ze=new $A,zB=new Le,mi=new T,Te=new Kt,sn=new Kt,we=new T,ht=class i extends ct{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Mr++}),this.uuid=Xi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(A){return Array.isArray(A)?this.index=new(Xo(A)?an:Cn)(A,1):this.index=A,this}setIndirect(A,e=0){return this.indirect=A,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(A){return this.attributes[A]}setAttribute(A,e){return this.attributes[A]=e,this}deleteAttribute(A){return delete this.attributes[A],this}hasAttribute(A){return this.attributes[A]!==void 0}addGroup(A,e,t=0){this.groups.push({start:A,count:e,materialIndex:t})}clearGroups(){this.groups=[]}setDrawRange(A,e){this.drawRange.start=A,this.drawRange.count=e}applyMatrix4(A){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(A),e.needsUpdate=!0);let t=this.attributes.normal;if(t!==void 0){let s=new UA().getNormalMatrix(A);t.applyNormalMatrix(s),t.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(A),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(A){return ze.makeRotationFromQuaternion(A),this.applyMatrix4(ze),this}rotateX(A){return ze.makeRotationX(A),this.applyMatrix4(ze),this}rotateY(A){return ze.makeRotationY(A),this.applyMatrix4(ze),this}rotateZ(A){return ze.makeRotationZ(A),this.applyMatrix4(ze),this}translate(A,e,t){return ze.makeTranslation(A,e,t),this.applyMatrix4(ze),this}scale(A,e,t){return ze.makeScale(A,e,t),this.applyMatrix4(ze),this}lookAt(A){return zB.lookAt(A),zB.updateMatrix(),this.applyMatrix4(zB.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(mi).negate(),this.translate(mi.x,mi.y,mi.z),this}setFromPoints(A){let e=this.getAttribute("position");if(e===void 0){let t=[];for(let n=0,s=A.length;n<s;n++){let B=A[n];t.push(B.x,B.y,B.z||0)}this.setAttribute("position",new qe(t,3))}else{let t=Math.min(A.length,e.count);for(let n=0;n<t;n++){let s=A[n];e.setXYZ(n,s.x,s.y,s.z||0)}A.length>e.count&&mA("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Kt);let A=this.attributes.position,e=this.morphAttributes.position;if(A&&A.isGLBufferAttribute){FA("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new T(-1/0,-1/0,-1/0),new T(1/0,1/0,1/0));return}if(A!==void 0){if(this.boundingBox.setFromBufferAttribute(A),e)for(let t=0,n=e.length;t<n;t++){let s=e[t];Te.setFromBufferAttribute(s),this.morphTargetsRelative?(we.addVectors(this.boundingBox.min,Te.min),this.boundingBox.expandByPoint(we),we.addVectors(this.boundingBox.max,Te.max),this.boundingBox.expandByPoint(we)):(this.boundingBox.expandByPoint(Te.min),this.boundingBox.expandByPoint(Te.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&FA('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ji);let A=this.attributes.position,e=this.morphAttributes.position;if(A&&A.isGLBufferAttribute){FA("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new T,1/0);return}if(A){let t=this.boundingSphere.center;if(Te.setFromBufferAttribute(A),e)for(let s=0,B=e.length;s<B;s++){let g=e[s];sn.setFromBufferAttribute(g),this.morphTargetsRelative?(we.addVectors(Te.min,sn.min),Te.expandByPoint(we),we.addVectors(Te.max,sn.max),Te.expandByPoint(we)):(Te.expandByPoint(sn.min),Te.expandByPoint(sn.max))}Te.getCenter(t);let n=0;for(let s=0,B=A.count;s<B;s++)we.fromBufferAttribute(A,s),n=Math.max(n,t.distanceToSquared(we));if(e)for(let s=0,B=e.length;s<B;s++){let g=e[s],E=this.morphTargetsRelative;for(let Q=0,o=g.count;Q<o;Q++)we.fromBufferAttribute(g,Q),E&&(mi.fromBufferAttribute(A,Q),we.add(mi)),n=Math.max(n,t.distanceToSquared(we))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&FA('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let A=this.index,e=this.attributes;if(A===null||e.position===void 0||e.normal===void 0||e.uv===void 0){FA("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let t=e.position,n=e.normal,s=e.uv,B=this.getAttribute("tangent");(B===void 0||B.count!==t.count)&&(B=new Ee(new Float32Array(4*t.count),4),this.setAttribute("tangent",B));let g=[],E=[],Q=new Uint8Array(t.count);for(let x=0;x<t.count;x++)g[x]=new T,E[x]=new T;let o=new T,C=new T,r=new T,I=new OA,l=new OA,w=new OA,a=new T,h=new T;function u(x,L,G){Q[x]=Q[L]=Q[G]=1,o.fromBufferAttribute(t,x),C.fromBufferAttribute(t,L),r.fromBufferAttribute(t,G),I.fromBufferAttribute(s,x),l.fromBufferAttribute(s,L),w.fromBufferAttribute(s,G),C.sub(o),r.sub(o),l.sub(I),w.sub(I);let k=1/(l.x*w.y-w.x*l.y);isFinite(k)&&(a.copy(C).multiplyScalar(w.y).addScaledVector(r,-l.y).multiplyScalar(k),h.copy(r).multiplyScalar(l.x).addScaledVector(C,-w.x).multiplyScalar(k),g[x].add(a),g[L].add(a),g[G].add(a),E[x].add(h),E[L].add(h),E[G].add(h))}let M=this.groups;M.length===0&&(M=[{start:0,count:A.count}]);for(let x=0,L=M.length;x<L;++x){let G=M[x],k=G.start,_=G.count;for(let F=k,v=k+_;F<v;F+=3)u(A.getX(F+0),A.getX(F+1),A.getX(F+2))}let p=new T,y=new T,R=new T,c=new T;function D(x){R.fromBufferAttribute(n,x),c.copy(R);let L=g[x];p.copy(L),p.sub(R.multiplyScalar(R.dot(L))).normalize(),y.crossVectors(c,L);let k=y.dot(E[x])<0?-1:1;B.setXYZW(x,p.x,p.y,p.z,k)}for(let x=0,L=t.count;x<L;++x)Q[x]&&D(x);this._transformed=!0}computeVertexNormals(){let A=this.index,e=this.getAttribute("position");if(e!==void 0){let t=this.getAttribute("normal");if(t===void 0||t.count!==e.count)t=new Ee(new Float32Array(e.count*3),3),this.setAttribute("normal",t);else for(let r=0,I=t.count;r<I;r++)t.setXYZ(r,0,0,0);let n=new T,s=new T,B=new T,g=new T,E=new T,Q=new T,o=new T,C=new T;if(A)for(let r=0,I=A.count;r<I;r+=3){let l=A.getX(r+0),w=A.getX(r+1),a=A.getX(r+2);n.fromBufferAttribute(e,l),s.fromBufferAttribute(e,w),B.fromBufferAttribute(e,a),o.subVectors(B,s),C.subVectors(n,s),o.cross(C),g.fromBufferAttribute(t,l),E.fromBufferAttribute(t,w),Q.fromBufferAttribute(t,a),g.add(o),E.add(o),Q.add(o),t.setXYZ(l,g.x,g.y,g.z),t.setXYZ(w,E.x,E.y,E.z),t.setXYZ(a,Q.x,Q.y,Q.z)}else for(let r=0,I=e.count;r<I;r+=3)n.fromBufferAttribute(e,r+0),s.fromBufferAttribute(e,r+1),B.fromBufferAttribute(e,r+2),o.subVectors(B,s),C.subVectors(n,s),o.cross(C),t.setXYZ(r+0,o.x,o.y,o.z),t.setXYZ(r+1,o.x,o.y,o.z),t.setXYZ(r+2,o.x,o.y,o.z);this.normalizeNormals(),t.needsUpdate=!0}}normalizeNormals(){let A=this.attributes.normal;for(let e=0,t=A.count;e<t;e++)we.fromBufferAttribute(A,e),we.normalize(),A.setXYZ(e,we.x,we.y,we.z)}toNonIndexed(){function A(g,E){let Q=g.array,o=g.itemSize,C=g.normalized,r=new Q.constructor(E.length*o),I=0,l=0;for(let w=0,a=E.length;w<a;w++){g.isInterleavedBufferAttribute?I=E[w]*g.data.stride+g.offset:I=E[w]*o;for(let h=0;h<o;h++)r[l++]=Q[I++]}return new Ee(r,o,C)}if(this.index===null)return mA("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,t=this.index.array,n=this.attributes;for(let g in n){let E=n[g],Q=A(E,t);e.setAttribute(g,Q)}let s=this.morphAttributes;for(let g in s){let E=[],Q=s[g];for(let o=0,C=Q.length;o<C;o++){let r=Q[o],I=A(r,t);E.push(I)}e.morphAttributes[g]=E}e.morphTargetsRelative=this.morphTargetsRelative;let B=this.groups;for(let g=0,E=B.length;g<E;g++){let Q=B[g];e.addGroup(Q.start,Q.count,Q.materialIndex)}return e}toJSON(){let A={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(A.uuid=this.uuid,A.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,A.name=this.name,Object.keys(this.userData).length>0&&(A.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let E=this.parameters;for(let Q in E)E[Q]!==void 0&&(A[Q]=E[Q]);return A}A.data={attributes:{}};let e=this.index;e!==null&&(A.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let t=this.attributes;for(let E in t){let Q=t[E];A.data.attributes[E]=Q.toJSON(A.data)}let n={},s=!1;for(let E in this.morphAttributes){let Q=this.morphAttributes[E],o=[];for(let C=0,r=Q.length;C<r;C++){let I=Q[C];o.push(I.toJSON(A.data))}o.length>0&&(n[E]=o,s=!0)}s&&(A.data.morphAttributes=n,A.data.morphTargetsRelative=this.morphTargetsRelative);let B=this.groups;B.length>0&&(A.data.groups=JSON.parse(JSON.stringify(B)));let g=this.boundingSphere;return g!==null&&(A.data.boundingSphere=g.toJSON()),A}clone(){return new this.constructor().copy(this)}copy(A){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=A.name;let t=A.index;t!==null&&this.setIndex(t.clone());let n=A.attributes;for(let Q in n){let o=n[Q];this.setAttribute(Q,o.clone(e))}let s=A.morphAttributes;for(let Q in s){let o=[],C=s[Q];for(let r=0,I=C.length;r<I;r++)o.push(C[r].clone(e));this.morphAttributes[Q]=o}this.morphTargetsRelative=A.morphTargetsRelative;let B=A.groups;for(let Q=0,o=B.length;Q<o;Q++){let C=B[Q];this.addGroup(C.start,C.count,C.materialIndex)}let g=A.boundingBox;g!==null&&(this.boundingBox=g.clone());let E=A.boundingSphere;return E!==null&&(this.boundingSphere=E.clone()),this.drawRange.start=A.drawRange.start,this.drawRange.count=A.drawRange.count,this.userData=A.userData,this._transformed=A._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},WB=new T,mr=new T,Sr=new UA,Bt=class{constructor(A=new T(1,0,0),e=0){this.isPlane=!0,this.normal=A,this.constant=e}set(A,e){return this.normal.copy(A),this.constant=e,this}setComponents(A,e,t,n){return this.normal.set(A,e,t),this.constant=n,this}setFromNormalAndCoplanarPoint(A,e){return this.normal.copy(A),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(A,e,t){let n=WB.subVectors(t,e).cross(mr.subVectors(A,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,A),this}copy(A){return this.normal.copy(A.normal),this.constant=A.constant,this}normalize(){let A=1/this.normal.length();return this.normal.multiplyScalar(A),this.constant*=A,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(A){return this.normal.dot(A)+this.constant}distanceToSphere(A){return this.distanceToPoint(A.center)-A.radius}projectPoint(A,e){return e.copy(A).addScaledVector(this.normal,-this.distanceToPoint(A))}intersectLine(A,e,t=!0){let n=A.delta(WB),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(A.start)===0?e.copy(A.start):null;let B=-(A.start.dot(this.normal)+this.constant)/s;return t===!0&&(B<0||B>1)?null:e.copy(A.start).addScaledVector(n,B)}intersectsLine(A){let e=this.distanceToPoint(A.start),t=this.distanceToPoint(A.end);return e<0&&t>0||t<0&&e>0}intersectsBox(A){return A.intersectsPlane(this)}intersectsSphere(A){return A.intersectsPlane(this)}coplanarPoint(A){return A.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(A,e){let t=e||Sr.getNormalMatrix(A),n=this.coplanarPoint(WB).applyMatrix4(A),s=this.normal.applyMatrix3(t).normalize();return this.constant=-n.dot(s),this}translate(A){return this.constant-=A.dot(this.normal),this}equals(A){return A.normal.equals(this.normal)&&A.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(A){return this.normal.fromArray(A.normal),this.constant=A.constant,this}},Lr=0,Ut=class extends ct{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lr++}),this.uuid=Xi(),this.name="",this.type="Material",this.blending=Vi,this.side=Xt,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ig,this.blendDst=Cg,this.blendEquation=Ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new LA(0,0,0),this.blendAlpha=0,this.depthFunc=Gi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=LQ,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gs,this.stencilZFail=gs,this.stencilZPass=gs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(A){this._alphaTest>0!=A>0&&this.version++,this._alphaTest=A}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(A){if(A!==void 0)for(let e in A){let t=A[e];if(t===void 0){mA(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){mA(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(t):n&&n.isVector2&&t&&t.isVector2||n&&n.isEuler&&t&&t.isEuler||n&&n.isVector3&&t&&t.isVector3?n.copy(t):this[e]=t}}toJSON(A){let e=A===void 0||typeof A=="string";e&&(A={textures:{},images:{}});let t={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};t.uuid=this.uuid,t.type=this.type,t.blending=this.blending,t.side=this.side,t.shadowSide=this.shadowSide,t.vertexColors=this.vertexColors,t.opacity=this.opacity,t.transparent=this.transparent,t.blendSrc=this.blendSrc,t.blendDst=this.blendDst,t.blendEquation=this.blendEquation,t.blendSrcAlpha=this.blendSrcAlpha,t.blendDstAlpha=this.blendDstAlpha,t.blendEquationAlpha=this.blendEquationAlpha,t.blendColor=this.blendColor.getHex(),t.blendAlpha=this.blendAlpha,t.depthFunc=this.depthFunc,t.depthTest=this.depthTest,t.depthWrite=this.depthWrite,t.colorWrite=this.colorWrite,t.clipIntersection=this.clipIntersection,t.clipShadows=this.clipShadows,t.stencilWriteMask=this.stencilWriteMask,t.stencilFunc=this.stencilFunc,t.stencilRef=this.stencilRef,t.stencilFuncMask=this.stencilFuncMask,t.stencilFail=this.stencilFail,t.stencilZFail=this.stencilZFail,t.stencilZPass=this.stencilZPass,t.stencilWrite=this.stencilWrite,t.polygonOffset=this.polygonOffset,t.polygonOffsetFactor=this.polygonOffsetFactor,t.polygonOffsetUnits=this.polygonOffsetUnits,t.dithering=this.dithering,t.alphaTest=this.alphaTest,t.alphaHash=this.alphaHash,t.alphaToCoverage=this.alphaToCoverage,t.premultipliedAlpha=this.premultipliedAlpha,t.forceSinglePass=this.forceSinglePass,t.allowOverride=this.allowOverride,t.visible=this.visible,t.toneMapped=this.toneMapped,t.name=this.name,this.color&&this.color.isColor&&(t.color=this.color.getHex()),this.roughness!==void 0&&(t.roughness=this.roughness),this.metalness!==void 0&&(t.metalness=this.metalness),this.sheen!==void 0&&(t.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(t.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(t.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(t.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(t.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(t.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(t.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(t.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(t.shininess=this.shininess),this.clearcoat!==void 0&&(t.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(t.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(t.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(t.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(A).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(t.clearcoatMap=this.clearcoatMap.toJSON(A).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(t.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(A).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(t.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(A).uuid,t.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(t.sheenColorMap=this.sheenColorMap.toJSON(A).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(t.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(A).uuid),this.dispersion!==void 0&&(t.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(t.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(t.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(t.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(t.iridescenceMap=this.iridescenceMap.toJSON(A).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(t.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(A).uuid),this.anisotropy!==void 0&&(t.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(t.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(t.anisotropyMap=this.anisotropyMap.toJSON(A).uuid),this.map&&this.map.isTexture&&(t.map=this.map.toJSON(A).uuid),this.matcap&&this.matcap.isTexture&&(t.matcap=this.matcap.toJSON(A).uuid),this.alphaMap&&this.alphaMap.isTexture&&(t.alphaMap=this.alphaMap.toJSON(A).uuid),this.lightMap&&this.lightMap.isTexture&&(t.lightMap=this.lightMap.toJSON(A).uuid,t.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(t.aoMap=this.aoMap.toJSON(A).uuid,t.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(t.bumpMap=this.bumpMap.toJSON(A).uuid,t.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(t.normalMap=this.normalMap.toJSON(A).uuid,t.normalMapType=this.normalMapType,t.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(t.displacementMap=this.displacementMap.toJSON(A).uuid,t.displacementScale=this.displacementScale,t.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(t.roughnessMap=this.roughnessMap.toJSON(A).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(t.metalnessMap=this.metalnessMap.toJSON(A).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(t.emissiveMap=this.emissiveMap.toJSON(A).uuid),this.specularMap&&this.specularMap.isTexture&&(t.specularMap=this.specularMap.toJSON(A).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(t.specularIntensityMap=this.specularIntensityMap.toJSON(A).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(t.specularColorMap=this.specularColorMap.toJSON(A).uuid),this.envMap&&this.envMap.isTexture&&(t.envMap=this.envMap.toJSON(A).uuid,this.combine!==void 0&&(t.combine=this.combine)),this.envMapRotation!==void 0&&(t.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(t.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(t.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(t.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(t.gradientMap=this.gradientMap.toJSON(A).uuid),this.transmission!==void 0&&(t.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(t.transmissionMap=this.transmissionMap.toJSON(A).uuid),this.thickness!==void 0&&(t.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(t.thicknessMap=this.thicknessMap.toJSON(A).uuid),this.attenuationDistance!==void 0&&(t.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(t.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(t.size=this.size),this.sizeAttenuation!==void 0&&(t.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(t.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(t.rotation=this.rotation),this.depthPacking!==void 0&&(t.depthPacking=this.depthPacking),this.linewidth!==void 0&&(t.linewidth=this.linewidth),this.linecap!==void 0&&(t.linecap=this.linecap),this.linejoin!==void 0&&(t.linejoin=this.linejoin),this.dashSize!==void 0&&(t.dashSize=this.dashSize),this.gapSize!==void 0&&(t.gapSize=this.gapSize),this.scale!==void 0&&(t.scale=this.scale),this.wireframe!==void 0&&(t.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(t.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(t.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(t.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(t.flatShading=this.flatShading),this.fog!==void 0&&(t.fog=this.fog),Object.keys(this.userData).length>0&&(t.userData=this.userData);function n(s){let B=[];for(let g in s){let E=s[g];delete E.metadata,B.push(E)}return B}if(e){let s=n(A.textures),B=n(A.images);s.length>0&&(t.textures=s),B.length>0&&(t.images=B)}return t}fromJSON(A,e){if(A.uuid!==void 0&&(this.uuid=A.uuid),A.name!==void 0&&(this.name=A.name),A.color!==void 0&&this.color!==void 0&&this.color.setHex(A.color),A.roughness!==void 0&&(this.roughness=A.roughness),A.metalness!==void 0&&(this.metalness=A.metalness),A.sheen!==void 0&&(this.sheen=A.sheen),A.sheenColor!==void 0&&(this.sheenColor=new LA().setHex(A.sheenColor)),A.sheenRoughness!==void 0&&(this.sheenRoughness=A.sheenRoughness),A.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(A.emissive),A.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(A.specular),A.specularIntensity!==void 0&&(this.specularIntensity=A.specularIntensity),A.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(A.specularColor),A.shininess!==void 0&&(this.shininess=A.shininess),A.clearcoat!==void 0&&(this.clearcoat=A.clearcoat),A.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=A.clearcoatRoughness),A.diffuseRoughness!==void 0&&(this.diffuseRoughness=A.diffuseRoughness),A.dispersion!==void 0&&(this.dispersion=A.dispersion),A.retroreflectivity!==void 0&&(this.retroreflectivity=A.retroreflectivity),A.iridescence!==void 0&&(this.iridescence=A.iridescence),A.iridescenceIOR!==void 0&&(this.iridescenceIOR=A.iridescenceIOR),A.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=A.iridescenceThicknessMinimum),A.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=A.iridescenceThicknessMaximum),A.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=A.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=A.iridescenceThicknessRange[1]),A.transmission!==void 0&&(this.transmission=A.transmission),A.thickness!==void 0&&(this.thickness=A.thickness),A.attenuationDistance!==void 0&&(this.attenuationDistance=A.attenuationDistance),A.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(A.attenuationColor),A.anisotropy!==void 0&&(this.anisotropy=A.anisotropy),A.anisotropyRotation!==void 0&&(this.anisotropyRotation=A.anisotropyRotation),A.fog!==void 0&&(this.fog=A.fog),A.flatShading!==void 0&&(this.flatShading=A.flatShading),A.blending!==void 0&&(this.blending=A.blending),A.combine!==void 0&&(this.combine=A.combine),A.side!==void 0&&(this.side=A.side),A.shadowSide!==void 0&&(this.shadowSide=A.shadowSide),A.opacity!==void 0&&(this.opacity=A.opacity),A.transparent!==void 0&&(this.transparent=A.transparent),A.alphaTest!==void 0&&(this.alphaTest=A.alphaTest),A.alphaHash!==void 0&&(this.alphaHash=A.alphaHash),A.depthFunc!==void 0&&(this.depthFunc=A.depthFunc),A.depthTest!==void 0&&(this.depthTest=A.depthTest),A.depthWrite!==void 0&&(this.depthWrite=A.depthWrite),A.colorWrite!==void 0&&(this.colorWrite=A.colorWrite),A.clippingPlanes!==void 0&&(this.clippingPlanes=A.clippingPlanes.map(t=>new Bt().fromJSON(t))),A.clipIntersection!==void 0&&(this.clipIntersection=A.clipIntersection),A.clipShadows!==void 0&&(this.clipShadows=A.clipShadows),A.depthPacking!==void 0&&(this.depthPacking=A.depthPacking),A.blendSrc!==void 0&&(this.blendSrc=A.blendSrc),A.blendDst!==void 0&&(this.blendDst=A.blendDst),A.blendEquation!==void 0&&(this.blendEquation=A.blendEquation),A.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=A.blendSrcAlpha),A.blendDstAlpha!==void 0&&(this.blendDstAlpha=A.blendDstAlpha),A.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=A.blendEquationAlpha),A.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(A.blendColor),A.blendAlpha!==void 0&&(this.blendAlpha=A.blendAlpha),A.stencilWriteMask!==void 0&&(this.stencilWriteMask=A.stencilWriteMask),A.stencilFunc!==void 0&&(this.stencilFunc=A.stencilFunc),A.stencilRef!==void 0&&(this.stencilRef=A.stencilRef),A.stencilFuncMask!==void 0&&(this.stencilFuncMask=A.stencilFuncMask),A.stencilFail!==void 0&&(this.stencilFail=A.stencilFail),A.stencilZFail!==void 0&&(this.stencilZFail=A.stencilZFail),A.stencilZPass!==void 0&&(this.stencilZPass=A.stencilZPass),A.stencilWrite!==void 0&&(this.stencilWrite=A.stencilWrite),A.wireframe!==void 0&&(this.wireframe=A.wireframe),A.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=A.wireframeLinewidth),A.wireframeLinecap!==void 0&&(this.wireframeLinecap=A.wireframeLinecap),A.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=A.wireframeLinejoin),A.rotation!==void 0&&(this.rotation=A.rotation),A.linewidth!==void 0&&(this.linewidth=A.linewidth),A.linecap!==void 0&&(this.linecap=A.linecap),A.linejoin!==void 0&&(this.linejoin=A.linejoin),A.dashSize!==void 0&&(this.dashSize=A.dashSize),A.gapSize!==void 0&&(this.gapSize=A.gapSize),A.scale!==void 0&&(this.scale=A.scale),A.polygonOffset!==void 0&&(this.polygonOffset=A.polygonOffset),A.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=A.polygonOffsetFactor),A.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=A.polygonOffsetUnits),A.dithering!==void 0&&(this.dithering=A.dithering),A.alphaToCoverage!==void 0&&(this.alphaToCoverage=A.alphaToCoverage),A.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=A.premultipliedAlpha),A.forceSinglePass!==void 0&&(this.forceSinglePass=A.forceSinglePass),A.allowOverride!==void 0&&(this.allowOverride=A.allowOverride),A.visible!==void 0&&(this.visible=A.visible),A.toneMapped!==void 0&&(this.toneMapped=A.toneMapped),A.userData!==void 0&&(this.userData=A.userData),A.vertexColors!==void 0&&(typeof A.vertexColors=="number"?this.vertexColors=A.vertexColors>0:this.vertexColors=A.vertexColors),A.size!==void 0&&(this.size=A.size),A.sizeAttenuation!==void 0&&(this.sizeAttenuation=A.sizeAttenuation),A.map!==void 0&&(this.map=e[A.map]||null),A.matcap!==void 0&&(this.matcap=e[A.matcap]||null),A.alphaMap!==void 0&&(this.alphaMap=e[A.alphaMap]||null),A.bumpMap!==void 0&&(this.bumpMap=e[A.bumpMap]||null),A.bumpScale!==void 0&&(this.bumpScale=A.bumpScale),A.normalMap!==void 0&&(this.normalMap=e[A.normalMap]||null),A.normalMapType!==void 0&&(this.normalMapType=A.normalMapType),A.normalScale!==void 0){let t=A.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new OA().fromArray(t)}return A.displacementMap!==void 0&&(this.displacementMap=e[A.displacementMap]||null),A.displacementScale!==void 0&&(this.displacementScale=A.displacementScale),A.displacementBias!==void 0&&(this.displacementBias=A.displacementBias),A.roughnessMap!==void 0&&(this.roughnessMap=e[A.roughnessMap]||null),A.metalnessMap!==void 0&&(this.metalnessMap=e[A.metalnessMap]||null),A.emissiveMap!==void 0&&(this.emissiveMap=e[A.emissiveMap]||null),A.emissiveIntensity!==void 0&&(this.emissiveIntensity=A.emissiveIntensity),A.specularMap!==void 0&&(this.specularMap=e[A.specularMap]||null),A.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[A.specularIntensityMap]||null),A.specularColorMap!==void 0&&(this.specularColorMap=e[A.specularColorMap]||null),A.envMap!==void 0&&(this.envMap=e[A.envMap]||null),A.envMapRotation!==void 0&&this.envMapRotation.fromArray(A.envMapRotation),A.envMapIntensity!==void 0&&(this.envMapIntensity=A.envMapIntensity),A.reflectivity!==void 0&&(this.reflectivity=A.reflectivity),A.refractionRatio!==void 0&&(this.refractionRatio=A.refractionRatio),A.lightMap!==void 0&&(this.lightMap=e[A.lightMap]||null),A.lightMapIntensity!==void 0&&(this.lightMapIntensity=A.lightMapIntensity),A.aoMap!==void 0&&(this.aoMap=e[A.aoMap]||null),A.aoMapIntensity!==void 0&&(this.aoMapIntensity=A.aoMapIntensity),A.gradientMap!==void 0&&(this.gradientMap=e[A.gradientMap]||null),A.clearcoatMap!==void 0&&(this.clearcoatMap=e[A.clearcoatMap]||null),A.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[A.clearcoatRoughnessMap]||null),A.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[A.clearcoatNormalMap]||null),A.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new OA().fromArray(A.clearcoatNormalScale)),A.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[A.diffuseRoughnessMap]||null),A.iridescenceMap!==void 0&&(this.iridescenceMap=e[A.iridescenceMap]||null),A.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[A.iridescenceThicknessMap]||null),A.transmissionMap!==void 0&&(this.transmissionMap=e[A.transmissionMap]||null),A.thicknessMap!==void 0&&(this.thicknessMap=e[A.thicknessMap]||null),A.anisotropyMap!==void 0&&(this.anisotropyMap=e[A.anisotropyMap]||null),A.sheenColorMap!==void 0&&(this.sheenColorMap=e[A.sheenColorMap]||null),A.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[A.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(A){this.name=A.name,this.blending=A.blending,this.side=A.side,this.vertexColors=A.vertexColors,this.opacity=A.opacity,this.transparent=A.transparent,this.blendSrc=A.blendSrc,this.blendDst=A.blendDst,this.blendEquation=A.blendEquation,this.blendSrcAlpha=A.blendSrcAlpha,this.blendDstAlpha=A.blendDstAlpha,this.blendEquationAlpha=A.blendEquationAlpha,this.blendColor.copy(A.blendColor),this.blendAlpha=A.blendAlpha,this.depthFunc=A.depthFunc,this.depthTest=A.depthTest,this.depthWrite=A.depthWrite,this.stencilWriteMask=A.stencilWriteMask,this.stencilFunc=A.stencilFunc,this.stencilRef=A.stencilRef,this.stencilFuncMask=A.stencilFuncMask,this.stencilFail=A.stencilFail,this.stencilZFail=A.stencilZFail,this.stencilZPass=A.stencilZPass,this.stencilWrite=A.stencilWrite;let e=A.clippingPlanes,t=null;if(e!==null){let n=e.length;t=new Array(n);for(let s=0;s!==n;++s)t[s]=e[s].clone()}return this.clippingPlanes=t,this.clipIntersection=A.clipIntersection,this.clipShadows=A.clipShadows,this.shadowSide=A.shadowSide,this.colorWrite=A.colorWrite,this.precision=A.precision,this.polygonOffset=A.polygonOffset,this.polygonOffsetFactor=A.polygonOffsetFactor,this.polygonOffsetUnits=A.polygonOffsetUnits,this.dithering=A.dithering,this.alphaTest=A.alphaTest,this.alphaHash=A.alphaHash,this.alphaToCoverage=A.alphaToCoverage,this.premultipliedAlpha=A.premultipliedAlpha,this.forceSinglePass=A.forceSinglePass,this.allowOverride=A.allowOverride,this.visible=A.visible,this.toneMapped=A.toneMapped,this.userData=JSON.parse(JSON.stringify(A.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(A){A===!0&&this.version++}},Mt=new T,XB=new T,Vn=new T,jn=new T,cn=class{constructor(A=new T,e=new T(0,0,-1)){this.origin=A,this.direction=e}set(A,e){return this.origin.copy(A),this.direction.copy(e),this}copy(A){return this.origin.copy(A.origin),this.direction.copy(A.direction),this}at(A,e){return e.copy(this.origin).addScaledVector(this.direction,A)}lookAt(A){return this.direction.copy(A).sub(this.origin).normalize(),this}recast(A){return this.origin.copy(this.at(A,Mt)),this}closestPointToPoint(A,e){e.subVectors(A,this.origin);let t=e.dot(this.direction);return t<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,t)}distanceToPoint(A){return Math.sqrt(this.distanceSqToPoint(A))}distanceSqToPoint(A){let e=Mt.subVectors(A,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(A):(Mt.copy(this.origin).addScaledVector(this.direction,e),Mt.distanceToSquared(A))}distanceSqToSegment(A,e,t,n){XB.copy(A).add(e).multiplyScalar(.5),Vn.copy(e).sub(A).normalize(),jn.copy(this.origin).sub(XB);let s=A.distanceTo(e)*.5,B=-this.direction.dot(Vn),g=jn.dot(this.direction),E=-jn.dot(Vn),Q=jn.lengthSq(),o=Math.abs(1-B*B),C,r,I,l;if(o>0)if(C=B*E-g,r=B*g-E,l=s*o,C>=0)if(r>=-l)if(r<=l){let w=1/o;C*=w,r*=w,I=C*(C+B*r+2*g)+r*(B*C+r+2*E)+Q}else r=s,C=Math.max(0,-(B*r+g)),I=-C*C+r*(r+2*E)+Q;else r=-s,C=Math.max(0,-(B*r+g)),I=-C*C+r*(r+2*E)+Q;else r<=-l?(C=Math.max(0,-(-B*s+g)),r=C>0?-s:Math.min(Math.max(-s,-E),s),I=-C*C+r*(r+2*E)+Q):r<=l?(C=0,r=Math.min(Math.max(-s,-E),s),I=r*(r+2*E)+Q):(C=Math.max(0,-(B*s+g)),r=C>0?s:Math.min(Math.max(-s,-E),s),I=-C*C+r*(r+2*E)+Q);else r=B>0?-s:s,C=Math.max(0,-(B*r+g)),I=-C*C+r*(r+2*E)+Q;return t&&t.copy(this.origin).addScaledVector(this.direction,C),n&&n.copy(XB).addScaledVector(Vn,r),I}intersectSphere(A,e){if(A.radius<0)return null;Mt.subVectors(A.center,this.origin);let t=Mt.dot(this.direction),n=Mt.dot(Mt)-t*t,s=A.radius*A.radius;if(n>s)return null;let B=Math.sqrt(s-n),g=t-B,E=t+B;return E<0?null:g<0?this.at(E,e):this.at(g,e)}intersectsSphere(A){return A.radius<0?!1:this.distanceSqToPoint(A.center)<=A.radius*A.radius}distanceToPlane(A){let e=A.normal.dot(this.direction);if(e===0)return A.distanceToPoint(this.origin)===0?0:null;let t=-(this.origin.dot(A.normal)+A.constant)/e;return t>=0?t:null}intersectPlane(A,e){let t=this.distanceToPlane(A);return t===null?null:this.at(t,e)}intersectsPlane(A){let e=A.distanceToPoint(this.origin);return e===0||A.normal.dot(this.direction)*e<0}intersectBox(A,e){let t,n,s,B,g,E,Q=1/this.direction.x,o=1/this.direction.y,C=1/this.direction.z,r=this.origin;return Q>=0?(t=(A.min.x-r.x)*Q,n=(A.max.x-r.x)*Q):(t=(A.max.x-r.x)*Q,n=(A.min.x-r.x)*Q),o>=0?(s=(A.min.y-r.y)*o,B=(A.max.y-r.y)*o):(s=(A.max.y-r.y)*o,B=(A.min.y-r.y)*o),t>B||s>n||((s>t||isNaN(t))&&(t=s),(B<n||isNaN(n))&&(n=B),C>=0?(g=(A.min.z-r.z)*C,E=(A.max.z-r.z)*C):(g=(A.max.z-r.z)*C,E=(A.min.z-r.z)*C),t>E||g>n)||((g>t||t!==t)&&(t=g),(E<n||n!==n)&&(n=E),n<0)?null:this.at(t>=0?t:n,e)}intersectsBox(A){return this.intersectBox(A,Mt)!==null}intersectTriangle(A,e,t,n,s){let B=this.origin,g=this.direction,E=g.x,Q=g.y,o=g.z,C=A.x-B.x,r=A.y-B.y,I=A.z-B.z,l=e.x-B.x,w=e.y-B.y,a=e.z-B.z,h=t.x-B.x,u=t.y-B.y,M=t.z-B.z,p=Math.abs(E),y=Math.abs(Q),R=Math.abs(o),c,D,x,L,G,k,_,F,v,j,b,eA;if(p>=y&&p>=R?(x=E,k=C,v=l,eA=h,E>=0?(c=Q,D=o,L=r,G=I,_=w,F=a,j=u,b=M):(c=o,D=Q,L=I,G=r,_=a,F=w,j=M,b=u)):y>=R?(x=Q,k=r,v=w,eA=u,Q>=0?(c=o,D=E,L=I,G=C,_=a,F=l,j=M,b=h):(c=E,D=o,L=C,G=I,_=l,F=a,j=h,b=M)):(x=o,k=I,v=a,eA=M,o>=0?(c=E,D=Q,L=C,G=r,_=l,F=w,j=h,b=u):(c=Q,D=E,L=r,G=C,_=w,F=l,j=u,b=h)),x===0)return null;let O=c/x,q=D/x,$=1/x,uA=L-O*k,HA=G-q*k,z=_-O*v,aA=F-q*v,fA=j-O*eA,yA=b-q*eA,cA=fA*aA-yA*z,NA=uA*yA-HA*fA,Qe=z*HA-aA*uA;if(n){if(cA<0||NA<0||Qe<0)return null}else if((cA<0||NA<0||Qe<0)&&(cA>0||NA>0||Qe>0))return null;let SA=cA+NA+Qe;if(SA===0)return null;let WA=$*(cA*k+NA*v+Qe*eA);return(SA>0?WA<0:WA>0)?null:this.at(WA/SA,s)}applyMatrix4(A){return this.origin.applyMatrix4(A),this.direction.transformDirection(A),this}equals(A){return A.origin.equals(this.origin)&&A.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ls=class extends Ut{constructor(A){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new LA(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ft,this.combine=ag,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(A)}copy(A){return super.copy(A),this.color.copy(A.color),this.map=A.map,this.lightMap=A.lightMap,this.lightMapIntensity=A.lightMapIntensity,this.aoMap=A.aoMap,this.aoMapIntensity=A.aoMapIntensity,this.specularMap=A.specularMap,this.alphaMap=A.alphaMap,this.envMap=A.envMap,this.envMapRotation.copy(A.envMapRotation),this.combine=A.combine,this.reflectivity=A.reflectivity,this.refractionRatio=A.refractionRatio,this.wireframe=A.wireframe,this.wireframeLinewidth=A.wireframeLinewidth,this.wireframeLinecap=A.wireframeLinecap,this.wireframeLinejoin=A.wireframeLinejoin,this.fog=A.fog,this}},OE=new $A,Bi=new cn,zn=new Ji,ZE=new T,Wn=new T,Xn=new T,qn=new T,qB=new T,$n=new T,VE=new T,As=new T,Fe=class extends Le{constructor(A=new ht,e=new ls){super(),this.isMesh=!0,this.type="Mesh",this.geometry=A,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(A,e){return super.copy(A,e),A.morphTargetInfluences!==void 0?this.morphTargetInfluences=A.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,A.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},A.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(A.material)?A.material.slice():A.material,this.geometry=A.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,B=n.length;s<B;s++){let g=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[g]=s}}}}getVertexPosition(A,e){let t=this.geometry,n=t.attributes.position,s=t.morphAttributes.position,B=t.morphTargetsRelative;e.fromBufferAttribute(n,A);let g=this.morphTargetInfluences;if(s&&g){$n.set(0,0,0);for(let E=0,Q=s.length;E<Q;E++){let o=g[E],C=s[E];o!==0&&(qB.fromBufferAttribute(C,A),B?$n.addScaledVector(qB,o):$n.addScaledVector(qB.sub(e),o))}e.add($n)}return e}intersectsFrustum(A){return A.intersectsObject(this)}raycast(A,e){let t=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(t.boundingSphere===null&&t.computeBoundingSphere(),zn.copy(t.boundingSphere),zn.applyMatrix4(s),Bi.copy(A.ray).recast(A.near),!(zn.containsPoint(Bi.origin)===!1&&(Bi.intersectSphere(zn,ZE)===null||Bi.origin.distanceToSquared(ZE)>(A.far-A.near)**2))&&(OE.copy(s).invert(),Bi.copy(A.ray).applyMatrix4(OE),!(t.boundingBox!==null&&Bi.intersectsBox(t.boundingBox)===!1)&&this._computeIntersections(A,e,Bi)))}_computeIntersections(A,e,t){let n,s=this.geometry,B=this.material,g=s.index,E=s.attributes.position,Q=s.attributes.uv,o=s.attributes.uv1,C=s.attributes.normal,r=s.groups,I=s.drawRange;if(g!==null)if(Array.isArray(B))for(let l=0,w=r.length;l<w;l++){let a=r[l],h=B[a.materialIndex],u=Math.max(a.start,I.start),M=Math.min(g.count,Math.min(a.start+a.count,I.start+I.count));for(let p=u,y=M;p<y;p+=3){let R=g.getX(p),c=g.getX(p+1),D=g.getX(p+2);n=es(this,h,A,t,Q,o,C,R,c,D),n&&(n.faceIndex=Math.floor(p/3),n.face.materialIndex=a.materialIndex,e.push(n))}}else{let l=Math.max(0,I.start),w=Math.min(g.count,I.start+I.count);for(let a=l,h=w;a<h;a+=3){let u=g.getX(a),M=g.getX(a+1),p=g.getX(a+2);n=es(this,B,A,t,Q,o,C,u,M,p),n&&(n.faceIndex=Math.floor(a/3),e.push(n))}}else if(E!==void 0)if(Array.isArray(B))for(let l=0,w=r.length;l<w;l++){let a=r[l],h=B[a.materialIndex],u=Math.max(a.start,I.start),M=Math.min(E.count,Math.min(a.start+a.count,I.start+I.count));for(let p=u,y=M;p<y;p+=3){let R=p,c=p+1,D=p+2;n=es(this,h,A,t,Q,o,C,R,c,D),n&&(n.faceIndex=Math.floor(p/3),n.face.materialIndex=a.materialIndex,e.push(n))}}else{let l=Math.max(0,I.start),w=Math.min(E.count,I.start+I.count);for(let a=l,h=w;a<h;a+=3){let u=a,M=a+1,p=a+2;n=es(this,B,A,t,Q,o,C,u,M,p),n&&(n.faceIndex=Math.floor(a/3),e.push(n))}}}};fs=class extends xe{constructor(A=null,e=1,t=1,n,s,B,g,E,Q=Ie,o=Ie,C,r){super(null,B,g,E,Q,o,n,s,C,r),this.isDataTexture=!0,this.image={data:A,width:e,height:t},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gi=new Ji,Ur=new OA(.5,.5),ts=new T,Ot=class{constructor(A=new Bt,e=new Bt,t=new Bt,n=new Bt,s=new Bt,B=new Bt){this.planes=[A,e,t,n,s,B]}set(A,e,t,n,s,B){let g=this.planes;return g[0].copy(A),g[1].copy(e),g[2].copy(t),g[3].copy(n),g[4].copy(s),g[5].copy(B),this}copy(A){let e=this.planes;for(let t=0;t<6;t++)e[t].copy(A.planes[t]);return this}setFromProjectionMatrix(A,e=Xe,t=!1){let n=this.planes,s=A.elements,B=s[0],g=s[1],E=s[2],Q=s[3],o=s[4],C=s[5],r=s[6],I=s[7],l=s[8],w=s[9],a=s[10],h=s[11],u=s[12],M=s[13],p=s[14],y=s[15];if(n[0].setComponents(Q-B,I-o,h-l,y-u).normalize(),n[1].setComponents(Q+B,I+o,h+l,y+u).normalize(),n[2].setComponents(Q+g,I+C,h+w,y+M).normalize(),n[3].setComponents(Q-g,I-C,h-w,y-M).normalize(),t)n[4].setComponents(E,r,a,p).normalize(),n[5].setComponents(Q-E,I-r,h-a,y-p).normalize();else if(n[4].setComponents(Q-E,I-r,h-a,y-p).normalize(),e===Xe)n[5].setComponents(Q+E,I+r,h+a,y+p).normalize();else if(e===ki)n[5].setComponents(E,r,a,p).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(A){if(A.boundingSphere!==void 0)A.boundingSphere===null&&A.computeBoundingSphere(),gi.copy(A.boundingSphere).applyMatrix4(A.matrixWorld);else{let e=A.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gi.copy(e.boundingSphere).applyMatrix4(A.matrixWorld)}return this.intersectsSphere(gi)}intersectsSprite(A){gi.center.set(0,0,0);let e=Ur.distanceTo(A.center);return gi.radius=.7071067811865476+e,gi.applyMatrix4(A.matrixWorld),this.intersectsSphere(gi)}intersectsSphere(A){let e=this.planes,t=A.center,n=-A.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(t)<n)return!1;return!0}intersectsBox(A){let e=this.planes;for(let t=0;t<6;t++){let n=e[t];if(ts.x=n.normal.x>0?A.max.x:A.min.x,ts.y=n.normal.y>0?A.max.y:A.min.y,ts.z=n.normal.z>0?A.max.z:A.min.z,n.distanceToPoint(ts)<0)return!1}return!0}containsPoint(A){let e=this.planes;for(let t=0;t<6;t++)if(e[t].distanceToPoint(A)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},jE=new $A,ds=class i{constructor(){this.coordinateSystem=Xe,this._frustums=[],this._count=0}setFromArrayCamera(A){let e=A.cameras,t=this._frustums;for(let n=0;n<e.length;n++){let s=e[n];jE.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),t[n]===void 0&&(t[n]=new Ot),t[n].setFromProjectionMatrix(jE,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(A){return this._frustums[A]}intersectsObject(A){let e=this._frustums;for(let t=0;t<this._count;t++)if(e[t].intersectsObject(A))return!0;return!1}intersectsSprite(A){let e=this._frustums;for(let t=0;t<this._count;t++)if(e[t].intersectsSprite(A))return!0;return!1}intersectsSphere(A){let e=this._frustums;for(let t=0;t<this._count;t++)if(e[t].intersectsSphere(A))return!0;return!1}intersectsBox(A){let e=this._frustums;for(let t=0;t<this._count;t++)if(e[t].intersectsBox(A))return!0;return!1}containsPoint(A){let e=this._frustums;for(let t=0;t<this._count;t++)if(e[t].containsPoint(A))return!0;return!1}copy(A){this.coordinateSystem=A.coordinateSystem;let e=this._frustums,t=A._frustums;for(let n=0;n<A._count;n++)e[n]===void 0&&(e[n]=new Ot),e[n].copy(t[n]);return this._count=A._count,this}clone(){return new i().copy(this)}},Zt=class extends xe{constructor(A=[],e,t,n,s,B,g,E,Q,o,C,r){super(null,B,g,E,Q,o,n,s,C,r),this.isCompressedTexture=!0,this.image={width:e,height:t},this.mipmaps=A,this.flipY=!1,this.generateMipmaps=!1}},hn=class extends xe{constructor(A=[],e=Ci,t,n,s,B,g,E,Q,o){super(A,e,t,n,s,B,g,E,Q,o),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(A){this.image=A}},Gt=class extends xe{constructor(A,e,t=Et,n,s,B,g=Ie,E=Ie,Q,o=St,C=1){if(o!==St&&o!==Ht)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let r={width:A,height:e,depth:C};super(r,n,s,B,g,E,o,t,Q),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(A){return super.copy(A),this.source=new Lt(Object.assign({},A.image)),this.compareFunction=A.compareFunction,this}toJSON(A){let e=super.toJSON(A);return e.compareFunction=this.compareFunction,e}},ln=class extends Gt{constructor(A,e=Et,t=Ci,n,s,B=Ie,g=Ie,E,Q=St){let o={width:A,height:A,depth:1},C=[o,o,o,o,o,o];super(A,A,e,t,n,s,B,g,E,Q),this.image=C,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(A){this.image=A}},fn=class extends xe{constructor(A=null){super(),this.sourceTexture=A,this.isExternalTexture=!0}copy(A){return super.copy(A),this.sourceTexture=A.sourceTexture,this}},_i=class i extends ht{constructor(A=1,e=1,t=1,n=1,s=1,B=1){super(),this.type="BoxGeometry",this.parameters={width:A,height:e,depth:t,widthSegments:n,heightSegments:s,depthSegments:B};let g=this;n=Math.floor(n),s=Math.floor(s),B=Math.floor(B);let E=[],Q=[],o=[],C=[],r=0,I=0;l("z","y","x",-1,-1,t,e,A,B,s,0),l("z","y","x",1,-1,t,e,-A,B,s,1),l("x","z","y",1,1,A,t,e,n,B,2),l("x","z","y",1,-1,A,t,-e,n,B,3),l("x","y","z",1,-1,A,e,t,n,s,4),l("x","y","z",-1,-1,A,e,-t,n,s,5),this.setIndex(E),this.setAttribute("position",new qe(Q,3)),this.setAttribute("normal",new qe(o,3)),this.setAttribute("uv",new qe(C,2));function l(w,a,h,u,M,p,y,R,c,D,x){let L=p/c,G=y/D,k=p/2,_=y/2,F=R/2,v=c+1,j=D+1,b=0,eA=0,O=new T;for(let q=0;q<j;q++){let $=q*G-_;for(let uA=0;uA<v;uA++){let HA=uA*L-k;O[w]=HA*u,O[a]=$*M,O[h]=F,Q.push(O.x,O.y,O.z),O[w]=0,O[a]=0,O[h]=R>0?1:-1,o.push(O.x,O.y,O.z),C.push(uA/c),C.push(1-q/D),b+=1}}for(let q=0;q<D;q++)for(let $=0;$<c;$++){let uA=r+$+v*q,HA=r+$+v*(q+1),z=r+($+1)+v*(q+1),aA=r+($+1)+v*q;E.push(uA,HA,aA),E.push(HA,z,aA),eA+=6}g.addGroup(I,eA,x),I+=eA,r+=b}}copy(A){return super.copy(A),this.parameters=Object.assign({},A.parameters),this}static fromJSON(A){return new i(A.width,A.height,A.depth,A.widthSegments,A.heightSegments,A.depthSegments)}},Vt=class i extends ht{constructor(A=1,e=1,t=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:A,height:e,widthSegments:t,heightSegments:n};let s=A/2,B=e/2,g=Math.floor(t),E=Math.floor(n),Q=g+1,o=E+1,C=A/g,r=e/E,I=[],l=[],w=[],a=[];for(let h=0;h<o;h++){let u=h*r-B;for(let M=0;M<Q;M++){let p=M*C-s;l.push(p,-u,0),w.push(0,0,1),a.push(M/g),a.push(1-h/E)}}for(let h=0;h<E;h++)for(let u=0;u<g;u++){let M=u+Q*h,p=u+Q*(h+1),y=u+1+Q*(h+1),R=u+1+Q*h;I.push(M,p,R),I.push(p,y,R)}this.setIndex(I),this.setAttribute("position",new qe(l,3)),this.setAttribute("normal",new qe(w,3)),this.setAttribute("uv",new qe(a,2))}copy(A){return super.copy(A),this.parameters=Object.assign({},A.parameters),this}static fromJSON(A){return new i(A.width,A.height,A.widthSegments,A.heightSegments)}},dn=class extends Ut{constructor(A){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new LA(0),this.transparent=!0,this.fog=!0,this.setValues(A)}copy(A){return super.copy(A),this.color.copy(A.color),this.fog=A.fog,this}};_Q={clone:hi,merge:Ue},Hr=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,xr=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,At=class extends Ut{constructor(A){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Hr,this.fragmentShader=xr,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,A!==void 0&&this.setValues(A)}copy(A){return super.copy(A),this.fragmentShader=A.fragmentShader,this.vertexShader=A.vertexShader,this.uniforms=hi(A.uniforms),this.uniformsGroups=Gr(A.uniformsGroups),this.defines=Object.assign({},A.defines),this.wireframe=A.wireframe,this.wireframeLinewidth=A.wireframeLinewidth,this.fog=A.fog,this.lights=A.lights,this.clipping=A.clipping,this.extensions=Object.assign({},A.extensions),this.glslVersion=A.glslVersion,this.defaultAttributeValues=Object.assign({},A.defaultAttributeValues),this.index0AttributeName=A.index0AttributeName,this.uniformsNeedUpdate=A.uniformsNeedUpdate,this}toJSON(A){let e=super.toJSON(A);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let B=this.uniforms[n].value;B&&B.isTexture?e.uniforms[n]={type:"t",value:B.toJSON(A).uuid}:B&&B.isColor?e.uniforms[n]={type:"c",value:B.getHex()}:B&&B.isVector2?e.uniforms[n]={type:"v2",value:B.toArray()}:B&&B.isVector3?e.uniforms[n]={type:"v3",value:B.toArray()}:B&&B.isVector4?e.uniforms[n]={type:"v4",value:B.toArray()}:B&&B.isMatrix3?e.uniforms[n]={type:"m3",value:B.toArray()}:B&&B.isMatrix4?e.uniforms[n]={type:"m4",value:B.toArray()}:e.uniforms[n]={value:B}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let t={};for(let n in this.extensions)this.extensions[n]===!0&&(t[n]=!0);return Object.keys(t).length>0&&(e.extensions=t),e}fromJSON(A,e){if(super.fromJSON(A,e),A.uniforms!==void 0)for(let t in A.uniforms){let n=A.uniforms[t];switch(this.uniforms[t]={},n.type){case"t":this.uniforms[t].value=e[n.value]||null;break;case"c":this.uniforms[t].value=new LA().setHex(n.value);break;case"v2":this.uniforms[t].value=new OA().fromArray(n.value);break;case"v3":this.uniforms[t].value=new T().fromArray(n.value);break;case"v4":this.uniforms[t].value=new se().fromArray(n.value);break;case"m3":this.uniforms[t].value=new UA().fromArray(n.value);break;case"m4":this.uniforms[t].value=new $A().fromArray(n.value);break;default:this.uniforms[t].value=n.value}}if(A.defines!==void 0&&(this.defines=A.defines),A.vertexShader!==void 0&&(this.vertexShader=A.vertexShader),A.fragmentShader!==void 0&&(this.fragmentShader=A.fragmentShader),A.glslVersion!==void 0&&(this.glslVersion=A.glslVersion),A.extensions!==void 0)for(let t in A.extensions)this.extensions[t]=A.extensions[t];return A.lights!==void 0&&(this.lights=A.lights),A.clipping!==void 0&&(this.clipping=A.clipping),this}},ws=class extends At{constructor(A){super(A),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ki=class extends Ut{constructor(A){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new LA(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new LA(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=wB,this.normalScale=new OA(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ft,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(A)}copy(A){return super.copy(A),this.defines={STANDARD:""},this.color.copy(A.color),this.roughness=A.roughness,this.metalness=A.metalness,this.map=A.map,this.lightMap=A.lightMap,this.lightMapIntensity=A.lightMapIntensity,this.aoMap=A.aoMap,this.aoMapIntensity=A.aoMapIntensity,this.emissive.copy(A.emissive),this.emissiveMap=A.emissiveMap,this.emissiveIntensity=A.emissiveIntensity,this.bumpMap=A.bumpMap,this.bumpScale=A.bumpScale,this.normalMap=A.normalMap,this.normalMapType=A.normalMapType,this.normalScale.copy(A.normalScale),this.displacementMap=A.displacementMap,this.displacementScale=A.displacementScale,this.displacementBias=A.displacementBias,this.roughnessMap=A.roughnessMap,this.metalnessMap=A.metalnessMap,this.alphaMap=A.alphaMap,this.envMap=A.envMap,this.envMapRotation.copy(A.envMapRotation),this.envMapIntensity=A.envMapIntensity,this.wireframe=A.wireframe,this.wireframeLinewidth=A.wireframeLinewidth,this.wireframeLinecap=A.wireframeLinecap,this.wireframeLinejoin=A.wireframeLinejoin,this.flatShading=A.flatShading,this.fog=A.fog,this}},us=class extends Ut{constructor(A){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=mQ,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(A)}copy(A){return super.copy(A),this.depthPacking=A.depthPacking,this.map=A.map,this.alphaMap=A.alphaMap,this.displacementMap=A.displacementMap,this.displacementScale=A.displacementScale,this.displacementBias=A.displacementBias,this.wireframe=A.wireframe,this.wireframeLinewidth=A.wireframeLinewidth,this}},Ds=class extends Ut{constructor(A){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(A)}copy(A){return super.copy(A),this.map=A.map,this.alphaMap=A.alphaMap,this.displacementMap=A.displacementMap,this.displacementScale=A.displacementScale,this.displacementBias=A.displacementBias,this}};jt=class{constructor(A,e,t,n){this.parameterPositions=A,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(t),this.sampleValues=e,this.valueSize=t,this.settings=null,this.DefaultSettings_={}}evaluate(A){let e=this.parameterPositions,t=this._cachedIndex,n=e[t],s=e[t-1];t:{A:{let B;e:{i:if(!(A<n)){for(let g=t+2;;){if(n===void 0){if(A<s)break i;return t=e.length,this._cachedIndex=t,this.copySampleValue_(t-1)}if(t===g)break;if(s=n,n=e[++t],A<n)break A}B=e.length;break e}if(!(A>=s)){let g=e[1];A<g&&(t=2,s=g);for(let E=t-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(t===E)break;if(n=s,s=e[--t-1],A>=s)break A}B=t,t=0;break e}break t}for(;t<B;){let g=t+B>>>1;A<e[g]?B=g:t=g+1}if(n=e[t],s=e[t-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return t=e.length,this._cachedIndex=t,this.copySampleValue_(t-1)}this._cachedIndex=t,this.intervalChanged_(t,s,n)}return this.interpolate_(t,s,A,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(A){let e=this.resultBuffer,t=this.sampleValues,n=this.valueSize,s=A*n;for(let B=0;B!==n;++B)e[B]=t[s+B];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ps=class extends jt{constructor(A,e,t,n){super(A,e,t,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:eg,endingEnd:eg}}intervalChanged_(A,e,t){let n=this.parameterPositions,s=A-2,B=A+1,g=n[s],E=n[B];if(g===void 0)switch(this.getSettings_().endingStart){case tg:s=A,g=2*e-t;break;case ig:s=n.length-2,g=e+n[s]-n[s+1];break;default:s=A,g=t}if(E===void 0)switch(this.getSettings_().endingEnd){case tg:B=A,E=2*t-e;break;case ig:B=1,E=t+n[1]-n[0];break;default:B=A-1,E=e}let Q=(t-e)*.5,o=this.valueSize;this._weightPrev=Q/(e-g),this._weightNext=Q/(E-t),this._offsetPrev=s*o,this._offsetNext=B*o}interpolate_(A,e,t,n){let s=this.resultBuffer,B=this.sampleValues,g=this.valueSize,E=A*g,Q=E-g,o=this._offsetPrev,C=this._offsetNext,r=this._weightPrev,I=this._weightNext,l=(t-e)/(n-e),w=l*l,a=w*l,h=-r*a+2*r*w-r*l,u=(1+r)*a+(-1.5-2*r)*w+(-.5+r)*l+1,M=(-1-I)*a+(1.5+I)*w+.5*l,p=I*a-I*w;for(let y=0;y!==g;++y)s[y]=h*B[o+y]+u*B[Q+y]+M*B[E+y]+p*B[C+y];return s}},Rs=class extends jt{constructor(A,e,t,n){super(A,e,t,n)}interpolate_(A,e,t,n){let s=this.resultBuffer,B=this.sampleValues,g=this.valueSize,E=A*g,Q=E-g,o=(t-e)/(n-e),C=1-o;for(let r=0;r!==g;++r)s[r]=B[Q+r]*C+B[E+r]*o;return s}},ys=class extends jt{constructor(A,e,t,n){super(A,e,t,n)}interpolate_(A){return this.copySampleValue_(A-1)}},Ms=class extends jt{interpolate_(A,e,t,n){let s=this.resultBuffer,B=this.sampleValues,g=this.valueSize,E=A*g,Q=E-g,o=this.inTangents,C=this.outTangents;if(!o||!C){let l=(t-e)/(n-e),w=1-l;for(let a=0;a!==g;++a)s[a]=B[Q+a]*w+B[E+a]*l;return s}let r=g*2,I=A-1;for(let l=0;l!==g;++l){let w=B[Q+l],a=B[E+l],h=I*r+l*2,u=C[h],M=C[h+1],p=A*r+l*2,y=o[p],R=o[p+1],c=kr(t,e,u,y,n);s[l]=KQ(c,w,M,R,a)}return s}};Je=class{constructor(A,e,t,n){if(A===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+A);this.name=A,this.times=Si(e,this.TimeBufferType),this.values=Si(t,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(A){let e=A.constructor,t;if(e.toJSON!==this.toJSON)t=e.toJSON(A);else{t={name:A.name,times:Si(A.times,Array),values:Si(A.values,Array)};let n=A.getInterpolation();n!==A.DefaultInterpolation&&(t.interpolation=n),is(A.settings)&&(t.settings={inTangents:Si(A.settings.inTangents,Array),outTangents:Si(A.settings.outTangents,Array)})}return t.type=A.ValueTypeName,t}InterpolantFactoryMethodDiscrete(A){return new ys(this.times,this.values,this.getValueSize(),A)}InterpolantFactoryMethodLinear(A){return new Rs(this.times,this.values,this.getValueSize(),A)}InterpolantFactoryMethodSmooth(A){return new ps(this.times,this.values,this.getValueSize(),A)}InterpolantFactoryMethodBezier(A){let e=new Ms(this.times,this.values,this.getValueSize(),A);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(A){let e;switch(A){case Ei:e=this.InterpolantFactoryMethodDiscrete;break;case Ni:e=this.InterpolantFactoryMethodLinear;break;case Bs:e=this.InterpolantFactoryMethodSmooth;break;case Ag:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let t="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(A!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(t);return mA("KeyframeTrack:",t),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ei;case this.InterpolantFactoryMethodLinear:return Ni;case this.InterpolantFactoryMethodSmooth:return Bs;case this.InterpolantFactoryMethodBezier:return Ag}}getValueSize(){return this.values.length/this.times.length}shift(A){if(A!==0){let e=this.times;for(let t=0,n=e.length;t!==n;++t)e[t]+=A;is(this.settings)&&(WE(this.settings.inTangents,A),WE(this.settings.outTangents,A))}return this}scale(A){if(A!==1){let e=this.times;for(let t=0,n=e.length;t!==n;++t)e[t]*=A;is(this.settings)&&(XE(this.settings.inTangents,A),XE(this.settings.outTangents,A))}return this}trim(A,e){let t=this.times,n=t.length,s=0,B=n-1;for(;s!==n&&t[s]<A;)++s;for(;B!==-1&&t[B]>e;)--B;if(++B,s!==0||B!==n){s>=B&&(B=Math.max(B,1),s=B-1);let g=this.getValueSize();this.times=t.slice(s,B),this.values=this.values.slice(s*g,B*g)}return this}validate(){let A=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(FA("KeyframeTrack: Invalid value size in track.",this),A=!1);let t=this.times,n=this.values,s=t.length;s===0&&(FA("KeyframeTrack: Track is empty.",this),A=!1);let B=null;for(let g=0;g!==s;g++){let E=t[g];if(typeof E=="number"&&isNaN(E)){FA("KeyframeTrack: Time is not a valid number.",this,g,E),A=!1;break}if(B!==null&&B>E){FA("KeyframeTrack: Out of order keys.",this,g,E,B),A=!1;break}B=E}if(n!==void 0&&qo(n))for(let g=0,E=n.length;g!==E;++g){let Q=n[g];if(isNaN(Q)){FA("KeyframeTrack: Value is not a valid number.",this,g,Q),A=!1;break}}return A}optimize(){let A=this.times.slice(),e=this.values.slice(),t=this.getValueSize(),n=this.getInterpolation()===Bs,s=A.length-1,B=1;for(let g=1;g<s;++g){let E=!1,Q=A[g],o=A[g+1];if(Q!==o&&(g!==1||Q!==A[0]))if(n)E=!0;else{let C=g*t,r=C-t,I=C+t;for(let l=0;l!==t;++l){let w=e[C+l];if(w!==e[r+l]||w!==e[I+l]){E=!0;break}}}if(E){if(g!==B){A[B]=A[g];let C=g*t,r=B*t;for(let I=0;I!==t;++I)e[r+I]=e[C+I]}++B}}if(s>0){A[B]=A[s];for(let g=s*t,E=B*t,Q=0;Q!==t;++Q)e[E+Q]=e[g+Q];++B}return B!==A.length?(this.times=A.slice(0,B),this.values=e.slice(0,B*t)):(this.times=A,this.values=e),this}clone(){let A=this.times.slice(),e=this.values.slice(),t=this.constructor,n=new t(this.name,A,e);return n.createInterpolant=this.createInterpolant,is(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};Je.prototype.ValueTypeName="";Je.prototype.TimeBufferType=Float32Array;Je.prototype.ValueBufferType=Float32Array;Je.prototype.DefaultInterpolation=Ni;zt=class extends Je{constructor(A,e,t){super(A,e,t)}};zt.prototype.ValueTypeName="bool";zt.prototype.ValueBufferType=Array;zt.prototype.DefaultInterpolation=Ei;zt.prototype.InterpolantFactoryMethodLinear=void 0;zt.prototype.InterpolantFactoryMethodSmooth=void 0;ms=class extends Je{constructor(A,e,t,n){super(A,e,t,n)}};ms.prototype.ValueTypeName="color";Ss=class extends Je{constructor(A,e,t,n){super(A,e,t,n)}};Ss.prototype.ValueTypeName="number";Ls=class extends jt{constructor(A,e,t,n){super(A,e,t,n)}interpolate_(A,e,t,n){let s=this.resultBuffer,B=this.sampleValues,g=this.valueSize,E=(t-e)/(n-e),Q=A*g;for(let o=Q+g;Q!==o;Q+=4)$e.slerpFlat(s,0,B,Q-g,B,Q,E);return s}},wn=class extends Je{constructor(A,e,t,n){super(A,e,t,n)}InterpolantFactoryMethodLinear(A){return new Ls(this.times,this.values,this.getValueSize(),A)}};wn.prototype.ValueTypeName="quaternion";wn.prototype.InterpolantFactoryMethodSmooth=void 0;Wt=class extends Je{constructor(A,e,t){super(A,e,t)}};Wt.prototype.ValueTypeName="string";Wt.prototype.ValueBufferType=Array;Wt.prototype.DefaultInterpolation=Ei;Wt.prototype.InterpolantFactoryMethodLinear=void 0;Wt.prototype.InterpolantFactoryMethodSmooth=void 0;Fs=class extends Je{constructor(A,e,t,n){super(A,e,t,n)}};Fs.prototype.ValueTypeName="vector";Us=class{constructor(A,e,t){let n=this,s=!1,B=0,g=0,E,Q=[];this.onStart=void 0,this.onLoad=A,this.onProgress=e,this.onError=t,this._abortController=null,this.itemStart=function(o){g++,s===!1&&n.onStart!==void 0&&n.onStart(o,B,g),s=!0},this.itemEnd=function(o){B++,n.onProgress!==void 0&&n.onProgress(o,B,g),B===g&&(s=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(o){n.onError!==void 0&&n.onError(o)},this.resolveURL=function(o){return o=o.normalize("NFC"),E?E(o):o},this.setURLModifier=function(o){return E=o,this},this.addHandler=function(o,C){return Q.push(o,C),this},this.removeHandler=function(o){let C=Q.indexOf(o);return C!==-1&&Q.splice(C,2),this},this.getHandler=function(o){for(let C=0,r=Q.length;C<r;C+=2){let I=Q[C],l=Q[C+1];if(I.global&&(I.lastIndex=0),I.test(o))return l}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},OQ=new Us,Gs=class{constructor(A){this.manager=A!==void 0?A:OQ,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(A,e){let t=this;return new Promise(function(n,s){t.load(A,n,e,s)})}parse(){}setCrossOrigin(A){return this.crossOrigin=A,this}setWithCredentials(A){return this.withCredentials=A,this}setPath(A){return this.path=A,this}setResourcePath(A){return this.resourcePath=A,this}setRequestHeader(A){return this.requestHeader=A,this}setPriority(A){return this.priority=A,this}setCache(A){return this.cache=A,this}abort(){return this}};Gs.DEFAULT_MATERIAL_NAME="__DEFAULT";un=class extends Le{static registerNode(A){this.prototype._lightNode=A}constructor(A,e=1){super(),this.isLight=!0,this.type="Light",this.color=new LA(A),this.intensity=e}copy(A,e){return super.copy(A,e),this.color.copy(A.color),this.intensity=A.intensity,this}toJSON(A){let e=super.toJSON(A);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Dn=class extends un{constructor(A,e,t){super(A,t),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Le.DEFAULT_UP),this.updateMatrix(),this.groundColor=new LA(e)}copy(A,e){return super.copy(A,e),this.groundColor.copy(A.groundColor),this}toJSON(A){let e=super.toJSON(A);return e.object.groundColor=this.groundColor.getHex(),e}},$B=new $A,qE=new T,$E=new T,Hs=class{constructor(A){this.camera=A,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new OA(512,512),this.mapType=Ye,this.map=null,this.mapPass=null,this.matrix=new $A,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ot,this._frameExtents=new OA(1,1),this._viewportCount=1,this._viewports=[new se(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(A){let e=this.camera;qE.setFromMatrixPosition(A.matrixWorld),e.position.copy(qE),$E.setFromMatrixPosition(A.target.matrixWorld),e.lookAt($E),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(A,e,t,n){$B.multiplyMatrices(A.projectionMatrix,A.matrixWorldInverse),t.setFromProjectionMatrix($B,A.coordinateSystem,A.reversedDepth);let s=this._frameExtents,B=n?n.z/s.x:1,g=n?n.w/s.y:1,E=n?n.x/s.x:0,Q=n?n.y/s.y:0;A.coordinateSystem===ki||A.reversedDepth?e.set(.5*B,0,0,.5*B+E,0,.5*g,0,.5*g+Q,0,0,1,0,0,0,0,1):e.set(.5*B,0,0,.5*B+E,0,.5*g,0,.5*g+Q,0,0,.5,.5,0,0,0,1),e.multiply($B)}getViewport(A){return this._viewports[A]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(A){return this.camera=A.camera.clone(),this.intensity=A.intensity,this.bias=A.bias,this.radius=A.radius,this.autoUpdate=A.autoUpdate,this.needsUpdate=A.needsUpdate,this.normalBias=A.normalBias,this.blurSamples=A.blurSamples,this.mapSize.copy(A.mapSize),this.mapType=A.mapType,this.biasNode=A.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let A={};return A.intensity=this.intensity,A.bias=this.bias,A.normalBias=this.normalBias,A.radius=this.radius,A.blurSamples=this.blurSamples,A.mapSize=this.mapSize.toArray(),A.mapType=this.mapType,A.camera=this.camera.toJSON(!1).object,delete A.camera.matrix,A}},ns=new T,ss=new $e,Ct=new T,pn=class extends Le{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $A,this.projectionMatrix=new $A,this.projectionMatrixInverse=new $A,this.coordinateSystem=Xe,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(A,e){return super.copy(A,e),this.matrixWorldInverse.copy(A.matrixWorldInverse),this.projectionMatrix.copy(A.projectionMatrix),this.projectionMatrixInverse.copy(A.projectionMatrixInverse),this.coordinateSystem=A.coordinateSystem,this}getWorldDirection(A){return super.getWorldDirection(A).negate()}updateMatrixWorld(A){super.updateMatrixWorld(A),this.matrixWorld.decompose(ns,ss,Ct),Ct.x===1&&Ct.y===1&&Ct.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ns,ss,Ct.set(1,1,1)).invert()}updateWorldMatrix(A,e,t=!1){super.updateWorldMatrix(A,e,t),this.matrixWorld.decompose(ns,ss,Ct),Ct.x===1&&Ct.y===1&&Ct.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(ns,ss,Ct.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},bt=new T,AQ=new OA,eQ=new OA,ve=class extends pn{constructor(A=50,e=1,t=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=A,this.zoom=1,this.near=t,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(A,e){return super.copy(A,e),this.fov=A.fov,this.zoom=A.zoom,this.near=A.near,this.far=A.far,this.focus=A.focus,this.aspect=A.aspect,this.view=A.view===null?null:Object.assign({},A.view),this.filmGauge=A.filmGauge,this.filmOffset=A.filmOffset,this}setFocalLength(A){let e=.5*this.getFilmHeight()/A;this.fov=Pi*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let A=Math.tan(gn*.5*this.fov);return .5*this.getFilmHeight()/A}getEffectiveFOV(){return Pi*2*Math.atan(Math.tan(gn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(A,e,t){bt.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(bt.x,bt.y).multiplyScalar(-A/bt.z),bt.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(bt.x,bt.y).multiplyScalar(-A/bt.z)}getViewSize(A,e){return this.getViewBounds(A,AQ,eQ),e.subVectors(eQ,AQ)}setViewOffset(A,e,t,n,s,B){this.aspect=A/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=A,this.view.fullHeight=e,this.view.offsetX=t,this.view.offsetY=n,this.view.width=s,this.view.height=B,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let A=this.near,e=A*Math.tan(gn*.5*this.fov)/this.zoom,t=2*e,n=this.aspect*t,s=-.5*n,B=this.view;if(this.view!==null&&this.view.enabled){let E=B.fullWidth,Q=B.fullHeight;s+=B.offsetX*n/E,e-=B.offsetY*t/Q,n*=B.width/E,t*=B.height/Q}let g=this.filmOffset;g!==0&&(s+=A*g/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,e,e-t,A,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(A){let e=super.toJSON(A);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Qi=class extends pn{constructor(A=-1,e=1,t=1,n=-1,s=.1,B=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=A,this.right=e,this.top=t,this.bottom=n,this.near=s,this.far=B,this.updateProjectionMatrix()}copy(A,e){return super.copy(A,e),this.left=A.left,this.right=A.right,this.top=A.top,this.bottom=A.bottom,this.near=A.near,this.far=A.far,this.zoom=A.zoom,this.view=A.view===null?null:Object.assign({},A.view),this}setViewOffset(A,e,t,n,s,B){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=A,this.view.fullHeight=e,this.view.offsetX=t,this.view.offsetY=n,this.view.width=s,this.view.height=B,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let A=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),t=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=t-A,B=t+A,g=n+e,E=n-e;if(this.view!==null&&this.view.enabled){let Q=(this.right-this.left)/this.view.fullWidth/this.zoom,o=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=Q*this.view.offsetX,B=s+Q*this.view.width,g-=o*this.view.offsetY,E=g-o*this.view.height}this.projectionMatrix.makeOrthographic(s,B,g,E,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(A){let e=super.toJSON(A);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},ng=class extends Hs{constructor(){super(new Qi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Rn=class extends un{constructor(A,e){super(A,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Le.DEFAULT_UP),this.updateMatrix(),this.target=new Le,this.shadow=new ng}dispose(){super.dispose(),this.shadow.dispose()}copy(A){return super.copy(A),this.target=A.target.clone(),this.shadow=A.shadow.clone(),this}toJSON(A){let e=super.toJSON(A);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},Li=-90,Fi=1,Oi=class extends Le{constructor(A,e,t){super(),this.type="CubeCamera",this.renderTarget=t,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new ve(Li,Fi,A,e);n.layers=this.layers,this.add(n);let s=new ve(Li,Fi,A,e);s.layers=this.layers,this.add(s);let B=new ve(Li,Fi,A,e);B.layers=this.layers,this.add(B);let g=new ve(Li,Fi,A,e);g.layers=this.layers,this.add(g);let E=new ve(Li,Fi,A,e);E.layers=this.layers,this.add(E);let Q=new ve(Li,Fi,A,e);Q.layers=this.layers,this.add(Q)}updateCoordinateSystem(){let A=this.coordinateSystem,e=this.children.concat(),[t,n,s,B,g,E]=e;for(let Q of e)this.remove(Q);if(A===Xe)t.up.set(0,1,0),t.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),B.up.set(0,0,1),B.lookAt(0,-1,0),g.up.set(0,1,0),g.lookAt(0,0,1),E.up.set(0,1,0),E.lookAt(0,0,-1);else if(A===ki)t.up.set(0,-1,0),t.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),B.up.set(0,0,-1),B.lookAt(0,-1,0),g.up.set(0,-1,0),g.lookAt(0,0,1),E.up.set(0,-1,0),E.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+A);for(let Q of e)this.add(Q),Q.updateMatrixWorld()}update(A,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:t,activeMipmapLevel:n}=this;this.coordinateSystem!==A.coordinateSystem&&(this.coordinateSystem=A.coordinateSystem,this.updateCoordinateSystem());let[s,B,g,E,Q,o]=this.children,C=A.getRenderTarget(),r=A.getActiveCubeFace(),I=A.getActiveMipmapLevel(),l=A.xr.enabled;A.xr.enabled=!1;let w=t.texture.mipmapsAutoUpdate;t.texture.mipmapsAutoUpdate=!1;let a=!1;A.isWebGLRenderer===!0?a=A.state.buffers.depth.getReversed():a=A.reversedDepthBuffer,A.setRenderTarget(t,0,n),a&&A.autoClear===!1&&A.clearDepth(),A.render(e,s),A.setRenderTarget(t,1,n),a&&A.autoClear===!1&&A.clearDepth(),A.render(e,B),A.setRenderTarget(t,2,n),a&&A.autoClear===!1&&A.clearDepth(),A.render(e,g),A.setRenderTarget(t,3,n),a&&A.autoClear===!1&&A.clearDepth(),A.render(e,E),A.setRenderTarget(t,4,n),a&&A.autoClear===!1&&A.clearDepth(),A.render(e,Q),t.texture.mipmapsAutoUpdate=w,A.setRenderTarget(t,5,n),a&&A.autoClear===!1&&A.clearDepth(),A.render(e,o),A.setRenderTarget(C,r,I),A.xr.enabled=l,t.texture.needsPMREMUpdate=!0}},xs=class extends ve{constructor(A=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=A,this.perCameraFrustumCulled=!1}},Tg="\\[\\]\\.:\\/",Yr=new RegExp("["+Tg+"]","g"),vg="[^"+Tg+"]",Pr="[^"+Tg.replace("\\.","")+"]",Tr=/((?:WC+[\/:])*)/.source.replace("WC",vg),vr=/(WCOD+)?/.source.replace("WCOD",Pr),br=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",vg),Jr=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",vg),_r=new RegExp("^"+Tr+vr+br+Jr+"$"),Kr=["material","materials","bones","map"],sg=class{constructor(A,e,t){let n=t||jA.parseTrackName(e);this._targetGroup=A,this._bindings=A.subscribe_(e,n)}getValue(A,e){this.bind();let t=this._targetGroup.nCachedObjects_,n=this._bindings[t];n!==void 0&&n.getValue(A,e)}setValue(A,e){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,s=t.length;n!==s;++n)t[n].setValue(A,e)}bind(){let A=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=A.length;e!==t;++e)A[e].bind()}unbind(){let A=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=A.length;e!==t;++e)A[e].unbind()}},jA=class i{constructor(A,e,t){this.path=e,this.parsedPath=t||i.parseTrackName(e),this.node=i.findNode(A,this.parsedPath.nodeName),this.rootNode=A,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(A,e,t){return A&&A.isAnimationObjectGroup?new i.Composite(A,e,t):new i(A,e,t)}static sanitizeNodeName(A){return A.replace(/\s/g,"_").replace(Yr,"")}static parseTrackName(A){let e=_r.exec(A);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+A);let t={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=t.nodeName&&t.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=t.nodeName.substring(n+1);Kr.indexOf(s)!==-1&&(t.nodeName=t.nodeName.substring(0,n),t.objectName=s)}if(t.propertyName===null||t.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+A);return t}static findNode(A,e){if(e===void 0||e===""||e==="."||e===-1||e===A.name||e===A.uuid)return A;if(A.skeleton){let t=A.skeleton.getBoneByName(e);if(t!==void 0)return t}if(A.children){let t=function(s){for(let B=0;B<s.length;B++){let g=s[B];if(g.name===e||g.uuid===e)return g;let E=t(g.children);if(E)return E}return null},n=t(A.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(A,e){A[e]=this.targetObject[this.propertyName]}_getValue_array(A,e){let t=this.resolvedProperty;for(let n=0,s=t.length;n!==s;++n)A[e++]=t[n]}_getValue_arrayElement(A,e){A[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(A,e){this.resolvedProperty.toArray(A,e)}_setValue_direct(A,e){this.targetObject[this.propertyName]=A[e]}_setValue_direct_setNeedsUpdate(A,e){this.targetObject[this.propertyName]=A[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(A,e){this.targetObject[this.propertyName]=A[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(A,e){let t=this.resolvedProperty;for(let n=0,s=t.length;n!==s;++n)t[n]=A[e++]}_setValue_array_setNeedsUpdate(A,e){let t=this.resolvedProperty;for(let n=0,s=t.length;n!==s;++n)t[n]=A[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(A,e){let t=this.resolvedProperty;for(let n=0,s=t.length;n!==s;++n)t[n]=A[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(A,e){this.resolvedProperty[this.propertyIndex]=A[e]}_setValue_arrayElement_setNeedsUpdate(A,e){this.resolvedProperty[this.propertyIndex]=A[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(A,e){this.resolvedProperty[this.propertyIndex]=A[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(A,e){this.resolvedProperty.fromArray(A,e)}_setValue_fromArray_setNeedsUpdate(A,e){this.resolvedProperty.fromArray(A,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(A,e){this.resolvedProperty.fromArray(A,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(A,e){this.bind(),this.getValue(A,e)}_setValue_unbound(A,e){this.bind(),this.setValue(A,e)}bind(){let A=this.node,e=this.parsedPath,t=e.objectName,n=e.propertyName,s=e.propertyIndex;if(A||(A=i.findNode(this.rootNode,e.nodeName),this.node=A),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!A){mA("PropertyBinding: No target node found for track: "+this.path+".");return}if(t){let Q=e.objectIndex;switch(t){case"materials":if(!A.material){FA("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!A.material.materials){FA("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}A=A.material.materials;break;case"bones":if(!A.skeleton){FA("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}A=A.skeleton.bones;for(let o=0;o<A.length;o++)if(A[o].name===Q){Q=o;break}break;case"map":if("map"in A){A=A.map;break}if(!A.material){FA("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!A.material.map){FA("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}A=A.material.map;break;default:if(A[t]===void 0){FA("PropertyBinding: Can not bind to objectName of node undefined.",this);return}A=A[t]}if(Q!==void 0){if(A[Q]===void 0){FA("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,A);return}A=A[Q]}}let B=A[n];if(B===void 0){let Q=e.nodeName;FA("PropertyBinding: Trying to update property for track: "+Q+"."+n+" but it wasn't found.",A);return}let g=this.Versioning.None;this.targetObject=A,A.isMaterial===!0?g=this.Versioning.NeedsUpdate:A.isObject3D===!0&&(g=this.Versioning.MatrixWorldNeedsUpdate);let E=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!A.geometry){FA("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!A.geometry.morphAttributes){FA("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}A.morphTargetDictionary[s]!==void 0&&(s=A.morphTargetDictionary[s])}E=this.BindingType.ArrayElement,this.resolvedProperty=B,this.propertyIndex=s}else B.fromArray!==void 0&&B.toArray!==void 0?(E=this.BindingType.HasFromToArray,this.resolvedProperty=B):Array.isArray(B)?(E=this.BindingType.EntireArray,this.resolvedProperty=B):this.propertyName=n;this.getValue=this.GetterByBindingType[E],this.setValue=this.SetterByBindingTypeAndVersioning[E][g]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};jA.Composite=sg;jA.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};jA.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};jA.prototype.GetterByBindingType=[jA.prototype._getValue_direct,jA.prototype._getValue_array,jA.prototype._getValue_arrayElement,jA.prototype._getValue_toArray];jA.prototype.SetterByBindingTypeAndVersioning=[[jA.prototype._setValue_direct,jA.prototype._setValue_direct_setNeedsUpdate,jA.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[jA.prototype._setValue_array,jA.prototype._setValue_array_setNeedsUpdate,jA.prototype._setValue_array_setMatrixWorldNeedsUpdate],[jA.prototype._setValue_arrayElement,jA.prototype._setValue_arrayElement_setNeedsUpdate,jA.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[jA.prototype._setValue_fromArray,jA.prototype._setValue_fromArray_setNeedsUpdate,jA.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];Uf=new Float32Array(1),tQ=new $A,yn=class{constructor(A,e,t=0,n=1/0){this.ray=new cn(A,e),this.near=t,this.far=n,this.camera=null,this.layers=new vi,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(A,e){this.ray.set(A,e)}setFromCamera(A,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(A.x,A.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(A.x,A.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):FA("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(A){return tQ.identity().extractRotation(A.matrixWorld),this.ray.origin.setFromMatrixPosition(A.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(tQ),this}intersectObject(A,e=!0,t=[]){return Bg(A,this,t,e),t.sort(iQ),t}intersectObjects(A,e=!0,t=[]){for(let n=0,s=A.length;n<s;n++)Bg(A[n],this,t,e);return t.sort(iQ),t}};gg=class{static{this.prototype.isMatrix2=!0}constructor(A,e,t,n){this.elements=[1,0,0,1],A!==void 0&&this.set(A,e,t,n)}identity(){return this.set(1,0,0,1),this}fromArray(A,e=0){for(let t=0;t<4;t++)this.elements[t]=A[t+e];return this}set(A,e,t,n){let s=this.elements;return s[0]=A,s[2]=e,s[1]=t,s[3]=n,this}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?mA("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187")});function Co(){let i=null,A=!1,e=null,t=null;function n(s,B){t=i.requestAnimationFrame(n),e(s,B)}return{start:function(){A!==!0&&e!==null&&i!==null&&(t=i.requestAnimationFrame(n),A=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(t),A=!1},setAnimationLoop:function(s){e=s},setContext:function(s){i=s}}}function Zr(i){let A=new WeakMap;function e(g,E){let Q=g.array,o=g.usage,C=Q.byteLength,r=i.createBuffer();i.bindBuffer(E,r),i.bufferData(E,Q,o),g.onUploadCallback();let I;if(Q instanceof Float32Array)I=i.FLOAT;else if(typeof Float16Array<"u"&&Q instanceof Float16Array)I=i.HALF_FLOAT;else if(Q instanceof Uint16Array)g.isFloat16BufferAttribute?I=i.HALF_FLOAT:I=i.UNSIGNED_SHORT;else if(Q instanceof Int16Array)I=i.SHORT;else if(Q instanceof Uint32Array)I=i.UNSIGNED_INT;else if(Q instanceof Int32Array)I=i.INT;else if(Q instanceof Int8Array)I=i.BYTE;else if(Q instanceof Uint8Array)I=i.UNSIGNED_BYTE;else if(Q instanceof Uint8ClampedArray)I=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+Q);return{buffer:r,type:I,bytesPerElement:Q.BYTES_PER_ELEMENT,version:g.version,size:C}}function t(g,E,Q){let o=E.array,C=E.updateRanges;if(i.bindBuffer(Q,g),C.length===0)i.bufferSubData(Q,0,o);else{C.sort((I,l)=>I.start-l.start);let r=0;for(let I=1;I<C.length;I++){let l=C[r],w=C[I];w.start<=l.start+l.count+1?l.count=Math.max(l.count,w.start+w.count-l.start):(++r,C[r]=w)}C.length=r+1;for(let I=0,l=C.length;I<l;I++){let w=C[I];i.bufferSubData(Q,w.start*o.BYTES_PER_ELEMENT,o,w.start,w.count)}E.clearUpdateRanges()}E.onUploadCallback()}function n(g){return g.isInterleavedBufferAttribute&&(g=g.data),A.get(g)}function s(g){g.isInterleavedBufferAttribute&&(g=g.data);let E=A.get(g);E&&(i.deleteBuffer(E.buffer),A.delete(g))}function B(g,E){if(g.isInterleavedBufferAttribute&&(g=g.data),g.isGLBufferAttribute){let o=A.get(g);(!o||o.version<g.version)&&A.set(g,{buffer:g.buffer,type:g.type,bytesPerElement:g.elementSize,version:g.version});return}let Q=A.get(g);if(Q===void 0)A.set(g,e(g,E));else if(Q.version<g.version){if(Q.size!==g.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");t(Q.buffer,g,E),Q.version=g.version}}return{get:n,remove:s,update:B}}function ma(i,A,e,t,n,s){let B=new LA(0),g=n===!0?0:1,E,Q,o=null,C=0,r=null;function I(u){let M=u.isScene===!0?u.background:null;if(M&&M.isTexture){let p=u.backgroundBlurriness>0;M=A.get(M,p)}return M}function l(u){let M=!1,p=I(u);p===null?a(B,g):p&&p.isColor&&(a(p,1),M=!0);let y=i.xr.getEnvironmentBlendMode();y==="additive"?e.buffers.color.setClear(0,0,0,1,s):y==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(i.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function w(u,M){let p=I(M);p&&p.isCubeTexture?(Q===void 0&&(Q=new Fe(new _i(1,1,1),new At({name:"BackgroundCubeMaterial",uniforms:hi(dt.backgroundCube.uniforms),vertexShader:dt.backgroundCube.vertexShader,fragmentShader:dt.backgroundCube.fragmentShader,side:Ne,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),Q.geometry.deleteAttribute("normal"),Q.geometry.deleteAttribute("uv"),Q.onBeforeRender=function(y,R,c){this.matrixWorld.copyPosition(c.matrixWorld)},Object.defineProperty(Q.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),t.update(Q)),Q.material.uniforms.envMap.value=p,Q.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,Q.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,Q.material.uniforms.backgroundRotation.value.setFromMatrix4(Ma.makeRotationFromEuler(M.backgroundRotation)).transpose(),p.isRenderTargetTexture===!1&&Q.material.uniforms.backgroundRotation.value.premultiply(ao),Q.material.toneMapped=_A.getTransfer(p.colorSpace)!==zA,(o!==p||C!==p.version||r!==i.toneMapping)&&(Q.material.needsUpdate=!0,o=p,C=p.version,r=i.toneMapping),Q.layers.enableAll(),u.unshift(Q,Q.geometry,Q.material,0,0,null)):p&&p.isTexture&&(E===void 0&&(E=new Fe(new Vt(2,2),new At({name:"BackgroundMaterial",uniforms:hi(dt.background.uniforms),vertexShader:dt.background.vertexShader,fragmentShader:dt.background.fragmentShader,side:Xt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),E.geometry.deleteAttribute("normal"),Object.defineProperty(E.material,"map",{get:function(){return this.uniforms.t2D.value}}),t.update(E)),E.material.uniforms.t2D.value=p,E.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,E.material.toneMapped=_A.getTransfer(p.colorSpace)!==zA,p.matrixAutoUpdate===!0&&p.updateMatrix(),E.material.uniforms.uvTransform.value.copy(p.matrix),(o!==p||C!==p.version||r!==i.toneMapping)&&(E.material.needsUpdate=!0,o=p,C=p.version,r=i.toneMapping),E.layers.enableAll(),u.unshift(E,E.geometry,E.material,0,0,null))}function a(u,M){u.getRGB(uB,Pg(i)),e.buffers.color.setClear(uB.r,uB.g,uB.b,M,s)}function h(){Q!==void 0&&(Q.geometry.dispose(),Q.material.dispose(),Q=void 0),E!==void 0&&(E.geometry.dispose(),E.material.dispose(),E=void 0)}return{getClearColor:function(){return B},setClearColor:function(u,M=1){B.set(u),g=M,a(B,g)},getClearAlpha:function(){return g},setClearAlpha:function(u){g=u,a(B,g)},render:l,addToRenderList:w,dispose:h}}function Sa(i,A){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),t={},n=r(null),s=n,B=!1;function g(G,k,_,F,v){let j=!1,b=C(G,F,_,k);s!==b&&(s=b,Q(s.object)),j=I(G,F,_,v),j&&l(G,F,_,v),v!==null&&A.update(v,i.ELEMENT_ARRAY_BUFFER),(j||B)&&(B=!1,p(G,k,_,F),v!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,A.get(v).buffer))}function E(){return i.createVertexArray()}function Q(G){return i.bindVertexArray(G)}function o(G){return i.deleteVertexArray(G)}function C(G,k,_,F){let v=F.wireframe===!0,j=t[k.id];j===void 0&&(j={},t[k.id]=j);let b=G.isInstancedMesh===!0?G.id:0,eA=j[b];eA===void 0&&(eA={},j[b]=eA);let O=eA[_.id];O===void 0&&(O={},eA[_.id]=O);let q=O[v];return q===void 0&&(q=r(E()),O[v]=q),q}function r(G){let k=[],_=[],F=[];for(let v=0;v<e;v++)k[v]=0,_[v]=0,F[v]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:_,attributeDivisors:F,object:G,attributes:{},index:null}}function I(G,k,_,F){let v=s.attributes,j=k.attributes,b=0,eA=_.getAttributes();for(let O in eA)if(eA[O].location>=0){let $=v[O],uA=j[O];if(uA===void 0&&(O==="instanceMatrix"&&G.instanceMatrix&&(uA=G.instanceMatrix),O==="instanceColor"&&G.instanceColor&&(uA=G.instanceColor)),$===void 0||$.attribute!==uA||uA&&$.data!==uA.data)return!0;b++}return s.attributesNum!==b||s.index!==F}function l(G,k,_,F){let v={},j=k.attributes,b=0,eA=_.getAttributes();for(let O in eA)if(eA[O].location>=0){let $=j[O];$===void 0&&(O==="instanceMatrix"&&G.instanceMatrix&&($=G.instanceMatrix),O==="instanceColor"&&G.instanceColor&&($=G.instanceColor));let uA={};uA.attribute=$,$&&$.data&&(uA.data=$.data),v[O]=uA,b++}s.attributes=v,s.attributesNum=b,s.index=F}function w(){let G=s.newAttributes;for(let k=0,_=G.length;k<_;k++)G[k]=0}function a(G){h(G,0)}function h(G,k){let _=s.newAttributes,F=s.enabledAttributes,v=s.attributeDivisors;_[G]=1,F[G]===0&&(i.enableVertexAttribArray(G),F[G]=1),v[G]!==k&&(i.vertexAttribDivisor(G,k),v[G]=k)}function u(){let G=s.newAttributes,k=s.enabledAttributes;for(let _=0,F=k.length;_<F;_++)k[_]!==G[_]&&(i.disableVertexAttribArray(_),k[_]=0)}function M(G,k,_,F,v,j,b){b===!0?i.vertexAttribIPointer(G,k,_,v,j):i.vertexAttribPointer(G,k,_,F,v,j)}function p(G,k,_,F){w();let v=F.attributes,j=_.getAttributes(),b=k.defaultAttributeValues;for(let eA in j){let O=j[eA];if(O.location>=0){let q=v[eA];if(q===void 0&&(eA==="instanceMatrix"&&G.instanceMatrix&&(q=G.instanceMatrix),eA==="instanceColor"&&G.instanceColor&&(q=G.instanceColor)),q!==void 0){let $=q.normalized,uA=q.itemSize,HA=A.get(q);if(HA===void 0)continue;let z=HA.buffer,aA=HA.type,fA=HA.bytesPerElement,yA=aA===i.INT||aA===i.UNSIGNED_INT||q.gpuType===Ps;if(q.isInterleavedBufferAttribute){let cA=q.data,NA=cA.isInterleavedBuffer===!0?cA.stride:cA.itemSize,Qe=q.offset;if(cA.isInstancedInterleavedBuffer||cA.isInstancedBufferAttribute){for(let SA=0;SA<O.locationSize;SA++)h(O.location+SA,cA.meshPerAttribute);G.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=cA.meshPerAttribute*cA.count)}else for(let SA=0;SA<O.locationSize;SA++)a(O.location+SA);i.bindBuffer(i.ARRAY_BUFFER,z);for(let SA=0;SA<O.locationSize;SA++)M(O.location+SA,uA/O.locationSize,aA,$,NA*fA,(Qe+uA/O.locationSize*SA)*fA,yA)}else{if(q.isInstancedBufferAttribute){for(let cA=0;cA<O.locationSize;cA++)h(O.location+cA,q.meshPerAttribute);G.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let cA=0;cA<O.locationSize;cA++)a(O.location+cA);i.bindBuffer(i.ARRAY_BUFFER,z);for(let cA=0;cA<O.locationSize;cA++)M(O.location+cA,uA/O.locationSize,aA,$,uA*fA,uA/O.locationSize*cA*fA,yA)}}else if(b!==void 0){let $=b[eA];if($!==void 0)switch($.length){case 2:i.vertexAttrib2fv(O.location,$);break;case 3:i.vertexAttrib3fv(O.location,$);break;case 4:i.vertexAttrib4fv(O.location,$);break;default:i.vertexAttrib1fv(O.location,$)}}}}u()}function y(){x();for(let G in t){let k=t[G];for(let _ in k){let F=k[_];for(let v in F){let j=F[v];for(let b in j)o(j[b].object),delete j[b];delete F[v]}}delete t[G]}}function R(G){if(t[G.id]===void 0)return;let k=t[G.id];for(let _ in k){let F=k[_];for(let v in F){let j=F[v];for(let b in j)o(j[b].object),delete j[b];delete F[v]}}delete t[G.id]}function c(G){for(let k in t){let _=t[k];for(let F in _){let v=_[F];if(v[G.id]===void 0)continue;let j=v[G.id];for(let b in j)o(j[b].object),delete j[b];delete v[G.id]}}}function D(G){for(let k in t){let _=t[k],F=G.isInstancedMesh===!0?G.id:0,v=_[F];if(v!==void 0){for(let j in v){let b=v[j];for(let eA in b)o(b[eA].object),delete b[eA];delete v[j]}delete _[F],Object.keys(_).length===0&&delete t[k]}}}function x(){L(),B=!0,s!==n&&(s=n,Q(s.object))}function L(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:g,reset:x,resetDefaultState:L,dispose:y,releaseStatesOfGeometry:R,releaseStatesOfObject:D,releaseStatesOfProgram:c,initAttributes:w,enableAttribute:a,disableUnusedAttributes:u}}function La(i,A,e){let t;function n(E){t=E}function s(E,Q){i.drawArrays(t,E,Q),e.update(Q,t,1)}function B(E,Q,o){o!==0&&(i.drawArraysInstanced(t,E,Q,o),e.update(Q,t,o))}function g(E,Q,o){if(o===0)return;A.get("WEBGL_multi_draw").multiDrawArraysWEBGL(t,E,0,Q,0,o);let r=0;for(let I=0;I<o;I++)r+=Q[I];e.update(r,t,1)}this.setMode=n,this.render=s,this.renderInstances=B,this.renderMultiDraw=g}function Fa(i,A,e,t){let n;function s(){if(n!==void 0)return n;if(A.has("EXT_texture_filter_anisotropic")===!0){let c=A.get("EXT_texture_filter_anisotropic");n=i.getParameter(c.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function B(c){return!(c!==_e&&t.convert(c)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function g(c){let D=c===ot&&(A.has("EXT_color_buffer_half_float")||A.has("EXT_color_buffer_float"));return!(c!==Ye&&c!==Qt&&!D&&t.convert(c)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function E(c){if(c==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";c="mediump"}return c==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let Q=e.precision!==void 0?e.precision:"highp",o=E(Q);o!==Q&&(mA("WebGLRenderer:",Q,"not supported, using",o,"instead."),Q=o);let C=e.reversedDepthBuffer===!0&&A.has("EXT_clip_control"),r=e.logarithmicDepthBuffer===!0&&C===!1;e.reversedDepthBuffer===!0&&C===!1&&mA("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&C===!0&&mA("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let I=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),l=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),w=i.getParameter(i.MAX_TEXTURE_SIZE),a=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),h=i.getParameter(i.MAX_VERTEX_ATTRIBS),u=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),p=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),y=i.getParameter(i.MAX_SAMPLES),R=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:E,textureFormatReadable:B,textureTypeReadable:g,precision:Q,logarithmicDepthBuffer:r,reversedDepthBuffer:C,maxTextures:I,maxVertexTextures:l,maxTextureSize:w,maxCubemapSize:a,maxAttributes:h,maxVertexUniforms:u,maxVaryings:M,maxFragmentUniforms:p,maxSamples:y,samples:R}}function Ua(i){let A=this,e=null,t=0,n=!1,s=!1,B=new Bt,g=new UA,E={value:null,needsUpdate:!1};this.uniform=E,this.numPlanes=0,this.numIntersection=0,this.init=function(C,r){let I=C.length!==0||r||t!==0||n;return n=r,t=C.length,I},this.beginShadows=function(){s=!0,o(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(C,r){e=o(C,r,0)},this.setState=function(C,r,I){let l=C.clippingPlanes,w=C.clipIntersection,a=C.clipShadows,h=i.get(C);if(!n||l===null||l.length===0||s&&!a)s?o(null):Q();else{let u=s?0:t,M=u*4,p=h.clippingState||null;E.value=p,p=o(l,r,M,I);for(let y=0;y!==M;++y)p[y]=e[y];h.clippingState=p,this.numIntersection=w?this.numPlanes:0,this.numPlanes+=u}};function Q(){E.value!==e&&(E.value=e,E.needsUpdate=t>0),A.numPlanes=t,A.numIntersection=0}function o(C,r,I,l){let w=C!==null?C.length:0,a=null;if(w!==0){if(a=E.value,l!==!0||a===null){let h=I+w*4,u=r.matrixWorldInverse;g.getNormalMatrix(u),(a===null||a.length<h)&&(a=new Float32Array(h));for(let M=0,p=I;M!==w;++M,p+=4)B.copy(C[M]).applyMatrix4(u,g),B.normal.toArray(a,p),a[p+3]=B.constant}E.value=a,E.needsUpdate=!0}return A.numPlanes=w,A.numIntersection=0,a}}function VQ(i,A,e){return new Nn(i,{minFilter:gt,generateMipmaps:A,type:ot,colorSpace:Qn,depthBuffer:e})}function kn(i,A,e){return new At({name:i,uniforms:A,vertexShader:PA.cube_vert,fragmentShader:e,side:Ne,blending:ri,depthTest:!1,depthWrite:!1})}function Ya(){return kn("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${co}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Pa(){return kn("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ho}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Ta(){return kn("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Ha}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function jQ(){return kn("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function zQ(){return kn("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function va(i){let A=new WeakMap,e=new WeakMap,t=null;function n(r,I=!1){return r==null?null:I?B(r):s(r)}function s(r){if(r&&r.isTexture){let I=r.mapping;if(I===Ns||I===ks)if(A.has(r)){let l=A.get(r).texture;return g(l,r.mapping)}else{let l=r.image;if(l&&l.height>0){let w=new Nn(l.height);return w.fromEquirectangularTexture(i,r),A.set(r,w),r.addEventListener("dispose",Q),g(w.texture,r.mapping)}else return null}}return r}function B(r){if(r&&r.isTexture&&r.isPMREMTexture!==!0){let I=r.mapping,l=I===Ns||I===ks,w=I===Ci||I===ji;if(l||w){let a=e.get(r),h=a!==void 0?a.texture.pmremVersion:0;if(r.isRenderTargetTexture&&r.pmremVersion!==h)return t===null&&(t=new pB(i)),a=l?t.fromEquirectangular(r,a):t.fromCubemap(r,a),a.texture.pmremVersion=r.pmremVersion,e.set(r,a),a.texture;if(a!==void 0)return a.texture;{let u=r.image;return l&&u&&u.height>0||w&&u&&E(u)?(t===null&&(t=new pB(i)),a=l?t.fromEquirectangular(r):t.fromCubemap(r),a.texture.pmremVersion=r.pmremVersion,e.set(r,a),r.addEventListener("dispose",o),a.texture):null}}}return r}function g(r,I){return I===Ns?r.mapping=Ci:I===ks&&(r.mapping=ji),r}function E(r){let I=0,l=6;for(let w=0;w<l;w++)r[w]!==void 0&&I++;return I===l}function Q(r){let I=r.target;I.removeEventListener("dispose",Q);let l=A.get(I);l!==void 0&&(A.delete(I),l.dispose())}function o(r){let I=r.target;I.removeEventListener("dispose",o);let l=e.get(I);l!==void 0&&(e.delete(I),l.dispose())}function C(){A=new WeakMap,e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:C}}function ba(i){let A={};function e(t){if(A[t]!==void 0)return A[t];let n=i.getExtension(t);return A[t]=n,n}return{has:function(t){return e(t)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(t){let n=e(t);return n===null&&Bn("WebGLRenderer: "+t+" extension not supported."),n}}}function Ja(i,A,e,t){let n={},s=new WeakMap,B=new FinalizationRegistry(l=>delete n[l]);function g(l){E(l.target)}function E(l){l.index!==null&&A.remove(l.index);for(let a in l.attributes)A.remove(l.attributes[a]);l.removeEventListener("dispose",g),delete n[l.id],B.unregister(l);let w=s.get(l);w&&(A.remove(w),s.delete(l)),t.releaseStatesOfGeometry(l),l.isInstancedBufferGeometry===!0&&delete l._maxInstanceCount,e.memory.geometries--}function Q(l,w){return n[w.id]!==void 0||(w.addEventListener("dispose",g),n[w.id]=new WeakRef(w),B.register(w,w.id,w),e.memory.geometries++),w}function o(l){let w=l.attributes;for(let a in w)A.update(w[a],i.ARRAY_BUFFER)}function C(l){let w=l.index,a=l.attributes.position,h=0;if(a===void 0)return;let u=w!==null?w.array.length:a.array.length/3-1,M=a.count>=65535?an:Cn,p=new M(Math.ceil(u/3)*6,1),y=p.array;if(w!==null){let c=w.array;h=w.version;for(let D=0,x=0;D<u;D+=3){let L=c[D+0],G=c[D+1],k=c[D+2];y[x++]=L,y[x++]=G,y[x++]=G,y[x++]=k,y[x++]=k,y[x++]=L}}else{h=a.version;for(let c=0,D=0;c<u;c+=3){let x=c+0,L=c+1,G=c+2;y[D++]=x,y[D++]=L,y[D++]=L,y[D++]=G,y[D++]=G,y[D++]=x}}p.version=h;let R=s.get(l);R&&A.remove(R),s.set(l,p)}function r(l){let w=s.get(l);if(w){let a=l.index;a!==null&&w.version<a.version&&C(l)}else C(l);return s.get(l)}function I(){for(let l in n){let w=n[l].deref();w!==void 0&&E(w)}}return{get:Q,update:o,getWireframeAttribute:r,dispose:I}}function _a(i,A,e){let t;function n(C){t=C}let s,B;function g(C){s=C.type,B=C.bytesPerElement}function E(C,r){i.drawElements(t,r,s,C*B),e.update(r,t,1)}function Q(C,r,I){I!==0&&(i.drawElementsInstanced(t,r,s,C*B,I),e.update(r,t,I))}function o(C,r,I){if(I===0)return;A.get("WEBGL_multi_draw").multiDrawElementsWEBGL(t,r,0,s,C,0,I);let w=0;for(let a=0;a<I;a++)w+=r[a];e.update(w,t,1)}this.setMode=n,this.setIndex=g,this.render=E,this.renderInstances=Q,this.renderMultiDraw=o}function Ka(i){let A={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function t(s,B,g){switch(e.calls++,B){case i.TRIANGLES:e.triangles+=g*(s/3);break;case i.LINES:e.lines+=g*(s/2);break;case i.LINE_STRIP:e.lines+=g*(s-1);break;case i.LINE_LOOP:e.lines+=g*s;break;case i.POINTS:e.points+=g*s;break;default:FA("WebGLInfo: Unknown draw mode:",B);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:A,render:e,programs:null,autoReset:!0,reset:n,update:t}}function Oa(i,A,e){let t=new WeakMap,n=new se;function s(B,g,E){let Q=B.morphTargetInfluences,o=g.morphAttributes.position||g.morphAttributes.normal||g.morphAttributes.color,C=o!==void 0?o.length:0,r=t.get(g);if(r===void 0||r.count!==C){let x=function(){c.dispose(),t.delete(g),g.removeEventListener("dispose",x)};r!==void 0&&r.texture.dispose();let I=g.morphAttributes.position!==void 0,l=g.morphAttributes.normal!==void 0,w=g.morphAttributes.color!==void 0,a=g.morphAttributes.position||[],h=g.morphAttributes.normal||[],u=g.morphAttributes.color||[],M=0;I===!0&&(M=1),l===!0&&(M=2),w===!0&&(M=3);let p=g.attributes.position.count*M,y=1;p>A.maxTextureSize&&(y=Math.ceil(p/A.maxTextureSize),p=A.maxTextureSize);let R=new Float32Array(p*y*4*C),c=new In(R,p,y,C);c.type=Qt,c.needsUpdate=!0;let D=M*4;for(let L=0;L<C;L++){let G=a[L],k=h[L],_=u[L],F=p*y*4*L;for(let v=0;v<G.count;v++){let j=v*D;I===!0&&(n.fromBufferAttribute(G,v),R[F+j+0]=n.x,R[F+j+1]=n.y,R[F+j+2]=n.z,R[F+j+3]=0),l===!0&&(n.fromBufferAttribute(k,v),R[F+j+4]=n.x,R[F+j+5]=n.y,R[F+j+6]=n.z,R[F+j+7]=0),w===!0&&(n.fromBufferAttribute(_,v),R[F+j+8]=n.x,R[F+j+9]=n.y,R[F+j+10]=n.z,R[F+j+11]=_.itemSize===4?n.w:1)}}r={count:C,texture:c,size:new OA(p,y)},t.set(g,r),g.addEventListener("dispose",x)}if(B.isInstancedMesh===!0&&B.morphTexture!==null)E.getUniforms().setValue(i,"morphTexture",B.morphTexture,e);else{let I=0;for(let w=0;w<Q.length;w++)I+=Q[w];let l=g.morphTargetsRelative?1:1-I;E.getUniforms().setValue(i,"morphTargetBaseInfluence",l),E.getUniforms().setValue(i,"morphTargetInfluences",Q)}E.getUniforms().setValue(i,"morphTargetsTexture",r.texture,e),E.getUniforms().setValue(i,"morphTargetsTextureSize",r.size)}return{update:s}}function Za(i,A,e,t,n){let s=new WeakMap;function B(Q){let o=n.render.frame,C=Q.geometry,r=A.get(Q,C);if(s.get(r)!==o&&(A.update(r),s.set(r,o)),Q.isInstancedMesh&&(Q.hasEventListener("dispose",E)===!1&&Q.addEventListener("dispose",E),s.get(Q)!==o&&(e.update(Q.instanceMatrix,i.ARRAY_BUFFER),Q.instanceColor!==null&&e.update(Q.instanceColor,i.ARRAY_BUFFER),s.set(Q,o))),Q.isSkinnedMesh){let I=Q.skeleton;s.get(I)!==o&&(I.update(),s.set(I,o))}return r}function g(){s=new WeakMap}function E(Q){let o=Q.target;o.removeEventListener("dispose",E),t.releaseStatesOfObject(o),e.remove(o.instanceMatrix),o.instanceColor!==null&&e.remove(o.instanceColor)}return{update:B,dispose:g}}function ja(i,A,e,t,n,s){let B=new be(A,e,{type:i,depthBuffer:n,stencilBuffer:s,samples:t?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),g=null,E=null,Q=null,o=new ht;o.setAttribute("position",new qe([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new qe([0,2,0,0,2,0],2));let C=new ws({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),r=new Fe(o,C),I=new Qi(-1,1,1,-1,0,1),l=null,w=null,a=!1,h,u=null,M=[],p=!1;this.setSize=function(y,R){B.setSize(y,R),g!==null&&g.setSize(y,R),E!==null&&E.setSize(y,R);for(let c=0;c<M.length;c++){let D=M[c];D.setSize&&D.setSize(y,R)}},this.setEffects=function(y){M=y,p=M.length>0&&M[0].isRenderPass===!0;let R=B.width,c=B.height;M.length>0&&g===null&&(g=new be(R,c,{type:ot,depthBuffer:!1,stencilBuffer:!1}),E=new be(R,c,{type:ot,depthBuffer:!1,stencilBuffer:!1}));let D=n===!0&&M.some(x=>x.needsDepthTexture===!0);D!==(B.depthTexture!==null)&&(D===!0&&Q===null&&(Q=new Gt(R,c),s===!0&&(Q.format=Ht,Q.type=ci)),B.dispose(),B.depthTexture=D?Q:null,B.resolveDepthBuffer=D,B.storeMultisampledDepthBuffer=D);for(let x=0;x<M.length;x++){let L=M[x];L.setSize&&L.setSize(R,c),D&&L.needsDepthTexture===!0&&L.setDepthTexture&&L.setDepthTexture(Q)}},this.begin=function(y,R){if(a||y.toneMapping===lt&&M.length===0)return!1;if(u=R,R!==null){let c=R.width,D=R.height;(B.width!==c||B.height!==D)&&this.setSize(c,D)}return p===!1&&y.setRenderTarget(B),h=y.toneMapping,y.toneMapping=lt,!0},this.hasRenderPass=function(){return p},this.end=function(y,R){y.toneMapping=h,a=!0;let c=B,D=g;for(let x=0;x<M.length;x++){let L=M[x];L.enabled!==!1&&(L.render(y,D,c,R),L.needsSwap!==!1&&(c=D,D=D===g?E:g))}if(l!==y.outputColorSpace||w!==y.toneMapping){l=y.outputColorSpace,w=y.toneMapping,C.defines={},_A.getTransfer(l)===zA&&(C.defines.SRGB_TRANSFER="");let x=Va[w];x&&(C.defines[x]=""),C.needsUpdate=!0}C.uniforms.tDiffuse.value=c.texture,y.setRenderTarget(u),y.render(r,I),u=null,a=!1},this.isCompositing=function(){return a},this.dispose=function(){B.dispose(),g!==null&&g.dispose(),E!==null&&E.dispose(),o.dispose(),C.dispose()}}function $i(i,A,e){let t=i[0];if(t<=0||t>0)return i;let n=A*e,s=WQ[n];if(s===void 0&&(s=new Float32Array(n),WQ[n]=s),A!==0){t.toArray(s,0);for(let B=1,g=0;B!==A;++B)g+=e,i[B].toArray(s,g)}return s}function ce(i,A){if(i.length!==A.length)return!1;for(let e=0,t=i.length;e<t;e++)if(i[e]!==A[e])return!1;return!0}function he(i,A){for(let e=0,t=A.length;e<t;e++)i[e]=A[e]}function yB(i,A){let e=XQ[A];e===void 0&&(e=new Int32Array(A),XQ[A]=e);for(let t=0;t!==A;++t)e[t]=i.allocateTextureUnit();return e}function za(i,A){let e=this.cache;e[0]!==A&&(i.uniform1f(this.addr,A),e[0]=A)}function Wa(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y)&&(i.uniform2f(this.addr,A.x,A.y),e[0]=A.x,e[1]=A.y);else{if(ce(e,A))return;i.uniform2fv(this.addr,A),he(e,A)}}function Xa(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y||e[2]!==A.z)&&(i.uniform3f(this.addr,A.x,A.y,A.z),e[0]=A.x,e[1]=A.y,e[2]=A.z);else if(A.r!==void 0)(e[0]!==A.r||e[1]!==A.g||e[2]!==A.b)&&(i.uniform3f(this.addr,A.r,A.g,A.b),e[0]=A.r,e[1]=A.g,e[2]=A.b);else{if(ce(e,A))return;i.uniform3fv(this.addr,A),he(e,A)}}function qa(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y||e[2]!==A.z||e[3]!==A.w)&&(i.uniform4f(this.addr,A.x,A.y,A.z,A.w),e[0]=A.x,e[1]=A.y,e[2]=A.z,e[3]=A.w);else{if(ce(e,A))return;i.uniform4fv(this.addr,A),he(e,A)}}function $a(i,A){let e=this.cache,t=A.elements;if(t===void 0){if(ce(e,A))return;i.uniformMatrix2fv(this.addr,!1,A),he(e,A)}else{if(ce(e,t))return;Ao.set(t),i.uniformMatrix2fv(this.addr,!1,Ao),he(e,t)}}function Ac(i,A){let e=this.cache,t=A.elements;if(t===void 0){if(ce(e,A))return;i.uniformMatrix3fv(this.addr,!1,A),he(e,A)}else{if(ce(e,t))return;$Q.set(t),i.uniformMatrix3fv(this.addr,!1,$Q),he(e,t)}}function ec(i,A){let e=this.cache,t=A.elements;if(t===void 0){if(ce(e,A))return;i.uniformMatrix4fv(this.addr,!1,A),he(e,A)}else{if(ce(e,t))return;qQ.set(t),i.uniformMatrix4fv(this.addr,!1,qQ),he(e,t)}}function tc(i,A){let e=this.cache;e[0]!==A&&(i.uniform1i(this.addr,A),e[0]=A)}function ic(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y)&&(i.uniform2i(this.addr,A.x,A.y),e[0]=A.x,e[1]=A.y);else{if(ce(e,A))return;i.uniform2iv(this.addr,A),he(e,A)}}function nc(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y||e[2]!==A.z)&&(i.uniform3i(this.addr,A.x,A.y,A.z),e[0]=A.x,e[1]=A.y,e[2]=A.z);else{if(ce(e,A))return;i.uniform3iv(this.addr,A),he(e,A)}}function sc(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y||e[2]!==A.z||e[3]!==A.w)&&(i.uniform4i(this.addr,A.x,A.y,A.z,A.w),e[0]=A.x,e[1]=A.y,e[2]=A.z,e[3]=A.w);else{if(ce(e,A))return;i.uniform4iv(this.addr,A),he(e,A)}}function Bc(i,A){let e=this.cache;e[0]!==A&&(i.uniform1ui(this.addr,A),e[0]=A)}function gc(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y)&&(i.uniform2ui(this.addr,A.x,A.y),e[0]=A.x,e[1]=A.y);else{if(ce(e,A))return;i.uniform2uiv(this.addr,A),he(e,A)}}function Ec(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y||e[2]!==A.z)&&(i.uniform3ui(this.addr,A.x,A.y,A.z),e[0]=A.x,e[1]=A.y,e[2]=A.z);else{if(ce(e,A))return;i.uniform3uiv(this.addr,A),he(e,A)}}function Qc(i,A){let e=this.cache;if(A.x!==void 0)(e[0]!==A.x||e[1]!==A.y||e[2]!==A.z||e[3]!==A.w)&&(i.uniform4ui(this.addr,A.x,A.y,A.z,A.w),e[0]=A.x,e[1]=A.y,e[2]=A.z,e[3]=A.w);else{if(ce(e,A))return;i.uniform4uiv(this.addr,A),he(e,A)}}function MB(i){return i.version===0&&(i.compareFunction=Gg,i.needsUpdate=!0),i}function oc(i,A,e){let t=this.cache,n=e.allocateTextureUnit();t[0]!==n&&(i.uniform1i(this.addr,n),t[0]=n);let s;this.type===i.SAMPLER_2D_SHADOW?s=MB(fo):s=lo,e.setTexture2D(A||s,n)}function rc(i,A,e){let t=this.cache,n=e.allocateTextureUnit();t[0]!==n&&(i.uniform1i(this.addr,n),t[0]=n),e.setTexture3D(A||Do,n)}function Ic(i,A,e){let t=this.cache,n=e.allocateTextureUnit();t[0]!==n&&(i.uniform1i(this.addr,n),t[0]=n);let s;this.type===i.SAMPLER_CUBE_SHADOW?s=MB(wo):s=po,e.setTextureCube(A||s,n)}function Cc(i,A,e){let t=this.cache,n=e.allocateTextureUnit();t[0]!==n&&(i.uniform1i(this.addr,n),t[0]=n),e.setTexture2DArray(A||uo,n)}function ac(i){switch(i){case 5126:return za;case 35664:return Wa;case 35665:return Xa;case 35666:return qa;case 35674:return $a;case 35675:return Ac;case 35676:return ec;case 5124:case 35670:return tc;case 35667:case 35671:return ic;case 35668:case 35672:return nc;case 35669:case 35673:return sc;case 5125:return Bc;case 36294:return gc;case 36295:return Ec;case 36296:return Qc;case 35678:case 36198:case 36298:case 36306:case 35682:return oc;case 35679:case 36299:case 36307:return rc;case 35680:case 36300:case 36308:case 36293:return Ic;case 36289:case 36303:case 36311:case 36292:return Cc}}function cc(i,A){i.uniform1fv(this.addr,A)}function hc(i,A){let e=$i(A,this.size,2);i.uniform2fv(this.addr,e)}function lc(i,A){let e=$i(A,this.size,3);i.uniform3fv(this.addr,e)}function fc(i,A){let e=$i(A,this.size,4);i.uniform4fv(this.addr,e)}function dc(i,A){let e=$i(A,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function wc(i,A){let e=$i(A,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function uc(i,A){let e=$i(A,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Dc(i,A){i.uniform1iv(this.addr,A)}function pc(i,A){i.uniform2iv(this.addr,A)}function Rc(i,A){i.uniform3iv(this.addr,A)}function yc(i,A){i.uniform4iv(this.addr,A)}function Mc(i,A){i.uniform1uiv(this.addr,A)}function mc(i,A){i.uniform2uiv(this.addr,A)}function Sc(i,A){i.uniform3uiv(this.addr,A)}function Lc(i,A){i.uniform4uiv(this.addr,A)}function Fc(i,A,e){let t=this.cache,n=A.length,s=yB(e,n);ce(t,s)||(i.uniform1iv(this.addr,s),he(t,s));let B;this.type===i.SAMPLER_2D_SHADOW?B=MB(fo):B=lo;for(let g=0;g!==n;++g)e.setTexture2D(A[g]||B,s[g])}function Uc(i,A,e){let t=this.cache,n=A.length,s=yB(e,n);ce(t,s)||(i.uniform1iv(this.addr,s),he(t,s));for(let B=0;B!==n;++B)e.setTexture3D(A[B]||Do,s[B])}function Gc(i,A,e){let t=this.cache,n=A.length,s=yB(e,n);ce(t,s)||(i.uniform1iv(this.addr,s),he(t,s));let B;this.type===i.SAMPLER_CUBE_SHADOW?B=MB(wo):B=po;for(let g=0;g!==n;++g)e.setTextureCube(A[g]||B,s[g])}function Hc(i,A,e){let t=this.cache,n=A.length,s=yB(e,n);ce(t,s)||(i.uniform1iv(this.addr,s),he(t,s));for(let B=0;B!==n;++B)e.setTexture2DArray(A[B]||uo,s[B])}function xc(i){switch(i){case 5126:return cc;case 35664:return hc;case 35665:return lc;case 35666:return fc;case 35674:return dc;case 35675:return wc;case 35676:return uc;case 5124:case 35670:return Dc;case 35667:case 35671:return pc;case 35668:case 35672:return Rc;case 35669:case 35673:return yc;case 5125:return Mc;case 36294:return mc;case 36295:return Sc;case 36296:return Lc;case 35678:case 36198:case 36298:case 36306:case 35682:return Fc;case 35679:case 36299:case 36307:return Uc;case 35680:case 36300:case 36308:case 36293:return Gc;case 36289:case 36303:case 36311:case 36292:return Hc}}function eo(i,A){i.seq.push(A),i.map[A.id]=A}function Nc(i,A,e){let t=i.name,n=t.length;for(_g.lastIndex=0;;){let s=_g.exec(t),B=_g.lastIndex,g=s[1],E=s[2]==="]",Q=s[3];if(E&&(g=g|0),Q===void 0||Q==="["&&B+2===n){eo(e,Q===void 0?new Og(g,i,A):new Zg(g,i,A));break}else{let C=e.map[g];C===void 0&&(C=new Vg(g),eo(e,C)),e=C}}}function to(i,A,e){let t=i.createShader(A);return i.shaderSource(t,e),i.compileShader(t),t}function Pc(i,A){let e=i.split(`
`),t=[],n=Math.max(A-6,0),s=Math.min(A+6,e.length);for(let B=n;B<s;B++){let g=B+1;t.push(`${g===A?">":" "} ${g}: ${e[B]}`)}return t.join(`
`)}function Tc(i){_A._getMatrix(io,_A.workingColorSpace,i);let A=`mat3( ${io.elements.map(e=>e.toFixed(4))} )`;switch(_A.getTransfer(i)){case on:return[A,"LinearTransferOETF"];case zA:return[A,"sRGBTransferOETF"];default:return mA("WebGLProgram: Unsupported color space: ",i),[A,"LinearTransferOETF"]}}function no(i,A,e){let t=i.getShaderParameter(A,i.COMPILE_STATUS),s=(i.getShaderInfoLog(A)||"").trim();if(t&&s==="")return"";let B=/ERROR: 0:(\d+)/.exec(s);if(B){let g=parseInt(B[1]);return e.toUpperCase()+`

`+s+`

`+Pc(i.getShaderSource(A),g)}else return s}function vc(i,A){let e=Tc(A);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}function Jc(i,A){let e=bc[A];return e===void 0?(mA("WebGLProgram: Unsupported toneMapping:",A),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function _c(){_A.getLuminanceCoefficients(DB);let i=DB.x.toFixed(4),A=DB.y.toFixed(4),e=DB.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${A}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Kc(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(xn).join(`
`)}function Oc(i){let A=[];for(let e in i){let t=i[e];t!==!1&&A.push("#define "+e+" "+t)}return A.join(`
`)}function Zc(i,A){let e={},t=i.getProgramParameter(A,i.ACTIVE_ATTRIBUTES);for(let n=0;n<t;n++){let s=i.getActiveAttrib(A,n),B=s.name,g=1;s.type===i.FLOAT_MAT2&&(g=2),s.type===i.FLOAT_MAT3&&(g=3),s.type===i.FLOAT_MAT4&&(g=4),e[B]={type:s.type,location:i.getAttribLocation(A,B),locationSize:g}}return e}function xn(i){return i!==""}function so(i,A){let e=A.numSpotLightShadows+A.numSpotLightMaps-A.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,A.numSunLights).replace(/NUM_DIR_LIGHTS/g,A.numDirLights).replace(/NUM_SPOT_LIGHTS/g,A.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,A.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,A.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,A.numPointLights).replace(/NUM_HEMI_LIGHTS/g,A.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,A.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,A.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,A.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,A.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,A.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,A.numLightProbeGrids)}function Bo(i,A){return i.replace(/NUM_CLIPPING_PLANES/g,A.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,A.numClippingPlanes-A.numClipIntersection)}function jg(i){return i.replace(Vc,jc)}function jc(i,A){let e=PA[A];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+A+">");return jg(e)}function go(i){return i.replace(zc,Wc)}function Wc(i,A,e,t){let n="";for(let s=parseInt(A);s<parseInt(e);s++)n+=t.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function Eo(i){let A=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?A+=`
#define HIGH_PRECISION`:i.precision==="mediump"?A+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(A+=`
#define LOW_PRECISION`),A}function qc(i){return Xc[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function Ah(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":$c[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}function th(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":eh[i.combine]||"ENVMAP_BLENDING_NONE"}function ih(i,A,e,t){let n=i.getContext(),s=e.defines,B=e.vertexShader,g=e.fragmentShader,E=qc(e),Q=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",o=Ah(e),C=th(e),r=Kc(e),I=Oc(s),l=n.createProgram(),w,a,h=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(w=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,I].filter(xn).join(`
`),w.length>0&&(w+=`
`),a=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,I].filter(xn).join(`
`),a.length>0&&(a+=`
`)):(w=[Eo(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,I,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+o:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+E:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(xn).join(`
`),a=[Eo(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,I,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+Q:"",e.envMap?"#define "+o:"",e.envMap?"#define "+C:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+E:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==lt?"#define TONE_MAPPING":"",e.toneMapping!==lt?PA.tonemapping_pars_fragment:"",e.toneMapping!==lt?Jc("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",PA.colorspace_pars_fragment,vc("linearToOutputTexel",e.outputColorSpace),_c(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(xn).join(`
`)),B=jg(B),B=so(B,e),B=Bo(B,e),g=jg(g),g=so(g,e),g=Bo(g,e),B=go(B),g=go(g),e.isRawShaderMaterial!==!0&&(h=`#version 300 es
`,w=[r,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+w,a=["#define varying in",e.glslVersion===Hg?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Hg?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+a);let u=h+w+B,M=h+a+g,p=to(n,n.VERTEX_SHADER,u),y=to(n,n.FRAGMENT_SHADER,M);n.attachShader(l,p),n.attachShader(l,y),e.index0AttributeName!==void 0?n.bindAttribLocation(l,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(l,0,"position"),n.linkProgram(l);function R(L){if(i.debug.checkShaderErrors){let G=n.getProgramInfoLog(l)||"",k=n.getShaderInfoLog(p)||"",_=n.getShaderInfoLog(y)||"",F=G.trim(),v=k.trim(),j=_.trim(),b=!0,eA=!0;if(n.getProgramParameter(l,n.LINK_STATUS)===!1)if(b=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(n,l,p,y);else{let O=no(n,p,"vertex"),q=no(n,y,"fragment");FA("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(l,n.VALIDATE_STATUS)+`

Material Name: `+L.name+`
Material Type: `+L.type+`

Program Info Log: `+F+`
`+O+`
`+q)}else F!==""?mA("WebGLProgram: Program Info Log:",F):(v===""||j==="")&&(eA=!1);eA&&(L.diagnostics={runnable:b,programLog:F,vertexShader:{log:v,prefix:w},fragmentShader:{log:j,prefix:a}})}n.deleteShader(p),n.deleteShader(y),c=new qi(n,l),D=Zc(n,l)}let c;this.getUniforms=function(){return c===void 0&&R(this),c};let D;this.getAttributes=function(){return D===void 0&&R(this),D};let x=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return x===!1&&(x=n.getProgramParameter(l,kc)),x},this.destroy=function(){t.releaseStatesOfProgram(this),n.deleteProgram(l),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Yc++,this.cacheKey=A,this.usedTimes=1,this.program=l,this.vertexShader=p,this.fragmentShader=y,this}function sh(i){return i===qt||i===Fn||i===Un}function Bh(i,A,e,t,n,s){let B=new vi,g=new zg,E=new Set,Q=[],o=new Map,C=t.logarithmicDepthBuffer,r={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function I(c){return E.add(c),c===0?"uv":`uv${c}`}function l(c,D,x,L,G,k){let _=L.fog,F=G.geometry,v=c.isMeshStandardMaterial||c.isMeshLambertMaterial||c.isMeshPhongMaterial?L.environment:null,j=c.isMeshStandardMaterial||c.isMeshLambertMaterial&&!c.envMap||c.isMeshPhongMaterial&&!c.envMap,b=A.get(c.envMap||v,j),eA=r[c.type],O=t.precision;c.precision!==null&&(O=t.getMaxPrecision(c.precision),O!==c.precision&&mA("WebGLProgram.getParameters:",c.precision,"not supported, using",O,"instead."));let q=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,$=q!==void 0?q.length:0,uA=0;F.morphAttributes.position!==void 0&&(uA=1),F.morphAttributes.normal!==void 0&&(uA=2),F.morphAttributes.color!==void 0&&(uA=3);let HA,z,aA,fA;if(eA){let IA=dt[eA];HA=IA.vertexShader,z=IA.fragmentShader}else{HA=c.vertexShader,z=c.fragmentShader;let IA=g.getVertexShaderStage(c),XA=g.getFragmentShaderStage(c);g.update(c,IA,XA),aA=IA.id,fA=XA.id}let yA=i.getRenderTarget(),cA=i.state.buffers.depth.getReversed(),NA=G.isInstancedMesh===!0,Qe=G.isBatchedMesh===!0,SA=!!c.map,WA=!!c.matcap,Ae=!!b,vA=Ae&&b.isPMREMTexture===!0,ue=!!c.aoMap,Ce=!!c.lightMap,ke=!!c.bumpMap&&c.wireframe===!1,Be=!!c.normalMap,It=!!c.displacementMap,le=!!c.emissiveMap,Oe=!!c.metalnessMap,Ze=!!c.roughnessMap,Ve=c.anisotropy>0,H=c.clearcoat>0,je=c.diffuseRoughness>0,ie=c.dispersion>0,ne=c.retroreflectivity>0,rA=c.iridescence>0,ae=c.sheen>0,MA=c.transmission>0,GA=Ve&&!!c.anisotropyMap,m=H&&!!c.clearcoatMap,f=H&&!!c.clearcoatNormalMap,Y=H&&!!c.clearcoatRoughnessMap,AA=je&&!!c.diffuseRoughnessMap,X=rA&&!!c.iridescenceMap,nA=rA&&!!c.iridescenceThicknessMap,QA=ae&&!!c.sheenColorMap,Z=ae&&!!c.sheenRoughnessMap,V=!!c.specularMap,BA=!!c.specularColorMap,S=!!c.specularIntensityMap,W=MA&&!!c.transmissionMap,K=MA&&!!c.thicknessMap,gA=!!c.gradientMap,iA=!!c.alphaMap,sA=c.alphaTest>0,pA=!!c.alphaHash,YA=!!c.extensions,tA=lt;c.toneMapped&&(yA===null||yA.isXRRenderTarget===!0)&&(tA=i.toneMapping);let RA=vA?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,kA={shaderID:eA,shaderType:c.type,shaderName:c.name,vertexShader:HA,fragmentShader:z,defines:c.defines,customVertexShaderID:aA,customFragmentShaderID:fA,isRawShaderMaterial:c.isRawShaderMaterial===!0,glslVersion:c.glslVersion,precision:O,batching:Qe,batchingColor:Qe&&G._colorsTexture!==null,instancing:NA,instancingColor:NA&&G.instanceColor!==null,instancingMorph:NA&&G.morphTexture!==null,outputColorSpace:yA===null?i.outputColorSpace:yA.isXRRenderTarget===!0?yA.texture.colorSpace:_A.workingColorSpace,alphaToCoverage:!!c.alphaToCoverage,map:SA,matcap:WA,envMap:Ae,envMapMode:Ae&&b.mapping,envMapPMREM:vA,envMapMaxLod:vA?RA.length-1:null,envMapSize:vA?RA[0].width:null,aoMap:ue,lightMap:Ce,bumpMap:ke,normalMap:Be,displacementMap:It,emissiveMap:le,normalMapObjectSpace:Be&&c.normalMapType===SQ,normalMapTangentSpace:Be&&c.normalMapType===wB,packedNormalMap:Be&&c.normalMapType===wB&&sh(c.normalMap.format),metalnessMap:Oe,roughnessMap:Ze,anisotropy:Ve,anisotropyMap:GA,clearcoat:H,clearcoatMap:m,clearcoatNormalMap:f,clearcoatRoughnessMap:Y,diffuseRoughness:je,diffuseRoughnessMap:AA,dispersion:ie,retroreflection:ne,iridescence:rA,iridescenceMap:X,iridescenceThicknessMap:nA,sheen:ae,sheenColorMap:QA,sheenRoughnessMap:Z,specularMap:V,specularColorMap:BA,specularIntensityMap:S,transmission:MA,transmissionMap:W,thicknessMap:K,gradientMap:gA,opaque:c.transparent===!1&&c.blending===Vi&&c.alphaToCoverage===!1,alphaMap:iA,alphaTest:sA,alphaHash:pA,combine:c.combine,mapUv:SA&&I(c.map.channel),aoMapUv:ue&&I(c.aoMap.channel),lightMapUv:Ce&&I(c.lightMap.channel),bumpMapUv:ke&&I(c.bumpMap.channel),normalMapUv:Be&&I(c.normalMap.channel),displacementMapUv:It&&I(c.displacementMap.channel),emissiveMapUv:le&&I(c.emissiveMap.channel),metalnessMapUv:Oe&&I(c.metalnessMap.channel),roughnessMapUv:Ze&&I(c.roughnessMap.channel),anisotropyMapUv:GA&&I(c.anisotropyMap.channel),clearcoatMapUv:m&&I(c.clearcoatMap.channel),clearcoatNormalMapUv:f&&I(c.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Y&&I(c.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:AA&&I(c.diffuseRoughnessMap.channel),iridescenceMapUv:X&&I(c.iridescenceMap.channel),iridescenceThicknessMapUv:nA&&I(c.iridescenceThicknessMap.channel),sheenColorMapUv:QA&&I(c.sheenColorMap.channel),sheenRoughnessMapUv:Z&&I(c.sheenRoughnessMap.channel),specularMapUv:V&&I(c.specularMap.channel),specularColorMapUv:BA&&I(c.specularColorMap.channel),specularIntensityMapUv:S&&I(c.specularIntensityMap.channel),transmissionMapUv:W&&I(c.transmissionMap.channel),thicknessMapUv:K&&I(c.thicknessMap.channel),alphaMapUv:iA&&I(c.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(Be||Ve),vertexNormals:!!F.attributes.normal,vertexColors:c.vertexColors,vertexAlphas:c.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:G.isPoints===!0&&!!F.attributes.uv&&(SA||iA),fog:!!_,useFog:c.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:c.wireframe===!1&&(c.flatShading===!0||F.attributes.normal===void 0&&Be===!1&&(c.isMeshLambertMaterial||c.isMeshPhongMaterial||c.isMeshStandardMaterial||c.isMeshPhysicalMaterial)),sizeAttenuation:c.sizeAttenuation===!0,logarithmicDepthBuffer:C,reversedDepthBuffer:cA,skinning:G.isSkinnedMesh===!0,hasPositionAttribute:F.attributes.position!==void 0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:$,morphTextureStride:uA,numSunLights:D.sun.length,numDirLights:D.directional.length,numPointLights:D.point.length,numSpotLights:D.spot.length,numSpotLightMaps:D.spotLightMap.length,numRectAreaLights:D.rectArea.length,numHemiLights:D.hemi.length,numSunLightShadows:D.sunShadowMap.length,numDirLightShadows:D.directionalShadowMap.length,numPointLightShadows:D.pointShadowMap.length,numSpotLightShadows:D.spotShadowMap.length,numSpotLightShadowsWithMaps:D.numSpotLightShadowsWithMaps,numLightProbes:D.numLightProbes,numLightProbeGrids:k.filter(IA=>IA.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:c.dithering,shadowMapEnabled:i.shadowMap.enabled&&x.length>0,shadowMapType:i.shadowMap.type,toneMapping:tA,decodeVideoTexture:SA&&c.map.isVideoTexture===!0&&_A.getTransfer(c.map.colorSpace)===zA,decodeVideoTextureEmissive:le&&c.emissiveMap.isVideoTexture===!0&&_A.getTransfer(c.emissiveMap.colorSpace)===zA,premultipliedAlpha:c.premultipliedAlpha,doubleSided:c.side===et,flipSided:c.side===Ne,useDepthPacking:c.depthPacking>=0,depthPacking:c.depthPacking||0,index0AttributeName:c.index0AttributeName,extensionClipCullDistance:YA&&c.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(YA&&c.extensions.multiDraw===!0||Qe)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:c.customProgramCacheKey()};return kA.vertexUv1s=E.has(1),kA.vertexUv2s=E.has(2),kA.vertexUv3s=E.has(3),E.clear(),kA}function w(c){let D=[];if(c.shaderID?D.push(c.shaderID):(D.push(c.customVertexShaderID),D.push(c.customFragmentShaderID)),c.defines!==void 0)for(let x in c.defines)D.push(x),D.push(c.defines[x]);return c.isRawShaderMaterial===!1&&(a(D,c),h(D,c),D.push(i.outputColorSpace)),D.push(c.customProgramCacheKey),D.join()}function a(c,D){c.push(D.precision),c.push(D.outputColorSpace),c.push(D.envMapMode),c.push(D.envMapPMREM),c.push(D.envMapMaxLod),c.push(D.envMapSize),c.push(D.mapUv),c.push(D.alphaMapUv),c.push(D.lightMapUv),c.push(D.aoMapUv),c.push(D.bumpMapUv),c.push(D.normalMapUv),c.push(D.displacementMapUv),c.push(D.emissiveMapUv),c.push(D.metalnessMapUv),c.push(D.roughnessMapUv),c.push(D.anisotropyMapUv),c.push(D.clearcoatMapUv),c.push(D.clearcoatNormalMapUv),c.push(D.clearcoatRoughnessMapUv),c.push(D.diffuseRoughnessMapUv),c.push(D.iridescenceMapUv),c.push(D.iridescenceThicknessMapUv),c.push(D.sheenColorMapUv),c.push(D.sheenRoughnessMapUv),c.push(D.specularMapUv),c.push(D.specularColorMapUv),c.push(D.specularIntensityMapUv),c.push(D.transmissionMapUv),c.push(D.thicknessMapUv),c.push(D.combine),c.push(D.fogExp2),c.push(D.sizeAttenuation),c.push(D.morphTargetsCount),c.push(D.numSunLights),c.push(D.numDirLights),c.push(D.numPointLights),c.push(D.numSpotLights),c.push(D.numSpotLightMaps),c.push(D.numHemiLights),c.push(D.numRectAreaLights),c.push(D.numSunLightShadows),c.push(D.numDirLightShadows),c.push(D.numPointLightShadows),c.push(D.numSpotLightShadows),c.push(D.numSpotLightShadowsWithMaps),c.push(D.numLightProbes),c.push(D.numLightProbeGrids),c.push(D.shadowMapType),c.push(D.toneMapping),c.push(D.numClippingPlanes),c.push(D.numClipIntersection),c.push(D.depthPacking)}function h(c,D){B.disableAll(),D.instancing&&B.enable(0),D.instancingColor&&B.enable(1),D.instancingMorph&&B.enable(2),D.matcap&&B.enable(3),D.envMap&&B.enable(4),D.normalMapObjectSpace&&B.enable(5),D.normalMapTangentSpace&&B.enable(6),D.clearcoat&&B.enable(7),D.iridescence&&B.enable(8),D.alphaTest&&B.enable(9),D.vertexColors&&B.enable(10),D.vertexAlphas&&B.enable(11),D.vertexUv1s&&B.enable(12),D.vertexUv2s&&B.enable(13),D.vertexUv3s&&B.enable(14),D.vertexTangents&&B.enable(15),D.anisotropy&&B.enable(16),D.alphaHash&&B.enable(17),D.batching&&B.enable(18),D.dispersion&&B.enable(19),D.retroreflection&&B.enable(24),D.diffuseRoughness&&B.enable(25),D.batchingColor&&B.enable(20),D.gradientMap&&B.enable(21),D.packedNormalMap&&B.enable(22),D.vertexNormals&&B.enable(23),c.push(B.mask),B.disableAll(),D.fog&&B.enable(0),D.useFog&&B.enable(1),D.flatShading&&B.enable(2),D.logarithmicDepthBuffer&&B.enable(3),D.reversedDepthBuffer&&B.enable(4),D.skinning&&B.enable(5),D.morphTargets&&B.enable(6),D.morphNormals&&B.enable(7),D.morphColors&&B.enable(8),D.premultipliedAlpha&&B.enable(9),D.shadowMapEnabled&&B.enable(10),D.doubleSided&&B.enable(11),D.flipSided&&B.enable(12),D.useDepthPacking&&B.enable(13),D.dithering&&B.enable(14),D.transmission&&B.enable(15),D.sheen&&B.enable(16),D.opaque&&B.enable(17),D.pointsUvs&&B.enable(18),D.decodeVideoTexture&&B.enable(19),D.decodeVideoTextureEmissive&&B.enable(20),D.alphaToCoverage&&B.enable(21),D.numLightProbeGrids>0&&B.enable(22),D.hasPositionAttribute&&B.enable(23),c.push(B.mask)}function u(c){let D=r[c.type],x;if(D){let L=dt[D];x=_Q.clone(L.uniforms)}else x=c.uniforms;return x}function M(c,D){let x=o.get(D);return x!==void 0?++x.usedTimes:(x=new ih(i,D,c,n),Q.push(x),o.set(D,x)),x}function p(c){if(--c.usedTimes===0){let D=Q.indexOf(c);Q[D]=Q[Q.length-1],Q.pop(),o.delete(c.cacheKey),c.destroy()}}function y(c){g.remove(c)}function R(){g.dispose()}return{getParameters:l,getProgramCacheKey:w,getUniforms:u,acquireProgram:M,releaseProgram:p,releaseShaderCache:y,programs:Q,dispose:R}}function gh(){let i=new WeakMap;function A(B){return i.has(B)}function e(B){let g=i.get(B);return g===void 0&&(g={},i.set(B,g)),g}function t(B){i.delete(B)}function n(B,g,E){i.get(B)[g]=E}function s(){i=new WeakMap}return{has:A,get:e,remove:t,update:n,dispose:s}}function Eh(i,A){return i.groupOrder!==A.groupOrder?i.groupOrder-A.groupOrder:i.renderOrder!==A.renderOrder?i.renderOrder-A.renderOrder:i.material.id!==A.material.id?i.material.id-A.material.id:i.materialVariant!==A.materialVariant?i.materialVariant-A.materialVariant:i.z!==A.z?i.z-A.z:i.id-A.id}function Qo(i,A){return i.groupOrder!==A.groupOrder?i.groupOrder-A.groupOrder:i.renderOrder!==A.renderOrder?i.renderOrder-A.renderOrder:i.z!==A.z?A.z-i.z:i.id-A.id}function oo(){let i=[],A=0,e=[],t=[],n=[];function s(){A=0,e.length=0,t.length=0,n.length=0}function B(r){let I=0;return r.isInstancedMesh&&(I+=2),r.isSkinnedMesh&&(I+=1),I}function g(r,I,l,w,a,h){let u=i[A];return u===void 0?(u={id:r.id,object:r,geometry:I,material:l,materialVariant:B(r),groupOrder:w,renderOrder:r.renderOrder,z:a,group:h},i[A]=u):(u.id=r.id,u.object=r,u.geometry=I,u.material=l,u.materialVariant=B(r),u.groupOrder=w,u.renderOrder=r.renderOrder,u.z=a,u.group=h),A++,u}function E(r,I,l,w,a,h,u){u.reversedDepth===!0&&(a=-a);let M=g(r,I,l,w,a,h);l.transmission>0?t.push(M):l.transparent===!0?n.push(M):e.push(M)}function Q(r,I,l,w,a,h){let u=g(r,I,l,w,a,h);l.transmission>0?t.unshift(u):l.transparent===!0?n.unshift(u):e.unshift(u)}function o(r,I){e.length>1&&e.sort(r||Eh),t.length>1&&t.sort(I||Qo),n.length>1&&n.sort(I||Qo)}function C(){for(let r=A,I=i.length;r<I;r++){let l=i[r];if(l.id===null)break;l.id=null,l.object=null,l.geometry=null,l.material=null,l.group=null}}return{opaque:e,transmissive:t,transparent:n,init:s,push:E,unshift:Q,finish:C,sort:o}}function Qh(){let i=new WeakMap;function A(t,n){let s=i.get(t),B;return s===void 0?(B=new oo,i.set(t,[B])):n>=s.length?(B=new oo,s.push(B)):B=s[n],B}function e(){i=new WeakMap}return{get:A,dispose:e}}function oh(){let i={};return{get:function(A){if(i[A.id]!==void 0)return i[A.id];let e;switch(A.type){case"SunLight":case"DirectionalLight":e={direction:new T,color:new LA};break;case"SpotLight":e={position:new T,direction:new T,color:new LA,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new T,color:new LA,distance:0,decay:0};break;case"HemisphereLight":e={direction:new T,skyColor:new LA,groundColor:new LA};break;case"RectAreaLight":e={color:new LA,position:new T,halfWidth:new T,halfHeight:new T};break}return i[A.id]=e,e}}}function rh(){let i={};return{get:function(A){if(i[A.id]!==void 0)return i[A.id];let e;switch(A.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new OA};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new OA};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new OA,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[A.id]=e,e}}}function Ch(i,A){return(A.castShadow?2:0)-(i.castShadow?2:0)+(A.map?1:0)-(i.map?1:0)}function ah(i){let A=new oh,e=rh(),t={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let Q=0;Q<9;Q++)t.probe.push(new T);let n=new T,s=new $A,B=new $A;function g(Q){let o=0,C=0,r=0;for(let k=0;k<9;k++)t.probe[k].set(0,0,0);let I=0,l=0,w=0,a=0,h=0,u=0,M=0,p=0,y=0,R=0,c=0,D=0,x=0,L=0;Q.sort(Ch);for(let k=0,_=Q.length;k<_;k++){let F=Q[k],v=F.color,j=F.intensity,b=F.distance,eA=null;if(F.shadow&&F.shadow.map&&(F.shadow.map.texture.format===qt?eA=F.shadow.map.texture:eA=F.shadow.map.depthTexture||F.shadow.map.texture),F.isAmbientLight)o+=v.r*j,C+=v.g*j,r+=v.b*j;else if(F.isLightProbe){for(let O=0;O<9;O++)t.probe[O].addScaledVector(F.sh.coefficients[O],j);L++}else if(F.isSunLight){let O=A.get(F);if(O.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let q=F.shadow,$=e.get(F);$.shadowIntensity=q.intensity,$.shadowBias=q.bias,$.shadowNormalBias=q.normalBias,$.shadowRadius=q.radius,$.shadowMapSize.copy(q.mapSize).multiply(q.getFrameExtents()),t.sunShadow[l]=$,t.sunShadowMap[l]=eA;let uA=q.getViewportCount();for(let HA=0;HA<uA;HA++)t.sunShadowMatrix[w+HA]=q.getMatrix(HA),t.sunShadowCascade[w+HA]=q._cascadeData[HA];w+=uA,l++}t.sun[I]=O,I++}else if(F.isDirectionalLight){let O=A.get(F);if(O.color.copy(F.color).multiplyScalar(F.intensity),F.castShadow){let q=F.shadow,$=e.get(F);$.shadowIntensity=q.intensity,$.shadowBias=q.bias,$.shadowNormalBias=q.normalBias,$.shadowRadius=q.radius,$.shadowMapSize=q.mapSize,t.directionalShadow[a]=$,t.directionalShadowMap[a]=eA,t.directionalShadowMatrix[a]=F.shadow.matrix,y++}t.directional[a]=O,a++}else if(F.isSpotLight){let O=A.get(F);O.position.setFromMatrixPosition(F.matrixWorld),O.color.copy(v).multiplyScalar(j),O.distance=b,O.coneCos=Math.cos(F.angle),O.penumbraCos=Math.cos(F.angle*(1-F.penumbra)),O.decay=F.decay,t.spot[u]=O;let q=F.shadow;if(F.map&&(t.spotLightMap[D]=F.map,D++,q.updateMatrices(F),F.castShadow&&x++),t.spotLightMatrix[u]=q.matrix,F.castShadow){let $=e.get(F);$.shadowIntensity=q.intensity,$.shadowBias=q.bias,$.shadowNormalBias=q.normalBias,$.shadowRadius=q.radius,$.shadowMapSize=q.mapSize,t.spotShadow[u]=$,t.spotShadowMap[u]=eA,c++}u++}else if(F.isRectAreaLight){let O=A.get(F);O.color.copy(v).multiplyScalar(j),O.halfWidth.set(F.width*.5,0,0),O.halfHeight.set(0,F.height*.5,0),t.rectArea[M]=O,M++}else if(F.isPointLight){let O=A.get(F);if(O.color.copy(F.color).multiplyScalar(F.intensity),O.distance=F.distance,O.decay=F.decay,F.castShadow){let q=F.shadow,$=e.get(F);$.shadowIntensity=q.intensity,$.shadowBias=q.bias,$.shadowNormalBias=q.normalBias,$.shadowRadius=q.radius,$.shadowMapSize=q.mapSize,$.shadowCameraNear=q.camera.near,$.shadowCameraFar=q.camera.far,t.pointShadow[h]=$,t.pointShadowMap[h]=eA,t.pointShadowMatrix[h]=F.shadow.matrix,R++}t.point[h]=O,h++}else if(F.isHemisphereLight){let O=A.get(F);O.skyColor.copy(F.color).multiplyScalar(j),O.groundColor.copy(F.groundColor).multiplyScalar(j),t.hemi[p]=O,p++}}M>0&&(i.has("OES_texture_float_linear")===!0?(t.rectAreaLTC1=CA.LTC_FLOAT_1,t.rectAreaLTC2=CA.LTC_FLOAT_2):(t.rectAreaLTC1=CA.LTC_HALF_1,t.rectAreaLTC2=CA.LTC_HALF_2)),t.ambient[0]=o,t.ambient[1]=C,t.ambient[2]=r;let G=t.hash;(G.sunLength!==I||G.directionalLength!==a||G.pointLength!==h||G.spotLength!==u||G.rectAreaLength!==M||G.hemiLength!==p||G.numSunShadows!==l||G.numDirectionalShadows!==y||G.numPointShadows!==R||G.numSpotShadows!==c||G.numSpotMaps!==D||G.numLightProbes!==L)&&(t.sun.length=I,t.directional.length=a,t.spot.length=u,t.rectArea.length=M,t.point.length=h,t.hemi.length=p,t.sunShadow.length=l,t.sunShadowMap.length=l,t.sunShadowMatrix.length=w,t.sunShadowCascade.length=w,t.directionalShadow.length=y,t.directionalShadowMap.length=y,t.directionalShadowMatrix.length=y,t.pointShadow.length=R,t.pointShadowMap.length=R,t.pointShadowMatrix.length=R,t.spotShadow.length=c,t.spotShadowMap.length=c,t.spotLightMatrix.length=c+D-x,t.spotLightMap.length=D,t.numSpotLightShadowsWithMaps=x,t.numLightProbes=L,G.sunLength=I,G.directionalLength=a,G.pointLength=h,G.spotLength=u,G.rectAreaLength=M,G.hemiLength=p,G.numSunShadows=l,G.numDirectionalShadows=y,G.numPointShadows=R,G.numSpotShadows=c,G.numSpotMaps=D,G.numLightProbes=L,t.version=Ih++)}function E(Q,o){let C=0,r=0,I=0,l=0,w=0,a=0,h=o.matrixWorldInverse;for(let u=0,M=Q.length;u<M;u++){let p=Q[u];if(p.isSunLight){let y=t.sun[C];y.direction.setFromMatrixPosition(p.matrixWorld),y.direction.transformDirection(h),C++}else if(p.isDirectionalLight){let y=t.directional[r];y.direction.setFromMatrixPosition(p.matrixWorld),n.setFromMatrixPosition(p.target.matrixWorld),y.direction.sub(n),y.direction.transformDirection(h),r++}else if(p.isSpotLight){let y=t.spot[l];y.position.setFromMatrixPosition(p.matrixWorld),y.position.applyMatrix4(h),y.direction.setFromMatrixPosition(p.matrixWorld),n.setFromMatrixPosition(p.target.matrixWorld),y.direction.sub(n),y.direction.transformDirection(h),l++}else if(p.isRectAreaLight){let y=t.rectArea[w];y.position.setFromMatrixPosition(p.matrixWorld),y.position.applyMatrix4(h),B.identity(),s.copy(p.matrixWorld),s.premultiply(h),B.extractRotation(s),y.halfWidth.set(p.width*.5,0,0),y.halfHeight.set(0,p.height*.5,0),y.halfWidth.applyMatrix4(B),y.halfHeight.applyMatrix4(B),w++}else if(p.isPointLight){let y=t.point[I];y.position.setFromMatrixPosition(p.matrixWorld),y.position.applyMatrix4(h),I++}else if(p.isHemisphereLight){let y=t.hemi[a];y.direction.setFromMatrixPosition(p.matrixWorld),y.direction.transformDirection(h),a++}}}return{setup:g,setupView:E,state:t}}function ro(i){let A=new ah(i),e=[],t=[],n=[];function s(C){o.camera=C,e.length=0,t.length=0,n.length=0}function B(C){C.isLightProbeGrid?n.push(C):e.push(C)}function g(C){t.push(C)}function E(){A.setup(e),n.sort((C,r)=>C.priority-r.priority||C.id-r.id)}function Q(C){A.setupView(e,C)}let o={lightsArray:e,shadowsArray:t,lightProbeGridArray:n,camera:null,lights:A,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:o,setupLights:E,setupLightsView:Q,pushLight:B,pushShadow:g}}function ch(i){let A=new WeakMap;function e(n,s=0){let B=A.get(n),g;return B===void 0?(g=new ro(i),A.set(n,[g])):s>=B.length?(g=new ro(i),B.push(g)):g=B[s],g}function t(){A=new WeakMap}return{get:e,dispose:t}}function wh(i,A,e){let t=new Ot,n=new OA,s=new OA,B=new se,g=new us,E=new Ds,Q={},o=e.maxTextureSize,C={[Xt]:Ne,[Ne]:Xt,[et]:et},r=new At({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new OA},radius:{value:4}},vertexShader:hh,fragmentShader:lh}),I=r.clone();I.defines.HORIZONTAL_PASS=1;let l=new ht;l.setAttribute("position",new Ee(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let w=new Fe(l,r),a=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=oi;let h=this.type;this.render=function(R,c,D){if(a.enabled===!1||a.autoUpdate===!1&&a.needsUpdate===!1||R.length===0)return;this.type===BQ&&(mA("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=oi);let x=i.getRenderTarget(),L=i.getActiveCubeFace(),G=i.getActiveMipmapLevel(),k=i.state;k.setBlending(ri),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let _=h!==this.type;_&&c.traverse(function(F){F.material&&(Array.isArray(F.material)?F.material.forEach(v=>v.needsUpdate=!0):F.material.needsUpdate=!0)});for(let F=0,v=R.length;F<v;F++){let j=R[F],b=j.shadow;if(b===void 0){mA("WebGLShadowMap:",j,"has no shadow.");continue}if(b.autoUpdate===!1&&b.needsUpdate===!1)continue;n.copy(b.mapSize);let eA=b.getFrameExtents();n.multiply(eA),s.copy(b.mapSize),(n.x>o||n.y>o)&&(n.x>o&&(s.x=Math.floor(o/eA.x),n.x=s.x*eA.x,b.mapSize.x=s.x),n.y>o&&(s.y=Math.floor(o/eA.y),n.y=s.y*eA.y,b.mapSize.y=s.y));let O=i.state.buffers.depth.getReversed();if(b.camera._reversedDepth=O,b.map===null||_===!0){if(b.map!==null&&(b.map.depthTexture!==null&&(b.map.depthTexture.dispose(),b.map.depthTexture=null),b.map.dispose()),this.type===Zi){if(j.isPointLight){mA("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}b.map=new be(n.x,n.y,{format:qt,type:ot,minFilter:pe,magFilter:pe,generateMipmaps:!1}),b.map.texture.name=j.name+".shadowMap",b.map.depthTexture=new Gt(n.x,n.y,Qt),b.map.depthTexture.name=j.name+".shadowMapDepth",b.map.depthTexture.format=St,b.map.depthTexture.compareFunction=null,b.map.depthTexture.minFilter=Ie,b.map.depthTexture.magFilter=Ie}else j.isPointLight?(b.map=new Nn(n.x),b.map.depthTexture=new ln(n.x,Et)):(b.map=new be(n.x,n.y),b.map.depthTexture=new Gt(n.x,n.y,Et)),b.map.depthTexture.name=j.name+".shadowMap",b.map.depthTexture.format=St,this.type===oi?(b.map.depthTexture.compareFunction=O?Ug:Fg,b.map.depthTexture.minFilter=pe,b.map.depthTexture.magFilter=pe):(b.map.depthTexture.compareFunction=null,b.map.depthTexture.minFilter=Ie,b.map.depthTexture.magFilter=Ie);b.camera.updateProjectionMatrix()}b.map.isWebGLCubeRenderTarget!==!0&&(b.map.width!==n.x||b.map.height!==n.y)&&b.map.setSize(n.x,n.y);let q=b.map.isWebGLCubeRenderTarget?6:b.getViewportCount();j.isPointLight!==!0&&b.updateMatrices(j,D);let $=(b.camera.layers.mask&4294967294)!==0?b.camera.layers:D.layers;for(let uA=0;uA<q;uA++){let HA=b.getCamera(uA);if(j.isPointLight){let z=b.camera,aA=b.matrix,fA=j.distance||z.far;fA!==z.far&&(z.far=fA,z.updateProjectionMatrix()),Hn.setFromMatrixPosition(j.matrixWorld),z.position.copy(Hn),Kg.copy(z.position),Kg.add(fh[uA]),z.up.copy(dh[uA]),z.lookAt(Kg),z.updateMatrixWorld(),aA.makeTranslation(-Hn.x,-Hn.y,-Hn.z),Io.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),b._frustum.setFromProjectionMatrix(Io,z.coordinateSystem,z.reversedDepth)}if(b.map.isWebGLCubeRenderTarget)i.setRenderTarget(b.map,uA),i.clear();else{uA===0&&(i.setRenderTarget(b.map),i.clear());let z=b.getViewport(uA);B.set(s.x*z.x,s.y*z.y,s.x*z.z,s.y*z.w),k.viewport(B)}t=b.getFrustum(uA),p(c,D,HA,j,$,this.type)}b.isPointLightShadow!==!0&&this.type===Zi&&u(b,D),b.needsUpdate=!1}h=this.type,a.needsUpdate=!1,i.setRenderTarget(x,L,G)};function u(R,c){let D=A.update(w);r.defines.VSM_SAMPLES!==R.blurSamples&&(r.defines.VSM_SAMPLES=R.blurSamples,I.defines.VSM_SAMPLES=R.blurSamples,r.needsUpdate=!0,I.needsUpdate=!0),R.mapPass===null?R.mapPass=new be(n.x,n.y,{format:qt,type:ot}):(R.mapPass.width!==R.map.width||R.mapPass.height!==R.map.height)&&R.mapPass.setSize(R.map.width,R.map.height),r.uniforms.shadow_pass.value=R.map.depthTexture,r.uniforms.resolution.value.set(R.map.width,R.map.height),r.uniforms.radius.value=R.radius,i.setRenderTarget(R.mapPass),i.clear(),i.renderBufferDirect(c,null,D,r,w,null),I.uniforms.shadow_pass.value=R.mapPass.texture,I.uniforms.resolution.value.set(R.map.width,R.map.height),I.uniforms.radius.value=R.radius,i.setRenderTarget(R.map),i.clear(),i.renderBufferDirect(c,null,D,I,w,null)}function M(R,c,D,x){let L=null,G=D.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(G!==void 0)L=G;else if(L=D.isPointLight===!0?E:g,i.localClippingEnabled&&c.clipShadows===!0&&Array.isArray(c.clippingPlanes)&&c.clippingPlanes.length!==0||c.displacementMap&&c.displacementScale!==0||c.alphaMap&&c.alphaTest>0||c.map&&c.alphaTest>0||c.alphaToCoverage===!0){let k=L.uuid,_=c.uuid,F=Q[k];F===void 0&&(F={},Q[k]=F);let v=F[_];v===void 0&&(v=L.clone(),F[_]=v,c.addEventListener("dispose",y)),L=v}if(L.visible=c.visible,L.wireframe=c.wireframe,x===Zi?L.side=c.shadowSide!==null?c.shadowSide:c.side:L.side=c.shadowSide!==null?c.shadowSide:C[c.side],L.alphaMap=c.alphaMap,L.alphaTest=c.alphaToCoverage===!0?.5:c.alphaTest,L.map=c.map,L.clipShadows=c.clipShadows,L.clippingPlanes=c.clippingPlanes,L.clipIntersection=c.clipIntersection,L.displacementMap=c.displacementMap,L.displacementScale=c.displacementScale,L.displacementBias=c.displacementBias,L.wireframeLinewidth=c.wireframeLinewidth,L.linewidth=c.linewidth,D.isPointLight===!0&&L.isMeshDistanceMaterial===!0){let k=i.properties.get(L);k.light=D}return L}function p(R,c,D,x,L,G){if(R.visible===!1)return;if(R.layers.test(L)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&G===Zi)&&(!R.frustumCulled||R.intersectsFrustum(t))){R.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,R.matrixWorld);let F=A.update(R),v=R.material;if(Array.isArray(v)){let j=F.groups;for(let b=0,eA=j.length;b<eA;b++){let O=j[b],q=v[O.materialIndex];if(q&&q.visible){let $=M(R,q,x,G);R.onBeforeShadow(i,R,c,D,F,$,O),i.renderBufferDirect(D,null,F,$,R,O),R.onAfterShadow(i,R,c,D,F,$,O)}}}else if(v.visible){let j=M(R,v,x,G);R.onBeforeShadow(i,R,c,D,F,j,null),i.renderBufferDirect(D,null,F,j,R,null),R.onAfterShadow(i,R,c,D,F,j,null)}}let _=R.children;for(let F=0,v=_.length;F<v;F++)p(_[F],c,D,x,L,G)}function y(R){R.target.removeEventListener("dispose",y);for(let D in Q){let x=Q[D],L=R.target.uuid;L in x&&(x[L].dispose(),delete x[L])}}}function uh(i,A){function e(){let S=!1,W=new se,K=null,gA=new se(0,0,0,0);return{setMask:function(iA){K!==iA&&!S&&(i.colorMask(iA,iA,iA,iA),K=iA)},setLocked:function(iA){S=iA},setClear:function(iA,sA,pA,YA,tA){tA===!0&&(iA*=YA,sA*=YA,pA*=YA),W.set(iA,sA,pA,YA),gA.equals(W)===!1&&(i.clearColor(iA,sA,pA,YA),gA.copy(W))},reset:function(){S=!1,K=null,gA.set(-1,0,0,0)}}}function t(){let S=!1,W=!1,K=null,gA=null,iA=null;return{setReversed:function(sA){if(W!==sA){let pA=A.get("EXT_clip_control");sA?pA.clipControlEXT(pA.LOWER_LEFT_EXT,pA.ZERO_TO_ONE_EXT):pA.clipControlEXT(pA.LOWER_LEFT_EXT,pA.NEGATIVE_ONE_TO_ONE_EXT),W=sA;let YA=iA;iA=null,this.setClear(YA)}},getReversed:function(){return W},setTest:function(sA){sA?cA(i.DEPTH_TEST):NA(i.DEPTH_TEST)},setMask:function(sA){K!==sA&&!S&&(i.depthMask(sA),K=sA)},setFunc:function(sA){if(W&&(sA=TQ[sA]),gA!==sA){switch(sA){case Es:i.depthFunc(i.NEVER);break;case Qs:i.depthFunc(i.ALWAYS);break;case os:i.depthFunc(i.LESS);break;case Gi:i.depthFunc(i.LEQUAL);break;case rs:i.depthFunc(i.EQUAL);break;case Is:i.depthFunc(i.GEQUAL);break;case Cs:i.depthFunc(i.GREATER);break;case as:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}gA=sA}},setLocked:function(sA){S=sA},setClear:function(sA){iA!==sA&&(iA=sA,W&&(sA=1-sA),i.clearDepth(sA))},reset:function(){S=!1,K=null,gA=null,iA=null,W=!1}}}function n(){let S=!1,W=null,K=null,gA=null,iA=null,sA=null,pA=null,YA=null,tA=null;return{setTest:function(RA){S||(RA?cA(i.STENCIL_TEST):NA(i.STENCIL_TEST))},setMask:function(RA){W!==RA&&!S&&(i.stencilMask(RA),W=RA)},setFunc:function(RA,kA,IA){(K!==RA||gA!==kA||iA!==IA)&&(i.stencilFunc(RA,kA,IA),K=RA,gA=kA,iA=IA)},setOp:function(RA,kA,IA){(sA!==RA||pA!==kA||YA!==IA)&&(i.stencilOp(RA,kA,IA),sA=RA,pA=kA,YA=IA)},setLocked:function(RA){S=RA},setClear:function(RA){tA!==RA&&(i.clearStencil(RA),tA=RA)},reset:function(){S=!1,W=null,K=null,gA=null,iA=null,sA=null,pA=null,YA=null,tA=null}}}let s=new e,B=new t,g=new n,E={},Q=new WeakMap,o={},C={},r={},I=new WeakMap,l=[],w=null,a=!1,h=null,u=null,M=null,p=null,y=null,R=null,c=null,D=new LA(0,0,0),x=0,L=!1,G=null,k=null,_=null,F=null,v=null,j=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),b=!1,eA=0,O=i.getParameter(i.VERSION);O.indexOf("WebGL")!==-1?(eA=parseFloat(/^WebGL (\d)/.exec(O)[1]),b=eA>=1):O.indexOf("OpenGL ES")!==-1&&(eA=parseFloat(/^OpenGL ES (\d)/.exec(O)[1]),b=eA>=2);let q=null,$={},uA=i.getParameter(i.SCISSOR_BOX),HA=i.getParameter(i.VIEWPORT),z=new se().fromArray(uA),aA=new se().fromArray(HA);function fA(S,W,K,gA){let iA=new Uint8Array(4),sA=i.createTexture();i.bindTexture(S,sA),i.texParameteri(S,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(S,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let pA=0;pA<K;pA++)S===i.TEXTURE_3D||S===i.TEXTURE_2D_ARRAY?i.texImage3D(W,0,i.RGBA,1,1,gA,0,i.RGBA,i.UNSIGNED_BYTE,iA):i.texImage2D(W+pA,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,iA);return sA}let yA={};yA[i.TEXTURE_2D]=fA(i.TEXTURE_2D,i.TEXTURE_2D,1),yA[i.TEXTURE_CUBE_MAP]=fA(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),yA[i.TEXTURE_2D_ARRAY]=fA(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),yA[i.TEXTURE_3D]=fA(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),B.setClear(1),g.setClear(0),cA(i.DEPTH_TEST),B.setFunc(Gi),ke(!1),Be(Eg),cA(i.CULL_FACE),ue(ri);function cA(S){o[S]!==!0&&(i.enable(S),o[S]=!0)}function NA(S){o[S]!==!1&&(i.disable(S),o[S]=!1)}function Qe(S,W){return r[S]!==W?(i.bindFramebuffer(S,W),r[S]=W,S===i.DRAW_FRAMEBUFFER&&(r[i.FRAMEBUFFER]=W),S===i.FRAMEBUFFER&&(r[i.DRAW_FRAMEBUFFER]=W),!0):!1}function SA(S,W){let K=l,gA=!1;if(S){K=I.get(W),K===void 0&&(K=[],I.set(W,K));let iA=S.textures;if(K.length!==iA.length||K[0]!==i.COLOR_ATTACHMENT0){for(let sA=0,pA=iA.length;sA<pA;sA++)K[sA]=i.COLOR_ATTACHMENT0+sA;K.length=iA.length,gA=!0}}else K[0]!==i.BACK&&(K[0]=i.BACK,gA=!0);gA&&i.drawBuffers(K)}function WA(S){return w!==S?(i.useProgram(S),w=S,!0):!1}let Ae={[Ii]:i.FUNC_ADD,[EQ]:i.FUNC_SUBTRACT,[QQ]:i.FUNC_REVERSE_SUBTRACT};Ae[oQ]=i.MIN,Ae[rQ]=i.MAX;let vA={[IQ]:i.ZERO,[CQ]:i.ONE,[aQ]:i.SRC_COLOR,[Ig]:i.SRC_ALPHA,[wQ]:i.SRC_ALPHA_SATURATE,[fQ]:i.DST_COLOR,[hQ]:i.DST_ALPHA,[cQ]:i.ONE_MINUS_SRC_COLOR,[Cg]:i.ONE_MINUS_SRC_ALPHA,[dQ]:i.ONE_MINUS_DST_COLOR,[lQ]:i.ONE_MINUS_DST_ALPHA,[uQ]:i.CONSTANT_COLOR,[DQ]:i.ONE_MINUS_CONSTANT_COLOR,[pQ]:i.CONSTANT_ALPHA,[RQ]:i.ONE_MINUS_CONSTANT_ALPHA};function ue(S,W,K,gA,iA,sA,pA,YA,tA,RA){if(S===ri){a===!0&&(NA(i.BLEND),a=!1);return}if(a===!1&&(cA(i.BLEND),a=!0),S!==gQ){if(S!==h||RA!==L){if((u!==Ii||y!==Ii)&&(i.blendEquation(i.FUNC_ADD),u=Ii,y=Ii),RA)switch(S){case Vi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qg:i.blendFunc(i.ONE,i.ONE);break;case og:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case rg:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:FA("WebGLState: Invalid blending: ",S);break}else switch(S){case Vi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qg:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case og:FA("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case rg:FA("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:FA("WebGLState: Invalid blending: ",S);break}M=null,p=null,R=null,c=null,D.set(0,0,0),x=0,h=S,L=RA}return}iA=iA||W,sA=sA||K,pA=pA||gA,(W!==u||iA!==y)&&(i.blendEquationSeparate(Ae[W],Ae[iA]),u=W,y=iA),(K!==M||gA!==p||sA!==R||pA!==c)&&(i.blendFuncSeparate(vA[K],vA[gA],vA[sA],vA[pA]),M=K,p=gA,R=sA,c=pA),(YA.equals(D)===!1||tA!==x)&&(i.blendColor(YA.r,YA.g,YA.b,tA),D.copy(YA),x=tA),h=S,L=!1}function Ce(S,W){S.side===et?NA(i.CULL_FACE):cA(i.CULL_FACE);let K=S.side===Ne;W&&(K=!K),ke(K),S.blending===Vi&&S.transparent===!1?ue(ri):ue(S.blending,S.blendEquation,S.blendSrc,S.blendDst,S.blendEquationAlpha,S.blendSrcAlpha,S.blendDstAlpha,S.blendColor,S.blendAlpha,S.premultipliedAlpha),B.setFunc(S.depthFunc),B.setTest(S.depthTest),B.setMask(S.depthWrite),s.setMask(S.colorWrite);let gA=S.stencilWrite;g.setTest(gA),gA&&(g.setMask(S.stencilWriteMask),g.setFunc(S.stencilFunc,S.stencilRef,S.stencilFuncMask),g.setOp(S.stencilFail,S.stencilZFail,S.stencilZPass)),le(S.polygonOffset,S.polygonOffsetFactor,S.polygonOffsetUnits),S.alphaToCoverage===!0?cA(i.SAMPLE_ALPHA_TO_COVERAGE):NA(i.SAMPLE_ALPHA_TO_COVERAGE)}function ke(S){G!==S&&(S?i.frontFace(i.CW):i.frontFace(i.CCW),G=S)}function Be(S){S!==nQ?(cA(i.CULL_FACE),S!==k&&(S===Eg?i.cullFace(i.BACK):S===sQ?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):NA(i.CULL_FACE),k=S}function It(S){S!==_&&(b&&i.lineWidth(S),_=S)}function le(S,W,K){S?(cA(i.POLYGON_OFFSET_FILL),(F!==W||v!==K)&&(F=W,v=K,B.getReversed()&&(W=-W,K=-K),i.polygonOffset(W,K))):NA(i.POLYGON_OFFSET_FILL)}function Oe(S){S?cA(i.SCISSOR_TEST):NA(i.SCISSOR_TEST)}function Ze(S){S===void 0&&(S=i.TEXTURE0+j-1),q!==S&&(i.activeTexture(S),q=S)}function Ve(S,W,K){K===void 0&&(q===null?K=i.TEXTURE0+j-1:K=q);let gA=$[K];gA===void 0&&(gA={type:void 0,texture:void 0},$[K]=gA),(gA.type!==S||gA.texture!==W)&&(q!==K&&(i.activeTexture(K),q=K),i.bindTexture(S,W||yA[S]),gA.type=S,gA.texture=W)}function H(){let S=$[q];S!==void 0&&S.type!==void 0&&(i.bindTexture(S.type,null),S.type=void 0,S.texture=void 0)}function je(){try{i.compressedTexImage2D(...arguments)}catch(S){FA("WebGLState:",S)}}function ie(){try{i.compressedTexImage3D(...arguments)}catch(S){FA("WebGLState:",S)}}function ne(){try{i.texSubImage2D(...arguments)}catch(S){FA("WebGLState:",S)}}function rA(){try{i.texSubImage3D(...arguments)}catch(S){FA("WebGLState:",S)}}function ae(){try{i.compressedTexSubImage2D(...arguments)}catch(S){FA("WebGLState:",S)}}function MA(){try{i.compressedTexSubImage3D(...arguments)}catch(S){FA("WebGLState:",S)}}function GA(){try{i.texStorage2D(...arguments)}catch(S){FA("WebGLState:",S)}}function m(){try{i.texStorage3D(...arguments)}catch(S){FA("WebGLState:",S)}}function f(){try{i.texImage2D(...arguments)}catch(S){FA("WebGLState:",S)}}function Y(){try{i.texImage3D(...arguments)}catch(S){FA("WebGLState:",S)}}function AA(S){return C[S]!==void 0?C[S]:i.getParameter(S)}function X(S,W){C[S]!==W&&(i.pixelStorei(S,W),C[S]=W)}function nA(S){z.equals(S)===!1&&(i.scissor(S.x,S.y,S.z,S.w),z.copy(S))}function QA(S){aA.equals(S)===!1&&(i.viewport(S.x,S.y,S.z,S.w),aA.copy(S))}function Z(S,W){let K=Q.get(W);K===void 0&&(K=new WeakMap,Q.set(W,K));let gA=K.get(S);gA===void 0&&(gA=i.getUniformBlockIndex(W,S.name),i.uniformBlockBinding(W,gA,gA),K.set(S,gA))}function V(S,W,K){let iA=Q.get(W).get(S);E[iA]!==K&&(i.bindBufferBase(i.UNIFORM_BUFFER,iA,K),E[iA]=K)}function BA(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),B.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),o={},C={},q=null,$={},r={},E={},I=new WeakMap,l=[],w=null,a=!1,h=null,u=null,M=null,p=null,y=null,R=null,c=null,D=new LA(0,0,0),x=0,L=!1,G=null,k=null,_=null,F=null,v=null,z.set(0,0,i.canvas.width,i.canvas.height),aA.set(0,0,i.canvas.width,i.canvas.height),s.reset(),B.reset(),g.reset()}return{buffers:{color:s,depth:B,stencil:g},enable:cA,disable:NA,bindFramebuffer:Qe,drawBuffers:SA,useProgram:WA,setBlending:ue,setMaterial:Ce,setFlipSided:ke,setCullFace:Be,setLineWidth:It,setPolygonOffset:le,setScissorTest:Oe,activeTexture:Ze,bindTexture:Ve,unbindTexture:H,compressedTexImage2D:je,compressedTexImage3D:ie,texImage2D:f,texImage3D:Y,pixelStorei:X,getParameter:AA,updateUBOMapping:Z,uniformBlockBinding:V,texStorage2D:GA,texStorage3D:m,texSubImage2D:ne,texSubImage3D:rA,compressedTexSubImage2D:ae,compressedTexSubImage3D:MA,scissor:nA,viewport:QA,reset:BA}}function Dh(i,A,e,t,n,s,B){let g=A.has("WEBGL_multisampled_render_to_texture")?A.get("WEBGL_multisampled_render_to_texture"):null,E=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),Q=new OA,o=new WeakMap,C=new Set,r,I=new WeakMap,l=new Set,w=new FinalizationRegistry(m=>l.delete(m)),a=!1;try{a=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function h(m,f){return a?new OffscreenCanvas(m,f):rn("canvas")}function u(m,f,Y){let AA=1,X=GA(m);if((X.width>Y||X.height>Y)&&(AA=Y/Math.max(X.width,X.height)),AA<1)if(typeof HTMLImageElement<"u"&&m instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&m instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&m instanceof ImageBitmap||typeof VideoFrame<"u"&&m instanceof VideoFrame){let nA=Math.floor(AA*X.width),QA=Math.floor(AA*X.height);r===void 0&&(r=h(nA,QA));let Z=f?h(nA,QA):r;return Z.width=nA,Z.height=QA,Z.getContext("2d").drawImage(m,0,0,nA,QA),mA("WebGLRenderer: Texture has been resized from ("+X.width+"x"+X.height+") to ("+nA+"x"+QA+")."),Z}else return"data"in m&&mA("WebGLRenderer: Image in DataTexture is too big ("+X.width+"x"+X.height+")."),m;return m}function M(m){return m.generateMipmaps}function p(m){i.generateMipmap(m)}function y(m){return m.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:m.isWebGL3DRenderTarget?i.TEXTURE_3D:m.isWebGLArrayRenderTarget||m.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function R(m,f,Y,AA,X,nA=!1){if(m!==null){if(i[m]!==void 0)return i[m];mA("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+m+"'")}let QA;AA&&(QA=A.get("EXT_texture_norm16"),QA||mA("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=f;if(f===i.RED&&(Y===i.FLOAT&&(Z=i.R32F),Y===i.HALF_FLOAT&&(Z=i.R16F),Y===i.UNSIGNED_BYTE&&(Z=i.R8),Y===i.UNSIGNED_SHORT&&QA&&(Z=QA.R16_EXT),Y===i.SHORT&&QA&&(Z=QA.R16_SNORM_EXT)),f===i.RED_INTEGER&&(Y===i.UNSIGNED_BYTE&&(Z=i.R8UI),Y===i.UNSIGNED_SHORT&&(Z=i.R16UI),Y===i.UNSIGNED_INT&&(Z=i.R32UI),Y===i.BYTE&&(Z=i.R8I),Y===i.SHORT&&(Z=i.R16I),Y===i.INT&&(Z=i.R32I)),f===i.RG&&(Y===i.FLOAT&&(Z=i.RG32F),Y===i.HALF_FLOAT&&(Z=i.RG16F),Y===i.UNSIGNED_BYTE&&(Z=i.RG8),Y===i.UNSIGNED_SHORT&&QA&&(Z=QA.RG16_EXT),Y===i.SHORT&&QA&&(Z=QA.RG16_SNORM_EXT)),f===i.RG_INTEGER&&(Y===i.UNSIGNED_BYTE&&(Z=i.RG8UI),Y===i.UNSIGNED_SHORT&&(Z=i.RG16UI),Y===i.UNSIGNED_INT&&(Z=i.RG32UI),Y===i.BYTE&&(Z=i.RG8I),Y===i.SHORT&&(Z=i.RG16I),Y===i.INT&&(Z=i.RG32I)),f===i.RGB_INTEGER&&(Y===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),Y===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),Y===i.UNSIGNED_INT&&(Z=i.RGB32UI),Y===i.BYTE&&(Z=i.RGB8I),Y===i.SHORT&&(Z=i.RGB16I),Y===i.INT&&(Z=i.RGB32I)),f===i.RGBA_INTEGER&&(Y===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),Y===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),Y===i.UNSIGNED_INT&&(Z=i.RGBA32UI),Y===i.BYTE&&(Z=i.RGBA8I),Y===i.SHORT&&(Z=i.RGBA16I),Y===i.INT&&(Z=i.RGBA32I)),f===i.RGB&&(Y===i.UNSIGNED_SHORT&&QA&&(Z=QA.RGB16_EXT),Y===i.SHORT&&QA&&(Z=QA.RGB16_SNORM_EXT),Y===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),Y===i.UNSIGNED_INT_10F_11F_11F_REV&&(Z=i.R11F_G11F_B10F)),f===i.RGBA){let V=nA?on:_A.getTransfer(X);Y===i.FLOAT&&(Z=i.RGBA32F),Y===i.HALF_FLOAT&&(Z=i.RGBA16F),Y===i.UNSIGNED_BYTE&&(Z=V===zA?i.SRGB8_ALPHA8:i.RGBA8),Y===i.UNSIGNED_SHORT&&QA&&(Z=QA.RGBA16_EXT),Y===i.SHORT&&QA&&(Z=QA.RGBA16_SNORM_EXT),Y===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),Y===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&A.get("EXT_color_buffer_float"),Z}function c(m,f){let Y;return m?f===null||f===Et||f===ci?Y=i.DEPTH24_STENCIL8:f===Qt?Y=i.DEPTH32F_STENCIL8:f===Wi&&(Y=i.DEPTH24_STENCIL8,mA("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):f===null||f===Et||f===ci?Y=i.DEPTH_COMPONENT24:f===Qt?Y=i.DEPTH_COMPONENT32F:f===Wi&&(Y=i.DEPTH_COMPONENT16),Y}function D(m,f){return M(m)===!0||m.isFramebufferTexture&&m.minFilter!==Ie&&m.minFilter!==pe?Math.log2(Math.max(f.width,f.height))+1:m.mipmaps.length>0?m.mipmaps.length:m.isCompressedTexture&&Array.isArray(m.image)?f.mipmaps.length:1}function x(m){let f=new WeakRef(m);t.get(m).__ref=f,l.add(f),w.register(m,f,f)}function L(m){let f=t.get(m).__ref;f!==void 0&&(l.delete(f),w.unregister(f))}function G(m){_(m.target)}function k(m){F(m.target)}function _(m){m.removeEventListener("dispose",G),L(m),j(m),m.isVideoTexture&&o.delete(m),m.isHTMLTexture&&C.delete(m)}function F(m){m.removeEventListener("dispose",k),L(m),eA(m)}function v(){for(let m of l){let f=m.deref();f!==void 0&&(f.isRenderTarget===!0?F(f):_(f))}l.clear(),C.clear()}function j(m){let f=t.get(m);if(f.__webglInit===void 0)return;let Y=m.source,AA=I.get(Y);if(AA){let X=AA[f.__cacheKey];X.usedTimes--,X.usedTimes===0&&b(m),Object.keys(AA).length===0&&I.delete(Y)}t.remove(m)}function b(m){let f=t.get(m);i.deleteTexture(f.__webglTexture);let Y=m.source,AA=I.get(Y);delete AA[f.__cacheKey],B.memory.textures--}function eA(m){let f=t.get(m);f.__depthDisposeCallback&&f.__depthDisposeCallback();let Y=m.depthTexture;if(Y&&Y.renderTarget===m&&_(Y),m.isWebGLCubeRenderTarget)for(let X=0;X<6;X++){if(Array.isArray(f.__webglFramebuffer[X]))for(let nA=0;nA<f.__webglFramebuffer[X].length;nA++)i.deleteFramebuffer(f.__webglFramebuffer[X][nA]);else i.deleteFramebuffer(f.__webglFramebuffer[X]);f.__webglDepthbuffer&&i.deleteRenderbuffer(f.__webglDepthbuffer[X])}else{if(Array.isArray(f.__webglFramebuffer))for(let X=0;X<f.__webglFramebuffer.length;X++)i.deleteFramebuffer(f.__webglFramebuffer[X]);else i.deleteFramebuffer(f.__webglFramebuffer);if(f.__webglDepthbuffer&&i.deleteRenderbuffer(f.__webglDepthbuffer),f.__webglMultisampledFramebuffer&&i.deleteFramebuffer(f.__webglMultisampledFramebuffer),f.__webglColorRenderbuffer)for(let X=0;X<f.__webglColorRenderbuffer.length;X++)f.__webglColorRenderbuffer[X]&&i.deleteRenderbuffer(f.__webglColorRenderbuffer[X]);f.__webglDepthRenderbuffer&&i.deleteRenderbuffer(f.__webglDepthRenderbuffer)}let AA=m.textures;for(let X=0,nA=AA.length;X<nA;X++){let QA=t.get(AA[X]);QA.__webglTexture&&(i.deleteTexture(QA.__webglTexture),B.memory.textures--),t.remove(AA[X])}t.remove(m)}let O=0;function q(){O=0}function $(){return O}function uA(m){O=m}function HA(){let m=O;return m>=n.maxTextures&&mA("WebGLTextures: Trying to use "+(m+1)+" texture units while this GPU supports only "+n.maxTextures),O+=1,m}function z(m){let f=[];return f.push(m.wrapS),f.push(m.wrapT),f.push(m.wrapR||0),f.push(m.magFilter),f.push(m.minFilter),f.push(m.anisotropy),f.push(m.internalFormat),f.push(m.format),f.push(m.type),f.push(m.generateMipmaps),f.push(m.mipmapsAutoUpdate),f.push(m.premultiplyAlpha),f.push(m.flipY),f.push(m.unpackAlignment),f.push(m.colorSpace),f.join()}function aA(m,f){let Y=t.get(m);if(m.isVideoTexture&&ae(m),m.isRenderTargetTexture===!1&&m.isExternalTexture!==!0&&m.version>0&&Y.__version!==m.version){let AA=m.image;if(AA===null)mA("WebGLRenderer: Texture marked for update but no image data found.");else if(AA.complete===!1)mA("WebGLRenderer: Texture marked for update but image is incomplete");else{Ce(Y,m,f);return}}else m.isExternalTexture&&(Y.__webglTexture=m.sourceTexture?m.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,Y.__webglTexture,i.TEXTURE0+f)}function fA(m,f){let Y=t.get(m);if(m.isRenderTargetTexture===!1&&m.version>0&&Y.__version!==m.version){Ce(Y,m,f);return}else m.isExternalTexture&&(Y.__webglTexture=m.sourceTexture?m.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,Y.__webglTexture,i.TEXTURE0+f)}function yA(m,f){let Y=t.get(m);if(m.isRenderTargetTexture===!1&&m.version>0&&Y.__version!==m.version){Ce(Y,m,f);return}e.bindTexture(i.TEXTURE_3D,Y.__webglTexture,i.TEXTURE0+f)}function cA(m,f){let Y=t.get(m);if(m.version>0&&Y.__version!==m.version){ke(Y,m,f);return}e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+f)}let NA={[Hi]:i.REPEAT,[We]:i.CLAMP_TO_EDGE,[xi]:i.MIRRORED_REPEAT},Qe={[Ie]:i.NEAREST,[Ys]:i.NEAREST_MIPMAP_NEAREST,[ai]:i.NEAREST_MIPMAP_LINEAR,[pe]:i.LINEAR,[zi]:i.LINEAR_MIPMAP_NEAREST,[gt]:i.LINEAR_MIPMAP_LINEAR},SA={[FQ]:i.NEVER,[Gg]:i.ALWAYS,[UQ]:i.LESS,[Fg]:i.LEQUAL,[GQ]:i.EQUAL,[Ug]:i.GEQUAL,[HQ]:i.GREATER,[xQ]:i.NOTEQUAL};function WA(m,f){if(f.type===Qt&&A.has("OES_texture_float_linear")===!1&&(f.magFilter===pe||f.magFilter===zi||f.magFilter===ai||f.magFilter===gt||f.minFilter===pe||f.minFilter===zi||f.minFilter===ai||f.minFilter===gt)&&mA("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(m,i.TEXTURE_WRAP_S,NA[f.wrapS]),i.texParameteri(m,i.TEXTURE_WRAP_T,NA[f.wrapT]),(m===i.TEXTURE_3D||m===i.TEXTURE_2D_ARRAY)&&i.texParameteri(m,i.TEXTURE_WRAP_R,NA[f.wrapR]),i.texParameteri(m,i.TEXTURE_MAG_FILTER,Qe[f.magFilter]),i.texParameteri(m,i.TEXTURE_MIN_FILTER,Qe[f.minFilter]),f.compareFunction&&(i.texParameteri(m,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(m,i.TEXTURE_COMPARE_FUNC,SA[f.compareFunction])),A.has("EXT_texture_filter_anisotropic")===!0){if(f.magFilter===Ie||f.minFilter!==ai&&f.minFilter!==gt||f.type===Qt&&A.has("OES_texture_float_linear")===!1)return;if(f.anisotropy>1||t.get(f).__currentAnisotropy){let Y=A.get("EXT_texture_filter_anisotropic");i.texParameterf(m,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(f.anisotropy,n.getMaxAnisotropy())),t.get(f).__currentAnisotropy=f.anisotropy}}}function Ae(m,f){let Y=!1;m.__webglInit===void 0&&(m.__webglInit=!0,f.addEventListener("dispose",G),x(f));let AA=f.source,X=I.get(AA);X===void 0&&(X={},I.set(AA,X));let nA=z(f);if(nA!==m.__cacheKey){X[nA]===void 0&&(X[nA]={texture:i.createTexture(),usedTimes:0},B.memory.textures++,Y=!0),X[nA].usedTimes++;let QA=X[m.__cacheKey];QA!==void 0&&(X[m.__cacheKey].usedTimes--,QA.usedTimes===0&&b(f)),m.__cacheKey=nA,m.__webglTexture=X[nA].texture}return Y}function vA(m,f,Y){return Math.floor(Math.floor(m/Y)/f)}function ue(m,f,Y,AA){let nA=m.updateRanges;if(nA.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,f.width,f.height,Y,AA,f.data);else{nA.sort((S,W)=>S.start-W.start);let QA=0;for(let S=1;S<nA.length;S++){let W=nA[QA],K=nA[S],gA=W.start+W.count,iA=vA(K.start,f.width,4),sA=vA(W.start,f.width,4);K.start<=gA+1&&iA===sA&&vA(K.start+K.count-1,f.width,4)===iA?W.count=Math.max(W.count,K.start+K.count-W.start):(++QA,nA[QA]=K)}nA.length=QA+1;let Z=e.getParameter(i.UNPACK_ROW_LENGTH),V=e.getParameter(i.UNPACK_SKIP_PIXELS),BA=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,f.width);for(let S=0,W=nA.length;S<W;S++){let K=nA[S],gA=Math.floor(K.start/4),iA=Math.ceil(K.count/4),sA=gA%f.width,pA=Math.floor(gA/f.width),YA=iA,tA=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,sA),e.pixelStorei(i.UNPACK_SKIP_ROWS,pA),e.texSubImage2D(i.TEXTURE_2D,0,sA,pA,YA,tA,Y,AA,f.data)}m.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,Z),e.pixelStorei(i.UNPACK_SKIP_PIXELS,V),e.pixelStorei(i.UNPACK_SKIP_ROWS,BA)}}function Ce(m,f,Y){let AA=i.TEXTURE_2D;(f.isDataArrayTexture||f.isCompressedArrayTexture)&&(AA=i.TEXTURE_2D_ARRAY),f.isData3DTexture&&(AA=i.TEXTURE_3D);let X=Ae(m,f),nA=f.source;e.bindTexture(AA,m.__webglTexture,i.TEXTURE0+Y);let QA=t.get(nA);if(nA.version!==QA.__version||X===!0){if(e.activeTexture(i.TEXTURE0+Y),(typeof ImageBitmap<"u"&&f.image instanceof ImageBitmap)===!1){let tA=_A.getPrimaries(_A.workingColorSpace),RA=f.colorSpace===rt?null:_A.getPrimaries(f.colorSpace),kA=f.colorSpace===rt||tA===RA?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,f.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,f.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,kA)}e.pixelStorei(i.UNPACK_ALIGNMENT,f.unpackAlignment);let V=u(f.image,!1,n.maxTextureSize);V=MA(f,V);let BA=s.convert(f.format,f.colorSpace),S=s.convert(f.type),W=R(f.internalFormat,BA,S,f.normalized,f.colorSpace,f.isVideoTexture);WA(AA,f);let K,gA=f.mipmaps,iA=f.isVideoTexture!==!0,sA=QA.__version===void 0||X===!0,pA=nA.dataReady,YA=D(f,V);if(f.isDepthTexture)W=c(f.format===Ht,f.type),sA&&(iA?e.texStorage2D(i.TEXTURE_2D,1,W,V.width,V.height):e.texImage2D(i.TEXTURE_2D,0,W,V.width,V.height,0,BA,S,null));else if(f.isDataTexture)if(gA.length>0){iA&&sA&&e.texStorage2D(i.TEXTURE_2D,YA,W,gA[0].width,gA[0].height);for(let tA=0,RA=gA.length;tA<RA;tA++)K=gA[tA],iA?pA&&e.texSubImage2D(i.TEXTURE_2D,tA,0,0,K.width,K.height,BA,S,K.data):e.texImage2D(i.TEXTURE_2D,tA,W,K.width,K.height,0,BA,S,K.data);f.generateMipmaps=!1}else iA?(sA&&e.texStorage2D(i.TEXTURE_2D,YA,W,V.width,V.height),pA&&ue(f,V,BA,S)):e.texImage2D(i.TEXTURE_2D,0,W,V.width,V.height,0,BA,S,V.data);else if(f.isCompressedTexture)if(f.isCompressedArrayTexture){iA&&sA&&e.texStorage3D(i.TEXTURE_2D_ARRAY,YA,W,gA[0].width,gA[0].height,V.depth);for(let tA=0,RA=gA.length;tA<RA;tA++)if(K=gA[tA],f.format!==_e)if(BA!==null)if(iA){if(pA)if(f.layerUpdates.size>0){let kA=bg(K.width,K.height,f.format,f.type);for(let IA of f.layerUpdates){let XA=K.data.subarray(IA*kA/K.data.BYTES_PER_ELEMENT,(IA+1)*kA/K.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,tA,0,0,IA,K.width,K.height,1,BA,XA)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,tA,0,0,0,K.width,K.height,V.depth,BA,K.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,tA,W,K.width,K.height,V.depth,0,K.data,0,0);else mA("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else iA?pA&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,tA,0,0,0,K.width,K.height,V.depth,BA,S,K.data):e.texImage3D(i.TEXTURE_2D_ARRAY,tA,W,K.width,K.height,V.depth,0,BA,S,K.data);f.layerUpdates.size>0&&f.clearLayerUpdates()}else{iA&&sA&&e.texStorage2D(i.TEXTURE_2D,YA,W,gA[0].width,gA[0].height);for(let tA=0,RA=gA.length;tA<RA;tA++)K=gA[tA],f.format!==_e?BA!==null?iA?pA&&e.compressedTexSubImage2D(i.TEXTURE_2D,tA,0,0,K.width,K.height,BA,K.data):e.compressedTexImage2D(i.TEXTURE_2D,tA,W,K.width,K.height,0,K.data):mA("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):iA?pA&&e.texSubImage2D(i.TEXTURE_2D,tA,0,0,K.width,K.height,BA,S,K.data):e.texImage2D(i.TEXTURE_2D,tA,W,K.width,K.height,0,BA,S,K.data)}else if(f.isDataArrayTexture)if(iA){if(sA&&e.texStorage3D(i.TEXTURE_2D_ARRAY,YA,W,V.width,V.height,V.depth),pA)if(f.layerUpdates.size>0){let tA=bg(V.width,V.height,f.format,f.type);for(let RA of f.layerUpdates){let kA=V.data.subarray(RA*tA/V.data.BYTES_PER_ELEMENT,(RA+1)*tA/V.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,RA,V.width,V.height,1,BA,S,kA)}f.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,V.width,V.height,V.depth,BA,S,V.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,W,V.width,V.height,V.depth,0,BA,S,V.data);else if(f.isData3DTexture)iA?(sA&&e.texStorage3D(i.TEXTURE_3D,YA,W,V.width,V.height,V.depth),pA&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,V.width,V.height,V.depth,BA,S,V.data)):e.texImage3D(i.TEXTURE_3D,0,W,V.width,V.height,V.depth,0,BA,S,V.data);else if(f.isFramebufferTexture){if(sA)if(iA)e.texStorage2D(i.TEXTURE_2D,YA,W,V.width,V.height);else{let tA=V.width,RA=V.height;for(let kA=0;kA<YA;kA++)e.texImage2D(i.TEXTURE_2D,kA,W,tA,RA,0,BA,S,null),tA>>=1,RA>>=1}}else if(f.isHTMLTexture){if("texElementImage2D"in i){let tA=i.canvas;if(tA.hasAttribute("layoutsubtree")||tA.setAttribute("layoutsubtree","true"),V.parentNode!==tA){tA.appendChild(V),C.add(f),tA.onpaint=RA=>{let kA=RA.changedElements;for(let IA of C)kA.includes(IA.image)&&(IA.needsUpdate=!0)},tA.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,V);else{let kA=i.RGBA,IA=i.RGBA,XA=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,kA,IA,XA,V)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(gA.length>0){if(iA&&sA){let tA=GA(gA[0]);e.texStorage2D(i.TEXTURE_2D,YA,W,tA.width,tA.height)}for(let tA=0,RA=gA.length;tA<RA;tA++)K=gA[tA],iA?pA&&e.texSubImage2D(i.TEXTURE_2D,tA,0,0,BA,S,K):e.texImage2D(i.TEXTURE_2D,tA,W,BA,S,K);f.generateMipmaps=!1}else if(iA){if(sA){let tA=GA(V);e.texStorage2D(i.TEXTURE_2D,YA,W,tA.width,tA.height)}pA&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,BA,S,V)}else e.texImage2D(i.TEXTURE_2D,0,W,BA,S,V);M(f)&&f.mipmapsAutoUpdate===!0&&p(AA),QA.__version=nA.version,f.onUpdate&&f.onUpdate(f)}m.__version=f.version}function ke(m,f,Y){if(f.image.length!==6)return;let AA=Ae(m,f),X=f.source;e.bindTexture(i.TEXTURE_CUBE_MAP,m.__webglTexture,i.TEXTURE0+Y);let nA=t.get(X);if(X.version!==nA.__version||AA===!0){e.activeTexture(i.TEXTURE0+Y);let QA=_A.getPrimaries(_A.workingColorSpace),Z=f.colorSpace===rt?null:_A.getPrimaries(f.colorSpace),V=f.colorSpace===rt||QA===Z?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,f.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,f.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,f.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,V);let BA=f.isCompressedTexture||f.image[0].isCompressedTexture,S=f.image[0]&&f.image[0].isDataTexture,W=[];for(let IA=0;IA<6;IA++)!BA&&!S?W[IA]=u(f.image[IA],!0,n.maxCubemapSize):W[IA]=S?f.image[IA].image:f.image[IA],W[IA]=MA(f,W[IA]);let K=W[0],gA=s.convert(f.format,f.colorSpace),iA=s.convert(f.type),sA=R(f.internalFormat,gA,iA,f.normalized,f.colorSpace),pA=f.isVideoTexture!==!0,YA=nA.__version===void 0||AA===!0,tA=X.dataReady,RA=D(f,K);WA(i.TEXTURE_CUBE_MAP,f);let kA;if(f.isDepthTexture){if(sA=c(f.format===Ht,f.type),YA)if(pA)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,sA,K.width,K.height);else for(let IA=0;IA<6;IA++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,0,sA,K.width,K.height,0,gA,iA,null)}else if(BA){pA&&YA&&e.texStorage2D(i.TEXTURE_CUBE_MAP,RA,sA,K.width,K.height);for(let IA=0;IA<6;IA++){kA=W[IA].mipmaps;for(let XA=0;XA<kA.length;XA++){let fe=kA[XA];f.format!==_e?gA!==null?pA?tA&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA,0,0,fe.width,fe.height,gA,fe.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA,sA,fe.width,fe.height,0,fe.data):mA("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):pA?tA&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA,0,0,fe.width,fe.height,gA,iA,fe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA,sA,fe.width,fe.height,0,gA,iA,fe.data)}}}else{if(kA=f.mipmaps,pA&&YA){kA.length>0&&RA++;let IA=GA(W[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,RA,sA,IA.width,IA.height)}for(let IA=0;IA<6;IA++)if(S){pA?tA&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,0,0,0,W[IA].width,W[IA].height,gA,iA,W[IA].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,0,sA,W[IA].width,W[IA].height,0,gA,iA,W[IA].data);for(let XA=0;XA<kA.length;XA++){let Nt=kA[XA].image[IA].image;pA?tA&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA+1,0,0,Nt.width,Nt.height,gA,iA,Nt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA+1,sA,Nt.width,Nt.height,0,gA,iA,Nt.data)}}else{pA?tA&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,0,0,0,gA,iA,W[IA]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,0,sA,gA,iA,W[IA]);for(let XA=0;XA<kA.length;XA++){let fe=kA[XA];pA?tA&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA+1,0,0,gA,iA,fe.image[IA]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+IA,XA+1,sA,gA,iA,fe.image[IA])}}}M(f)&&f.mipmapsAutoUpdate===!0&&p(i.TEXTURE_CUBE_MAP),nA.__version=X.version,f.onUpdate&&f.onUpdate(f)}m.__version=f.version}function Be(m,f,Y,AA,X,nA){let QA=s.convert(Y.format,Y.colorSpace),Z=s.convert(Y.type),V=R(Y.internalFormat,QA,Z,Y.normalized,Y.colorSpace),BA=t.get(f),S=t.get(Y);if(S.__renderTarget=f,!BA.__hasExternalTextures){let W=Math.max(1,f.width>>nA),K=Math.max(1,f.height>>nA);X===i.TEXTURE_3D||X===i.TEXTURE_2D_ARRAY?e.texImage3D(X,nA,V,W,K,f.depth,0,QA,Z,null):e.texImage2D(X,nA,V,W,K,0,QA,Z,null)}e.bindFramebuffer(i.FRAMEBUFFER,m),rA(f)?g.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,AA,X,S.__webglTexture,0,ne(f)):(X===i.TEXTURE_2D||X>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&X<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,AA,X,S.__webglTexture,nA),e.bindFramebuffer(i.FRAMEBUFFER,null)}function It(m,f,Y){if(i.bindRenderbuffer(i.RENDERBUFFER,m),f.depthBuffer){let AA=f.depthTexture,X=AA&&AA.isDepthTexture?AA.type:null,nA=c(f.stencilBuffer,X),QA=f.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;rA(f)?g.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ne(f),nA,f.width,f.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,ne(f),nA,f.width,f.height):i.renderbufferStorage(i.RENDERBUFFER,nA,f.width,f.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,QA,i.RENDERBUFFER,m)}else{let AA=f.textures;for(let X=0;X<AA.length;X++){let nA=AA[X],QA=s.convert(nA.format,nA.colorSpace),Z=s.convert(nA.type),V=R(nA.internalFormat,QA,Z,nA.normalized,nA.colorSpace);rA(f)?g.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ne(f),V,f.width,f.height):Y?i.renderbufferStorageMultisample(i.RENDERBUFFER,ne(f),V,f.width,f.height):i.renderbufferStorage(i.RENDERBUFFER,V,f.width,f.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function le(m,f,Y){let AA=f.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,m),!(f.depthTexture&&f.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let X=t.get(f.depthTexture);X.__renderTarget=f;let nA=AA?f.depthTexture.image[0]:f.depthTexture.image;(!X.__webglTexture||nA.width!==f.width||nA.height!==f.height)&&(nA.width=f.width,nA.height=f.height,f.depthTexture.needsUpdate=!0),AA?cA(f.depthTexture,0):aA(f.depthTexture,0);let QA=X.__webglTexture,Z=ne(f),V=AA?i.TEXTURE_CUBE_MAP_POSITIVE_X+Y:i.TEXTURE_2D,BA=f.depthTexture.format===Ht?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(f.depthTexture.format===St)rA(f)?g.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,BA,V,QA,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,BA,V,QA,0);else if(f.depthTexture.format===Ht)rA(f)?g.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,BA,V,QA,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,BA,V,QA,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Oe(m){let f=t.get(m),Y=m.isWebGLCubeRenderTarget===!0;if(f.__boundDepthTexture!==m.depthTexture){let AA=m.depthTexture;if(f.__depthDisposeCallback&&f.__depthDisposeCallback(),AA){let X=()=>{delete f.__boundDepthTexture,delete f.__depthDisposeCallback,AA.removeEventListener("dispose",X)};AA.addEventListener("dispose",X),f.__depthDisposeCallback=X}f.__boundDepthTexture=AA}if(m.depthTexture&&!f.__autoAllocateDepthBuffer)if(Y)for(let AA=0;AA<6;AA++)le(f.__webglFramebuffer[AA],m,AA);else m.texture.mipmaps.length>0?le(f.__webglFramebuffer[0],m,0):le(f.__webglFramebuffer,m,0);else if(Y){f.__webglDepthbuffer=[];for(let AA=0;AA<6;AA++)if(e.bindFramebuffer(i.FRAMEBUFFER,f.__webglFramebuffer[AA]),f.__webglDepthbuffer[AA]===void 0)f.__webglDepthbuffer[AA]=i.createRenderbuffer(),It(f.__webglDepthbuffer[AA],m,!1);else{let X=m.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nA=f.__webglDepthbuffer[AA];i.bindRenderbuffer(i.RENDERBUFFER,nA),i.framebufferRenderbuffer(i.FRAMEBUFFER,X,i.RENDERBUFFER,nA)}}else if(m.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,f.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,f.__webglFramebuffer),f.__webglDepthbuffer===void 0)f.__webglDepthbuffer=i.createRenderbuffer(),It(f.__webglDepthbuffer,m,!1);else{let X=m.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nA=f.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,nA),i.framebufferRenderbuffer(i.FRAMEBUFFER,X,i.RENDERBUFFER,nA)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ze(m,f,Y){let AA=t.get(m);f!==void 0&&Be(AA.__webglFramebuffer,m,m.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),Y!==void 0&&Oe(m)}function Ve(m){let f=m.texture,Y=t.get(m),AA=t.get(f);m.addEventListener("dispose",k),x(m);let X=m.textures,nA=m.isWebGLCubeRenderTarget===!0,QA=X.length>1;if(QA||(AA.__webglTexture===void 0&&(AA.__webglTexture=i.createTexture()),AA.__version=f.version,B.memory.textures++),nA){Y.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(f.mipmaps.length>0){Y.__webglFramebuffer[Z]=[];for(let V=0;V<f.mipmaps.length;V++)Y.__webglFramebuffer[Z][V]=i.createFramebuffer()}else Y.__webglFramebuffer[Z]=i.createFramebuffer()}else{if(f.mipmaps.length>0){Y.__webglFramebuffer=[];for(let Z=0;Z<f.mipmaps.length;Z++)Y.__webglFramebuffer[Z]=i.createFramebuffer()}else Y.__webglFramebuffer=i.createFramebuffer();if(QA)for(let Z=0,V=X.length;Z<V;Z++){let BA=t.get(X[Z]);BA.__webglTexture===void 0&&(BA.__webglTexture=i.createTexture(),B.memory.textures++)}if(m.samples>0&&rA(m)===!1){Y.__webglMultisampledFramebuffer=i.createFramebuffer(),Y.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,Y.__webglMultisampledFramebuffer);for(let Z=0;Z<X.length;Z++){let V=X[Z];Y.__webglColorRenderbuffer[Z]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,Y.__webglColorRenderbuffer[Z]);let BA=s.convert(V.format,V.colorSpace),S=s.convert(V.type),W=R(V.internalFormat,BA,S,V.normalized,V.colorSpace,m.isXRRenderTarget===!0),K=ne(m);i.renderbufferStorageMultisample(i.RENDERBUFFER,K,W,m.width,m.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,Y.__webglColorRenderbuffer[Z])}i.bindRenderbuffer(i.RENDERBUFFER,null),m.depthBuffer&&(Y.__webglDepthRenderbuffer=i.createRenderbuffer(),It(Y.__webglDepthRenderbuffer,m,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(nA){e.bindTexture(i.TEXTURE_CUBE_MAP,AA.__webglTexture),WA(i.TEXTURE_CUBE_MAP,f);for(let Z=0;Z<6;Z++)if(f.mipmaps.length>0)for(let V=0;V<f.mipmaps.length;V++)Be(Y.__webglFramebuffer[Z][V],m,f,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,V);else Be(Y.__webglFramebuffer[Z],m,f,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);M(f)?p(i.TEXTURE_CUBE_MAP):f.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,f.mipmaps.length-1),e.unbindTexture()}else if(QA){for(let Z=0,V=X.length;Z<V;Z++){let BA=X[Z],S=t.get(BA),W=i.TEXTURE_2D;(m.isWebGL3DRenderTarget||m.isWebGLArrayRenderTarget)&&(W=m.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(W,S.__webglTexture),WA(W,BA),Be(Y.__webglFramebuffer,m,BA,i.COLOR_ATTACHMENT0+Z,W,0),M(BA)&&p(W)}e.unbindTexture()}else{let Z=i.TEXTURE_2D;if((m.isWebGL3DRenderTarget||m.isWebGLArrayRenderTarget)&&(Z=m.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(Z,AA.__webglTexture),WA(Z,f),f.mipmaps.length>0)for(let V=0;V<f.mipmaps.length;V++)Be(Y.__webglFramebuffer[V],m,f,i.COLOR_ATTACHMENT0,Z,V);else Be(Y.__webglFramebuffer,m,f,i.COLOR_ATTACHMENT0,Z,0);M(f)?p(Z):f.mipmaps.length>0&&i.texParameteri(Z,i.TEXTURE_MAX_LEVEL,f.mipmaps.length-1),e.unbindTexture()}m.depthBuffer&&Oe(m)}function H(m){let f=m.textures;for(let Y=0,AA=f.length;Y<AA;Y++){let X=f[Y];if(M(X)&&X.mipmapsAutoUpdate===!0){let nA=y(m),QA=t.get(X).__webglTexture;e.bindTexture(nA,QA),p(nA),e.unbindTexture()}}}let je=[];function ie(m){if(m.samples>0){if(rA(m)===!1){let f=m.textures,Y=m.width,AA=m.height,X=i.COLOR_BUFFER_BIT,nA=m.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,QA=t.get(m),Z=f.length>1;if(Z)for(let BA=0;BA<f.length;BA++)e.bindFramebuffer(i.FRAMEBUFFER,QA.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+BA,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,QA.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+BA,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,QA.__webglMultisampledFramebuffer),m.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,QA.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,QA.__webglFramebuffer);for(let BA=0;BA<f.length;BA++){if(m.resolveDepthBuffer&&(m.depthBuffer&&(X|=i.DEPTH_BUFFER_BIT),m.stencilBuffer&&m.resolveStencilBuffer&&(X|=i.STENCIL_BUFFER_BIT)),Z){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,QA.__webglColorRenderbuffer[BA]);let S=t.get(f[BA]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,S,0)}i.blitFramebuffer(0,0,Y,AA,0,0,Y,AA,X,i.NEAREST),E===!0&&(je.length=0,je.push(i.COLOR_ATTACHMENT0+BA),m.depthBuffer&&m.storeMultisampledDepthBuffer===!1&&je.push(nA),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,je))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Z)for(let BA=0;BA<f.length;BA++){e.bindFramebuffer(i.FRAMEBUFFER,QA.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+BA,i.RENDERBUFFER,QA.__webglColorRenderbuffer[BA]);let S=t.get(f[BA]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,QA.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+BA,i.TEXTURE_2D,S,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,QA.__webglMultisampledFramebuffer)}else if(m.depthBuffer&&m.storeMultisampledDepthBuffer===!1&&E){let f=m.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[f])}}}function ne(m){return Math.min(n.maxSamples,m.samples)}function rA(m){let f=t.get(m);return m.samples>0&&A.has("WEBGL_multisampled_render_to_texture")===!0&&f.__useRenderToTexture!==!1}function ae(m){let f=B.render.frame;o.get(m)!==f&&(o.set(m,f),m.update())}function MA(m,f){let Y=m.colorSpace,AA=m.format,X=m.type;return m.isCompressedTexture===!0||m.isVideoTexture===!0||Y!==Qn&&Y!==rt&&(_A.getTransfer(Y)===zA?(AA!==_e||X!==Ye)&&mA("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):FA("WebGLTextures: Unsupported texture color space:",Y)),f}function GA(m){return typeof HTMLImageElement<"u"&&m instanceof HTMLImageElement?(Q.width=m.naturalWidth||m.width,Q.height=m.naturalHeight||m.height):typeof VideoFrame<"u"&&m instanceof VideoFrame?(Q.width=m.displayWidth,Q.height=m.displayHeight):(Q.width=m.width,Q.height=m.height),Q}this.allocateTextureUnit=HA,this.resetTextureUnits=q,this.getTextureUnits=$,this.setTextureUnits=uA,this.setTexture2D=aA,this.setTexture2DArray=fA,this.setTexture3D=yA,this.setTextureCube=cA,this.rebindTextures=Ze,this.setupRenderTarget=Ve,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=Oe,this.setupFrameBufferTexture=Be,this.useMultisampledRTT=rA,this.dispose=v}function ph(i,A){function e(t,n=rt){let s,B=_A.getTransfer(n);if(t===Ye)return i.UNSIGNED_BYTE;if(t===Ts)return i.UNSIGNED_SHORT_4_4_4_4;if(t===vs)return i.UNSIGNED_SHORT_5_5_5_1;if(t===yg)return i.UNSIGNED_INT_5_9_9_9_REV;if(t===Mg)return i.UNSIGNED_INT_10F_11F_11F_REV;if(t===pg)return i.BYTE;if(t===Rg)return i.SHORT;if(t===Wi)return i.UNSIGNED_SHORT;if(t===Ps)return i.INT;if(t===Et)return i.UNSIGNED_INT;if(t===Qt)return i.FLOAT;if(t===ot)return i.HALF_FLOAT;if(t===mg)return i.ALPHA;if(t===Sg)return i.RGB;if(t===_e)return i.RGBA;if(t===St)return i.DEPTH_COMPONENT;if(t===Ht)return i.DEPTH_STENCIL;if(t===Lg)return i.RED;if(t===bs)return i.RED_INTEGER;if(t===qt)return i.RG;if(t===Js)return i.RG_INTEGER;if(t===_s)return i.RGBA_INTEGER;if(t===Mn||t===mn||t===Sn||t===Ln)if(B===zA)if(s=A.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(t===Mn)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(t===mn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(t===Sn)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(t===Ln)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=A.get("WEBGL_compressed_texture_s3tc"),s!==null){if(t===Mn)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(t===mn)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(t===Sn)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(t===Ln)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(t===Ks||t===Os||t===Zs||t===Vs)if(s=A.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(t===Ks)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(t===Os)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(t===Zs)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(t===Vs)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(t===js||t===zs||t===Ws||t===Xs||t===qs||t===Fn||t===$s)if(s=A.get("WEBGL_compressed_texture_etc"),s!==null){if(t===js||t===zs)return B===zA?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(t===Ws)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(t===Xs)return s.COMPRESSED_R11_EAC;if(t===qs)return s.COMPRESSED_SIGNED_R11_EAC;if(t===Fn)return s.COMPRESSED_RG11_EAC;if(t===$s)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(t===AB||t===eB||t===tB||t===iB||t===nB||t===sB||t===BB||t===gB||t===EB||t===QB||t===oB||t===rB||t===IB||t===CB)if(s=A.get("WEBGL_compressed_texture_astc"),s!==null){if(t===AB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(t===eB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(t===tB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(t===iB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(t===nB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(t===sB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(t===BB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(t===gB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(t===EB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(t===QB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(t===oB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(t===rB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(t===IB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(t===CB)return B===zA?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(t===aB||t===cB||t===hB)if(s=A.get("EXT_texture_compression_bptc"),s!==null){if(t===aB)return B===zA?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(t===cB)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(t===hB)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(t===lB||t===fB||t===Un||t===dB)if(s=A.get("EXT_texture_compression_rgtc"),s!==null){if(t===lB)return s.COMPRESSED_RED_RGTC1_EXT;if(t===fB)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(t===Un)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(t===dB)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return t===ci?i.UNSIGNED_INT_24_8:i[t]!==void 0?i[t]:null}return{convert:e}}function mh(i,A){function e(a,h){a.matrixAutoUpdate===!0&&a.updateMatrix(),h.value.copy(a.matrix)}function t(a,h){h.color.getRGB(a.fogColor.value,Pg(i)),h.isFog?(a.fogNear.value=h.near,a.fogFar.value=h.far):h.isFogExp2&&(a.fogDensity.value=h.density)}function n(a,h,u,M,p){h.isNodeMaterial?h.uniformsNeedUpdate=!1:h.isMeshBasicMaterial?s(a,h):h.isMeshLambertMaterial?(s(a,h),h.envMap&&(a.envMapIntensity.value=h.envMapIntensity)):h.isMeshToonMaterial?(s(a,h),C(a,h)):h.isMeshPhongMaterial?(s(a,h),o(a,h),h.envMap&&(a.envMapIntensity.value=h.envMapIntensity)):h.isMeshStandardMaterial?(s(a,h),r(a,h),h.isMeshPhysicalMaterial&&I(a,h,p)):h.isMeshMatcapMaterial?(s(a,h),l(a,h)):h.isMeshDepthMaterial?s(a,h):h.isMeshDistanceMaterial?(s(a,h),w(a,h)):h.isMeshNormalMaterial?s(a,h):h.isLineBasicMaterial?(B(a,h),h.isLineDashedMaterial&&g(a,h)):h.isPointsMaterial?E(a,h,u,M):h.isSpriteMaterial?Q(a,h):h.isShadowMaterial?(a.color.value.copy(h.color),a.opacity.value=h.opacity):h.isShaderMaterial&&(h.uniformsNeedUpdate=!1)}function s(a,h){a.opacity.value=h.opacity,h.color&&a.diffuse.value.copy(h.color),h.emissive&&a.emissive.value.copy(h.emissive).multiplyScalar(h.emissiveIntensity),h.map&&(a.map.value=h.map,e(h.map,a.mapTransform)),h.alphaMap&&(a.alphaMap.value=h.alphaMap,e(h.alphaMap,a.alphaMapTransform)),h.bumpMap&&(a.bumpMap.value=h.bumpMap,e(h.bumpMap,a.bumpMapTransform),a.bumpScale.value=h.bumpScale,h.side===Ne&&(a.bumpScale.value*=-1)),h.normalMap&&(a.normalMap.value=h.normalMap,e(h.normalMap,a.normalMapTransform),a.normalScale.value.copy(h.normalScale),h.side===Ne&&a.normalScale.value.negate()),h.displacementMap&&(a.displacementMap.value=h.displacementMap,e(h.displacementMap,a.displacementMapTransform),a.displacementScale.value=h.displacementScale,a.displacementBias.value=h.displacementBias),h.emissiveMap&&(a.emissiveMap.value=h.emissiveMap,e(h.emissiveMap,a.emissiveMapTransform)),h.specularMap&&(a.specularMap.value=h.specularMap,e(h.specularMap,a.specularMapTransform)),h.alphaTest>0&&(a.alphaTest.value=h.alphaTest);let u=A.get(h),M=u.envMap,p=u.envMapRotation;M&&(a.envMap.value=M,a.envMapRotation.value.setFromMatrix4(Mh.makeRotationFromEuler(p)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&a.envMapRotation.value.premultiply(Ro),a.reflectivity.value=h.reflectivity,a.ior.value=h.ior,a.refractionRatio.value=h.refractionRatio),h.lightMap&&(a.lightMap.value=h.lightMap,a.lightMapIntensity.value=h.lightMapIntensity,e(h.lightMap,a.lightMapTransform)),h.aoMap&&(a.aoMap.value=h.aoMap,a.aoMapIntensity.value=h.aoMapIntensity,e(h.aoMap,a.aoMapTransform))}function B(a,h){a.diffuse.value.copy(h.color),a.opacity.value=h.opacity,h.map&&(a.map.value=h.map,e(h.map,a.mapTransform))}function g(a,h){a.dashSize.value=h.dashSize,a.totalSize.value=h.dashSize+h.gapSize,a.scale.value=h.scale}function E(a,h,u,M){a.diffuse.value.copy(h.color),a.opacity.value=h.opacity,a.size.value=h.size*u,a.scale.value=M*.5,h.map&&(a.map.value=h.map,e(h.map,a.uvTransform)),h.alphaMap&&(a.alphaMap.value=h.alphaMap,e(h.alphaMap,a.alphaMapTransform)),h.alphaTest>0&&(a.alphaTest.value=h.alphaTest)}function Q(a,h){a.diffuse.value.copy(h.color),a.opacity.value=h.opacity,a.rotation.value=h.rotation,h.map&&(a.map.value=h.map,e(h.map,a.mapTransform)),h.alphaMap&&(a.alphaMap.value=h.alphaMap,e(h.alphaMap,a.alphaMapTransform)),h.alphaTest>0&&(a.alphaTest.value=h.alphaTest)}function o(a,h){a.specular.value.copy(h.specular),a.shininess.value=Math.max(h.shininess,1e-4)}function C(a,h){h.gradientMap&&(a.gradientMap.value=h.gradientMap)}function r(a,h){a.metalness.value=h.metalness,h.metalnessMap&&(a.metalnessMap.value=h.metalnessMap,e(h.metalnessMap,a.metalnessMapTransform)),a.roughness.value=h.roughness,h.roughnessMap&&(a.roughnessMap.value=h.roughnessMap,e(h.roughnessMap,a.roughnessMapTransform)),h.envMap&&(a.envMapIntensity.value=h.envMapIntensity)}function I(a,h,u){a.ior.value=h.ior,h.diffuseRoughness>0&&(a.diffuseRoughness.value=h.diffuseRoughness,h.diffuseRoughnessMap&&(a.diffuseRoughnessMap.value=h.diffuseRoughnessMap,e(h.diffuseRoughnessMap,a.diffuseRoughnessMapTransform))),h.sheen>0&&(a.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),a.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(a.sheenColorMap.value=h.sheenColorMap,e(h.sheenColorMap,a.sheenColorMapTransform)),h.sheenRoughnessMap&&(a.sheenRoughnessMap.value=h.sheenRoughnessMap,e(h.sheenRoughnessMap,a.sheenRoughnessMapTransform))),h.clearcoat>0&&(a.clearcoat.value=h.clearcoat,a.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(a.clearcoatMap.value=h.clearcoatMap,e(h.clearcoatMap,a.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(a.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,e(h.clearcoatRoughnessMap,a.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(a.clearcoatNormalMap.value=h.clearcoatNormalMap,e(h.clearcoatNormalMap,a.clearcoatNormalMapTransform),a.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===Ne&&a.clearcoatNormalScale.value.negate())),h.dispersion>0&&(a.dispersion.value=h.dispersion),h.retroreflectivity>0&&(a.retroreflectivity.value=h.retroreflectivity),h.iridescence>0&&(a.iridescence.value=h.iridescence,a.iridescenceIOR.value=h.iridescenceIOR,a.iridescenceThicknessMinimum.value=h.iridescenceThicknessMinimum,a.iridescenceThicknessMaximum.value=h.iridescenceThicknessMaximum,h.iridescenceMap&&(a.iridescenceMap.value=h.iridescenceMap,e(h.iridescenceMap,a.iridescenceMapTransform)),h.iridescenceThicknessMap&&(a.iridescenceThicknessMap.value=h.iridescenceThicknessMap,e(h.iridescenceThicknessMap,a.iridescenceThicknessMapTransform))),h.transmission>0&&(a.transmission.value=h.transmission,a.transmissionSamplerMap.value=u.texture,a.transmissionSamplerSize.value.set(u.width,u.height),h.transmissionMap&&(a.transmissionMap.value=h.transmissionMap,e(h.transmissionMap,a.transmissionMapTransform)),a.thickness.value=h.thickness,h.thicknessMap&&(a.thicknessMap.value=h.thicknessMap,e(h.thicknessMap,a.thicknessMapTransform)),a.attenuationDistance.value=h.attenuationDistance,a.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(a.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(a.anisotropyMap.value=h.anisotropyMap,e(h.anisotropyMap,a.anisotropyMapTransform))),a.specularIntensity.value=h.specularIntensity,a.specularColor.value.copy(h.specularColor),h.specularColorMap&&(a.specularColorMap.value=h.specularColorMap,e(h.specularColorMap,a.specularColorMapTransform)),h.specularIntensityMap&&(a.specularIntensityMap.value=h.specularIntensityMap,e(h.specularIntensityMap,a.specularIntensityMapTransform))}function l(a,h){h.matcap&&(a.matcap.value=h.matcap)}function w(a,h){let u=A.get(h).light;a.referencePosition.value.setFromMatrixPosition(u.matrixWorld),a.nearDistance.value=u.shadow.camera.near,a.farDistance.value=u.shadow.camera.far}return{refreshFogUniforms:t,refreshMaterialUniforms:n}}function Sh(i,A,e,t){let n={},s={};function B(u,M){let p=M.program;t.uniformBlockBinding(u,p,n[u.id])}function g(u,M){let p=n[u.id];p===void 0&&(l(u),p=E(u),n[u.id]=p,u.addEventListener("dispose",a));let y=M.program;t.updateUBOMapping(u,y);let R=A.render.frame;s[u.id]!==R&&(Q(u),s[u.id]=R)}function E(u){let M=i.createBuffer(),p=u.__size,y=u.usage;return i.bindBuffer(i.UNIFORM_BUFFER,M),i.bufferData(i.UNIFORM_BUFFER,p,y),i.bindBuffer(i.UNIFORM_BUFFER,null),M}function Q(u){let M=n[u.id],p=u.uniforms,y=u.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let R=0,c=p.length;R<c;R++){let D=p[R];if(Array.isArray(D))for(let x=0,L=D.length;x<L;x++)o(D[x],R,x,y);else o(D,R,0,y)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function o(u,M,p,y){if(r(u,M,p,y)===!0){let R=u.__offset,c=u.value;if(Array.isArray(c)){let D=0;for(let x=0;x<c.length;x++){let L=c[x],G=w(L,!0);C(L,u.__data,D),D+=G.storage/Float32Array.BYTES_PER_ELEMENT}}else C(c,u.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,R,u.__data)}}function C(u,M,p){typeof u=="number"||typeof u=="boolean"?M[p]=u:u.isMatrix3?(M[p]=u.elements[0],M[p+1]=u.elements[1],M[p+2]=u.elements[2],M[p+3]=0,M[p+4]=u.elements[3],M[p+5]=u.elements[4],M[p+6]=u.elements[5],M[p+7]=0,M[p+8]=u.elements[6],M[p+9]=u.elements[7],M[p+10]=u.elements[8],M[p+11]=0):ArrayBuffer.isView(u)?M.set(u.subarray(0,M.length-p),p):u.toArray(M,p)}function r(u,M,p,y){let R=u.value,c=M+"_"+p;if(Array.isArray(R)){y[c]===void 0&&(y[c]=[]);let D=y[c],x=!1;for(let L=0;L<R.length;L++)I(R[L],D,L)===!0&&(x=!0);return x}return I(R,y,c)}function I(u,M,p){if(M[p]===void 0)return typeof u=="number"||typeof u=="boolean"?M[p]=u:ArrayBuffer.isView(u)?M[p]=u.slice():M[p]=u.clone(),!0;{let y=M[p];if(typeof u=="number"||typeof u=="boolean"){if(y!==u)return M[p]=u,!0}else{if(ArrayBuffer.isView(u))return!0;if(y.equals(u)===!1)return y.copy(u),!0}}return!1}function l(u){let M=u.uniforms,p=0,y=16;for(let c=0,D=M.length;c<D;c++){let x=Array.isArray(M[c])?M[c]:[M[c]];for(let L=0,G=x.length;L<G;L++){let k=x[L],_=Array.isArray(k.value)?k.value:[k.value],F=Array.isArray(M[c])||Array.isArray(k.value),v=p;for(let b=0,eA=_.length;b<eA;b++){let O=_[b],q=w(O,F),$=p%y,uA=$%q.boundary,HA=$+uA;p+=uA,HA!==0&&y-HA<q.storage&&(p+=y-HA),b===0&&(v=p),p+=q.storage}let j=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new j((p-v)/Float32Array.BYTES_PER_ELEMENT),k.__offset=v}}let R=p%y;return R>0&&(p+=y-R),u.__size=p,u.__cache={},this}function w(u,M){let p={boundary:0,storage:0};return typeof u=="number"||typeof u=="boolean"?(p.boundary=4,p.storage=4):u.isVector2?(p.boundary=8,p.storage=8):u.isVector3||u.isColor?(p.boundary=16,p.storage=12):u.isVector4?(p.boundary=16,p.storage=16):u.isMatrix3?(p.boundary=16,p.storage=48):u.isMatrix4?(p.boundary=16,p.storage=64):u.isTexture?mA("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(u)?(p.boundary=16,p.storage=u.byteLength):mA("WebGLRenderer: Unsupported uniform value type.",u),M===!0&&(p.boundary=16,p.storage=Math.ceil(p.storage/16)*16),p}function a(u){let M=u.target;M.removeEventListener("dispose",a),i.deleteBuffer(n[M.id]),delete n[M.id],delete s[M.id]}function h(){for(let u in n)i.deleteBuffer(n[u]);n={},s={}}return{bind:B,update:g,dispose:h}}function Fh(){return ft===null&&(ft=new fs(Lh,16,16,qt,ot),ft.name="DFG_LUT",ft.minFilter=pe,ft.magFilter=pe,ft.wrapS=We,ft.wrapT=We,ft.generateMipmaps=!1,ft.needsUpdate=!0),ft}var Vr,jr,zr,Wr,Xr,qr,$r,AI,eI,tI,iI,nI,sI,BI,gI,EI,QI,oI,rI,II,CI,aI,cI,hI,lI,fI,dI,wI,uI,DI,pI,RI,yI,MI,mI,SI,LI,FI,UI,GI,HI,xI,NI,kI,YI,PI,TI,vI,bI,JI,_I,KI,OI,ZI,VI,jI,zI,WI,XI,qI,$I,AC,eC,tC,iC,nC,sC,BC,gC,EC,QC,oC,rC,IC,CC,aC,cC,hC,lC,fC,dC,wC,uC,DC,pC,RC,yC,MC,mC,SC,LC,FC,UC,GC,HC,xC,NC,kC,YC,PC,TC,vC,bC,JC,_C,KC,OC,ZC,VC,jC,zC,WC,XC,qC,$C,Aa,ea,ta,ia,na,sa,Ba,ga,Ea,Qa,oa,ra,Ia,Ca,aa,ca,ha,la,fa,da,wa,ua,Da,pa,Ra,ya,PA,CA,dt,uB,Ma,ao,Nn,ZQ,Ga,Ha,co,ho,xa,Na,ka,pB,Va,lo,fo,wo,uo,Do,po,WQ,XQ,qQ,$Q,Ao,Og,Zg,Vg,_g,qi,kc,Yc,io,bc,DB,Vc,zc,Xc,$c,eh,nh,zg,Wg,Ih,hh,lh,fh,dh,Io,Hn,Kg,Rh,yh,Xg,qg,Mh,Ro,Lh,ft,RB,mB=UB(()=>{Jg();Jg();Vr=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,jr=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,zr=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Wr=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Xr=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,qr=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$r=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,AI=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,eI=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,tI=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,iI=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,nI=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,sI=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,BI=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,gI=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,EI=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,QI=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,oI=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,rI=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,II=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,CI=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,aI=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,cI=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,hI=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,lI=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,fI=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,dI=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,wI=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,uI=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,DI="gl_FragColor = linearToOutputTexel( gl_FragColor );",pI=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,RI=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,yI=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,MI=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,mI=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,SI=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,LI=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,FI=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,UI=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,GI=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,HI=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,xI=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,NI=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,kI=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,YI=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,PI=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,TI=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,vI=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,bI=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,JI=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,_I=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,KI=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,OI=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,ZI=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,VI=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,jI=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,zI=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,WI=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,XI=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qI=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$I=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,AC=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,eC=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,tC=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,iC=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,nC=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,sC=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,BC=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,gC=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,EC=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,QC=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,oC=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,rC=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,IC=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,CC=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,aC=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,cC=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,hC=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,lC=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,fC=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,dC=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,wC=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,uC=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,DC=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,pC=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,RC=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,yC=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,MC=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,mC=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,SC=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,LC=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,FC=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,UC=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,GC=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,HC=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,xC=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,NC=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,kC=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,YC=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,PC=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,TC=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,vC=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,bC=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,JC=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_C=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,KC=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,OC=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ZC=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,VC=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,jC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,zC=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,WC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,XC=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qC=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,$C=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Aa=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ea=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,ta=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,ia=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,na=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sa=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ba=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,ga=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ea=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qa=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oa=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ra=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ia=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Ca=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,aa=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ca=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ha=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,la=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fa=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,da=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,wa=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ua=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Da=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,pa=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ra=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ya=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,PA={alphahash_fragment:Vr,alphahash_pars_fragment:jr,alphamap_fragment:zr,alphamap_pars_fragment:Wr,alphatest_fragment:Xr,alphatest_pars_fragment:qr,aomap_fragment:$r,aomap_pars_fragment:AI,batching_pars_vertex:eI,batching_vertex:tI,begin_vertex:iI,beginnormal_vertex:nI,bsdfs:sI,iridescence_fragment:BI,bumpmap_pars_fragment:gI,clipping_planes_fragment:EI,clipping_planes_pars_fragment:QI,clipping_planes_pars_vertex:oI,clipping_planes_vertex:rI,color_fragment:II,color_pars_fragment:CI,color_pars_vertex:aI,color_vertex:cI,common:hI,defaultnormal_vertex:lI,displacementmap_pars_vertex:fI,displacementmap_vertex:dI,emissivemap_fragment:wI,emissivemap_pars_fragment:uI,colorspace_fragment:DI,colorspace_pars_fragment:pI,envmap_fragment:RI,envmap_common_pars_fragment:yI,envmap_pars_fragment:MI,envmap_pars_vertex:mI,envmap_physical_pars_fragment:PI,envmap_vertex:SI,fog_vertex:LI,fog_pars_vertex:FI,fog_fragment:UI,fog_pars_fragment:GI,gradientmap_pars_fragment:HI,lightmap_pars_fragment:xI,lights_lambert_fragment:NI,lights_lambert_pars_fragment:kI,lights_pars_begin:YI,lights_toon_fragment:TI,lights_toon_pars_fragment:vI,lights_phong_fragment:bI,lights_phong_pars_fragment:JI,lights_physical_fragment:_I,lights_physical_pars_fragment:KI,lights_fragment_begin:OI,lights_fragment_maps:ZI,lights_fragment_end:VI,lightprobes_pars_fragment:jI,logdepthbuf_fragment:zI,logdepthbuf_pars_fragment:WI,logdepthbuf_pars_vertex:XI,logdepthbuf_vertex:qI,map_fragment:$I,map_pars_fragment:AC,map_particle_fragment:eC,map_particle_pars_fragment:tC,metalnessmap_fragment:iC,metalnessmap_pars_fragment:nC,morphinstance_vertex:sC,morphcolor_vertex:BC,morphnormal_vertex:gC,morphtarget_pars_vertex:EC,morphtarget_vertex:QC,normal_fragment_begin:oC,normal_fragment_maps:rC,normal_pars_fragment:IC,normal_pars_vertex:CC,normal_vertex:aC,normalmap_pars_fragment:cC,clearcoat_normal_fragment_begin:hC,clearcoat_normal_fragment_maps:lC,clearcoat_pars_fragment:fC,iridescence_pars_fragment:dC,opaque_fragment:wC,packing:uC,premultiplied_alpha_fragment:DC,project_vertex:pC,dithering_fragment:RC,dithering_pars_fragment:yC,roughnessmap_fragment:MC,roughnessmap_pars_fragment:mC,shadowmap_pars_fragment:SC,shadowmap_pars_vertex:LC,shadowmap_vertex:FC,shadowmask_pars_fragment:UC,skinbase_vertex:GC,skinning_pars_vertex:HC,skinning_vertex:xC,skinnormal_vertex:NC,specularmap_fragment:kC,specularmap_pars_fragment:YC,tonemapping_fragment:PC,tonemapping_pars_fragment:TC,transmission_fragment:vC,transmission_pars_fragment:bC,uv_pars_fragment:JC,uv_pars_vertex:_C,uv_vertex:KC,worldpos_vertex:OC,background_vert:ZC,background_frag:VC,backgroundCube_vert:jC,backgroundCube_frag:zC,cube_vert:WC,cube_frag:XC,depth_vert:qC,depth_frag:$C,distance_vert:Aa,distance_frag:ea,equirect_vert:ta,equirect_frag:ia,linedashed_vert:na,linedashed_frag:sa,meshbasic_vert:Ba,meshbasic_frag:ga,meshlambert_vert:Ea,meshlambert_frag:Qa,meshmatcap_vert:oa,meshmatcap_frag:ra,meshnormal_vert:Ia,meshnormal_frag:Ca,meshphong_vert:aa,meshphong_frag:ca,meshphysical_vert:ha,meshphysical_frag:la,meshtoon_vert:fa,meshtoon_frag:da,points_vert:wa,points_frag:ua,shadow_vert:Da,shadow_frag:pa,sprite_vert:Ra,sprite_frag:ya},CA={common:{diffuse:{value:new LA(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new UA},alphaMap:{value:null},alphaMapTransform:{value:new UA},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new UA}},envmap:{envMap:{value:null},envMapRotation:{value:new UA},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new UA}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new UA}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new UA},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new UA},normalScale:{value:new OA(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new UA},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new UA}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new UA}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new UA}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new LA(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new LA(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new UA},alphaTest:{value:0},uvTransform:{value:new UA}},sprite:{diffuse:{value:new LA(16777215)},opacity:{value:1},center:{value:new OA(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new UA},alphaMap:{value:null},alphaMapTransform:{value:new UA},alphaTest:{value:0}}},dt={basic:{uniforms:Ue([CA.common,CA.specularmap,CA.envmap,CA.aomap,CA.lightmap,CA.fog]),vertexShader:PA.meshbasic_vert,fragmentShader:PA.meshbasic_frag},lambert:{uniforms:Ue([CA.common,CA.specularmap,CA.envmap,CA.aomap,CA.lightmap,CA.emissivemap,CA.bumpmap,CA.normalmap,CA.displacementmap,CA.fog,CA.lights,{emissive:{value:new LA(0)},envMapIntensity:{value:1}}]),vertexShader:PA.meshlambert_vert,fragmentShader:PA.meshlambert_frag},phong:{uniforms:Ue([CA.common,CA.specularmap,CA.envmap,CA.aomap,CA.lightmap,CA.emissivemap,CA.bumpmap,CA.normalmap,CA.displacementmap,CA.fog,CA.lights,{emissive:{value:new LA(0)},specular:{value:new LA(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:PA.meshphong_vert,fragmentShader:PA.meshphong_frag},standard:{uniforms:Ue([CA.common,CA.envmap,CA.aomap,CA.lightmap,CA.emissivemap,CA.bumpmap,CA.normalmap,CA.displacementmap,CA.roughnessmap,CA.metalnessmap,CA.fog,CA.lights,{emissive:{value:new LA(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:PA.meshphysical_vert,fragmentShader:PA.meshphysical_frag},toon:{uniforms:Ue([CA.common,CA.aomap,CA.lightmap,CA.emissivemap,CA.bumpmap,CA.normalmap,CA.displacementmap,CA.gradientmap,CA.fog,CA.lights,{emissive:{value:new LA(0)}}]),vertexShader:PA.meshtoon_vert,fragmentShader:PA.meshtoon_frag},matcap:{uniforms:Ue([CA.common,CA.bumpmap,CA.normalmap,CA.displacementmap,CA.fog,{matcap:{value:null}}]),vertexShader:PA.meshmatcap_vert,fragmentShader:PA.meshmatcap_frag},points:{uniforms:Ue([CA.points,CA.fog]),vertexShader:PA.points_vert,fragmentShader:PA.points_frag},dashed:{uniforms:Ue([CA.common,CA.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:PA.linedashed_vert,fragmentShader:PA.linedashed_frag},depth:{uniforms:Ue([CA.common,CA.displacementmap]),vertexShader:PA.depth_vert,fragmentShader:PA.depth_frag},normal:{uniforms:Ue([CA.common,CA.bumpmap,CA.normalmap,CA.displacementmap,{opacity:{value:1}}]),vertexShader:PA.meshnormal_vert,fragmentShader:PA.meshnormal_frag},sprite:{uniforms:Ue([CA.sprite,CA.fog]),vertexShader:PA.sprite_vert,fragmentShader:PA.sprite_frag},background:{uniforms:{uvTransform:{value:new UA},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:PA.background_vert,fragmentShader:PA.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new UA}},vertexShader:PA.backgroundCube_vert,fragmentShader:PA.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:PA.cube_vert,fragmentShader:PA.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:PA.equirect_vert,fragmentShader:PA.equirect_frag},distance:{uniforms:Ue([CA.common,CA.displacementmap,{referencePosition:{value:new T},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:PA.distance_vert,fragmentShader:PA.distance_frag},shadow:{uniforms:Ue([CA.lights,CA.fog,{color:{value:new LA(0)},opacity:{value:1}}]),vertexShader:PA.shadow_vert,fragmentShader:PA.shadow_frag}};dt.physical={uniforms:Ue([dt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new UA},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new UA},clearcoatNormalScale:{value:new OA(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new UA},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new UA},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new UA},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new UA},sheen:{value:0},sheenColor:{value:new LA(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new UA},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new UA},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new UA},transmissionSamplerSize:{value:new OA},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new UA},attenuationDistance:{value:0},attenuationColor:{value:new LA(0)},specularColor:{value:new LA(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new UA},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new UA},anisotropyVector:{value:new OA},anisotropyMap:{value:null},anisotropyMapTransform:{value:new UA}}]),vertexShader:PA.meshphysical_vert,fragmentShader:PA.meshphysical_frag};uB={r:0,b:0,g:0},Ma=new $A,ao=new UA;ao.set(-1,0,0,0,1,0,0,0,1);Nn=class extends be{constructor(A=1,e={}){super(A,A,e),this.isWebGLCubeRenderTarget=!0;let t={width:A,height:A,depth:1},n=[t,t,t,t,t,t];this.texture=new hn(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(A,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let t={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new _i(5,5,5),s=new At({name:"CubemapFromEquirect",uniforms:hi(t.uniforms),vertexShader:t.vertexShader,fragmentShader:t.fragmentShader,side:Ne,blending:ri});s.uniforms.tEquirect.value=e;let B=new Fe(n,s),g=e.minFilter;return e.minFilter===gt&&(e.minFilter=pe),new Oi(1,10,this).update(A,B),e.minFilter=g,B.geometry.dispose(),B.material.dispose(),this}clear(A,e=!0,t=!0,n=!0){let s=A.getRenderTarget();for(let B=0;B<6;B++)A.setRenderTarget(this,B),A.clear(e,t,n);A.setRenderTarget(s)}},ZQ=256,Ga=3,Ha=20,co=256,ho=16,xa=3,Na=new T,ka=new LA,pB=class i{constructor(A){this._renderer=A,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Oi(1,10,null),this._boxMesh=new Fe(new _i(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(A,e=0,t=.1,n=100,s={}){let{size:B=256,position:g=Na}=s,E=this._renderer;this._setSize(B);let Q=this._allocateTarget(),o=this._getSourceTarget(!0);e>0&&(o.texture.mipmapsAutoUpdate=!1);let C=E.autoClear,r=E.autoClearColor,I=E.autoClearDepth,l=E.autoClearStencil,w=A.background;E.autoClear=!0,E.autoClearColor=!0,E.autoClearDepth=!0,E.autoClearStencil=!0,w===null&&(A.background=E.getClearColor(ka));let a=new Oi(t,n,o);return a.position.copy(g),a.update(E,A),E.autoClear=C,E.autoClearColor=r,E.autoClearDepth=I,E.autoClearStencil=l,A.background=w,e>0&&(o.texture.mipmapsAutoUpdate=!0,this._blur(Q,e)),this._applyPMREM(Q),Q}fromEquirectangular(A,e=null){return this._fromTexture(A,e)}fromCubemap(A,e=null){return this._fromTexture(A,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zQ(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=jQ(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(A,e){return e>0?1-Math.sqrt(1-A/e):0}_setSize(A){this._cubeSize=Math.max(ZQ,kg(A))}_fromTexture(A,e){A.mapping===Ci||A.mapping===ji?this._setSize(A.image.length===0?ZQ:A.image[0].width||A.image[0].image.width):this._setSize(A.image.width/4);let t=e||this._allocateTarget();return this._textureToCubemap(A),this._applyPMREM(t),t}_allocateTarget(){let A=this._cubeSize,e=VQ(A,!1,!1),t=Math.log2(A)-Ga;for(let n=0;n<=t;n++)e.texture.mipmaps.push({width:A>>n,height:A>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(A=!1){let e=this._cubeSize,t=this._sourceTarget;return(t===null||t.width!==e||A&&t.depthBuffer===!1)&&(t!==null&&t.dispose(),this._sourceTarget=VQ(e,!0,A)),this._sourceTarget}_compileMaterial(A){this._boxMesh.material=A,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(A,e,t){let n=this._boxMesh,s=this._cubeCamera;n.material=t,s.renderTarget=A,s.activeMipmapLevel=e;let B=A.width>>e;A.viewport.set(0,0,B,B),s.update(this._renderer,n),A.viewport.set(0,0,A.width,A.height)}_textureToCubemap(A){let e;A.mapping===Ci||A.mapping===ji?(this._cubemapMaterial===null&&(this._cubemapMaterial=zQ()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=A.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=jQ()),e=this._equirectMaterial),e.uniforms.envMap.value=A,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(A){this._ggxMaterial===null&&(this._ggxMaterial=Ya(),this._integrationMaterial=Pa());let e=this._cubeSize,t=A.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/ho);for(let B=0;B<=t;B++){let g=i.lodToRoughness(B,t);if(B>t-xa)s.roughness.value=g,this._renderCube(A,B,this._integrationMaterial);else{let E=g>0?Math.log2(e)+.5*Math.log2(6/(co*Math.pow(g,4)))+.5:0;n.roughness.value=g,n.lodBias.value=E,this._renderCube(A,B,this._ggxMaterial)}}}_blur(A,e){this._blurMaterial===null&&(this._blurMaterial=Ta());let t=this._blurMaterial,n=t.uniforms,s=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=s.texture,this._renderCube(A,0,t),n.envMap.value=A.texture,this._renderCube(s,0,t)}};Va={[cg]:"LINEAR_TONE_MAPPING",[hg]:"REINHARD_TONE_MAPPING",[lg]:"CINEON_TONE_MAPPING",[fg]:"ACES_FILMIC_TONE_MAPPING",[wg]:"AGX_TONE_MAPPING",[ug]:"NEUTRAL_TONE_MAPPING",[dg]:"CUSTOM_TONE_MAPPING"};lo=new xe,fo=new Gt(1,1),wo=new ln(1),uo=new In,Do=new hs,po=new hn,WQ=[],XQ=[],qQ=new Float32Array(16),$Q=new Float32Array(9),Ao=new Float32Array(4);Og=class{constructor(A,e,t){this.id=A,this.addr=t,this.cache=[],this.type=e.type,this.setValue=ac(e.type)}},Zg=class{constructor(A,e,t){this.id=A,this.addr=t,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=xc(e.type)}},Vg=class{constructor(A){this.id=A,this.seq=[],this.map={}}setValue(A,e,t){let n=this.seq;for(let s=0,B=n.length;s!==B;++s){let g=n[s];g.setValue(A,e[g.id],t)}}},_g=/(\w+)(\])?(\[|\.)?/g;qi=class{constructor(A,e){this.seq=[],this.map={};let t=A.getProgramParameter(e,A.ACTIVE_UNIFORMS);for(let B=0;B<t;++B){let g=A.getActiveUniform(e,B),E=A.getUniformLocation(e,g.name);Nc(g,E,this)}let n=[],s=[];for(let B of this.seq)B.type===A.SAMPLER_2D_SHADOW||B.type===A.SAMPLER_CUBE_SHADOW||B.type===A.SAMPLER_2D_ARRAY_SHADOW?n.push(B):s.push(B);n.length>0&&(this.seq=n.concat(s))}setValue(A,e,t,n){let s=this.map[e];s!==void 0&&s.setValue(A,t,n)}setOptional(A,e,t){let n=e[t];n!==void 0&&this.setValue(A,t,n)}static upload(A,e,t,n){for(let s=0,B=e.length;s!==B;++s){let g=e[s],E=t[g.id];E.needsUpdate!==!1&&g.setValue(A,E.value,n)}}static seqWithValue(A,e){let t=[];for(let n=0,s=A.length;n!==s;++n){let B=A[n];B.id in e&&t.push(B)}return t}};kc=37297,Yc=0;io=new UA;bc={[cg]:"Linear",[hg]:"Reinhard",[lg]:"Cineon",[fg]:"ACESFilmic",[wg]:"AgX",[ug]:"Neutral",[dg]:"Custom"};DB=new T;Vc=/^[ \t]*#include +<([\w\d./]+)>/gm;zc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;Xc={[oi]:"SHADOWMAP_TYPE_PCF",[Zi]:"SHADOWMAP_TYPE_VSM"};$c={[ji]:"ENVMAP_MODE_REFRACTION"};eh={[ag]:"ENVMAP_BLENDING_MULTIPLY",[yQ]:"ENVMAP_BLENDING_MIX",[MQ]:"ENVMAP_BLENDING_ADD"};nh=0,zg=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(A,e,t){let n=this._getShaderCacheForMaterial(A);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(t)===!1&&(n.add(t),t.usedTimes++),this}remove(A){let e=this.materialCache.get(A);for(let t of e)t.usedTimes--,t.usedTimes===0&&this.shaderCache.delete(t.code);return this.materialCache.delete(A),this}getVertexShaderStage(A){return this._getShaderStage(A.vertexShader)}getFragmentShaderStage(A){return this._getShaderStage(A.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(A){let e=this.materialCache,t=e.get(A);return t===void 0&&(t=new Set,e.set(A,t)),t}_getShaderStage(A){let e=this.shaderCache,t=e.get(A);return t===void 0&&(t=new Wg(A),e.set(A,t)),t}},Wg=class{constructor(A){this.id=nh++,this.code=A,this.usedTimes=0}};Ih=0;hh=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lh=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,fh=[new T(1,0,0),new T(-1,0,0),new T(0,1,0),new T(0,-1,0),new T(0,0,1),new T(0,0,-1)],dh=[new T(0,-1,0),new T(0,-1,0),new T(0,0,1),new T(0,0,-1),new T(0,-1,0),new T(0,-1,0)],Io=new $A,Hn=new T,Kg=new T;Rh=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,yh=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Xg=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(A,e){if(this.texture===null){let t=new fn(A.texture);(A.depthNear!==e.depthNear||A.depthFar!==e.depthFar)&&(this.depthNear=A.depthNear,this.depthFar=A.depthFar),this.texture=t}}getMesh(A){if(this.texture!==null&&this.mesh===null){let e=A.cameras[0].viewport,t=new At({vertexShader:Rh,fragmentShader:yh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Fe(new Vt(20,20),t)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},qg=class extends ct{constructor(A,e){super();let t=this,n=null,s=1,B=null,g="local-floor",E=1,Q=null,o=null,C=null,r=null,I=null,l=null,w=typeof XRWebGLBinding<"u",a=new Xg,h={},u=e.getContextAttributes(),M=null,p=null,y=[],R=[],c=new OA,D=null,x=null,L=new ve;L.viewport=new se;let G=new ve;G.viewport=new se;let k=[L,G],_=new xs,F=null,v=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(z){let aA=y[z];return aA===void 0&&(aA=new bi,y[z]=aA),aA.getTargetRaySpace()},this.getControllerGrip=function(z){let aA=y[z];return aA===void 0&&(aA=new bi,y[z]=aA),aA.getGripSpace()},this.getHand=function(z){let aA=y[z];return aA===void 0&&(aA=new bi,y[z]=aA),aA.getHandSpace()};function j(z){let aA=R.indexOf(z.inputSource);if(aA===-1)return;let fA=y[aA];fA!==void 0&&(fA.update(z.inputSource,z.frame,Q||B),fA.dispatchEvent({type:z.type,data:z.inputSource}))}function b(){n.removeEventListener("select",j),n.removeEventListener("selectstart",j),n.removeEventListener("selectend",j),n.removeEventListener("squeeze",j),n.removeEventListener("squeezestart",j),n.removeEventListener("squeezeend",j),n.removeEventListener("end",b),n.removeEventListener("inputsourceschange",eA);for(let z=0;z<y.length;z++){let aA=R[z];aA!==null&&(R[z]=null,y[z].disconnect(aA))}F=null,v=null,a.reset();for(let z in h)delete h[z];if(A.setRenderTarget(M),I=null,r=null,C=null,n=null,p=null,HA.stop(),t.isPresenting=!1,A.setPixelRatio(D),A.setSize(c.width,c.height,!1),x!==null){let z=x.camera;z.fov=x.fov,z.zoom=x.zoom,z.updateProjectionMatrix(),x=null}t.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(z){s=z,t.isPresenting===!0&&mA("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(z){g=z,t.isPresenting===!0&&mA("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return Q||B},this.setReferenceSpace=function(z){Q=z},this.getBaseLayer=function(){return r!==null?r:I},this.getBinding=function(){return C===null&&w&&(C=new XRWebGLBinding(n,e)),C},this.getFrame=function(){return l},this.getSession=function(){return n},this.setSession=async function(z){if(n=z,n!==null){if(M=A.getRenderTarget(),n.addEventListener("select",j),n.addEventListener("selectstart",j),n.addEventListener("selectend",j),n.addEventListener("squeeze",j),n.addEventListener("squeezestart",j),n.addEventListener("squeezeend",j),n.addEventListener("end",b),n.addEventListener("inputsourceschange",eA),u.xrCompatible!==!0&&await e.makeXRCompatible(),D=A.getPixelRatio(),A.getSize(c),w&&"createProjectionLayer"in XRWebGLBinding.prototype){let fA=null,yA=null,cA=null;u.depth&&(cA=u.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,fA=u.stencil?Ht:St,yA=u.stencil?ci:Et);let NA={colorFormat:e.RGBA8,depthFormat:cA,scaleFactor:s};C=this.getBinding(),r=C.createProjectionLayer(NA),n.updateRenderState({layers:[r]}),A.setPixelRatio(1),A.setSize(r.textureWidth,r.textureHeight,!1),p=new be(r.textureWidth,r.textureHeight,{format:_e,type:Ye,depthTexture:new Gt(r.textureWidth,r.textureHeight,yA,void 0,void 0,void 0,void 0,void 0,void 0,fA),stencilBuffer:u.stencil,colorSpace:A.outputColorSpace,samples:u.antialias?4:0,resolveDepthBuffer:r.ignoreDepthValues===!1,resolveStencilBuffer:r.ignoreDepthValues===!1,storeMultisampledDepthBuffer:r.ignoreDepthValues===!1,storeMultisampledStencilBuffer:r.ignoreDepthValues===!1})}else{let fA={antialias:u.antialias,alpha:!0,depth:u.depth,stencil:u.stencil,framebufferScaleFactor:s};I=new XRWebGLLayer(n,e,fA),n.updateRenderState({baseLayer:I}),A.setPixelRatio(1),A.setSize(I.framebufferWidth,I.framebufferHeight,!1),p=new be(I.framebufferWidth,I.framebufferHeight,{format:_e,type:Ye,colorSpace:A.outputColorSpace,stencilBuffer:u.stencil,resolveDepthBuffer:I.ignoreDepthValues===!1,resolveStencilBuffer:I.ignoreDepthValues===!1,storeMultisampledDepthBuffer:I.ignoreDepthValues===!1,storeMultisampledStencilBuffer:I.ignoreDepthValues===!1})}p.isXRRenderTarget=!0,this.setFoveation(E),Q=null,B=await n.requestReferenceSpace(g),HA.setContext(n),HA.start(),t.isPresenting=!0,t.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return a.getDepthTexture()};function eA(z){for(let aA=0;aA<z.removed.length;aA++){let fA=z.removed[aA],yA=R.indexOf(fA);yA>=0&&(R[yA]=null,y[yA].disconnect(fA))}for(let aA=0;aA<z.added.length;aA++){let fA=z.added[aA],yA=R.indexOf(fA);if(yA===-1){for(let NA=0;NA<y.length;NA++)if(NA>=R.length){R.push(fA),yA=NA;break}else if(R[NA]===null){R[NA]=fA,yA=NA;break}if(yA===-1)break}let cA=y[yA];cA&&cA.connect(fA)}}function O(z,aA){aA===null?z.matrixWorld.copy(z.matrix):z.matrixWorld.multiplyMatrices(aA.matrixWorld,z.matrix),z.matrixWorldInverse.copy(z.matrixWorld).invert()}this.updateCamera=function(z){if(n===null)return;let aA=z.near,fA=z.far;a.texture!==null&&(a.depthNear>0&&(aA=a.depthNear),a.depthFar>0&&(fA=a.depthFar)),_.near=G.near=L.near=aA,_.far=G.far=L.far=fA,(F!==_.near||v!==_.far)&&(n.updateRenderState({depthNear:_.near,depthFar:_.far}),F=_.near,v=_.far),_.layers.mask=z.layers.mask|6,L.layers.mask=_.layers.mask&-5,G.layers.mask=_.layers.mask&-3;let yA=z.parent,cA=_.cameras;O(_,yA);for(let NA=0;NA<cA.length;NA++)O(cA[NA],yA);_.projectionMatrix.copy(L.projectionMatrix),_.projectionMatrixInverse.copy(L.projectionMatrixInverse),x===null&&z.isPerspectiveCamera&&(x={camera:z,fov:z.fov,zoom:z.zoom}),q(z,_,yA)};function q(z,aA,fA){fA===null?z.matrix.copy(aA.matrixWorld):(z.matrix.copy(fA.matrixWorld),z.matrix.invert(),z.matrix.multiply(aA.matrixWorld)),z.matrix.decompose(z.position,z.quaternion,z.scale),z.updateMatrixWorld(!0),z.projectionMatrix.copy(aA.projectionMatrix),z.projectionMatrixInverse.copy(aA.projectionMatrixInverse),z.isPerspectiveCamera&&(z.fov=Pi*2*Math.atan(1/z.projectionMatrix.elements[5]),z.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(r===null&&I===null))return E},this.setFoveation=function(z){E=z,r!==null&&(r.fixedFoveation=z),I!==null&&I.fixedFoveation!==void 0&&(I.fixedFoveation=z)},this.hasDepthSensing=function(){return a.texture!==null},this.getDepthSensingMesh=function(){return a.getMesh(_)},this.getCameraTexture=function(z){return h[z]};let $=null;function uA(z,aA){if(o=aA.getViewerPose(Q||B),l=aA,o!==null){let fA=o.views;I!==null&&(A.setRenderTargetFramebuffer(p,I.framebuffer),A.setRenderTarget(p));let yA=!1;fA.length!==_.cameras.length&&(_.cameras.length=0,yA=!0);for(let SA=0;SA<fA.length;SA++){let WA=fA[SA],Ae=null;if(I!==null)Ae=I.getViewport(WA);else{let ue=C.getViewSubImage(r,WA);Ae=ue.viewport,SA===0&&(A.setRenderTargetTextures(p,ue.colorTexture,ue.depthStencilTexture),A.setRenderTarget(p))}let vA=k[SA];vA===void 0&&(vA=new ve,vA.layers.enable(SA),vA.viewport=new se,k[SA]=vA),vA.matrix.fromArray(WA.transform.matrix),vA.matrix.decompose(vA.position,vA.quaternion,vA.scale),vA.projectionMatrix.fromArray(WA.projectionMatrix),vA.projectionMatrixInverse.copy(vA.projectionMatrix).invert(),vA.viewport.set(Ae.x,Ae.y,Ae.width,Ae.height),SA===0&&(_.matrix.copy(vA.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),yA===!0&&_.cameras.push(vA)}let cA=n.enabledFeatures;if(cA&&cA.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&w){C=t.getBinding();let SA=C.getDepthInformation(fA[0]);SA&&SA.isValid&&SA.texture&&a.init(SA,n.renderState)}if(cA&&cA.includes("camera-access")&&w){A.state.unbindTexture(),C=t.getBinding();for(let SA=0;SA<fA.length;SA++){let WA=fA[SA].camera;if(WA){let Ae=h[WA];Ae||(Ae=new fn,h[WA]=Ae);let vA=C.getCameraImage(WA);Ae.sourceTexture=vA}}}}for(let fA=0;fA<y.length;fA++){let yA=R[fA],cA=y[fA];yA!==null&&cA!==void 0&&cA.update(yA,aA,Q||B)}$&&$(z,aA),aA.detectedPlanes&&t.dispatchEvent({type:"planesdetected",data:aA}),l=null}let HA=new Co;HA.setAnimationLoop(uA),this.setAnimationLoop=function(z){$=z},this.dispose=function(){}}},Mh=new $A,Ro=new UA;Ro.set(-1,0,0,0,1,0,0,0,1);Lh=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ft=null;RB=class{constructor(A={}){let{canvas:e=kQ(),context:t=null,depth:n=!0,stencil:s=!1,alpha:B=!1,antialias:g=!1,premultipliedAlpha:E=!0,preserveDrawingBuffer:Q=!1,powerPreference:o="default",failIfMajorPerformanceCaveat:C=!1,reversedDepthBuffer:r=!1,outputBufferType:I=Ye}=A;this.isWebGLRenderer=!0;let l;if(t!==null){if(typeof WebGLRenderingContext<"u"&&t instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");l=t.getContextAttributes().alpha}else l=B;let w=I,a=new Set([_s,Js,bs]),h=new Set([Ye,Et,Wi,ci,Ts,vs]),u=new Uint32Array(4),M=new Int32Array(4),p={textures:[],min:[],max:[],resolution:[]},y=null,R=null,c=[],D=[],x=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=lt,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let L=this,G=!1,k=null,_=null,F=null,v=null;this._outputColorSpace=He;let j=0,b=0,eA=null,O=-1,q=null,$=new se,uA=new se,HA=null,z=new LA(0),aA=0,fA=e.width,yA=e.height,cA=1,NA=null,Qe=null,SA=new se(0,0,fA,yA),WA=new se(0,0,fA,yA),Ae=!1,vA=new Ot,ue=new ds,Ce=!1,ke=!1,Be=new $A,It=new T,le=new se,Oe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ze=!1;function Ve(){return eA===null?cA:1}let H=t;function je(d,U){return e.getContext(d,U)}let ie,ne,rA,ae,MA,GA,m,f,Y,AA,X,nA,QA,Z,V,BA,S,W,K,gA,iA,sA,pA;try{let d={alpha:!0,depth:n,stencil:s,antialias:g,premultipliedAlpha:E,preserveDrawingBuffer:Q,powerPreference:o,failIfMajorPerformanceCaveat:C};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",RA,!1),e.addEventListener("webglcontextrestored",kA,!1),e.addEventListener("webglcontextcreationerror",IA,!1),H===null){let U="webgl2";if(H=je(U,d),H===null)throw je(U)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}YA()}catch(d){throw e.removeEventListener("webglcontextlost",RA,!1),e.removeEventListener("webglcontextrestored",kA,!1),e.removeEventListener("webglcontextcreationerror",IA,!1),FA("WebGLRenderer: "+d.message),d}function YA(){ie=new ba(H),ie.init(),iA=new ph(H,ie),ne=new Fa(H,ie,A,iA),rA=new uh(H,ie),ne.reversedDepthBuffer&&r&&rA.buffers.depth.setReversed(!0),_=H.createFramebuffer(),F=H.createFramebuffer(),v=H.createFramebuffer(),ae=new Ka(H),MA=new gh,GA=new Dh(H,ie,rA,MA,ne,iA,ae),m=new va(L),f=new Zr(H),sA=new Sa(H,f),Y=new Ja(H,f,ae,sA),AA=new Za(H,Y,f,sA,ae),W=new Oa(H,ne,GA),V=new Ua(MA),X=new Bh(L,m,ie,ne,sA,V),nA=new mh(L,MA),QA=new Qh,Z=new ch(ie),S=new ma(L,m,rA,AA,l,E),BA=new wh(L,AA,ne),pA=new Sh(H,ae,ne,rA),K=new La(H,ie,ae),gA=new _a(H,ie,ae),ae.programs=X.programs,L.capabilities=ne,L.extensions=ie,L.properties=MA,L.renderLists=QA,L.shadowMap=BA,L.state=rA,L.info=ae}w!==Ye&&(x=new ja(w,e.width,e.height,g,n,s));let tA=new qg(L,H);this.xr=tA,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let d=ie.get("WEBGL_lose_context");d&&d.loseContext()},this.forceContextRestore=function(){let d=ie.get("WEBGL_lose_context");d&&d.restoreContext()},this.getPixelRatio=function(){return cA},this.setPixelRatio=function(d){d!==void 0&&(cA=d,this.setSize(fA,yA,!1))},this.getSize=function(d){return d.set(fA,yA)},this.setSize=function(d,U,J=!0){if(tA.isPresenting){mA("WebGLRenderer: Can't change size while VR device is presenting.");return}fA=d,yA=U,e.width=Math.floor(d*cA),e.height=Math.floor(U*cA),J===!0&&(e.style.width=d+"px",e.style.height=U+"px"),x!==null&&x.setSize(e.width,e.height),this.setViewport(0,0,d,U)},this.getDrawingBufferSize=function(d){return d.set(fA*cA,yA*cA).floor()},this.setDrawingBufferSize=function(d,U,J){fA=d,yA=U,cA=J,e.width=Math.floor(d*J),e.height=Math.floor(U*J),this.setViewport(0,0,d,U)},this.setEffects=function(d){if(w===Ye){FA("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(d){for(let U=0;U<d.length;U++)if(d[U].isOutputPass===!0){mA("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}x.setEffects(d||[])},this.getCurrentViewport=function(d){return d.copy($)},this.getViewport=function(d){return d.copy(SA)},this.setViewport=function(d,U,J,N){d.isVector4?SA.set(d.x,d.y,d.z,d.w):SA.set(d,U,J,N),rA.viewport($.copy(SA).multiplyScalar(Ve()).round())},this.getScissor=function(d){return d.copy(WA)},this.setScissor=function(d,U,J,N){d.isVector4?WA.set(d.x,d.y,d.z,d.w):WA.set(d,U,J,N),rA.scissor(uA.copy(WA).multiplyScalar(Ve()).round())},this.getScissorTest=function(){return Ae},this.setScissorTest=function(d){rA.setScissorTest(Ae=d)},this.setOpaqueSort=function(d){NA=d},this.setTransparentSort=function(d){Qe=d},this.getClearColor=function(d){return d.copy(S.getClearColor())},this.setClearColor=function(){S.setClearColor(...arguments)},this.getClearAlpha=function(){return S.getClearAlpha()},this.setClearAlpha=function(){S.setClearAlpha(...arguments)},this.clear=function(d=!0,U=!0,J=!0){let N=0;if(d){let P=!1;if(eA!==null){let oA=eA.texture.format;P=a.has(oA)}if(P){let oA=eA.texture.type,lA=h.has(oA),EA=S.getClearColor(),hA=S.getClearAlpha(),DA=EA.r,xA=EA.g,bA=EA.b;lA?(u[0]=DA,u[1]=xA,u[2]=bA,u[3]=hA,H.clearBufferuiv(H.COLOR,0,u)):(M[0]=DA,M[1]=xA,M[2]=bA,M[3]=hA,H.clearBufferiv(H.COLOR,0,M))}else N|=H.COLOR_BUFFER_BIT}U&&(N|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),J&&(N|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N!==0&&H.clear(N)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(d){d.setRenderer(this),k=d},this.dispose=function(){e.removeEventListener("webglcontextlost",RA,!1),e.removeEventListener("webglcontextrestored",kA,!1),e.removeEventListener("webglcontextcreationerror",IA,!1),S.dispose(),QA.dispose(),Z.dispose(),GA.dispose(),MA.dispose(),m.dispose(),AA.dispose(),Y.dispose(),sA.dispose(),pA.dispose(),X.dispose(),tA.dispose(),tA.removeEventListener("sessionstart",wE),tA.removeEventListener("sessionend",uE),Ai.stop()};function RA(d){d.preventDefault(),xg("WebGLRenderer: Context Lost."),G=!0}function kA(){xg("WebGLRenderer: Context Restored."),G=!1;let d=ae.autoReset,U=BA.enabled,J=BA.autoUpdate,N=BA.needsUpdate,P=BA.type;YA(),ae.autoReset=d,BA.enabled=U,BA.autoUpdate=J,BA.needsUpdate=N,BA.type=P}function IA(d){FA("WebGLRenderer: A WebGL context could not be created. Reason: ",d.statusMessage)}function XA(d){let U=d.target;U.removeEventListener("dispose",XA),fe(U)}function fe(d){Nt(d),MA.remove(d)}function Nt(d){let U=MA.get(d).programs;U!==void 0&&(U.forEach(function(J){X.releaseProgram(J)}),d.isShaderMaterial&&X.releaseShaderCache(d))}this.renderBufferDirect=function(d,U,J,N,P,oA){U===null&&(U=Oe);let lA=P.isMesh&&P.matrixWorld.determinantAffine()<0,EA=vo(d,U,J,N,P);rA.setMaterial(N,lA);let hA=J.index,DA=1;if(N.wireframe===!0){if(hA=Y.getWireframeAttribute(J),hA===void 0)return;DA=2}let xA=J.drawRange,bA=J.attributes.position,dA=xA.start*DA,JA=(xA.start+xA.count)*DA;oA!==null&&(dA=Math.max(dA,oA.start*DA),JA=Math.min(JA,(oA.start+oA.count)*DA)),hA!==null?(dA=Math.max(dA,0),JA=Math.min(JA,hA.count)):bA!=null&&(dA=Math.max(dA,0),JA=Math.min(JA,bA.count));let oe=JA-dA;if(oe<0||oe===1/0)return;sA.setup(P,N,EA,J,hA);let te,ee=K;if(hA!==null&&(te=f.get(hA),ee=gA,ee.setIndex(te)),P.isMesh)N.wireframe===!0?(rA.setLineWidth(N.wireframeLinewidth*Ve()),ee.setMode(H.LINES)):ee.setMode(H.TRIANGLES);else if(P.isLine){let ye=N.linewidth;ye===void 0&&(ye=1),rA.setLineWidth(ye*Ve()),P.isLineSegments?ee.setMode(H.LINES):P.isLineLoop?ee.setMode(H.LINE_LOOP):ee.setMode(H.LINE_STRIP)}else P.isPoints?ee.setMode(H.POINTS):P.isSprite&&ee.setMode(H.TRIANGLES);if(P.isBatchedMesh)if(ie.get("WEBGL_multi_draw"))ee.renderMultiDraw(P._multiDrawStarts,P._multiDrawCounts,P._multiDrawCount);else{let ye=P._multiDrawStarts,wA=P._multiDrawCounts,Ge=P._multiDrawCount,VA=hA?f.get(hA).bytesPerElement:1,ei=MA.get(N).currentProgram.getUniforms();for(let Me=0;Me<Ge;Me++)ei.setValue(H,"_gl_DrawID",Me),ee.render(ye[Me]/VA,wA[Me])}else if(P.isInstancedMesh)ee.renderInstances(dA,oe,P.count);else if(J.isInstancedBufferGeometry){let ye=J._maxInstanceCount!==void 0?J._maxInstanceCount:1/0,wA=Math.min(J.instanceCount,ye);ee.renderInstances(dA,oe,wA)}else ee.render(dA,oe)};function dE(d,U,J,N){k!==null&&d.isNodeMaterial&&k.setObject(N,d),Ce===!0&&V.setState(d,J,!1),d.transparent===!0&&d.side===et&&d.forceSinglePass===!1?(d.side=Ne,d.needsUpdate=!0,An(d,U,N),d.side=Xt,d.needsUpdate=!0,An(d,U,N),d.side=et):An(d,U,N)}this.compile=function(d,U,J=null){J===null&&(J=d),k!==null&&k.renderStart(d,U,J),R=Z.get(J),R.init(U),D.push(R),J.traverseVisible(function(P){P.isLight&&P.layers.test(U.layers)&&(R.pushLight(P),P.castShadow&&R.pushShadow(P))}),d!==J&&d.traverseVisible(function(P){P.isLight&&P.layers.test(U.layers)&&(R.pushLight(P),P.castShadow&&R.pushShadow(P))}),R.setupLights(),k!==null&&k.updateLights(R.state.lightsArray),ke=this.localClippingEnabled,Ce=V.init(this.clippingPlanes,ke),Ce===!0&&V.setGlobalState(this.clippingPlanes,U),k!==null&&BA.render(R.state.shadowsArray,J,U);let N=new Set;return d.traverse(function(P){if(!(P.isMesh||P.isPoints||P.isLine||P.isSprite))return;let oA=P.material;if(oA)if(Array.isArray(oA))for(let lA=0;lA<oA.length;lA++){let EA=oA[lA];dE(EA,J,U,P),N.add(EA)}else dE(oA,J,U,P),N.add(oA)}),R=D.pop(),k!==null&&k.renderEnd(),N},this.compileAsync=function(d,U,J=null){let N=this.compile(d,U,J);return new Promise(P=>{function oA(){if(N.forEach(function(lA){let hA=MA.get(lA).currentProgram;(hA===void 0||hA.isReady())&&N.delete(lA)}),N.size===0){P(d);return}setTimeout(oA,10)}ie.get("KHR_parallel_shader_compile")!==null?oA():setTimeout(oA,10)})};let LB=null;function Po(d){LB&&LB(d)}function wE(){Ai.stop()}function uE(){Ai.start()}let Ai=new Co;Ai.setAnimationLoop(Po),typeof self<"u"&&Ai.setContext(self),this.setAnimationLoop=function(d){LB=d,tA.setAnimationLoop(d),d===null?Ai.stop():Ai.start()},tA.addEventListener("sessionstart",wE),tA.addEventListener("sessionend",uE),this.render=function(d,U){if(U!==void 0&&U.isCamera!==!0){FA("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(G===!0)return;k!==null&&k.renderStart(d,U);let J=tA.enabled===!0&&tA.isPresenting===!0,N=x!==null&&(eA===null||J)&&x.begin(L,eA);if(d.matrixWorldAutoUpdate===!0&&d.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),tA.enabled===!0&&tA.isPresenting===!0&&(x===null||x.isCompositing()===!1)&&(tA.cameraAutoUpdate===!0&&tA.updateCamera(U),U=tA.getCamera()),d.isScene===!0&&d.onBeforeRender(L,d,U,eA),R=Z.get(d,D.length),R.init(U),R.state.textureUnits=GA.getTextureUnits(),D.push(R),Be.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),U.isArrayCamera?ue.setFromArrayCamera(U):vA.setFromProjectionMatrix(Be,Xe,U.reversedDepth),ke=this.localClippingEnabled,Ce=V.init(this.clippingPlanes,ke),y=QA.get(d,c.length),y.init(),c.push(y),this.info.render.frame++,tA.enabled===!0&&tA.isPresenting===!0){let lA=L.xr.getDepthSensingMesh();lA!==null&&FB(lA,U,-1/0,L.sortObjects)}FB(d,U,0,L.sortObjects),y.finish(),k!==null&&k.updateLights(R.state.lightsArray),L.sortObjects===!0&&y.sort(NA,Qe),Ze=tA.enabled===!1||tA.isPresenting===!1||tA.hasDepthSensing()===!1,Ze&&S.addToRenderList(y,d),this.info.autoReset===!0&&this.info.reset(),Ce===!0&&V.beginShadows();let P=R.state.shadowsArray;if(BA.render(P,d,U),Ce===!0&&V.endShadows(),(N&&x.hasRenderPass())===!1){let lA=y.opaque,EA=y.transmissive;if(R.setupLights(),U.isArrayCamera){let hA=U.cameras;if(EA.length>0)for(let DA=0,xA=hA.length;DA<xA;DA++){let bA=hA[DA];pE(lA,EA,d,bA)}Ze&&S.render(d);for(let DA=0,xA=hA.length;DA<xA;DA++){let bA=hA[DA];DE(y,d,bA,bA.viewport)}}else EA.length>0&&pE(lA,EA,d,U),Ze&&S.render(d),DE(y,d,U)}eA!==null&&b===0&&(GA.updateMultisampleRenderTarget(eA),GA.updateRenderTargetMipmap(eA)),N&&x.end(L),d.isScene===!0&&d.onAfterRender(L,d,U),sA.resetDefaultState(),O=-1,q=null,D.pop(),D.length>0?(R=D[D.length-1],GA.setTextureUnits(R.state.textureUnits),Ce===!0&&V.setGlobalState(L.clippingPlanes,R.state.camera)):R=null,c.pop(),c.length>0?y=c[c.length-1]:y=null,k!==null&&k.renderEnd()};function FB(d,U,J,N){if(d.visible===!1)return;if(d.layers.test(U.layers)){if(d.isGroup)J=d.renderOrder;else if(d.isLOD)d.autoUpdate===!0&&d.update(U);else if(d.isLight)R.pushLight(d),d.castShadow&&R.pushShadow(d);else if(d.isSprite){let lA=U.isArrayCamera?ue:vA;if(!d.frustumCulled||d.intersectsFrustum(lA)){N&&le.setFromMatrixPosition(d.matrixWorld).applyMatrix4(Be);let EA=AA.update(d),hA=d.material;hA.visible&&y.push(d,EA,hA,J,le.z,null,U)}}else if(d.isMesh||d.isLine||d.isPoints){let lA=U.isArrayCamera?ue:vA;if(!d.frustumCulled||d.intersectsFrustum(lA)){let EA=AA.update(d),hA=d.material;if(N&&(d.boundingSphere!==void 0?(d.boundingSphere===null&&d.computeBoundingSphere(),le.copy(d.boundingSphere.center)):(EA.boundingSphere===null&&EA.computeBoundingSphere(),le.copy(EA.boundingSphere.center)),le.applyMatrix4(d.matrixWorld).applyMatrix4(Be)),Array.isArray(hA)){let DA=EA.groups;for(let xA=0,bA=DA.length;xA<bA;xA++){let dA=DA[xA],JA=hA[dA.materialIndex];JA&&JA.visible&&y.push(d,EA,JA,J,le.z,dA,U)}}else hA.visible&&y.push(d,EA,hA,J,le.z,null,U)}}}let oA=d.children;for(let lA=0,EA=oA.length;lA<EA;lA++)FB(oA[lA],U,J,N)}function DE(d,U,J,N){let{opaque:P,transmissive:oA,transparent:lA}=d;R.setupLightsView(J),Ce===!0&&V.setGlobalState(L.clippingPlanes,J),N&&rA.viewport($.copy(N)),P.length>0&&Yn(P,U,J),oA.length>0&&Yn(oA,U,J),lA.length>0&&Yn(lA,U,J),rA.buffers.depth.setTest(!0),rA.buffers.depth.setMask(!0),rA.buffers.color.setMask(!0),rA.setPolygonOffset(!1)}function pE(d,U,J,N){if((J.isScene===!0?J.overrideMaterial:null)!==null)return;if(R.state.transmissionRenderTarget[N.id]===void 0){let dA=ie.has("EXT_color_buffer_half_float")||ie.has("EXT_color_buffer_float");R.state.transmissionRenderTarget[N.id]=new be(1,1,{generateMipmaps:!0,type:dA?ot:Ye,minFilter:gt,samples:Math.max(4,ne.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:_A.workingColorSpace})}let oA=R.state.transmissionRenderTarget[N.id],lA=N.viewport||$;oA.setSize(lA.z*L.transmissionResolutionScale,lA.w*L.transmissionResolutionScale);let EA=L.getRenderTarget(),hA=L.getActiveCubeFace(),DA=L.getActiveMipmapLevel();L.setRenderTarget(oA),L.getClearColor(z),aA=L.getClearAlpha(),aA<1&&L.setClearColor(16777215,.5),L.clear(),Ze&&S.render(J);let xA=L.toneMapping;L.toneMapping=lt;let bA=N.viewport;if(N.viewport!==void 0&&(N.viewport=void 0),R.setupLightsView(N),Ce===!0&&V.setGlobalState(L.clippingPlanes,N),Yn(d,J,N),GA.updateMultisampleRenderTarget(oA),GA.updateRenderTargetMipmap(oA),ie.has("WEBGL_multisampled_render_to_texture")===!1){let dA=!1;for(let JA=0,oe=U.length;JA<oe;JA++){let te=U[JA],{object:ee,geometry:ye,material:wA,group:Ge}=te;if(wA.side===et&&ee.layers.test(N.layers)){let VA=wA.side;wA.side=Ne,wA.needsUpdate=!0,RE(ee,J,N,ye,wA,Ge),wA.side=VA,wA.needsUpdate=!0,dA=!0}}dA===!0&&(GA.updateMultisampleRenderTarget(oA),GA.updateRenderTargetMipmap(oA))}L.setRenderTarget(EA,hA,DA),L.setClearColor(z,aA),bA!==void 0&&(N.viewport=bA),L.toneMapping=xA}function Yn(d,U,J){let N=U.isScene===!0?U.overrideMaterial:null;for(let P=0,oA=d.length;P<oA;P++){let lA=d[P],{object:EA,geometry:hA,group:DA}=lA,xA=lA.material;xA.allowOverride===!0&&N!==null&&(xA=N),EA.layers.test(J.layers)&&RE(EA,U,J,hA,xA,DA)}}function RE(d,U,J,N,P,oA){k!==null&&P.isNodeMaterial&&k.setObject(d,P),d.onBeforeRender(L,U,J,N,P,oA),d.modelViewMatrix.multiplyMatrices(J.matrixWorldInverse,d.matrixWorld),d.normalMatrix.getNormalMatrix(d.modelViewMatrix),P.onBeforeRender(L,U,J,N,d,oA),P.transparent===!0&&P.side===et&&P.forceSinglePass===!1?(P.side=Ne,P.needsUpdate=!0,L.renderBufferDirect(J,U,N,P,d,oA),P.side=Xt,P.needsUpdate=!0,L.renderBufferDirect(J,U,N,P,d,oA),P.side=et):L.renderBufferDirect(J,U,N,P,d,oA),d.onAfterRender(L,U,J,N,P,oA)}function yE(d){let U=0;for(let J of d)J.texture!==null&&U++;return U}function An(d,U,J){U.isScene!==!0&&(U=Oe);let N=MA.get(d),P=R.state.lights,oA=R.state.shadowsArray,lA=P.state.version,EA=X.getParameters(d,P.state,oA,U,J,R.state.lightProbeGridArray),hA=X.getProgramCacheKey(EA),DA=N.programs;N.environment=d.isMeshStandardMaterial||d.isMeshLambertMaterial||d.isMeshPhongMaterial?U.environment:null,N.fog=U.fog;let xA=d.isMeshStandardMaterial||d.isMeshLambertMaterial&&!d.envMap||d.isMeshPhongMaterial&&!d.envMap;N.envMap=m.get(d.envMap||N.environment,xA),N.envMapRotation=N.environment!==null&&d.envMap===null?U.environmentRotation:d.envMapRotation,DA===void 0&&(d.addEventListener("dispose",XA),DA=new Map,N.programs=DA,N.programVariants=new Map);let bA=DA.get(hA);if(bA!==void 0){if(N.currentProgram===bA&&N.lightsStateVersion===lA)return mE(d,EA),bA}else EA.uniforms=X.getUniforms(d),k!==null&&d.isNodeMaterial&&k.build(d,J,EA),d.onBeforeCompile(EA,L),bA=X.acquireProgram(EA,hA),DA.set(hA,bA),N.uniforms=EA.uniforms;let dA=N.uniforms;return(!d.isShaderMaterial&&!d.isRawShaderMaterial||d.clipping===!0)&&(dA.clippingPlanes=V.uniform),mE(d,EA),N.needsLights=Jo(d),N.lightsStateVersion=lA,N.needsLights&&(dA.ambientLightColor.value=P.state.ambient,dA.lightProbe.value=P.state.probe,dA.sunLights.value=P.state.sun,dA.sunLightShadows.value=P.state.sunShadow,dA.directionalLights.value=P.state.directional,dA.directionalLightShadows.value=P.state.directionalShadow,dA.spotLights.value=P.state.spot,dA.spotLightShadows.value=P.state.spotShadow,dA.rectAreaLights.value=P.state.rectArea,dA.ltc_1.value=P.state.rectAreaLTC1,dA.ltc_2.value=P.state.rectAreaLTC2,dA.pointLights.value=P.state.point,dA.pointLightShadows.value=P.state.pointShadow,dA.hemisphereLights.value=P.state.hemi,dA.sunShadowMatrix.value=P.state.sunShadowMatrix,dA.sunShadowCascade.value=P.state.sunShadowCascade,dA.directionalShadowMatrix.value=P.state.directionalShadowMatrix,dA.spotLightMatrix.value=P.state.spotLightMatrix,dA.spotLightMap.value=P.state.spotLightMap,dA.pointShadowMatrix.value=P.state.pointShadowMatrix),N.numLightProbeGrids=yE(R.state.lightProbeGridArray),N.currentProgram=bA,N.uniformsList=null,bA}function To(d,U,J,N,P){let oA=MA.get(d),lA=oA.currentProgram.id+","+N+","+P,EA=oA.programVariants.get(lA);return EA===void 0?(EA=An(d,U,J),oA.programVariants.set(lA,EA)):(oA.currentProgram=EA,oA.uniformsList=null,oA.outputColorSpace=N,oA.toneMapping=P),EA}function ME(d){if(d.uniformsList===null){let U=d.currentProgram.getUniforms();d.uniformsList=qi.seqWithValue(U.seq,d.uniforms)}return d.uniformsList}function mE(d,U){let J=MA.get(d);J.outputColorSpace=U.outputColorSpace,J.batching=U.batching,J.batchingColor=U.batchingColor,J.instancing=U.instancing,J.instancingColor=U.instancingColor,J.instancingMorph=U.instancingMorph,J.skinning=U.skinning,J.morphTargets=U.morphTargets,J.morphNormals=U.morphNormals,J.morphColors=U.morphColors,J.morphTargetsCount=U.morphTargetsCount,J.numClippingPlanes=U.numClippingPlanes,J.numIntersection=U.numClipIntersection,J.vertexAlphas=U.vertexAlphas,J.vertexTangents=U.vertexTangents,J.toneMapping=U.toneMapping}function vo(d,U,J,N,P){U.isScene!==!0&&(U=Oe),GA.resetTextureUnits();let oA=U.fog,lA=N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial?U.environment:null,EA=eA===null?L.outputColorSpace:eA.isXRRenderTarget===!0?eA.texture.colorSpace:_A.workingColorSpace,hA=N.isMeshStandardMaterial||N.isMeshLambertMaterial&&!N.envMap||N.isMeshPhongMaterial&&!N.envMap,DA=m.get(N.envMap||lA,hA),xA=N.vertexColors===!0&&!!J.attributes.color&&J.attributes.color.itemSize===4,bA=!!J.attributes.tangent&&(!!N.normalMap||N.anisotropy>0),dA=!!J.morphAttributes.position,JA=!!J.morphAttributes.normal,oe=!!J.morphAttributes.color,te=lt;N.toneMapped&&(eA===null||eA.isXRRenderTarget===!0)&&(te=L.toneMapping);let ee=J.morphAttributes.position||J.morphAttributes.normal||J.morphAttributes.color,ye=ee!==void 0?ee.length:0,wA=MA.get(N),Ge=R.state.lights;if(Ce===!0&&(ke===!0||d!==q)){let ge=d===q&&N.id===O;V.setState(N,d,ge)}let VA=!1,ei=!1;N.version===wA.__version?wA.needsLights&&wA.lightsStateVersion!==Ge.state.version||P.isBatchedMesh&&wA.batching===!1||!P.isBatchedMesh&&wA.batching===!0||P.isBatchedMesh&&wA.batchingColor===!0&&P._colorsTexture===null||P.isBatchedMesh&&wA.batchingColor===!1&&P._colorsTexture!==null||P.isInstancedMesh&&wA.instancing===!1||!P.isInstancedMesh&&wA.instancing===!0||P.isSkinnedMesh&&wA.skinning===!1||!P.isSkinnedMesh&&wA.skinning===!0||P.isInstancedMesh&&wA.instancingColor===!0&&P.instanceColor===null||P.isInstancedMesh&&wA.instancingColor===!1&&P.instanceColor!==null||P.isInstancedMesh&&wA.instancingMorph===!0&&P.morphTexture===null||P.isInstancedMesh&&wA.instancingMorph===!1&&P.morphTexture!==null||wA.envMap!==DA||N.fog===!0&&wA.fog!==oA||wA.numClippingPlanes!==void 0&&(wA.numClippingPlanes!==V.numPlanes||wA.numIntersection!==V.numIntersection)||wA.vertexAlphas!==xA||wA.vertexTangents!==bA||wA.morphTargets!==dA||wA.morphNormals!==JA||wA.morphColors!==oe||wA.morphTargetsCount!==ye||wA.numLightProbeGrids!==yE(R.state.lightProbeGridArray)?VA=!0:(wA.outputColorSpace!==EA||wA.toneMapping!==te)&&(ei=!0):(VA=!0,wA.__version=N.version);let Me=wA.currentProgram;(VA===!0||ei===!0)&&(Me=ei===!0?To(N,U,P,EA,te):An(N,U,P),k&&N.isNodeMaterial&&k.onUpdateProgram(N,Me,wA));let Pn=!1,kt=!1,ti=!1,ZA=Me.getUniforms(),De=wA.uniforms;if(rA.useProgram(Me.program)&&(Pn=!0,kt=!0,ti=!0),N.id!==O&&(O=N.id,kt=!0),Pn||q!==d){rA.buffers.depth.getReversed()&&d.reversedDepth!==!0&&(d._reversedDepth=!0,d.updateProjectionMatrix()),ZA.setValue(H,"projectionMatrix",d.projectionMatrix),ZA.setValue(H,"viewMatrix",d.matrixWorldInverse);let de=ZA.map.cameraPosition;de!==void 0&&de.setValue(H,It.setFromMatrixPosition(d.matrixWorld)),ne.logarithmicDepthBuffer&&ZA.setValue(H,"logDepthBufFC",2/(Math.log(d.far+1)/Math.LN2)),(N.isMeshPhongMaterial||N.isMeshToonMaterial||N.isMeshLambertMaterial||N.isMeshBasicMaterial||N.isMeshStandardMaterial||N.isShaderMaterial)&&ZA.setValue(H,"isOrthographic",d.isOrthographicCamera===!0),q!==d&&(q=d,kt=!0,ti=!0)}if(wA.needsLights&&(Ge.state.sunShadowMap.length>0&&ZA.setValue(H,"sunShadowMap",Ge.state.sunShadowMap,GA),Ge.state.directionalShadowMap.length>0&&ZA.setValue(H,"directionalShadowMap",Ge.state.directionalShadowMap,GA),Ge.state.spotShadowMap.length>0&&ZA.setValue(H,"spotShadowMap",Ge.state.spotShadowMap,GA),Ge.state.pointShadowMap.length>0&&ZA.setValue(H,"pointShadowMap",Ge.state.pointShadowMap,GA)),P.isSkinnedMesh){ZA.setOptional(H,P,"bindMatrix"),ZA.setOptional(H,P,"bindMatrixInverse");let ge=P.skeleton;ge&&(ge.boneTexture===null&&ge.computeBoneTexture(),ZA.setValue(H,"boneTexture",ge.boneTexture,GA))}P.isBatchedMesh&&(ZA.setOptional(H,P,"batchingTexture"),ZA.setValue(H,"batchingTexture",P._matricesTexture,GA),ZA.setOptional(H,P,"batchingIdTexture"),ZA.setValue(H,"batchingIdTexture",P._indirectTexture,GA),ZA.setOptional(H,P,"batchingColorTexture"),P._colorsTexture!==null&&ZA.setValue(H,"batchingColorTexture",P._colorsTexture,GA));let tt=J.morphAttributes;if((tt.position!==void 0||tt.normal!==void 0||tt.color!==void 0)&&W.update(P,J,Me),(kt||wA.receiveShadow!==P.receiveShadow)&&(wA.receiveShadow=P.receiveShadow,ZA.setValue(H,"receiveShadow",P.receiveShadow)),(N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial)&&N.envMap===null&&U.environment!==null&&(De.envMapIntensity.value=U.environmentIntensity),De.dfgLUT!==void 0&&(De.dfgLUT.value=Fh()),kt){if(ZA.setValue(H,"toneMappingExposure",L.toneMappingExposure),wA.needsLights&&bo(De,ti),oA&&N.fog===!0&&nA.refreshFogUniforms(De,oA),nA.refreshMaterialUniforms(De,N,cA,yA,R.state.transmissionRenderTarget[d.id]),wA.needsLights&&wA.numLightProbeGrids>0){let ge=p,de=0;for(let wt of R.state.lightProbeGridArray)wt.texture!==null&&(ge.textures[de]=wt.texture,ge.min[de]=wt.boundingBox.min,ge.max[de]=wt.boundingBox.max,ge.resolution[de]=wt.resolution,de++);for(let wt in ge)ge[wt].length=de;De.probesSH.value=ge.textures,De.probesMin.value=ge.min,De.probesMax.value=ge.max,De.probesResolution.value=ge.resolution}qi.upload(H,ME(wA),De,GA)}if(N.isShaderMaterial&&N.uniformsNeedUpdate===!0&&(qi.upload(H,ME(wA),De,GA),N.uniformsNeedUpdate=!1),N.isSpriteMaterial&&ZA.setValue(H,"center",P.center),ZA.setValue(H,"modelViewMatrix",P.modelViewMatrix),ZA.setValue(H,"normalMatrix",P.normalMatrix),ZA.setValue(H,"modelMatrix",P.matrixWorld),N.uniformsGroups!==void 0){let ge=N.uniformsGroups;for(let de=0,wt=ge.length;de<wt;de++){let LE=ge[de];pA.update(LE,Me),pA.bind(LE,Me)}}return Me}function bo(d,U){d.ambientLightColor.needsUpdate=U,d.lightProbe.needsUpdate=U,d.sunLights.needsUpdate=U,d.sunLightShadows.needsUpdate=U,d.directionalLights.needsUpdate=U,d.directionalLightShadows.needsUpdate=U,d.pointLights.needsUpdate=U,d.pointLightShadows.needsUpdate=U,d.spotLights.needsUpdate=U,d.spotLightShadows.needsUpdate=U,d.rectAreaLights.needsUpdate=U,d.hemisphereLights.needsUpdate=U}function Jo(d){return d.isMeshLambertMaterial||d.isMeshToonMaterial||d.isMeshPhongMaterial||d.isMeshStandardMaterial||d.isShadowMaterial||d.isShaderMaterial&&d.lights===!0}this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return b},this.getRenderTarget=function(){return eA},this.setRenderTargetTextures=function(d,U,J){let N=MA.get(d);N.__autoAllocateDepthBuffer=d.resolveDepthBuffer===!1,N.__autoAllocateDepthBuffer===!1&&(N.__useRenderToTexture=!1),MA.get(d.texture).__webglTexture=U,MA.get(d.depthTexture).__webglTexture=N.__autoAllocateDepthBuffer?void 0:J,N.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(d,U){let J=MA.get(d);J.__webglFramebuffer=U,J.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(d,U=0,J=0){eA=d,j=U,b=J;let N=null,P=!1,oA=!1;if(d){let EA=MA.get(d);if(EA.__useDefaultFramebuffer!==void 0){rA.bindFramebuffer(H.FRAMEBUFFER,EA.__webglFramebuffer),$.copy(d.viewport),uA.copy(d.scissor),HA=d.scissorTest,rA.viewport($),rA.scissor(uA),rA.setScissorTest(HA),O=-1;return}else if(EA.__webglFramebuffer===void 0)GA.setupRenderTarget(d);else if(EA.__hasExternalTextures)GA.rebindTextures(d,MA.get(d.texture).__webglTexture,MA.get(d.depthTexture).__webglTexture);else if(d.depthBuffer){let xA=d.depthTexture;if(EA.__boundDepthTexture!==xA){if(xA!==null&&MA.has(xA)&&(d.width!==xA.image.width||d.height!==xA.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");GA.setupDepthRenderbuffer(d)}}let hA=d.texture;(hA.isData3DTexture||hA.isDataArrayTexture||hA.isCompressedArrayTexture)&&(oA=!0);let DA=MA.get(d).__webglFramebuffer;d.isWebGLCubeRenderTarget?(Array.isArray(DA[U])?N=DA[U][J]:N=DA[U],P=!0):d.samples>0&&GA.useMultisampledRTT(d)===!1?N=MA.get(d).__webglMultisampledFramebuffer:Array.isArray(DA)?N=DA[J]:N=DA,$.copy(d.viewport),uA.copy(d.scissor),HA=d.scissorTest}else $.copy(SA).multiplyScalar(cA).floor(),uA.copy(WA).multiplyScalar(cA).floor(),HA=Ae;if(J!==0&&(N=_),rA.bindFramebuffer(H.FRAMEBUFFER,N)&&rA.drawBuffers(d,N),rA.viewport($),rA.scissor(uA),rA.setScissorTest(HA),P){let EA=MA.get(d.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+U,EA.__webglTexture,J)}else if(oA){let EA=U;for(let hA=0;hA<d.textures.length;hA++){let DA=MA.get(d.textures[hA]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+hA,DA.__webglTexture,J,EA)}}else if(d!==null&&J!==0){let EA=MA.get(d.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,EA.__webglTexture,J)}O=-1};function SE(d){let U=MA.get(d);return(U.__readFormat!==d.format||U.__readType!==d.type)&&(U.__readFormat=d.format,U.__readType=d.type,U.__formatReadable=ne.textureFormatReadable(d.format),U.__typeReadable=ne.textureTypeReadable(d.type)),U}this.readRenderTargetPixels=function(d,U,J,N,P,oA,lA,EA=0){if(!(d&&d.isWebGLRenderTarget)){FA("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let hA=MA.get(d).__webglFramebuffer;if(d.isWebGLCubeRenderTarget&&lA!==void 0&&(hA=hA[lA],Array.isArray(hA)&&(hA=hA[0])),hA){rA.bindFramebuffer(H.FRAMEBUFFER,hA);try{let DA=d.textures[EA],xA=DA.format,bA=DA.type;d.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+EA);let dA=SE(DA);if(dA.__formatReadable===!1){FA("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(dA.__typeReadable===!1){FA("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=d.width-N&&J>=0&&J<=d.height-P&&H.readPixels(U,J,N,P,iA.convert(xA),iA.convert(bA),oA)}finally{let DA=eA!==null?MA.get(eA).__webglFramebuffer:null;rA.bindFramebuffer(H.FRAMEBUFFER,DA)}}},this.readRenderTargetPixelsAsync=async function(d,U,J,N,P,oA,lA,EA=0){if(!(d&&d.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let hA=MA.get(d).__webglFramebuffer;if(d.isWebGLCubeRenderTarget&&lA!==void 0&&(hA=hA[lA],Array.isArray(hA)&&(hA=hA[0])),hA)if(U>=0&&U<=d.width-N&&J>=0&&J<=d.height-P){rA.bindFramebuffer(H.FRAMEBUFFER,hA);let DA=d.textures[EA],xA=DA.format,bA=DA.type;d.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+EA);let dA=SE(DA);if(dA.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(dA.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let JA=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,JA),H.bufferData(H.PIXEL_PACK_BUFFER,oA.byteLength,H.STREAM_READ),H.readPixels(U,J,N,P,iA.convert(xA),iA.convert(bA),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let oe=eA!==null?MA.get(eA).__webglFramebuffer:null;rA.bindFramebuffer(H.FRAMEBUFFER,oe);let te=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await PQ(H,te,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,JA),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,oA),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(JA),H.deleteSync(te),oA}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(d,U=null,J=0){let N=Math.pow(2,-J),P=Math.floor(d.image.width*N),oA=Math.floor(d.image.height*N),lA=U!==null?U.x:0,EA=U!==null?U.y:0;GA.setTexture2D(d,0),H.copyTexSubImage2D(H.TEXTURE_2D,J,0,0,lA,EA,P,oA),rA.unbindTexture()},this.copyTextureToTexture=function(d,U,J=null,N=null,P=0,oA=0){let lA,EA,hA,DA,xA,bA,dA,JA,oe,te=d.isCompressedTexture?d.mipmaps[oA]:d.image;if(J!==null)lA=J.max.x-J.min.x,EA=J.max.y-J.min.y,hA=J.isBox3?J.max.z-J.min.z:1,DA=J.min.x,xA=J.min.y,bA=J.isBox3?J.min.z:0;else{let ZA=Math.pow(2,-P);lA=Math.floor(te.width*ZA),EA=Math.floor(te.height*ZA),d.isDataArrayTexture?hA=te.depth:d.isData3DTexture?hA=Math.floor(te.depth*ZA):hA=1,DA=0,xA=0,bA=0}N!==null?(dA=N.x,JA=N.y,oe=N.z):(dA=0,JA=0,oe=0);let ee=iA.convert(U.format),ye=iA.convert(U.type),wA;U.isData3DTexture?(GA.setTexture3D(U,0),wA=H.TEXTURE_3D):U.isDataArrayTexture||U.isCompressedArrayTexture?(GA.setTexture2DArray(U,0),wA=H.TEXTURE_2D_ARRAY):(GA.setTexture2D(U,0),wA=H.TEXTURE_2D),rA.activeTexture(H.TEXTURE0),rA.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,U.flipY),rA.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),rA.pixelStorei(H.UNPACK_ALIGNMENT,U.unpackAlignment);let Ge=rA.getParameter(H.UNPACK_ROW_LENGTH),VA=rA.getParameter(H.UNPACK_IMAGE_HEIGHT),ei=rA.getParameter(H.UNPACK_SKIP_PIXELS),Me=rA.getParameter(H.UNPACK_SKIP_ROWS),Pn=rA.getParameter(H.UNPACK_SKIP_IMAGES);rA.pixelStorei(H.UNPACK_ROW_LENGTH,te.width),rA.pixelStorei(H.UNPACK_IMAGE_HEIGHT,te.height),rA.pixelStorei(H.UNPACK_SKIP_PIXELS,DA),rA.pixelStorei(H.UNPACK_SKIP_ROWS,xA),rA.pixelStorei(H.UNPACK_SKIP_IMAGES,bA);let kt=d.isDataArrayTexture||d.isData3DTexture,ti=U.isDataArrayTexture||U.isData3DTexture;if(d.isDepthTexture){let ZA=MA.get(d),De=MA.get(U),tt=MA.get(ZA.__renderTarget),ge=MA.get(De.__renderTarget);rA.bindFramebuffer(H.READ_FRAMEBUFFER,tt.__webglFramebuffer),rA.bindFramebuffer(H.DRAW_FRAMEBUFFER,ge.__webglFramebuffer);for(let de=0;de<hA;de++)kt&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,MA.get(d).__webglTexture,P,bA+de),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,MA.get(U).__webglTexture,oA,oe+de)),H.blitFramebuffer(DA,xA,DA+lA,xA+EA,dA,JA,dA+lA,JA+EA,H.DEPTH_BUFFER_BIT,H.NEAREST);rA.bindFramebuffer(H.READ_FRAMEBUFFER,null),rA.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(P!==0||d.isRenderTargetTexture||MA.has(d)){let ZA=MA.get(d),De=MA.get(U);rA.bindFramebuffer(H.READ_FRAMEBUFFER,F),rA.bindFramebuffer(H.DRAW_FRAMEBUFFER,v);for(let tt=0;tt<hA;tt++)kt?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,ZA.__webglTexture,P,bA+tt):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,ZA.__webglTexture,P),ti?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,De.__webglTexture,oA,oe+tt):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,De.__webglTexture,oA),P!==0?H.blitFramebuffer(DA,xA,DA+lA,xA+EA,dA,JA,dA+lA,JA+EA,H.COLOR_BUFFER_BIT,H.NEAREST):ti?H.copyTexSubImage3D(wA,oA,dA,JA,oe+tt,DA,xA,lA,EA):H.copyTexSubImage2D(wA,oA,dA,JA,DA,xA,lA,EA);rA.bindFramebuffer(H.READ_FRAMEBUFFER,null),rA.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else ti?d.isDataTexture||d.isData3DTexture?H.texSubImage3D(wA,oA,dA,JA,oe,lA,EA,hA,ee,ye,te.data):U.isCompressedArrayTexture?H.compressedTexSubImage3D(wA,oA,dA,JA,oe,lA,EA,hA,ee,te.data):H.texSubImage3D(wA,oA,dA,JA,oe,lA,EA,hA,ee,ye,te):d.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,oA,dA,JA,lA,EA,ee,ye,te.data):d.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,oA,dA,JA,te.width,te.height,ee,te.data):H.texSubImage2D(H.TEXTURE_2D,oA,dA,JA,lA,EA,ee,ye,te);rA.pixelStorei(H.UNPACK_ROW_LENGTH,Ge),rA.pixelStorei(H.UNPACK_IMAGE_HEIGHT,VA),rA.pixelStorei(H.UNPACK_SKIP_PIXELS,ei),rA.pixelStorei(H.UNPACK_SKIP_ROWS,Me),rA.pixelStorei(H.UNPACK_SKIP_IMAGES,Pn),oA===0&&U.generateMipmaps===!0&&U.mipmapsAutoUpdate===!0&&H.generateMipmap(wA),rA.unbindTexture()},this.initRenderTarget=function(d){MA.get(d).__webglFramebuffer===void 0&&GA.setupRenderTarget(d)},this.initTexture=function(d){d.isCubeTexture?GA.setTextureCube(d,0):d.isData3DTexture?GA.setTexture3D(d,0):d.isDataArrayTexture||d.isCompressedArrayTexture?GA.setTexture2DArray(d,0):GA.setTexture2D(d,0),rA.unbindTexture()},this.resetState=function(){j=0,b=0,eA=null,rA.reset(),sA.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Xe}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(A){this._outputColorSpace=A;let e=this.getContext();e.drawingBufferColorSpace=_A._getDrawingBufferColorSpace(A),e.unpackColorSpace=_A._getUnpackColorSpace()}}});var Uo={};Ko(Uo,{GLTFExporter:()=>li});function xt(i,A){return i.length===A.length&&i.every(function(e,t){return e===A[t]})}function kh(i){return new TextEncoder().encode(i).buffer}function Yh(i){return xt(i.elements,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}function Ph(i,A,e){let t={min:new Array(i.itemSize).fill(Number.POSITIVE_INFINITY),max:new Array(i.itemSize).fill(Number.NEGATIVE_INFINITY)};for(let n=A;n<A+e;n++)for(let s=0;s<i.itemSize;s++){let B;i.itemSize>4?B=i.array[n*i.itemSize+s]:(s===0?B=i.getX(n):s===1?B=i.getY(n):s===2?B=i.getZ(n):s===3&&(B=i.getW(n)),i.normalized===!0&&(B=Gn.normalize(B,i.array))),t.min[s]=Math.min(t.min[s],B),t.max[s]=Math.max(t.max[s],B)}return t}function Fo(i){return Math.ceil(i/4)*4}function eE(i,A=0){let e=Fo(i.byteLength);if(e!==i.byteLength){let t=new Uint8Array(e);if(t.set(new Uint8Array(i)),A!==0)for(let n=i.byteLength;n<e;n++)t[n]=A;return t.buffer}return i}function tE(){return typeof document>"u"&&typeof OffscreenCanvas<"u"?new OffscreenCanvas(1,1):document.createElement("canvas")}function Th(i,A){if(typeof OffscreenCanvas<"u"&&i instanceof OffscreenCanvas){let e;return A==="image/jpeg"?e=.92:A==="image/webp"&&(e=.8),i.convertToBlob({type:A,quality:e})}else return new Promise(e=>i.toBlob(e,A))}var Mo,li,TA,AE,Ke,mo,Uh,So,Gh,Hh,Lo,xh,Nh,iE,nE,sE,BE,gE,EE,QE,oE,rE,IE,CE,aE,cE,hE,lE,Go=UB(()=>{mB();Mo={POSITION:["byte","byte normalized","unsigned byte","unsigned byte normalized","short","short normalized","unsigned short","unsigned short normalized"],NORMAL:["byte normalized","short normalized"],TANGENT:["byte normalized","short normalized"],TEXCOORD:["byte","byte normalized","unsigned byte","short","short normalized","unsigned short"]},li=class{constructor(){this.textureUtils=null,this.pluginCallbacks=[],this.register(function(A){return new nE(A)}),this.register(function(A){return new sE(A)}),this.register(function(A){return new QE(A)}),this.register(function(A){return new oE(A)}),this.register(function(A){return new rE(A)}),this.register(function(A){return new IE(A)}),this.register(function(A){return new BE(A)}),this.register(function(A){return new gE(A)}),this.register(function(A){return new EE(A)}),this.register(function(A){return new CE(A)}),this.register(function(A){return new aE(A)}),this.register(function(A){return new cE(A)}),this.register(function(A){return new hE(A)}),this.register(function(A){return new lE(A)})}register(A){return this.pluginCallbacks.indexOf(A)===-1&&this.pluginCallbacks.push(A),this}unregister(A){return this.pluginCallbacks.indexOf(A)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(A),1),this}setTextureUtils(A){return this.textureUtils=A,this}parse(A,e,t,n){let s=new iE,B=[];for(let g=0,E=this.pluginCallbacks.length;g<E;g++)B.push(this.pluginCallbacks[g](s));s.setPlugins(B),s.setTextureUtils(this.textureUtils),s.writeAsync(A,e,n).catch(t)}parseAsync(A,e){let t=this;return new Promise(function(n,s){t.parse(A,n,s,e)})}},TA={POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,BYTE:5120,UNSIGNED_BYTE:5121,SHORT:5122,UNSIGNED_SHORT:5123,INT:5124,UNSIGNED_INT:5125,FLOAT:5126,ARRAY_BUFFER:34962,ELEMENT_ARRAY_BUFFER:34963,NEAREST:9728,LINEAR:9729,NEAREST_MIPMAP_NEAREST:9984,LINEAR_MIPMAP_NEAREST:9985,NEAREST_MIPMAP_LINEAR:9986,LINEAR_MIPMAP_LINEAR:9987,CLAMP_TO_EDGE:33071,MIRRORED_REPEAT:33648,REPEAT:10497},AE="KHR_mesh_quantization",Ke={};Ke[Ie]=TA.NEAREST;Ke[Ys]=TA.NEAREST_MIPMAP_NEAREST;Ke[ai]=TA.NEAREST_MIPMAP_LINEAR;Ke[pe]=TA.LINEAR;Ke[zi]=TA.LINEAR_MIPMAP_NEAREST;Ke[gt]=TA.LINEAR_MIPMAP_LINEAR;Ke[We]=TA.CLAMP_TO_EDGE;Ke[Hi]=TA.REPEAT;Ke[xi]=TA.MIRRORED_REPEAT;mo={scale:"scale",position:"translation",quaternion:"rotation",morphTargetInfluences:"weights"},Uh=new LA,So=12,Gh=1179937895,Hh=2,Lo=8,xh=1313821514,Nh=5130562;iE=class{constructor(){this.plugins=[],this.options={},this.pending=[],this.buffers=[],this.byteOffset=0,this.buffers=[],this.nodeMap=new Map,this.skins=[],this.extensionsUsed={},this.extensionsRequired={},this.uids=new Map,this.uid=0,this.json={asset:{version:"2.0",generator:"THREE.GLTFExporter r187"}},this.cache={meshes:new Map,attributes:new Map,attributesNormalized:new Map,materials:new Map,textures:new Map,images:new Map,normalMaps:new Map},this.textureUtils=null}setPlugins(A){this.plugins=A}setTextureUtils(A){this.textureUtils=A}async writeAsync(A,e,t={}){this.options=Object.assign({binary:!1,trs:!1,onlyVisible:!0,maxTextureSize:1/0,animations:[],includeCustomExtensions:!1,copyright:null},t),this.options.animations.length>0&&(this.options.trs=!0),await this.processInputAsync(A),await Promise.all(this.pending);let n=this,s=n.buffers,B=n.json;t=n.options;let g=n.extensionsUsed,E=n.extensionsRequired,Q=new Blob(s,{type:"application/octet-stream"}),o=Object.keys(g),C=Object.keys(E);if(o.length>0&&(B.extensionsUsed=o),C.length>0&&(B.extensionsRequired=C),B.buffers&&B.buffers.length>0&&(B.buffers[0].byteLength=Q.size),t.copyright&&(B.asset.copyright=t.copyright),t.binary===!0){let r=new FileReader;r.readAsArrayBuffer(Q),r.onloadend=function(){let I=eE(r.result),l=new DataView(new ArrayBuffer(Lo));l.setUint32(0,I.byteLength,!0),l.setUint32(4,Nh,!0);let w=eE(kh(JSON.stringify(B)),32),a=new DataView(new ArrayBuffer(Lo));a.setUint32(0,w.byteLength,!0),a.setUint32(4,xh,!0);let h=new ArrayBuffer(So),u=new DataView(h);u.setUint32(0,Gh,!0),u.setUint32(4,Hh,!0);let M=So+a.byteLength+w.byteLength+l.byteLength+I.byteLength;u.setUint32(8,M,!0);let p=new Blob([h,a,w,l,I],{type:"application/octet-stream"}),y=new FileReader;y.readAsArrayBuffer(p),y.onloadend=function(){e(y.result)}}}else if(B.buffers&&B.buffers.length>0){let r=new FileReader;r.readAsDataURL(Q),r.onloadend=function(){let I=r.result;B.buffers[0].uri=I,e(B)}}else e(B)}serializeUserData(A,e){if(Object.keys(A.userData).length===0)return;let t=this.options,n=this.extensionsUsed;try{let s=JSON.parse(JSON.stringify(A.userData));if(t.includeCustomExtensions&&s.gltfExtensions){e.extensions===void 0&&(e.extensions={});for(let B in s.gltfExtensions)e.extensions[B]=s.gltfExtensions[B],n[B]=!0;delete s.gltfExtensions}Object.keys(s).length>0&&(e.extras=s)}catch(s){console.warn("THREE.GLTFExporter: userData of '"+A.name+"' won't be serialized because of JSON.stringify error - "+s.message)}}getUID(A,e=!1){if(this.uids.has(A)===!1){let n=new Map;n.set(!0,this.uid++),n.set(!1,this.uid++),this.uids.set(A,n)}return this.uids.get(A).get(e)}isNormalizedNormalAttribute(A){if(this.cache.attributesNormalized.has(A))return!1;let t=new T;for(let n=0,s=A.count;n<s;n++)if(Math.abs(t.fromBufferAttribute(A,n).length()-1)>5e-4)return!1;return!0}createNormalizedNormalAttribute(A){let e=this.cache;if(e.attributesNormalized.has(A))return e.attributesNormalized.get(A);let t=A.clone(),n=new T;for(let s=0,B=t.count;s<B;s++)n.fromBufferAttribute(t,s),n.x===0&&n.y===0&&n.z===0?n.setX(1):n.normalize(),t.setXYZ(s,n.x,n.y,n.z);return e.attributesNormalized.set(A,t),t}applyTextureTransform(A,e){let t=!1,n={};(e.offset.x!==0||e.offset.y!==0)&&(n.offset=e.offset.toArray(),t=!0),e.rotation!==0&&(n.rotation=e.rotation,t=!0),(e.repeat.x!==1||e.repeat.y!==1)&&(n.scale=e.repeat.toArray(),t=!0),t&&(A.extensions=A.extensions||{},A.extensions.KHR_texture_transform=n,this.extensionsUsed.KHR_texture_transform=!0)}async buildMetalRoughTextureAsync(A,e){if(A===e)return A;function t(I){return I.colorSpace===He?function(w){return w<.04045?w*.0773993808:Math.pow(w*.9478672986+.0521327014,2.4)}:function(w){return w}}A instanceof Zt&&(A=await this.decompressTextureAsync(A)),e instanceof Zt&&(e=await this.decompressTextureAsync(e));let n=A?A.image:null,s=e?e.image:null,B=Math.max(n?n.width:0,s?s.width:0),g=Math.max(n?n.height:0,s?s.height:0),E=tE();E.width=B,E.height=g;let Q=E.getContext("2d",{willReadFrequently:!0});Q.fillStyle="#00ffff",Q.fillRect(0,0,B,g);let o=Q.getImageData(0,0,B,g);if(n){Q.drawImage(n,0,0,B,g);let I=t(A),l=Q.getImageData(0,0,B,g).data;for(let w=2;w<l.length;w+=4)o.data[w]=I(l[w]/256)*256}if(s){Q.drawImage(s,0,0,B,g);let I=t(e),l=Q.getImageData(0,0,B,g).data;for(let w=1;w<l.length;w+=4)o.data[w]=I(l[w]/256)*256}Q.putImageData(o,0,0);let r=(A||e).clone();return r.source=new Lt(E),r.colorSpace=rt,r.channel=(A||e).channel,A&&e&&A.channel!==e.channel&&console.warn("THREE.GLTFExporter: UV channels for metalnessMap and roughnessMap textures must match."),console.warn("THREE.GLTFExporter: Merged metalnessMap and roughnessMap textures."),r}async buildNormalMapTextureAsync(A,e,t){A instanceof Zt&&(A=await this.decompressTextureAsync(A));let n=A.image,s=tE();s.width=n.width,s.height=n.height;let B=s.getContext("2d",{willReadFrequently:!0});B.drawImage(n,0,0,s.width,s.height);let g=B.getImageData(0,0,s.width,s.height),E=g.data;for(let o=0;o<E.length;o+=4)e&&(E[o+0]=255-E[o+0]),t&&(E[o+1]=255-E[o+1]);B.putImageData(g,0,0);let Q=A.clone();return Q.source=new Lt(s),Q}async decompressTextureAsync(A,e=1/0){if(this.textureUtils===null)throw new Error("THREE.GLTFExporter: setTextureUtils() must be called to process compressed textures.");return await this.textureUtils.decompress(A,e)}processBuffer(A){let e=this.json,t=this.buffers;return e.buffers||(e.buffers=[{byteLength:0}]),t.push(A),0}processBufferView(A,e,t,n,s){let B=this.json;B.bufferViews||(B.bufferViews=[]);let g;switch(e){case TA.BYTE:case TA.UNSIGNED_BYTE:g=1;break;case TA.SHORT:case TA.UNSIGNED_SHORT:g=2;break;default:g=4}let E=A.itemSize*g;s===TA.ARRAY_BUFFER&&(E=Math.ceil(E/4)*4);let Q=Fo(n*E),o=new DataView(new ArrayBuffer(Q)),C=0;for(let l=t;l<t+n;l++){for(let w=0;w<A.itemSize;w++){let a;A.itemSize>4?a=A.array[l*A.itemSize+w]:(w===0?a=A.getX(l):w===1?a=A.getY(l):w===2?a=A.getZ(l):w===3&&(a=A.getW(l)),A.normalized===!0&&(a=Gn.normalize(a,A.array))),e===TA.FLOAT?o.setFloat32(C,a,!0):e===TA.INT?o.setInt32(C,a,!0):e===TA.UNSIGNED_INT?o.setUint32(C,a,!0):e===TA.SHORT?o.setInt16(C,a,!0):e===TA.UNSIGNED_SHORT?o.setUint16(C,a,!0):e===TA.BYTE?o.setInt8(C,a):e===TA.UNSIGNED_BYTE&&o.setUint8(C,a),C+=g}C%E!==0&&(C+=E-C%E)}let r={buffer:this.processBuffer(o.buffer),byteOffset:this.byteOffset,byteLength:Q};return s!==void 0&&(r.target=s),s===TA.ARRAY_BUFFER&&(r.byteStride=E),this.byteOffset+=Q,B.bufferViews.push(r),{id:B.bufferViews.length-1,byteLength:0}}processBufferViewImage(A){let e=this,t=e.json;return t.bufferViews||(t.bufferViews=[]),new Promise(function(n){let s=new FileReader;s.readAsArrayBuffer(A),s.onloadend=function(){let B=eE(s.result),g={buffer:e.processBuffer(B),byteOffset:e.byteOffset,byteLength:B.byteLength};e.byteOffset+=B.byteLength,n(t.bufferViews.push(g)-1)}})}processAccessor(A,e,t,n){let s=this.json,B={1:"SCALAR",2:"VEC2",3:"VEC3",4:"VEC4",9:"MAT3",16:"MAT4"},g;if(A.array.constructor===Float32Array)g=TA.FLOAT;else if(A.array.constructor===Int32Array)g=TA.INT;else if(A.array.constructor===Uint32Array)g=TA.UNSIGNED_INT;else if(A.array.constructor===Int16Array)g=TA.SHORT;else if(A.array.constructor===Uint16Array)g=TA.UNSIGNED_SHORT;else if(A.array.constructor===Int8Array)g=TA.BYTE;else if(A.array.constructor===Uint8Array)g=TA.UNSIGNED_BYTE;else throw new Error("THREE.GLTFExporter: Unsupported bufferAttribute component type: "+A.array.constructor.name);if(t===void 0&&(t=0),(n===void 0||n===1/0)&&(n=A.count),n===0)return null;let E=Ph(A,t,n),Q;e!==void 0&&(Q=A===e.index?TA.ELEMENT_ARRAY_BUFFER:TA.ARRAY_BUFFER);let o=this.processBufferView(A,g,t,n,Q),C={bufferView:o.id,byteOffset:o.byteOffset,componentType:g,count:n,max:E.max,min:E.min,type:B[A.itemSize]};return A.normalized===!0&&(C.normalized=!0),s.accessors||(s.accessors=[]),s.accessors.push(C)-1}processImage(A,e,t,n="image/png"){if(A!==null){let s=this,B=s.cache,g=s.json,E=s.options,Q=s.pending;B.images.has(A)||B.images.set(A,{});let o=B.images.get(A),C=n+":flipY/"+t.toString();if(o[C]!==void 0)return o[C];g.images||(g.images=[]);let r={mimeType:n},I=tE();I.width=Math.min(A.width,E.maxTextureSize),I.height=Math.min(A.height,E.maxTextureSize);let l=I.getContext("2d",{willReadFrequently:!0});if(t===!0&&(l.translate(0,I.height),l.scale(1,-1)),A.data!==void 0){e!==_e&&console.error("GLTFExporter: Only RGBAFormat is supported.",e),(A.width>E.maxTextureSize||A.height>E.maxTextureSize)&&console.warn("GLTFExporter: Image size is bigger than maxTextureSize",A);let a=new Uint8ClampedArray(A.height*A.width*4);for(let h=0;h<a.length;h+=4)a[h+0]=A.data[h+0],a[h+1]=A.data[h+1],a[h+2]=A.data[h+2],a[h+3]=A.data[h+3];l.putImageData(new ImageData(a,A.width,A.height),0,0)}else if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof OffscreenCanvas<"u"&&A instanceof OffscreenCanvas)l.drawImage(A,0,0,I.width,I.height);else throw new Error("THREE.GLTFExporter: Invalid image type. Use HTMLImageElement, HTMLCanvasElement, ImageBitmap or OffscreenCanvas.");E.binary===!0?Q.push(Th(I,n).then(a=>s.processBufferViewImage(a)).then(a=>{r.bufferView=a})):r.uri=Ti.getDataURL(I,n);let w=g.images.push(r)-1;return o[C]=w,w}else throw new Error("THREE.GLTFExporter: No valid image data found. Unable to process texture.")}processSampler(A){let e=this.json;e.samplers||(e.samplers=[]);let t={magFilter:Ke[A.magFilter],minFilter:Ke[A.minFilter],wrapS:Ke[A.wrapS],wrapT:Ke[A.wrapT]};return e.samplers.push(t)-1}async processTextureAsync(A){let t=this.options,n=this.cache,s=this.json;if(n.textures.has(A))return n.textures.get(A);s.textures||(s.textures=[]),A instanceof Zt&&(A=await this.decompressTextureAsync(A,t.maxTextureSize));let B=A.userData.mimeType,g=this.processImage(A.image,A.format,A.flipY,B),E={sampler:this.processSampler(A)};B==="image/webp"?(E.extensions=E.extensions||{},E.extensions.EXT_texture_webp={source:g},this.extensionsUsed.EXT_texture_webp=!0,this.extensionsRequired.EXT_texture_webp=!0):E.source=g,A.name&&(E.name=A.name),await this._invokeAllAsync(async function(o){o.writeTexture&&await o.writeTexture(A,E)});let Q=s.textures.push(E)-1;return n.textures.set(A,Q),Q}async processMaterialAsync(A,e){let t=this.cache,n=this.json,s=e!==void 0&&e.hasAttribute("tangent"),B=A.normalMap?A.uuid+":"+s:A.uuid;if(t.materials.has(B))return t.materials.get(B);if(A.isShaderMaterial)return console.warn("GLTFExporter: THREE.ShaderMaterial not supported."),null;n.materials||(n.materials=[]);let g={pbrMetallicRoughness:{}};A.isMeshStandardMaterial!==!0&&A.isMeshBasicMaterial!==!0&&console.warn("GLTFExporter: Use MeshStandardMaterial or MeshBasicMaterial for best results.");let E=A.color.toArray().concat([A.opacity]);if(xt(E,[1,1,1,1])||(g.pbrMetallicRoughness.baseColorFactor=E),A.isMeshStandardMaterial?(g.pbrMetallicRoughness.metallicFactor=A.metalness,g.pbrMetallicRoughness.roughnessFactor=A.roughness):(g.pbrMetallicRoughness.metallicFactor=0,g.pbrMetallicRoughness.roughnessFactor=1),A.metalnessMap||A.roughnessMap){let o=await this.buildMetalRoughTextureAsync(A.metalnessMap,A.roughnessMap),C={index:await this.processTextureAsync(o),texCoord:o.channel};this.applyTextureTransform(C,o),g.pbrMetallicRoughness.metallicRoughnessTexture=C}if(A.map){let o={index:await this.processTextureAsync(A.map),texCoord:A.map.channel};this.applyTextureTransform(o,A.map),g.pbrMetallicRoughness.baseColorTexture=o}if(A.emissive){let o=A.emissive;if(Math.max(o.r,o.g,o.b)>0&&(g.emissiveFactor=A.emissive.toArray()),A.emissiveMap){let r={index:await this.processTextureAsync(A.emissiveMap),texCoord:A.emissiveMap.channel};this.applyTextureTransform(r,A.emissiveMap),g.emissiveTexture=r}}if(A.normalMap){let o=A.normalScale,C=o.x<0,r=s?o.y<0:o.y>0,I=A.normalMap;if(C||r){t.normalMaps.has(A.normalMap)===!1&&t.normalMaps.set(A.normalMap,{});let w=t.normalMaps.get(A.normalMap),a=`${C}:${r}`;w[a]===void 0&&(w[a]=await this.buildNormalMapTextureAsync(A.normalMap,C,r)),I=w[a]}let l={index:await this.processTextureAsync(I),texCoord:A.normalMap.channel};Math.abs(o.x)!==1&&(l.scale=Math.abs(o.x)),this.applyTextureTransform(l,A.normalMap),g.normalTexture=l}if(A.aoMap){let o={index:await this.processTextureAsync(A.aoMap),texCoord:A.aoMap.channel};A.aoMapIntensity!==1&&(o.strength=A.aoMapIntensity),this.applyTextureTransform(o,A.aoMap),g.occlusionTexture=o}A.transparent?g.alphaMode="BLEND":A.alphaTest>0&&(g.alphaMode="MASK",g.alphaCutoff=A.alphaTest),A.side===et&&(g.doubleSided=!0),A.name!==""&&(g.name=A.name),this.serializeUserData(A,g),await this._invokeAllAsync(async function(o){o.writeMaterialAsync&&await o.writeMaterialAsync(A,g)});let Q=n.materials.push(g)-1;return t.materials.set(B,Q),Q}async processMeshAsync(A){let e=this.cache,t=this.json,n=[A.geometry.uuid];if(Array.isArray(A.material))for(let p=0,y=A.material.length;p<y;p++)n.push(A.material[p].uuid);else n.push(A.material.uuid);let s=n.join(":");if(e.meshes.has(s))return e.meshes.get(s);let B=A.geometry,g;A.isLineSegments?g=TA.LINES:A.isLineLoop?g=TA.LINE_LOOP:A.isLine?g=TA.LINE_STRIP:A.isPoints?g=TA.POINTS:g=A.material.wireframe?TA.LINES:TA.TRIANGLES;let E={},Q={},o=[],C=[],r={uv:"TEXCOORD_0",uv1:"TEXCOORD_1",uv2:"TEXCOORD_2",uv3:"TEXCOORD_3",color:"COLOR_0",skinWeight:"WEIGHTS_0",skinIndex:"JOINTS_0"},I=B.getAttribute("normal");I!==void 0&&!this.isNormalizedNormalAttribute(I)&&(console.warn("THREE.GLTFExporter: Creating normalized normal attribute from the non-normalized one."),B.setAttribute("normal",this.createNormalizedNormalAttribute(I)));let l=null;for(let p in B.attributes){if(p.slice(0,5)==="morph")continue;let y=B.attributes[p];if(p=r[p]||p.toUpperCase(),!/^(POSITION|NORMAL|TANGENT|TEXCOORD_\d+|COLOR_\d+|JOINTS_\d+|WEIGHTS_\d+)$/.test(p)&&!p.startsWith("_")&&(p="_"+p),e.attributes.has(this.getUID(y))){Q[p]=e.attributes.get(this.getUID(y));continue}l=null;let c=y.array;p==="JOINTS_0"&&!(c instanceof Uint16Array)&&!(c instanceof Uint8Array)?(console.warn('GLTFExporter: Attribute "skinIndex" converted to type UNSIGNED_SHORT.'),l=li.Utils.toTypedBufferAttribute(y,Uint16Array)):(c instanceof Uint32Array||c instanceof Int32Array)&&!p.startsWith("_")&&(console.warn(`GLTFExporter: Attribute "${p}" converted to type FLOAT.`),l=li.Utils.toTypedBufferAttribute(y,Float32Array));let D=this.processAccessor(l||y,B);D!==null&&(p.startsWith("_")||this.detectMeshQuantization(p,y),Q[p]=D,e.attributes.set(this.getUID(y),D))}if(I!==void 0&&B.setAttribute("normal",I),Object.keys(Q).length===0)return null;if(A.morphTargetInfluences!==void 0&&A.morphTargetInfluences.length>0){let p=[],y=[],R={};if(A.morphTargetDictionary!==void 0)for(let c in A.morphTargetDictionary)R[A.morphTargetDictionary[c]]=c;for(let c=0;c<A.morphTargetInfluences.length;++c){let D={},x=!1;for(let L in B.morphAttributes){if(L!=="position"&&L!=="normal"){x||(console.warn("GLTFExporter: Only POSITION and NORMAL morph are supported."),x=!0);continue}let G=B.morphAttributes[L][c],k=L.toUpperCase(),_=B.attributes[L];if(e.attributes.has(this.getUID(G,!0))){D[k]=e.attributes.get(this.getUID(G,!0));continue}let F=G.clone();if(!B.morphTargetsRelative)for(let v=0,j=G.count;v<j;v++)for(let b=0;b<G.itemSize;b++)b===0&&F.setX(v,G.getX(v)-_.getX(v)),b===1&&F.setY(v,G.getY(v)-_.getY(v)),b===2&&F.setZ(v,G.getZ(v)-_.getZ(v)),b===3&&F.setW(v,G.getW(v)-_.getW(v));D[k]=this.processAccessor(F,B),e.attributes.set(this.getUID(_,!0),D[k])}C.push(D),p.push(A.morphTargetInfluences[c]),A.morphTargetDictionary!==void 0&&y.push(R[c])}E.weights=p,y.length>0&&(E.extras={},E.extras.targetNames=y)}let w=Array.isArray(A.material);if(w&&B.groups.length===0)return null;let a=!1;if(w&&B.index===null){let p=[];for(let y=0,R=B.attributes.position.count;y<R;y++)p[y]=y;B.setIndex(p),a=!0}let h=w?A.material:[A.material],u=w?B.groups:[{materialIndex:0,start:void 0,count:void 0}];for(let p=0,y=u.length;p<y;p++){let R={mode:g,attributes:Q};if(this.serializeUserData(B,R),C.length>0&&(R.targets=C),B.index!==null){let D=this.getUID(B.index);(u[p].start!==void 0||u[p].count!==void 0)&&(D+=":"+u[p].start+":"+u[p].count),e.attributes.has(D)?R.indices=e.attributes.get(D):(R.indices=this.processAccessor(B.index,B,u[p].start,u[p].count),e.attributes.set(D,R.indices)),R.indices===null&&delete R.indices}let c=await this.processMaterialAsync(h[u[p].materialIndex],B);c!==null&&(R.material=c),o.push(R)}a===!0&&B.setIndex(null),E.primitives=o,t.meshes||(t.meshes=[]),await this._invokeAllAsync(function(p){p.writeMesh&&p.writeMesh(A,E)});let M=t.meshes.push(E)-1;return e.meshes.set(s,M),M}detectMeshQuantization(A,e){if(this.extensionsUsed[AE])return;let t;switch(e.array.constructor){case Int8Array:t="byte";break;case Uint8Array:t="unsigned byte";break;case Int16Array:t="short";break;case Uint16Array:t="unsigned short";break;default:return}e.normalized&&(t+=" normalized");let n=A.split("_",1)[0];Mo[n]&&Mo[n].includes(t)&&(this.extensionsUsed[AE]=!0,this.extensionsRequired[AE]=!0)}processCamera(A){let e=this.json;e.cameras||(e.cameras=[]);let t=A.isOrthographicCamera,n={type:t?"orthographic":"perspective"};return t?n.orthographic={xmag:A.right,ymag:A.top,zfar:A.far<=0?.001:A.far,znear:A.near<0?0:A.near}:n.perspective={aspectRatio:A.aspect,yfov:Gn.degToRad(A.fov),zfar:A.far<=0?.001:A.far,znear:A.near<0?0:A.near},A.name!==""&&(n.name=A.type),e.cameras.push(n)-1}processAnimation(A,e){let t=this.json,n=this.nodeMap;t.animations||(t.animations=[]),A=li.Utils.mergeMorphTargetTracks(A.clone(),e);let s=A.tracks,B=[],g=[];for(let Q=0;Q<s.length;++Q){let o=s[Q],C=jA.parseTrackName(o.name),r=jA.findNode(e,C.nodeName),I=mo[C.propertyName];if(C.objectName==="bones"&&(r.isSkinnedMesh===!0?r=r.skeleton.getBoneByName(C.objectIndex):r=void 0),!r||!I){console.warn('THREE.GLTFExporter: Could not export animation track "%s".',o.name);continue}let l=1,w=o.values.length/o.times.length;I===mo.morphTargetInfluences&&(w/=r.morphTargetInfluences.length);let a;o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline===!0?(a="CUBICSPLINE",w/=3):o.getInterpolation()===Ei?a="STEP":a="LINEAR",g.push({input:this.processAccessor(new Ee(o.times,l)),output:this.processAccessor(new Ee(o.values,w)),interpolation:a}),B.push({sampler:g.length-1,target:{node:n.get(r),path:I}})}let E={name:A.name||"clip_"+t.animations.length,samplers:g,channels:B};return this.serializeUserData(A,E),t.animations.push(E),t.animations.length-1}processSkin(A){let e=this.json,t=this.nodeMap,n=e.nodes[t.get(A)],s=A.skeleton;if(s===void 0)return null;let B=A.skeleton.bones[0];if(B===void 0)return null;let g=[],E=new Float32Array(s.bones.length*16),Q=new $A;for(let C=0;C<s.bones.length;++C)g.push(t.get(s.bones[C])),Q.copy(s.boneInverses[C]),Q.multiply(A.bindMatrix).toArray(E,C*16);return e.skins===void 0&&(e.skins=[]),e.skins.push({inverseBindMatrices:this.processAccessor(new Ee(E,16)),joints:g,skeleton:t.get(B)}),n.skin=e.skins.length-1}async processNodeAsync(A){let e=this.json,t=this.options,n=this.nodeMap;if(e.nodes||(e.nodes=[]),A.pivot!==null)return await this._processNodeWithPivotAsync(A);let s={};if(t.trs){let g=A.quaternion.toArray(),E=A.position.toArray(),Q=A.scale.toArray();xt(g,[0,0,0,1])||(s.rotation=g),xt(E,[0,0,0])||(s.translation=E),xt(Q,[1,1,1])||(s.scale=Q)}else A.matrixAutoUpdate&&A.updateMatrix(),Yh(A.matrix)===!1&&(s.matrix=A.matrix.elements);if(A.name!==""&&(s.name=String(A.name)),this.serializeUserData(A,s),A.isMesh||A.isLine||A.isPoints){let g=await this.processMeshAsync(A);g!==null&&(s.mesh=g)}else A.isCamera&&(s.camera=this.processCamera(A));A.isSkinnedMesh&&this.skins.push(A);let B=e.nodes.push(s)-1;if(n.set(A,B),A.children.length>0){let g=[];for(let E=0,Q=A.children.length;E<Q;E++){let o=A.children[E];if(o.visible||t.onlyVisible===!1){let C=await this.processNodeAsync(o);C!==null&&g.push(C)}}g.length>0&&(s.children=g)}return await this._invokeAllAsync(function(g){g.writeNode&&g.writeNode(A,s)}),B}async _processNodeWithPivotAsync(A){let e=this.json,t=this.options,n=this.nodeMap,s=A.pivot,B={},g=A.quaternion.toArray(),E=[A.position.x+s.x,A.position.y+s.y,A.position.z+s.z],Q=A.scale.toArray();xt(g,[0,0,0,1])||(B.rotation=g),xt(E,[0,0,0])||(B.translation=E),xt(Q,[1,1,1])||(B.scale=Q),B.extras={pivot:s.toArray()},A.name!==""&&(B.name=String(A.name)),this.serializeUserData(A,B);let o=e.nodes.push(B)-1;n.set(A,o);let C={},r=[-s.x,-s.y,-s.z];if(xt(r,[0,0,0])||(C.translation=r),A.isMesh||A.isLine||A.isPoints){let w=await this.processMeshAsync(A);w!==null&&(C.mesh=w)}else A.isCamera&&(C.camera=this.processCamera(A));A.isSkinnedMesh&&this.skins.push(A);let l=[e.nodes.push(C)-1];if(A.children.length>0){let w=[];for(let a=0,h=A.children.length;a<h;a++){let u=A.children[a];if(u.visible||t.onlyVisible===!1){let M=await this.processNodeAsync(u);M!==null&&w.push(M)}}w.length>0&&(C.children=w)}return B.children=l,await this._invokeAllAsync(function(w){w.writeNode&&w.writeNode(A,B)}),o}async processSceneAsync(A){let e=this.json,t=this.options;e.scenes||(e.scenes=[],e.scene=0);let n={};A.name!==""&&(n.name=A.name),e.scenes.push(n);let s=[];for(let B=0,g=A.children.length;B<g;B++){let E=A.children[B];if(E.visible||t.onlyVisible===!1){let Q=await this.processNodeAsync(E);Q!==null&&s.push(Q)}}s.length>0&&(n.nodes=s),this.serializeUserData(A,n)}async processObjectsAsync(A){let e=new _t;e.name="AuxScene";for(let t=0;t<A.length;t++)e.children.push(A[t]);await this.processSceneAsync(e)}async processInputAsync(A){let e=this.options;A=A instanceof Array?A:[A],await this._invokeAllAsync(function(n){n.beforeParse&&n.beforeParse(A)});let t=[];for(let n=0;n<A.length;n++)A[n]instanceof _t?await this.processSceneAsync(A[n]):t.push(A[n]);t.length>0&&await this.processObjectsAsync(t);for(let n=0;n<this.skins.length;++n)this.processSkin(this.skins[n]);if(A.length===1)for(let n=0;n<e.animations.length;++n)this.processAnimation(e.animations[n],A[0]);else for(let n=0;n<A.length;n++){let s=e.animations[n]||[];for(let B=0;B<s.length;++B)this.processAnimation(s[B],A[n])}await this._invokeAllAsync(function(n){n.afterParse&&n.afterParse(A)})}async _invokeAllAsync(A){for(let e=0,t=this.plugins.length;e<t;e++)await A(this.plugins[e])}},nE=class{constructor(A){this.writer=A,this.name="KHR_lights_punctual"}writeNode(A,e){if(!A.isLight)return;if(!A.isDirectionalLight&&!A.isPointLight&&!A.isSpotLight){console.warn("THREE.GLTFExporter: Only directional, point, and spot lights are supported.",A);return}let t=this.writer,n=t.json,s=t.extensionsUsed,B={};A.name&&(B.name=A.name),B.color=A.color.toArray(),B.intensity=A.intensity,A.isDirectionalLight?B.type="directional":A.isPointLight?(B.type="point",A.distance>0&&(B.range=A.distance)):A.isSpotLight&&(B.type="spot",A.distance>0&&(B.range=A.distance),B.spot={},B.spot.innerConeAngle=(1-A.penumbra)*A.angle,B.spot.outerConeAngle=A.angle),A.decay!==void 0&&A.decay!==2&&console.warn("THREE.GLTFExporter: Light decay may be lost. glTF is physically-based, and expects light.decay=2."),A.target&&(A.target.parent!==A||A.target.position.x!==0||A.target.position.y!==0||A.target.position.z!==-1)&&console.warn("THREE.GLTFExporter: Light direction may be lost. For best results, make light.target a child of the light with position 0,0,-1."),s[this.name]||(n.extensions=n.extensions||{},n.extensions[this.name]={lights:[]},s[this.name]=!0);let g=n.extensions[this.name].lights;g.push(B),e.extensions=e.extensions||{},e.extensions[this.name]={light:g.length-1}}},sE=class{constructor(A){this.writer=A,this.name="KHR_materials_unlit"}async writeMaterialAsync(A,e){if(!A.isMeshBasicMaterial)return;let n=this.writer.extensionsUsed;e.extensions=e.extensions||{},e.extensions[this.name]={},n[this.name]=!0,e.pbrMetallicRoughness.metallicFactor=0,e.pbrMetallicRoughness.roughnessFactor=.9}},BE=class{constructor(A){this.writer=A,this.name="KHR_materials_clearcoat"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.clearcoat===0)return;let t=this.writer,n=t.extensionsUsed,s={};if(s.clearcoatFactor=A.clearcoat,A.clearcoatMap){let B={index:await t.processTextureAsync(A.clearcoatMap),texCoord:A.clearcoatMap.channel};t.applyTextureTransform(B,A.clearcoatMap),s.clearcoatTexture=B}if(s.clearcoatRoughnessFactor=A.clearcoatRoughness,A.clearcoatRoughnessMap){let B={index:await t.processTextureAsync(A.clearcoatRoughnessMap),texCoord:A.clearcoatRoughnessMap.channel};t.applyTextureTransform(B,A.clearcoatRoughnessMap),s.clearcoatRoughnessTexture=B}if(A.clearcoatNormalMap){let B={index:await t.processTextureAsync(A.clearcoatNormalMap),texCoord:A.clearcoatNormalMap.channel};A.clearcoatNormalScale.x!==1&&(B.scale=A.clearcoatNormalScale.x),t.applyTextureTransform(B,A.clearcoatNormalMap),s.clearcoatNormalTexture=B}e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},gE=class{constructor(A){this.writer=A,this.name="KHR_materials_dispersion"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.dispersion===0)return;let n=this.writer.extensionsUsed,s={};s.dispersion=A.dispersion,e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},EE=class{constructor(A){this.writer=A,this.name="KHR_materials_iridescence"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.iridescence===0)return;let t=this.writer,n=t.extensionsUsed,s={};if(s.iridescenceFactor=A.iridescence,A.iridescenceMap){let B={index:await t.processTextureAsync(A.iridescenceMap),texCoord:A.iridescenceMap.channel};t.applyTextureTransform(B,A.iridescenceMap),s.iridescenceTexture=B}if(s.iridescenceIor=A.iridescenceIOR,s.iridescenceThicknessMinimum=A.iridescenceThicknessMinimum,s.iridescenceThicknessMaximum=A.iridescenceThicknessMaximum,A.iridescenceThicknessMap){let B={index:await t.processTextureAsync(A.iridescenceThicknessMap),texCoord:A.iridescenceThicknessMap.channel};t.applyTextureTransform(B,A.iridescenceThicknessMap),s.iridescenceThicknessTexture=B}e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},QE=class{constructor(A){this.writer=A,this.name="KHR_materials_transmission"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.transmission===0)return;let t=this.writer,n=t.extensionsUsed,s={};if(s.transmissionFactor=A.transmission,A.transmissionMap){let B={index:await t.processTextureAsync(A.transmissionMap),texCoord:A.transmissionMap.channel};t.applyTextureTransform(B,A.transmissionMap),s.transmissionTexture=B}e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},oE=class{constructor(A){this.writer=A,this.name="KHR_materials_volume"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.transmission===0)return;let t=this.writer,n=t.extensionsUsed,s={};if(s.thicknessFactor=A.thickness,A.thicknessMap){let B={index:await t.processTextureAsync(A.thicknessMap),texCoord:A.thicknessMap.channel};t.applyTextureTransform(B,A.thicknessMap),s.thicknessTexture=B}A.attenuationDistance!==1/0&&(s.attenuationDistance=A.attenuationDistance),s.attenuationColor=A.attenuationColor.toArray(),e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},rE=class{constructor(A){this.writer=A,this.name="KHR_materials_ior"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.ior===1.5)return;let n=this.writer.extensionsUsed,s={};s.ior=A.ior,e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},IE=class{constructor(A){this.writer=A,this.name="KHR_materials_specular"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.specularIntensity===1&&A.specularColor.equals(Uh)&&!A.specularIntensityMap&&!A.specularColorMap)return;let t=this.writer,n=t.extensionsUsed,s={};if(A.specularIntensityMap){let B={index:await t.processTextureAsync(A.specularIntensityMap),texCoord:A.specularIntensityMap.channel};t.applyTextureTransform(B,A.specularIntensityMap),s.specularTexture=B}if(A.specularColorMap){let B={index:await t.processTextureAsync(A.specularColorMap),texCoord:A.specularColorMap.channel};t.applyTextureTransform(B,A.specularColorMap),s.specularColorTexture=B}s.specularFactor=A.specularIntensity,s.specularColorFactor=A.specularColor.toArray(),e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},CE=class{constructor(A){this.writer=A,this.name="KHR_materials_sheen"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.sheen==0)return;let t=this.writer,n=t.extensionsUsed,s={};if(A.sheenRoughnessMap){let B={index:await t.processTextureAsync(A.sheenRoughnessMap),texCoord:A.sheenRoughnessMap.channel};t.applyTextureTransform(B,A.sheenRoughnessMap),s.sheenRoughnessTexture=B}if(A.sheenColorMap){let B={index:await t.processTextureAsync(A.sheenColorMap),texCoord:A.sheenColorMap.channel};t.applyTextureTransform(B,A.sheenColorMap),s.sheenColorTexture=B}s.sheenRoughnessFactor=A.sheenRoughness,s.sheenColorFactor=A.sheenColor.toArray(),e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},aE=class{constructor(A){this.writer=A,this.name="KHR_materials_anisotropy"}async writeMaterialAsync(A,e){if(!A.isMeshPhysicalMaterial||A.anisotropy==0)return;let t=this.writer,n=t.extensionsUsed,s={};if(A.anisotropyMap){let B={index:await t.processTextureAsync(A.anisotropyMap)};t.applyTextureTransform(B,A.anisotropyMap),s.anisotropyTexture=B}s.anisotropyStrength=A.anisotropy,s.anisotropyRotation=A.anisotropyRotation,e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},cE=class{constructor(A){this.writer=A,this.name="KHR_materials_emissive_strength"}async writeMaterialAsync(A,e){if(!A.isMeshStandardMaterial||A.emissiveIntensity===1)return;let n=this.writer.extensionsUsed,s={};s.emissiveStrength=A.emissiveIntensity,e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},hE=class{constructor(A){this.writer=A,this.name="EXT_materials_bump"}async writeMaterialAsync(A,e){if(!A.isMeshStandardMaterial||A.bumpScale===1&&!A.bumpMap)return;let t=this.writer,n=t.extensionsUsed,s={};if(A.bumpMap){let B={index:await t.processTextureAsync(A.bumpMap),texCoord:A.bumpMap.channel};t.applyTextureTransform(B,A.bumpMap),s.bumpTexture=B}s.bumpFactor=A.bumpScale,e.extensions=e.extensions||{},e.extensions[this.name]=s,n[this.name]=!0}},lE=class{constructor(A){this.writer=A,this.name="EXT_mesh_gpu_instancing"}writeNode(A,e){if(!A.isInstancedMesh)return;let t=this.writer,n=A,s=new Float32Array(n.count*3),B=new Float32Array(n.count*4),g=new Float32Array(n.count*3),E=new $A,Q=new T,o=new $e,C=new T;for(let I=0;I<n.count;I++)n.getMatrixAt(I,E),E.decompose(Q,o,C),Q.toArray(s,I*3),o.toArray(B,I*4),C.toArray(g,I*3);let r={TRANSLATION:t.processAccessor(new Ee(s,3)),ROTATION:t.processAccessor(new Ee(B,4)),SCALE:t.processAccessor(new Ee(g,3))};n.instanceColor&&(r._COLOR_0=t.processAccessor(n.instanceColor)),e.extensions=e.extensions||{},e.extensions[this.name]={attributes:r},t.extensionsUsed[this.name]=!0,t.extensionsRequired[this.name]=!0}};li.Utils={insertKeyframe:function(i,A){let t=i.getValueSize(),n=new i.TimeBufferType(i.times.length+1),s=new i.ValueBufferType(i.values.length+t),B=i.createInterpolant(new i.ValueBufferType(t)),g;if(i.times.length===0){n[0]=A;for(let E=0;E<t;E++)s[E]=0;g=0}else if(A<i.times[0]){if(Math.abs(i.times[0]-A)<.001)return 0;n[0]=A,n.set(i.times,1),s.set(B.evaluate(A),0),s.set(i.values,t),g=0}else if(A>i.times[i.times.length-1]){if(Math.abs(i.times[i.times.length-1]-A)<.001)return i.times.length-1;n[n.length-1]=A,n.set(i.times,0),s.set(i.values,0),s.set(B.evaluate(A),i.values.length),g=n.length-1}else for(let E=0;E<i.times.length;E++){if(Math.abs(i.times[E]-A)<.001)return E;if(i.times[E]<A&&i.times[E+1]>A){n.set(i.times.slice(0,E+1),0),n[E+1]=A,n.set(i.times.slice(E+1),E+2),s.set(i.values.slice(0,(E+1)*t),0),s.set(B.evaluate(A),(E+1)*t),s.set(i.values.slice((E+1)*t),(E+2)*t),g=E+1;break}}return i.times=n,i.values=s,g},mergeMorphTargetTracks:function(i,A){let e=[],t={},n=i.tracks;for(let s=0;s<n.length;++s){let B=n[s],g=jA.parseTrackName(B.name),E=jA.findNode(A,g.nodeName);if(g.propertyName!=="morphTargetInfluences"||g.propertyIndex===void 0){e.push(B);continue}if(B.createInterpolant!==B.InterpolantFactoryMethodDiscrete&&B.createInterpolant!==B.InterpolantFactoryMethodLinear){if(B.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline)throw new Error("THREE.GLTFExporter: Cannot merge tracks with glTF CUBICSPLINE interpolation.");console.warn("THREE.GLTFExporter: Morph target interpolation mode not yet supported. Using LINEAR instead."),B=B.clone(),B.setInterpolation(Ni)}let Q=E.morphTargetInfluences.length,o=E.morphTargetDictionary[g.propertyIndex];if(o===void 0)throw new Error("THREE.GLTFExporter: Morph target name not found: "+g.propertyIndex);let C;if(t[E.uuid]===void 0){C=B.clone();let I=new C.ValueBufferType(Q*C.times.length);for(let l=0;l<C.times.length;l++)I[l*Q+o]=C.values[l];C.name=(g.nodeName||"")+".morphTargetInfluences",C.values=I,t[E.uuid]=C,e.push(C);continue}let r=B.createInterpolant(new B.ValueBufferType(1));C=t[E.uuid];for(let I=0;I<C.times.length;I++)C.values[I*Q+o]=r.evaluate(C.times[I]);for(let I=0;I<B.times.length;I++){let l=this.insertKeyframe(C,B.times[I]);C.values[l*Q+o]=B.values[I]}}return i.tracks=e,i},toTypedBufferAttribute:function(i,A){let e=new Ee(new A(i.count*i.itemSize),i.itemSize,!1);if(!i.normalized&&!i.isInterleavedBufferAttribute)return e.array.set(i.array),e;for(let t=0,n=i.count;t<n;t++)for(let s=0;s<i.itemSize;s++)e.setComponent(t,s,i.getComponent(t,s));return e}}});var ii=class extends TypeError{};function FE(i,A,e,t){for(let n=0;n<A.length;n++){let s=A[n];if(s!==void 0&&typeof s!="number"&&typeof s!="boolean")throw new ii("Expected a number or boolean for argument "+(n+1)+" of "+i+".")}if(!e){if(A.length!==t||A.includes(void 0)){let n=A.length===t?A.filter(s=>s!==void 0).length:A.length;throw new ii("Expected "+t+" explicit argument"+(t===1?"":"s")+" for "+i+", received "+n+". To retain defaults, use veyrac build --metadata or veyra build without --strip.")}return}if(A.length>e.params.length)throw new ii("Too many arguments.");for(let n=0;n<e.params.length;n++){let s=e.params[n];if(A[n]===void 0){if(s.default===void 0)throw new ii("Missing argument "+s.name+".");A[n]=s.default}}}var qh=new Set("= += -= *= /= %= |= &= ^= <<= >>= >>>=".split(" ")),$h=new Set("if else unless match true false fn pub const state rng big buffer mask field let var repeat each for in while break continue return guard net tensor kernel world volume test assert packet".split(" "));var al=new TextEncoder;var Oo=i=>Number.isFinite(i)?i:String(i),Tn=(i,A)=>A==="bool"?!!i:Oo(i),ut=class extends WebAssembly.RuntimeError{constructor(A,e,t){super(t),this.name="VeyraFault",Object.assign(this,A,e)}toString(){return this.excerpt?`${this.file}:${this.line}:${this.column}  ${this.code}  ${this.message}
${this.excerpt}
${" ".repeat(Math.max(0,Math.min(320,this.column-1)))}^`:`${this.file}:${this.line}:${this.column}  ${this.code}  ${this.message}`}};function UE({sites:i,files:A,lines:e}){let t=0,n=0,s=1/0,B=0,g,E,Q=[],o=[],C,r,I=-1;function l(u){let M=i[u];return{code:M.code,file:A[M.source],line:M.line,column:M.column,fn:M.fn,excerpt:e[M.source][M.line]}}function w({trace:u=0,step:M,line:p,file:y,skip:R=0,coverage:c=!1}={}){if(C=c?new Float64Array(i.length):void 0,!Number.isInteger(u)||u<0||u>1e4)throw RangeError("Keep between 0 and 10000 trace events.");for(let D of[M,p])if(D!=null&&(!Number.isSafeInteger(D)||D<1))throw RangeError("Lines and steps start at one.");t=0,I=-1,n=u,s=M??1/0,B=R,g=p,E=y,Q.length=0,o.length=0}function a(){if(!C)return[];let u=[];for(let M=0;M<i.length;M++){let p=i[M];if(p.code!=="V0000"||p.fn.startsWith("$")||p.generated)continue;let{file:y,line:R,column:c,fn:D}=l(M);u.push({id:M,file:y,line:R,column:c,fn:D,hits:C[M]})}return u}function h(){let u=o.length;return Array.from({length:u},(M,p)=>({step:t-u+p+1,...l(o[(t-u+p)%u])}))}return{begin(){I=-1},observe(u){r=u},watch:w,history:h,coverage:a,get steps(){return t},hooks:{step(u){let M=i[u];return M.beginSamples&&(I=-1),M.nextSample&&I++,C&&C[u]++,n&&(o[t%n]=u),t++,r?+r.accept(u,t):+(t===s||t>B&&g===M.line&&(!E||E===A[M.source]))},value(u){Q.push(u)},frame(u){let M=i[u],p=Object.fromEntries(M.visible.slice(0,Q.length).map(([y,R],c)=>[y,Tn(Q[c],R)]));if(Q.length=0,r)r.frame(u,t,p);else throw new ut(l(u),{step:t,locals:p},"Paused before statement.")},trap(u,M,p){let y=i[u],R=l(u),c=Object.fromEntries(y.visible.map(([L,G],k)=>[L,Tn(Q[k],G)]));Q.length=0;let D={step:t,locals:c,...I>=0?{trial:I}:{}},x;switch(y.code){case"V3001":if(y.rangeLength!==void 0){Object.assign(D,{buffer:y.buffer,start:M,end:p,length:y.rangeLength}),x=`Cannot fill ${y.buffer} from ${M} to ${p}. Use 0 <= start <= end <= ${y.rangeLength}.`;break}D.index=M,D.length=p,D.buffer=y.buffer,x=`Index ${M} is out of bounds for ${y.buffer} (length ${p}).`;break;case"V3002":D.left=M,D.right=p,D.operator=y.op,x=p===0?"Integer division or remainder by zero.":"Signed integer division overflow.";break;case"V3003":x="Assertion failed.",y.op&&(D.actual=Tn(M,y.ty),D.expected=Tn(p,y.ty),D.operator=y.op,x=`Assertion failed. Expected ${D.actual} ${y.op} ${D.expected}.`);break;case"V3004":x="Execution budget exhausted.";break;case"V3007":D.big=y.big.name,D.operation=y.big.operation,D.precision=y.big.precision,x=D.big+"."+D.operation+" failed. Check the "+D.precision+"-digit capacity and any divisor.";break;case"V3006":D.stream=y.random.name,D.operation=y.random.operation,D.actual=p,D.expected=M,x=D.operation==="roll"?"A die needs at least one side.":"Expected a non-empty random range with lo < hi. Received "+p+" and "+M+".";break;case"V3005":{let{name:L,operation:G,issue:k,capacity:_}=y.collection;D.collection=L,D.operation=G,D.capacity=_,k==="index"?(D.index=M,y.op==="<"&&(D.length=p),x=M<0?"Negative index "+M+" for "+L+".":"Index "+M+" is outside "+L+" (length "+p+")."):k==="empty"?x="Cannot call "+G+" on empty "+L+".":x=L+"."+G+" exceeds capacity "+_+".";break}default:x="Paused before statement."}throw new ut(R,D,x)}}}}var Zo=new Set("inside index chunkId get material markAll detail set clear sample ray ball carve paint stroke tunnel mesh".split(" ")),dl=new Set("width height depth side chunks chunkX chunkY chunkZ spacing solid vertices triangles dirty cells density filled indices positions normals materials block smooth faceted hitX hitY hitZ distance".split(" "));function GB(i,A){let e=i.manifest?.volumes?.find(E=>E.name===A);if(!e)throw Error("Volume not found: "+A);let t=E=>i.arrays[A+"_"+E],n=E=>i.exports[A+"_"+E].value,s={};for(let E of Zo)s[E]=(...Q)=>i.call(A+"_"+E,...Q);function B(){let E=[];for(let[Q,o]of t("dirty").entries()){let C=o>>>0;for(;C;){let r=Q*32+31-Math.clz32(C&-C);r<e.chunks&&E.push(r),C=(C&C-1)>>>0}}return E}function g(E,Q=2,o=!1){if(!Number.isInteger(E)||E<0||E>=e.chunks)throw RangeError("Bad chunk index");if(!Number.isInteger(Q)||Q<0||Q>2)throw RangeError("Use style 0 (blocks), 1 (facets) or 2 (smooth).");let C=i.call(A+"_mesh",E,Q);if(C<0)throw Error("Invalid volume extraction");let r=n("vertices"),I=(l,w)=>o?t(l).slice(0,w):t(l).subarray(0,w);return{positions:I("positions",r*3),normals:I("normals",r*3),indices:I("indices",C*3),materials:I("materials",r),vertices:r,triangles:C}}return{...s,spec:e,dirtyChunks:B,mesh:g,get cells(){return t("cells")},get density(){return t("density")},get solid(){return n("solid")},get spacing(){return n("spacing")},get hit(){let E=n("distance");return E<0?null:{x:n("hitX"),y:n("hitY"),z:n("hitZ"),distance:E}}}}var ul=new TextEncoder;var yl=new Set("if unless guard while repeat return match assert in else".split(" "));var Hl=Object.freeze({trigger:"call",state:"before-call",reverted:!1,progressReverted:!1,discardedCalls:0,resized:Object.freeze([])});var Yl=Object.freeze({input:1048576,output:8388608,defaultStorage:268435456,maximumStorage:2147418112});var zo={int:Int32Array,bool:Int32Array,real:Float32Array,double:Float64Array},hf=Uint8Array.of(0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,9,1,7,0,65,0,253,15,26,11);function Wo(i){let A=WebAssembly.Module.customSections(i,"veyra")[0];if(!A)return null;let e=JSON.parse(new TextDecoder().decode(A));for(let t of e?.functions??[])for(let n of t.params??[])(n.type==="real"||n.type==="double")&&["-0","NaN","Infinity","-Infinity"].includes(n.default)&&(n.default=Number(n.default));return e}function HB(i,A={math:Math}){let e=i instanceof WebAssembly.Module?i:new WebAssembly.Module(i.bytes??i),t=i.manifest||Wo(e),n=t?.debug?UE(t.debug):null,s=new WebAssembly.Instance(e,n?{...A,debug:n.hooks}:A),B=s.exports,g=Object.create(null);for(let I of t?.arrays??[]){let l=I.kind==="mask",w=l?Uint32Array:I.storage==="byte"?Uint8Array:zo[I.ty],a=l?Math.ceil(I.size/32):I.size;if(!t.growth)g[I.name]=new w(B.memory.buffer,I.offset,a);else{let h;Object.defineProperty(g,I.name,{enumerable:!0,get(){let u=B.memory.buffer,M=I.offset+(I.flex?B[I.flex.start].value:0),p=I.flex?B[I.flex.room].value:a;if(M<I.offset||p<0||p>a)throw RangeError("Invalid growable array state.");return(!h||h.buffer!==u||h.byteOffset!==M||h.length!==p)&&(h=new w(u,M,p)),h}})}}let E=B.$collectionFault,Q=B.$randomFault,o=B.$bigFault;function C(I,l){if(n?.begin(),!E&&!Q&&!o)return B[I](...l);o&&(o.value=0),E&&(E.value=0),Q&&(Q.value=0);try{return B[I](...l)}catch(w){let a=t?.bigFaults?.[o?.value-1];if(o&&(o.value=0),a&&w instanceof WebAssembly.RuntimeError){let{file:G,line:k,column:_,operation:F,precision:v}=a;throw new ut({file:G,line:k,column:_,fn:a.fn??I,code:"V3007",excerpt:""},{step:0,locals:{},big:a.name,operation:F,precision:v},a.name+"."+F+" failed. Check the "+v+"-digit capacity and any divisor.")}let h=t?.randomFaults?.[Q?.value-1],u=t?.collectionFaults?.[E?.value-1];if(E&&(E.value=0),Q&&(Q.value=0),h&&w instanceof WebAssembly.RuntimeError){let{file:G,line:k,column:_,operation:F}=h;throw new ut({file:G,line:k,column:_,fn:h.fn??I,code:"V3006",excerpt:""},{step:0,locals:{},stream:h.name,operation:F},F==="roll"?"A die needs at least one side.":"Expected a non-empty random range with lo < hi.")}if(!u||!(w instanceof WebAssembly.RuntimeError))throw w;let{file:M,line:p,column:y,operation:R,capacity:c,issue:D}=u,x=u.name+"."+R,L=D==="index"?"Index outside the current length of "+u.name+".":D==="empty"?x+" cannot read an empty collection.":x+" exceeds capacity "+c+".";throw new ut({file:M,line:p,column:y,fn:u.fn??I,code:"V3005",excerpt:""},{step:0,locals:{},collection:u.name,operation:R,capacity:c},L)}}function r(I,...l){if(typeof B[I]!="function")throw Error(`No exported function named ${I}.`);let w=t?.functions.find(h=>h.name===I);FE(I,l,w,B[I].length);let a=C(I,l);return w?.result==="bool"?!!a:a}return{module:e,instance:s,manifest:t,exports:B,arrays:g,call:r,...n?{inspector:n}:null}}mB();mB();var SB=class{constructor(A,{material:e,color:t,style:n=2,spacing:s=1}={}){this.volume=A,this.group=new at,this.group.name=A.spec.name,this.chunks=new Map,this.ownsMaterial=!e,this.material=e??new Ki({vertexColors:!0,roughness:.94}),this.color=t??((B,g,E,Q,o,C)=>C.setHSL(o*.182%1,.3,.44)),this.triangles=0,this.vertices=0,this.bytes=0,this.style=-1,this.setStyle(n,s)}setStyle(A,e=this.volume.spacing){if(!Number.isInteger(A)||A<0||A>2)throw RangeError("Choose style 0, 1 or 2.");if(!Number.isInteger(e)||![1,2,4,8,16,32].includes(e)||!this.volume.detail(e))throw RangeError("Spacing must be a power of two within the chunk edge.");return this.style!==A&&(this.volume.markAll(),this.style=A),this.update()}#e(A,e){let t=new ht,{positions:n,normals:s,indices:B,materials:g,vertices:E,triangles:Q}=A,o=this.style!==2,C=o?B.length:E,r=new Float32Array(3*C),I=new Float32Array(3*C),l=new Float32Array(3*C),w=new Ee(r,3),a=new Ee(l,3);if(t.setAttribute("position",w),t.setAttribute("normal",a),t.setAttribute("color",new Ee(I,3)),o){for(let c=0;c<C;c++){let D=B[c]*3;w.setXYZ(c,n[D],n[D+1],n[D+2])}t.computeVertexNormals()}else r.set(n),l.set(s),t.setIndex(new Ee(Uint16Array.from(B),1));let h=new T,u=new T,M=new LA,p=c=>{h.fromBufferAttribute(w,c),u.fromBufferAttribute(a,c);let D=g[o?B[c]:c];if(this.style===0){let x=(c/3|0)*3,L=this.volume.spacing,G=(k,_)=>Math.round(((w.getComponent(x,k)+w.getComponent(x+1,k)+w.getComponent(x+2,k))/3-L*.5*_)/L)*L;D=this.volume.material(G(0,u.x),G(1,u.y),G(2,u.z))||D}this.color(h.x,h.y,h.z,u,D,M),I[3*c]=M.r,I[3*c+1]=M.g,I[3*c+2]=M.b};for(let c=0;c<C;c++)if(this.style===0&&c%3){let D=c-c%3;I[c*3]=I[D*3],I[c*3+1]=I[D*3+1],I[c*3+2]=I[D*3+2]}else p(c);t.computeBoundingBox(),t.computeBoundingSphere();let y=new Fe(t,this.material);y.name="chunk-"+e,y.castShadow=y.receiveShadow=!0;let R=r.byteLength+l.byteLength+I.byteLength+(t.index?.array.byteLength??0);return{mesh:y,bytes:R,vertices:C,triangles:Q}}#A(A){let e=this.chunks.get(A);e&&(this.triangles-=e.triangles,this.vertices-=e.vertices,this.bytes-=e.bytes,this.group.remove(e.mesh),e.mesh.geometry.dispose(),this.chunks.delete(A))}update(A=1/0){if(!(A===1/0||Number.isInteger(A)&&A>0))throw RangeError("Positive chunk limit required.");let e=performance.now(),t=this.volume.dirtyChunks(),n=0,s=0;for(let B of t){if(n===A)break;let g=performance.now(),E=this.volume.mesh(B,this.style);s+=performance.now()-g,n++;let Q;try{E.triangles&&(Q=this.#e(E,B))}catch(o){throw this.volume.markAll(),o}this.#A(B),Q&&(this.chunks.set(B,Q),this.group.add(Q.mesh),this.triangles+=Q.triangles,this.vertices+=Q.vertices,this.bytes+=Q.bytes)}return this.last={processed:n,pending:t.length-n,extraction:s,elapsed:performance.now()-e,triangles:this.triangles,vertices:this.vertices,bytes:this.bytes},this.last}async glb(){this.volume.dirtyChunks().length&&this.update();let{GLTFExporter:A}=await Promise.resolve().then(()=>(Go(),Uo)),e=new at;e.name=this.group.name,e.userData={style:this.style,spacing:this.volume.spacing,triangles:this.triangles};let t=new Ki({vertexColors:!0,roughness:.93,metalness:0});for(let[n,{mesh:s}]of[...this.chunks].sort(([B],[g])=>B-g)){let B=new Fe(s.geometry,t);B.name="chunk-"+n,e.add(B)}try{return await new A().parseAsync(e,{binary:!0,onlyVisible:!0})}finally{e.clear(),t.dispose()}}dispose(){for(let A of this.chunks.keys())this.#A(A);this.group.removeFromParent(),this.ownsMaterial&&this.material.dispose()}};var vh=new LA(16244394),bh=new LA(12022595),Jh=new LA(9654327),_h=new LA(8623681),Kh=new LA(3759159);function Oh(i,A,e,t,n,s){let B=A+.9*Math.sin(i/4)+1.2*Math.sin(e/3),g=.5+.5*Math.sin(B*2.8),E=Math.pow(g,4),Q=.63+.37*Math.min(1,Math.hypot(i-23,e-16)/11);n===2?s.copy(_h).lerp(Kh,g*.34+.4*(1-t.y)):s.copy(vh).lerp(bh,.15+.42*g).lerp(Jh,E*.35),s.multiplyScalar(Q*(A<6?.68:1))}function Zh(){let i=new Fe(new Vt(340,340),new At({vertexShader:`varying vec3 world;
        void main() {
          vec4 p = modelMatrix * vec4(position, 1.);
          world = p.xyz;
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,fragmentShader:`varying vec3 world;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(23.1, 34.21))) * 9813.53);
        }
        void main() {
          vec2 uv = world.xz - vec2(23., 16.);
          float d = length(uv);
          float sea = .50 + .50 * sin(.14*uv.x + .21*uv.y + .5*sin(uv.y*.99));
          float soft = smoothstep(13., 65., d);
          vec3 tone = mix(vec3(.047,.368,.397), vec3(.188,.594,.584), soft + .06*sea);
          float coast = 1. - smoothstep(4., 15., d);
          tone = mix(tone, vec3(.098,.695,.54), coast * .8);
          float shadow = length((uv-vec2(8.,-3.))*vec2(.73,1.08));
          tone *= 1. - .47*(1.-smoothstep(10.,15.,shadow));
          vec2 grid = vec2(uv.x*0.115, uv.y*.76 + .22*sin(.9*uv.x) + .13*cos(.6*uv.y));
          vec2 cell = fract(grid);
          float shine = smoothstep(.835, .94, hash(floor(grid))) *
            (1.-smoothstep(.0,.044,abs(cell.y-.48))) *
            (1.-smoothstep(.12,.43,abs(cell.x-.45)));
          tone += vec3(.56,.51,.37)*shine;
          gl_FragColor = vec4(tone,1.);
          #include <colorspace_fragment>
        }`}));return i.rotation.x=-Math.PI/2,i.position.set(23,3.2,16),i}function Vh(i,A,e){let t=i.getContext("2d"),n=new T,s=new T,B=new LA,g=new T(-.7,.73,.35).normalize();return()=>{let E=i.width,Q=i.height,o=[],C=t.createLinearGradient(0,0,0,Q);C.addColorStop(0,"#83c8c0"),C.addColorStop(1,"#237e84"),t.fillStyle=C,t.fillRect(0,0,E,Q),t.fillStyle="#e7f7d8aa";for(let r=0;r<190;r++)t.fillRect(r*19.113%1*E,r*33.579%1*Q,E*.014*(r%4+1),Math.max(1,E*.001));t.fillStyle="#12576180",t.beginPath(),t.ellipse(E*.55,Q*.72,E*.205,Q*.093,0,0,2*Math.PI),t.fill();for(let{mesh:r}of A.chunks.values()){let{attributes:I,index:l}=r.geometry,w=l?.count??I.position.count;for(let a=0;a<w;a+=3){let h=[],u=0,M=!1;for(let p=0;p<3;p++){let y=l?l.getX(a+p):a+p;s.fromBufferAttribute(I.position,y),M||=s.y>3.2,s.project(e),h.push((s.x+1)*E*.5,(1-s.y)*Q*.5),u+=s.z,p===0&&(n.fromBufferAttribute(I.normal,y),B.fromBufferAttribute(I.color,y),B.multiplyScalar(.47+.79*Math.max(0,n.dot(g))))}M&&o.push([u,h,B.getStyle()])}}o.sort((r,I)=>I[0]-r[0]),t.lineWidth=.85;for(let[,r,I]of o)t.beginPath(),t.moveTo(r[0],r[1]),t.lineTo(r[2],r[3]),t.lineTo(r[4],r[5]),t.closePath(),t.fillStyle=t.strokeStyle=I,t.fill(),t.stroke()}}function Ho(i,A){let e=new SB(A,{color:Oh}),t=new _t,n=new Qi(-28,28,16,-16,.1,250),s=new yn,B=new T(23,14.15,16),g=Zh(),E=new Rn(16772548,2.65);E.target.position.copy(B),E.position.set(-11,46,42),E.castShadow=!0,E.shadow.mapSize.set(1024,1024),E.shadow.normalBias=.04,Object.assign(E.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:115});let Q=new Fe(new Vt(175,175),new dn({opacity:.31,color:535350}));Q.position.set(23,3.221,16),Q.rotation.x=-Math.PI/2,Q.receiveShadow=!0,t.add(g,e.group,E,E.target,Q,new Dn(16252927,10543340,1.47));let o=i.getContext("webgl2",{alpha:!1,antialias:!0}),C=o?new RB({canvas:i,context:o,alpha:!1,antialias:!0}):null;C&&(C.shadowMap.enabled=!0,C.shadowMap.type=oi,C.shadowMap.autoUpdate=!1,C.shadowMap.needsUpdate=!0),i.dataset.surface=o?"webgl":"canvas";let r=o?()=>C.render(t,n):Vh(i,e,n),I=-.33,l=.27;function w(){let u=Math.cos(l);n.position.set(Math.sin(I)*u,Math.sin(l),Math.cos(I)*u),n.position.multiplyScalar(86).add(B),n.lookAt(B),n.updateMatrixWorld(),r()}function a(){let u=i.clientWidth,M=i.clientHeight;if(!u||!M)return;let p=Math.min(2.5,Math.max(1,devicePixelRatio),Math.sqrt(2359296/(u*M))),y=Math.round(u*p),R=Math.round(M*p);C?C.setSize(y,R,!1):(i.width=y,i.height=R),n.top=Math.max(16.4,17.2*M/u),n.bottom=-n.top,n.right=n.top*u/M,n.left=-n.right,n.updateProjectionMatrix(),w()}let h=new ResizeObserver(a);return h.observe(i),i.addEventListener("webglcontextrestored",a),a(),{terrain:e,turn(u,M){I-=u*.009,l=Math.min(1.36,Math.max(.075,l+M*.009)),w()},home(){I=-.33,l=.27,w()},pick(u,M){s.setFromCamera({x:2*u-1,y:1-2*M},n);let p=s.intersectObjects(e.group.children,!1)[0];return p&&p.point.y>=3.2?p.point:null},render(){C&&(C.shadowMap.needsUpdate=!0),r()},dispose(){h.disconnect(),e.dispose();for(let u of[g,Q])u.geometry.dispose(),u.material.dispose();E.shadow.dispose(),C?.dispose()}}}var qA=i=>document.getElementById("arch-"+i),Re=document.getElementById("arch"),fE=document.getElementById("sculpt"),xo=document.querySelector('[data-example="volume-1"]'),No=[...qA("tools").querySelectorAll("button")],jh=["block","faceted","smooth"],$t=i=>qA("tip").textContent=i,ko=i=>Number.isInteger(i)?i.toFixed(1):String(i);function Yo(i,A,e){let t=document.createElement("a");t.href=URL.createObjectURL(new Blob([i],{type:e})),t.download=A,t.click(),setTimeout(()=>URL.revokeObjectURL(t.href),1e4)}async function zh(){let i=await fetch(xo.querySelector(".compiled-file").href,{credentials:"omit",redirect:"error"});if(!i.ok)throw Error("HTTP "+i.status);let A=HB(await i.arrayBuffer()),e=A.call("main"),t=GB(A,"Reef"),n=Ho(Re,t),s=n.terrain;if(e!==s.triangles)throw Error("Mesh and example disagree.");qA("load").hidden=!0,fE.setAttribute("aria-busy","false");let B="turn",g=null,E=[.5,.35],Q=2,o=7,C=0,r=[],I=R=>{B=R;for(let c of No)c.setAttribute("aria-pressed",String(B===c.dataset.tool));Re.classList.toggle("edit",R!=="turn"),Re.classList.remove("touching"),qA("brush").hidden=!0,qA("brush").dataset.tool=R,$t(R==="turn"?"Drag to turn the arch. The slider changes the tunnel radius.":R==="carve"?"Tap the rock to remove stone. Drag to cut a groove.":"Tap the rock to add stone. Drag to build a ridge.")};function l(){qA("count").textContent=s.triangles.toLocaleString("en-US")+" triangles",qA("chunks").textContent=s.last.processed+" of "+t.spec.chunks+" chunks rebuilt",qA("undo").disabled=!r.length,qA("glb").disabled=!s.triangles,qA("vey").disabled=!1,qA("size").value=String(o),n.render()}let w=({op:R,args:c})=>t[R](...c);function a(){o===7?A.call("main"):(t.clear(),t.ball(23,14,16,13,1),o&&t.tunnel(23,10,0,23,10,31,o),t.paint(23,27,16,6,2));for(let R of r)for(let c of R)w(c);t.markAll(),s.setStyle(Q,Q===1?2:1),l()}function h(){let R=xo.querySelector("pre code").textContent,c=[];for(let{op:D,args:x}of r.flat()){let L=x.slice(0,4).map(ko);D==="ball"&&L.push("Reef.limestone"),c.push("    Reef."+D+"("+L.join(", ")+")")}return Q===1&&c.push("    Reef.detail(2)"),R.replace(/    Reef\.tunnel\(.*\)\n/,D=>o?D.replace("7.0)",ko(o)+")"):"").replace("Reef.smooth","Reef."+jh[Q]).replace("    var triangles",c.length?c.join(`
`)+`

    var triangles`:"    var triangles")+`
`}function u(R){let c=Re.getBoundingClientRect();return[(R.clientX-c.left)/c.width,(R.clientY-c.top)/c.height]}function M(R,c=!1){E=R;let D=n.pick(...R);return qA("brush").hidden=!D&&!c,qA("brush").classList.toggle("miss",!D),qA("brush").style.left=R[0]*100+"%",qA("brush").style.top=R[1]*100+"%",Re.classList.toggle("touching",!!D),D}function p(R,c,D=!1){let x=M(R,D);if(!x){$t("Choose a point on the rock. Use Turn to reach the back.");return}if(C>=384){$t("The source now has 384 edits. Undo a stroke or save and reset.");return}let L=x.toArray().map(_=>Number(_.toFixed(2)));if(c.length&&c.at(-1).args.slice(0,3).every((_,F)=>Math.abs(_-L[F])<.9))return;L.push(2.25),B==="ball"&&L.push(1);let G={op:B,args:L},k=w(G);k&&(c.length||r.push(c),c.push(G),C++,s.update(),l(),$t(k+" samples changed. Veyra kept "+(t.spec.chunks-s.last.processed)+" chunks intact."))}let y=()=>{g=null,Re.classList.remove("touching"),qA("brush").hidden=!0};Re.onpointerdown=R=>{g||!R.isPrimary||R.button!==0||(Re.setPointerCapture(R.pointerId),g={id:R.pointerId,x:R.clientX,y:R.clientY,stroke:[]},B!=="turn"&&p(u(R),g.stroke))},Re.onpointermove=R=>{if(!g){B!=="turn"&&M(u(R));return}g.id===R.pointerId&&(B==="turn"?n.turn(R.clientX-g.x,R.clientY-g.y):(R.clientX!==g.x||R.clientY!==g.y)&&p(u(R),g.stroke),g.x=R.clientX,g.y=R.clientY)},Re.onpointerup=Re.onpointercancel=Re.onlostpointercapture=R=>{g?.id===R.pointerId&&y()},Re.onpointerleave=()=>{g||y()},Re.onblur=y,Re.onfocus=()=>{B!=="turn"&&Re.matches(":focus-visible")&&M(E,!0)},Re.onkeydown=R=>{let c={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};if(Object.hasOwn(c,R.key)){R.preventDefault();let[D,x]=c[R.key];B==="turn"?n.turn(12*D,12*x):M([D,x].map((L,G)=>Math.max(0,Math.min(1,E[G]+.032*L))),!0)}else B!=="turn"&&(R.key===" "||R.key==="Enter")&&(R.preventDefault(),p(E,[],!0))};for(let R of No)R.onclick=()=>{y(),I(R.dataset.tool)};qA("radius").oninput=()=>{o=+qA("radius").value,a(),$t(o?"Tunnel radius "+o+". Any brush strokes are applied after the cut.":"No tunnel. Increase the radius to cut a path through the rock.")},qA("style").onchange=()=>{Q=+qA("style").value,s.setStyle(Q,Q===1?2:1),l(),$t(Q===1?"Low poly samples every other point. Fine details can disappear.":"The rock is unchanged. Veyra rebuilt the surface from the same samples.")},qA("undo").onclick=()=>{r.length&&(C-=r.pop().length,a(),$t("Last stroke removed. "+r.length+" remaining."))},qA("reset").onclick=()=>{y(),r.length=C=0,qA("radius").value=o=7,qA("style").value=Q=2,I("turn"),n.home(),a()},qA("vey").onclick=()=>Yo(h(),"arch.vey","text/plain"),qA("glb").onclick=async()=>{qA("glb").disabled=!0;try{Yo(await s.glb(),"arch.glb","model/gltf-binary")}catch{$t("The model could not be saved. You can still save the Veyra source.")}finally{qA("glb").disabled=!s.triangles}},addEventListener("pagehide",R=>{R.persisted||n.dispose()}),l()}zh().catch(i=>{qA("load").textContent="The preview could not start. "+i.message;for(let A of fE.querySelectorAll("button,select,input"))A.disabled=!0;fE.setAttribute("aria-busy","false")});})();
