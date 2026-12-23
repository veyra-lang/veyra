// Draw the terrain once per seed or resize. Wind and the sails use a
// separate layer so the static cliffs never need to be tessellated per frame.
import {instantiate} from '../../src/index.mjs'
import {rng,shape,line,circle,rect} from '../../gallery/paint.mjs'
export function island(bytes){
  const {arrays:a,exports:e}=instantiate(bytes)
  const base=document.getElementById('land'),motion=document.getElementById('wind')
  let paused=false,seed=78,t=0,last=0,frame=0,force=.78,inView=false,scale=1
  const ctx=base.getContext('2d',{willReadFrequently:true}),g=motion.getContext('2d')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const dark='#1a1b16',paper='#f7f5eb',rust='#fb4d20'
  const blade=new Path2D('M-5 -5Q-4 -20 14 -21L7 -5Z')
  const u=9.4,v=4.4,h=8.4
  const project=(x,z,y)=>[387+(x-z)*u,286+(x+z-48)*v-y*h]
  const [mx,my]=project(24,22,10)
  function build(){
    const ratio=Math.max(1,Math.min(3,base.clientWidth/780*devicePixelRatio*1.2))
    for(const c of [base,motion]){c.width=Math.round(780*ratio);c.height=Math.round(550*ratio)}
    scale=base.width/780
    ctx.setTransform(scale,0,0,scale,0,0)
    ctx.lineJoin='round';ctx.lineCap='round'
    const rand=rng(seed)
    function stroke(p,c=dark,width=.75){line(ctx,p,c,width)}
    function patch(p,c,width=.62){shape(ctx,p,c,dark,width)}
    // A dotted survey plane and the shadows of the smaller islands.
    for(let i=0;i<60;i++)for(let j=0;j<57;j++){
      const [x,y]=project(i,j,-12)
      if(y>145&&y<513&&x>37&&x<755)circle(ctx,x,y,.81,'#3639263c')
    }
    for(const [x,y,r] of [[mx-3,467,114],[95,365,45],[683,321,30],[613,283,50]]){
      for(let i=-r;i<=r;i+=5){
        const dx=Math.sqrt(r*r-i*i)
        stroke([[x-dx+i*.37,y+i*.27],[x+dx+i*.37,y+i*.27]],'#38271c61',.74)
      }
    }
    const top=(i,j)=>i<0||j<0||i>53||j>53?-100:a['land.top'][i+54*j]
    const trees=[]
    for(let j=0;j<54;j++)for(let i=0;i<54;i++){
      const k=i+54*j,level=top(i,j)
      if(level<-80)continue
      const [x,y]=project(i,j,level)
      const low=a['land.root'][k]
      for(const s of [-1,1]){
        const end=Math.max(low,s<0?top(i,j+1):top(i+1,j))
        if(end>=level)continue
        const height=(level-end)*h
        const col=s<0?(rand()>.42?'#f84a19':'#db3713'):(rand()>.3?'#1e211c':'#512c1d')
        patch([[x+s*u,y],[x,y+v],[x,y+v+height],[x+s*u,y+height]],col)
        if(height>16){
          let last=0
          for(let l=0;l<height-10;l+=h){
            if(rand()<.24){stroke([[x,y+v+l],[x+s*u,y+l]],s<0?dark:'#b64420',.6);last=l}
          }
          if(s<0&&rand()<.52){
            const w=2+rand()*5
            stroke([[x-w,y+v*(1-w/u)+last],[x-w,y+height]],dark,.74)
          }
          if(s>0&&rand()<.56)stroke([[x+2.7,y+6],[x+2.7,y+v+height-2]],'#f95125',.88)
        }
      }
      const col=[paper,'#eadfbe','#ff8155','#f3471d'][a['land.grass'][k]]
      shape(ctx,[[x,y-v],[x+u,y],[x,y+v],[x-u,y]],col,'#7f6147',.47)
      if(a['land.tree'][k])trees.push([x,y,a['land.tree'][k]])
      else if(rand()<.27){
        for(let l=0;l<3;l++){const k=(rand()-.5)*10;stroke([[x+k,y+1],[x+k+1,y-2-rand()*3]],dark,.77)}
      }
    }
    function tree([x,y,k]){
      const r=2.2+k*.8,top=y-14-k*5
      stroke([[x,y],[x,top]],dark,1.8)
      for(let i=0;i<3;i++){
        const base=top+(y-top)*(.86-i*.23),w=r*(1-i*.22)
        patch([[x-w,base],[x,base-3*w-5],[x+w,base-2],[x,base+2]],dark)
        shape(ctx,[[x-w,base],[x,base-3*w-5],[x,base+1]],k%3===0?rust:'#748171')
      }
    }
    trees.filter(p=>p[1]<=my).forEach(tree)
    // Tapered tower, balcony, masonry and a three-sail rotor.
    const x=mx,y=my
    patch([[x-40,y],[x-24,y-94],[x+24,y-93],[x+41,y],[x+13,y+15],[x-12,y+13]],paper,2.1)
    patch([[x+10,y-94],[x+24,y-93],[x+41,y],[x+13,y+15]],dark,1.6)
    patch([[x-22,y+7],[x-19,y-22],[x-6,y-18],[x-7,y+13]],rust,1.7)
    for(const [dx,dy] of [[-11,-61],[-7,-34],[24,-34]]){
      patch([[x+dx-4,y+dy],[x+dx-3,y+dy-11],[x+dx+3,y+dy-10],[x+dx+3,y+dy+2]],dx>0?paper:dark)
    }
    for(let i=0;i<34;i++){
      const a=rand()*35-27,b=-rand()*71-8
      if(a<-16||a>1)stroke([[x+a,y+b],[x+a+2+rand()*4,y+b+1]],'#9c7961',.84)
    }
    patch([[x-44,y-67],[x-28,y-69],[x+29,y-69],[x+44,y-62],[x+7,y-50],[x-37,y-58]],dark,1.3)
    const deck=[[x-43,y-68],[x-35,y-58],[x+8,y-51],[x+44,y-62]]
    stroke(deck.map(([a,b])=>[a,b-11]),dark,1.6)
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const u=deck[j][0]+i*(deck[j+1][0]-deck[j][0])/5,v=deck[j][1]+i*(deck[j+1][1]-deck[j][1])/5
      stroke([[u,v],[u,v-12]],dark,1.3)
    }
    patch([[x-33,y-95],[x,y-140],[x+37,y-96],[x+8,y-84]],rust,2.3)
    patch([[x+8,y-84],[x,y-140],[x+37,y-96]],'#882a16',1.4)
    stroke([[x,y-141],[x,y-161]],dark,1.3)
    patch([[x,y-161],[x+31,y-153],[x,y-148]],rust)
    trees.filter(p=>p[1]>my).forEach(tree)
    for(let j=0;j<9;j++){
      const x=525+rand()*135,y=27+74*rand()
      const m=1+rand()*4
      stroke([[x-m*1.4,y-2],[x,y+1],[x+m,y-3]],dark,1.2)
    }
    document.getElementById('blocks').textContent=e.blocks.value.toLocaleString('en-US')+' blocks'
    render(0)
  }
  function render(now){
    const step=last?Math.min((now-last)/1000,.06):0
    last=now;t+=step
    e.advance(step,force)
    g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,780,550)
    for(let i=0;i<196;i++){
      const x=a['wind.x'][i],y=a['wind.y'][i],l=a['wind.len'][i]
      const r=Math.hypot((x-385)*.67,y-297)
      if(r<151||x<3||x>767||y>487||y<8)continue
      const b=17*Math.cos(x*.005+t*.32)
      line(g,[[x-l,y+b],[x,y+b+Math.cos(i)*2]],i%4?'#5e3a2440':'#e9461f9a',i%4?.75:1.55)
    }
    g.save();g.translate(mx-7,my-92)
    g.rotate(e.angle.value+.15)
    g.scale(3.32,3.32)
    for(let j=0;j<3;j++){
      g.rotate(Math.PI*2/3)
      line(g,[[0,0],[.5,-11]],dark,.92)
      g.fillStyle=rust;g.strokeStyle=dark;g.lineWidth=.61;g.fill(blade);g.stroke(blade)
    }
    g.restore()
    circle(g,mx-7,my-92,8,paper,dark,2.6);circle(g,mx-7,my-92,3.8,dark)
  }
  function animate(now){
    render(now);frame=requestAnimationFrame(animate)
  }
  function refresh(){
    cancelAnimationFrame(frame);last=0
    if(inView&&!paused&&!reduced.matches&&!document.hidden)frame=requestAnimationFrame(animate)
  }
  function grow(){e.grow(seed);build()}
  grow()
  new ResizeObserver(build).observe(base)
  new IntersectionObserver(([event])=>{inView=event.isIntersecting;refresh()}).observe(base)
  document.addEventListener('visibilitychange',refresh)
  const reduce=()=>{document.getElementById('motion').hidden=reduced.matches;refresh()}
  reduce();reduced.addEventListener('change',reduce)
  motion.onpointermove=ev=>{force=.39+3*ev.offsetX/motion.clientWidth}
  motion.onpointerleave=()=>force=.78
  document.getElementById('grow').onclick=()=>{seed=(seed*41+73)%4093;grow()}
  document.getElementById('motion').onclick=event=>{
    const b=event.currentTarget
    const pause=b.getAttribute('aria-pressed')!=='true'
    b.setAttribute('aria-pressed',String(pause));b.textContent=pause?'Play':'Pause'
    paused=pause;refresh()
  }
}
