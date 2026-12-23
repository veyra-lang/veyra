import { generated, fail } from './parser.mjs'
import { constantScope } from './check.mjs'

const members = new Set(
  'width height depth side chunks chunkX chunkY chunkZ dirty solid hitX hitY hitZ nx ny nz distance faces filled cells'.split(
    ' ',
  ),
)
const methods = new Set(
  'inside index get set chunkId markAll rebuild fill replace ball line count top overlaps neighbors pick mesh noise'.split(
    ' ',
  ),
)

// Coordinate draws use half-open extents. X is the contiguous coordinate.
// The native implementation of world operations is Veyra itself.
export function worldSource(spec) {
  const { name, width: w, height: h, depth: d, side: s, palette } = spec
  const kx = Math.ceil(w / s),
    ky = Math.ceil(h / s),
    kz = Math.ceil(d / s),
    n = kx * ky * kz
  const chunkShift = Math.log2(s)
  Object.assign(spec, { chunks: n, chunkX: kx, chunkY: ky, chunkZ: kz })
  const paletteDefs = palette.map((p, i) => 'const V_' + p + ' = ' + i).join('\n')
  const template = `
const V_width=${w}
const V_height=${h}
const V_depth=${d}
const V_side=${s}
const V_chunks=${n}
const V_chunkX=${kx}
const V_chunkY=${ky}
const V_chunkZ=${kz}
${paletteDefs}

buffer V_cells:byte[${w * h * d}]
mask V_dirty[${n}]
buffer V_filled:int[${n}]
buffer V_plane:int[${s * s}]
buffer V_faces:int[${12 * s * s * s}]
state V_solid=0
state V_hitX=0
state V_hitY=0
state V_hitZ=0
state V_nx=0
state V_ny=0
state V_nz=0
state V_distance=0.0

pub fn V_inside(x:int,y:int,z:int)->bool =
    x>=0 && y>=0 && z>=0 && x<V_width && y<V_height && z<V_depth

pub fn V_index(x:int,y:int,z:int)->int = x+V_width*(z+V_depth*y)

pub fn V_get(x:int,y:int,z:int)->int {
    guard V_inside(x,y,z) else { return 0 }
    return V_cells[V_index(x,y,z)]
}

pub fn V_chunkId(x:int,y:int,z:int)->int {
    guard V_inside(x,y,z) else {return -1}
    return (x >> ${chunkShift}) + V_chunkX*((z >> ${chunkShift}) + V_chunkZ*(y >> ${chunkShift}))
}

fn V_touch(x:int,y:int,z:int) {
    let c=V_chunkId(x,y,z)
    if c>=0 { V_dirty[c]=true }
}

pub fn V_set(x:int,y:int,z:int,id:int)->bool {
    guard V_inside(x,y,z) && id>=0 && id<${palette.length} else {return false}
    let i=V_index(x,y,z)
    let old=V_cells[i]
    if old==id {return false}
    let c=V_chunkId(x,y,z)
    let change=int(id!=0)-int(old!=0)
    // Complete all metered calls before committing the edit.
    V_dirty[c]=true
    if change!=0 {
        if (x & ${s - 1})==0 { V_touch(x-1,y,z) }
        if (y & ${s - 1})==0 { V_touch(x,y-1,z) }
        if (z & ${s - 1})==0 { V_touch(x,y,z-1) }
        if (x & ${s - 1})==${s - 1} { V_touch(x+1,y,z) }
        if (y & ${s - 1})==${s - 1} { V_touch(x,y+1,z) }
        if (z & ${s - 1})==${s - 1} { V_touch(x,y,z+1) }
    }
    V_cells[i]=id
    V_solid+=change
    V_filled[c]+=change
    return true
}

pub fn V_markAll() { for i in 0..V_chunks {V_dirty[i]=true} }

pub fn V_rebuild() {
    V_solid=0
    for i in 0..V_chunks {V_filled[i]=0}
    for y in 0..V_height {
        for z in 0..V_depth {
            for x in 0..V_width {
                if V_cells[V_index(x,y,z)]!=0 {
                    V_filled[V_chunkId(x,y,z)]+=1
                    V_solid+=1
                }
            }
        }
    }
    V_markAll()
}

pub fn V_replace(x0:int,y0:int,z0:int,x1:int,y1:int,z1:int,old:int,id:int)->int {
    var edits=0
    for y in max(y0,0)..min(V_height,y1) {
        for z in max(z0,0)..min(V_depth,z1) {
            for x in max(x0,0)..min(V_width,x1) {
                if old<0 || V_get(x,y,z)==old { edits+=int(V_set(x,y,z,id)) }
            }
        }
    }
    return edits
}

pub fn V_fill(x0:int,y0:int,z0:int,x1:int,y1:int,z1:int,id:int)->int =
    V_replace(x0,y0,z0,x1,y1,z1,-1,id)

pub fn V_ball(x:int,y:int,z:int,r:int,id:int)->int {
    guard r>=0 && r<=4096 else {return 0}
    var n=0
    for j in max(0,y-r)..min(y+r+1,V_height) {
        for k in max(0,z-r)..min(z+r+1,V_depth) {
            for i in max(0,x-r)..min(x+r+1,V_width) {
                if sqr(i-x)+sqr(j-y)+sqr(k-z)<=sqr(r){ n+=int(V_set(i,j,k,id)) }
            }
        }
    }
    return n
}

pub fn V_line(x0:int,y0:int,z0:int,x1:int,y1:int,z1:int,id:int)->int {
    guard V_inside(x0,y0,z0) && V_inside(x1,y1,z1) else {return 0}
    let n=max(abs(x1-x0),max(abs(y1-y0),abs(z1-z0)))
    if n==0 {return int(V_set(x0,y0,z0,id))}
    var changed=0
    for i in 0..=n {
        let t=real(i)/real(n)
        changed+=int(V_set(int(round(mix(real(x0),real(x1),t))),
            int(round(mix(real(y0),real(y1),t))),int(round(mix(real(z0),real(z1),t))),id))
    }
    return changed
}

pub fn V_count(id:int)->int {
    var n=0
    for i in 0..V_cells.len {n+=int(V_cells[i]==id)}
    return n
}

pub fn V_top(x:int,z:int)->int {
    var y=V_height-1
    while y>=0 {
        if V_get(x,y,z)!=0 {return y}
        y-=1
    }
    return -1
}

pub fn V_neighbors(x:int,y:int,z:int)->int {
    return int(V_get(x+1,y,z)!=0)+int(V_get(x-1,y,z)!=0)
         + int(V_get(x,y+1,z)!=0)+int(V_get(x,y-1,z)!=0)
         + int(V_get(x,y,z+1)!=0)+int(V_get(x,y,z-1)!=0)
}

pub fn V_overlaps(x0:real,y0:real,z0:real,x1:real,y1:real,z1:real)->bool {
    guard x1>x0 && y1>y0 && z1>z0 else {return false}
    for y in max(0,int(floor(y0)))..min(V_height,int(ceil(y1))) {
        for z in max(0,int(floor(z0)))..min(V_depth,int(ceil(z1))) {
            for x in max(0,int(floor(x0)))..min(V_width,int(ceil(x1))) {
                if V_cells[V_index(x,y,z)]!=0 {return true}
            }
        }
    }
    return false
}

fn V_random(x:int,z:int,key:int)->real {
    var v=x*1597334677+z*381201583+key*1103515245
    v=(v ^ (v >>> 16))*224682251
    v=(v ^ (v >>> 13))*326648991
    return real((v ^ (v >>> 16)) >>> 8)*(1.0/16777216.0)
}

pub fn V_noise(x:real,z:real,seed:int)->real {
    let i=int(floor(x))
    let j=int(floor(z))
    let a=smooth(fract(x))
    let b=smooth(fract(z))
    return mix(mix(V_random(i,j,seed),V_random(i+1,j,seed),a),
       mix(V_random(i,j+1,seed),V_random(i+1,j+1,seed),a),b)
}

pub fn V_pick(ox:real,oy:real,oz:real,dx:real,dy:real,dz:real,reach:real)->int {
    V_nx=0 V_ny=0 V_nz=0 V_distance=0.0
    V_hitX=-1 V_hitY=-1 V_hitZ=-1
    let len=sqrt(sqr(dx)+sqr(dy)+sqr(dz))
    guard len>1.0e-12 && reach>=0.0 else {return 0}
    var x=int(floor(ox))
    var y=int(floor(oy))
    var z=int(floor(oz))
    let sx=dx<0.0?-1:1
    let sy=dy<0.0?-1:1
    let sz=dz<0.0?-1:1
    let tx=dx==0.0?1.0e30:len/abs(dx)
    let ty=dy==0.0?1.0e30:len/abs(dy)
    let tz=dz==0.0?1.0e30:len/abs(dz)
    var mx=dx==0.0?1.0e30:(dx<0.0?fract(ox):1.0-fract(ox))*tx
    var my=dy==0.0?1.0e30:(dy<0.0?fract(oy):1.0-fract(oy))*ty
    var mz=dz==0.0?1.0e30:(dz<0.0?fract(oz):1.0-fract(oz))*tz
    var t=0.0
    repeat 8192 {
        if t>reach {break}
        let id=V_get(x,y,z)
        if id!=0 {
            V_hitX=x V_hitY=y V_hitZ=z V_distance=t
            return id
        }
        V_nx=0 V_ny=0 V_nz=0
        if mx<=my && mx<=mz {
            x+=sx t=mx mx+=tx V_nx=-sx
        } else if my<=mz {
            y+=sy t=my my+=ty V_ny=-sy
        } else {
            z+=sz t=mz mz+=tz V_nz=-sz
        }
    }
    V_nx=0 V_ny=0 V_nz=0
    return 0
}

// A face record uses two i32 words. Word zero stores the local corner
// (six bits per coordinate), direction and material. Word one stores u,v extents.
pub fn V_mesh(chunk:int)->int {
    guard chunk>=0 && chunk<V_chunks else { return -1 }
    if V_filled[chunk]==0 {V_dirty[chunk]=false return 0}
    let bx=(chunk%V_chunkX)*V_side
    let bz=((chunk/V_chunkX)%V_chunkZ)*V_side
    let by=(chunk/(V_chunkX*V_chunkZ))*V_side
    var faces=0
    for dir in 0..6 {
        let axis=dir >> 1
        let outer=1-(dir & 1)
        let sign=outer*2-1
        let dx=axis==0?sign:0
        let dy=axis==1?sign:0
        let dz=axis==2?sign:0
        for depth in 0..V_side {
            var any=false
            for v in 0..V_side {
                for u in 0..V_side {
                    let x=bx+(axis==0?depth:u)
                    let y=by+(axis==1?depth:v)
                    let z=bz+(axis==0?u:axis==1?v:depth)
                    let id=V_get(x,y,z)
                    let visible=id!=0 && V_get(x+dx,y+dy,z+dz)==0
                    V_plane[v*V_side+u]=visible?id:0
                    any=any||visible
                }
            }
            if !any {continue}
            for v in 0..V_side {
                var u=0
                while u<V_side {
                    let i=v*V_side+u
                    let id=V_plane[i]
                    if id==0 {u+=1 continue}
                    var du=1
                    while u+du<V_side && V_plane[i+du]==id {du+=1}
                    var dv=1
                    while v+dv<V_side {
                        var ok=true
                        for q in 0..du {
                            if V_plane[i+dv*V_side+q]!=id {ok=false break}
                        }
                        if !ok {break}
                        dv+=1
                    }
                    for j in 0..dv {
                        for k in 0..du {V_plane[i+j*V_side+k]=0}
                    }
                    let x=axis==0?depth+outer:u
                    let y=axis==1?depth+outer:v
                    let z=axis==0?u:axis==1?v:depth+outer
                    V_faces[faces*2]=x | (y<<6) | (z<<12) | (dir<<18) | (id<<21)
                    V_faces[faces*2+1]=du | (dv<<8)
                    faces+=1
                    u+=du
                }
            }
        }
    }
    V_dirty[chunk]=false
    return faces
}
`
  return template.replace(/(?<![\p{L}\p{N}\p{M}_])V_/gu, name + '_')
}

export function lowerWorlds(defs) {
  const consts = constantScope(),
    worlds = new Map(),
    out = []
  for (const d of defs) {
    consts.record(d)
    if (d.kind !== 'world') {
      out.push(d)
      continue
    }
    const name = d.id.text
    if (worlds.has(name)) fail(d.id, 'Duplicate world ' + name)
    const dims = d.dims.map(a => consts.readInt(a)),
      side = consts.readInt(d.chunk)
    if (
      dims.length !== 3 ||
      dims.some(v => !Number.isInteger(v) || v < 1 || v > 2048) ||
      dims[0] * dims[1] * dims[2] > 67108864
    )
      fail(
        d.id,
        'World dimensions are [width,height,depth] in 1..2048 with at most 67,108,864 cells.',
      )
    if (![4, 8, 16, 32].includes(side)) fail(d.chunk.t, 'Chunk edge length must be 4, 8, 16 or 32.')
    const palette = d.palette.map(p => p.text)
    if (palette[0] !== 'air' || palette.length < 2 || palette.length > 256)
      fail(d.id, 'List air first, then 1 to 255 materials.')
    for (const [i, t] of d.palette.entries())
      if (
        palette.indexOf(t.text) !== i ||
        members.has(t.text) ||
        methods.has(t.text) ||
        ['plane', 'touch', 'random'].includes(t.text)
      )
        fail(t, 'Duplicate or reserved material name ' + t.text)
    const spec = { name, width: dims[0], height: dims[1], depth: dims[2], side, palette }
    worlds.set(name, spec)
    out.push(...generated(worldSource(spec), '<world ' + name + '>'))
  }
  const lit = (value, t) => ({ kind: 'num', value, t, type: 'int' })
  const call = (t, name, args) => ({
    kind: 'call',
    t: { ...t, text: name },
    name,
    args: args.map(x => ({ x })),
  })
  function visit(o) {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) {
      for (const x of o) visit(x)
      return
    }
    if (o.kind === 'volume') {
      const w = worlds.get(o.world.text)
      if (!w) fail(o.world, 'Expected a world name.')
      const dims = o.ids.length === 2 ? [w.width, w.depth] : [w.width, w.height, w.depth]
      const order = o.ids.length === 2 ? [0, 1] : [0, 2, 1]
      let inner = o.body
      for (const i of order)
        inner = [
          {
            kind: 'range',
            t: o.t,
            id: o.ids[i],
            start: lit(0, o.t),
            end: lit(dims[i], o.t),
            body: inner,
          },
        ]
      Object.assign(o, inner[0])
    }
    if (o.kind === 'set' && o.a.kind === 'index' && o.a.a.kind === 'id' && worlds.has(o.a.a.name)) {
      const lhs = o.a
      if (!lhs.third || o.op !== '=') fail(o.t, 'Use world[x,y,z] = material.')
      o.kind = 'discard'
      o.x = call(lhs.t, lhs.a.name + '_set', [lhs.index, lhs.second, lhs.third, o.x])
      delete o.a
    }
    for (const name of Object.keys(o)) if (name !== 't' && name !== 'file') visit(o[name])
    if (o.kind === 'index' && o.a.kind === 'id' && worlds.has(o.a.name)) {
      if (!o.third) fail(o.t, 'Use all three world coordinates.')
      Object.assign(o, call(o.t, o.a.name + '_get', [o.index, o.second, o.third]))
      delete o.a
      delete o.index
      delete o.second
      delete o.third
    } else if (o.kind === 'member' && o.a.kind === 'id' && worlds.has(o.a.name)) {
      const w = worlds.get(o.a.name)
      if (!members.has(o.prop) && !w.palette.includes(o.prop))
        fail(o.t, 'Unknown world property ' + o.prop)
      o.kind = 'id'
      o.name = w.name + '_' + o.prop
      o.t = { ...o.t, text: o.name }
      delete o.a
    } else if (o.kind === 'call' && o.name.includes('.')) {
      const [owner, method] = o.name.split('.')
      if (worlds.has(owner)) {
        if (!methods.has(method)) fail(o.t, 'Unknown world method ' + method)
        o.name = owner + '_' + method
        o.t = { ...o.t, text: o.name }
      }
    }
  }
  for (const d of out) visit(d)
  return { defs: out, worlds: [...worlds.values()] }
}
