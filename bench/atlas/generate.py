"""Emit the same scalar algorithms in six syntax dialects from a restricted
subset of Python. The generator is independent of every compiler under test.
Run in this directory with python3 -B generate.py. No packages required.
"""
import ast
import inspect
import json
import random
from pathlib import Path
from cases import cases

out = Path('generated')
out.mkdir(exist_ok=True)
scratch = Path('../../.tmp/atlas')
scratch.mkdir(exist_ok=True, parents=True)
backends = ('vey','rs','cpp','go','ts')
field_names = 'abrtxyzw'
ops = {ast.Add:'+',ast.Sub:'-',ast.Mult:'*',ast.FloorDiv:'/',ast.Div:'/',ast.Mod:'%',
       ast.LShift:'<<',ast.RShift:'>>',ast.BitOr:'|',ast.BitXor:'^',ast.BitAnd:'&',
       ast.Lt:'<',ast.LtE:'<=',ast.Eq:'==',ast.NotEq:'!=',ast.Gt:'>',ast.GtE:'>=',
       ast.And:'&&',ast.Or:'||',ast.USub:'-',ast.Invert:'~'}
types = {'vey':['int','double'],'cpp':['int','double'],'rs':['i32','f64'],'go':['int32','float64'],'ts':['number','number']}

def fieldtype(name):
    return int(name in 'xyzw')

class Emit:
    def __init__(self,src,lang,ix):
        self.lang = lang
        self.types = {}
        self.fn=src
        self.ix=ix
        self.indent=1
        self.statements=[]
        self.loops=0
        self.builtin_calls=set()
        self.params=[arg.arg for arg in self.fn.args.args]
        for st in ast.walk(src):
            if isinstance(st,ast.For):
                self.types[st.target.id]=0
        # Depth-first source order ensures a temporary always inherits the type of its first initializer.
        def visit(st):
            if isinstance(st,ast.Assign) and isinstance(st.targets[0],ast.Name):
                name=st.targets[0].id
                ty=self.infer(st.value)
                assert self.types.get(name,ty)==ty, (name,src.name)
                self.types[name]=ty
            for child in ast.iter_child_nodes(st):
                visit(child)
        visit(src)
        self.ret=self.infer(src.body[-1].value)

    def infer(self,x):
        if isinstance(x,ast.Constant):return int(isinstance(x.value,float))
        if isinstance(x,ast.Name):return self.types[x.id]
        if isinstance(x,ast.Subscript):return fieldtype(x.value.id)
        if isinstance(x,ast.BinOp):return max(self.infer(x.left),self.infer(x.right))
        if isinstance(x,ast.UnaryOp):return self.infer(x.operand)
        if isinstance(x,ast.Call):
            if x.func.id=='int':return 0
            if x.func.id in ('float','sqrt'):return 1
            return self.infer(x.args[0])
        return 0

    def ty(self,k):
        return types[self.lang][k]

    def expr(self,x):
        d=self.lang
        if isinstance(x,ast.Constant):
            value=str(x.value)
            if isinstance(x.value,float) and d=='rs':return value+'f64'
            if isinstance(x.value,float) and d=='vey':
                return value+'f64'
            return value
        if isinstance(x,ast.Name):return 'v_'+x.id
        if isinstance(x,ast.Subscript):
            i=self.expr(x.slice)
            if d=='rs':i='('+i+') as usize'
            return x.value.id+'['+i+']'
        if isinstance(x,ast.BoolOp):return '('+(' '+ops[type(x.op)]+' ').join(map(self.expr,x.values))+')'
        if isinstance(x,ast.Compare):
            assert len(x.ops)==1
            return '('+self.expr(x.left)+' '+ops[type(x.ops[0])]+' '+self.expr(x.comparators[0])+')'
        if isinstance(x,ast.UnaryOp):return '('+ops[type(x.op)]+self.expr(x.operand)+')'
        if isinstance(x,ast.BinOp):
            result='('+self.expr(x.left)+' '+ops[type(x.op)]+' '+self.expr(x.right)+')'
            if d=='ts' and isinstance(x.op,ast.FloorDiv):return '('+result+' | 0)'
            return result
        if isinstance(x,ast.Call):
            name=x.func.id
            args=[self.expr(a) for a in x.args]
            ty=self.infer(x)
            first=args[0]
            if name in ['int','float']:
                if d=='ts':return 'Math.trunc('+first+')' if name=='int' else first
                if d=='rs':return '('+first+' as '+self.ty(ty)+')'
                return self.ty(ty)+'('+first+')'
            if d=='rs' and name in ('min','max') and ty==0:return 'core::cmp::'+name+'('+', '.join(args)+')'
            if d=='rs':return '('+first+').'+name+'('+', '.join(args[1:])+')'
            if d=='ts':name='Math.'+name
            if d=='go' and name=='sqrt':name='math.Sqrt'
            if d=='cpp' and name=='sqrt':name='__builtin_sqrt'
            if d in ['go','cpp'] and name=='abs':name='absD' if ty else 'absI'
            return name+'('+', '.join(args)+')'
        raise ValueError(ast.dump(x))

    def line(self,x,end=True):
        self.statements.append('    '*self.indent+x+(';' if end and self.lang in ('rs','cpp','ts') else ''))

    def block(self,head,body,other=None):
        self.line(head+' {',False)
        self.indent+=1
        for st in body:self.stmt(st)
        self.indent-=1
        if other:
            self.line('} else {',False)
            self.indent+=1
            for st in other:self.stmt(st)
            self.indent-=1
        self.line('}',False)

    def stmt(self,s):
        d=self.lang
        if isinstance(s,ast.For):
            var='v_'+s.target.id
            vals=[self.expr(p) for p in s.iter.args]
            lo,hi=('0',vals[0]) if len(vals)==1 else vals
            if d in ['rs','vey']:
                lo='('+lo+' as i32)' if d=='rs' else lo
                self.block('for '+var+' in '+lo+'..'+hi,s.body)
            elif d=='go':self.block('for '+var+' := int32('+lo+'); '+var+' < '+hi+'; '+var+'++',s.body)
            else:
                typ='int' if d=='cpp' else 'let'
                self.block('for ('+typ+' '+var+' = '+lo+'; '+var+' < '+hi+'; ++'+var+')',s.body)
        elif isinstance(s,ast.While):self.block(('for ' if d=='go' else 'while ')+self.expr(s.test),s.body)
        elif isinstance(s,ast.If):self.block('if '+self.expr(s.test),s.body,s.orelse)
        elif isinstance(s,ast.Assign):
            self.line(self.expr(s.targets[0])+' = '+self.expr(s.value))
        elif isinstance(s,ast.AugAssign):
            self.line(self.expr(s.target)+' '+ops[type(s.op)]+'= '+self.expr(s.value))
        elif isinstance(s,ast.Return):self.line('return '+self.expr(s.value))
        elif isinstance(s,ast.Break):self.line('break')
        else:raise ValueError(ast.dump(s))

    def run(self):
        d=self.lang
        name='task'+str(self.ix)
        ty=self.ty(self.ret)
        hdr={'vey':'pub fn '+name+'() -> '+ty,'cpp':'extern "C" '+ty+' '+name+'()',
             'rs':'#[no_mangle]\npub unsafe extern "C" fn '+name+'() -> '+ty,
             'go':'//go:wasmexport '+name+'\nfunc '+name+'() '+ty,'ts':'export function '+name+'(): number'}[d]
        if d=='rs':
            for k in self.params:
                if any(isinstance(x,ast.Name) and x.id==k for x in ast.walk(self.fn)):
                    self.line('let '+k+' = &mut *core::ptr::addr_of_mut!('+k.upper()+')')
        loops={st.target.id for st in ast.walk(self.fn) if isinstance(st,ast.For)}
        for k,ty in self.types.items():
            if k in loops: continue
            name='v_'+k
            typ=self.ty(ty)
            zero='0.0' if ty else '0'
            self.line({'vey':'var '+name+': '+typ+' = '+zero,'cpp':typ+' '+name+' = '+zero,
                       'go':'var '+name+' '+typ,'rs':'let mut '+name+': '+typ+' = '+zero,'ts':'let '+name+' = '+zero}[d])
        for s in self.fn.body:self.stmt(s)
        return hdr+' {\n'+'\n'.join(self.statements)+'\n}'

def prelude(lang):
    pre={
        'vey':'// Integer and double columns. Each function returns its own scalar result.',
        'rs':'#![allow(unused_parens,unused_mut,unused_assignments,unused_variables)]',
        'cpp':'''template<typename T> inline T min(T x,T y){return x<y?x:y;}
template<typename T> inline T max(T x,T y){return x>y?x:y;}
inline int absI(int x){return x<0?-x:x;}
inline double absD(double x){return __builtin_fabs(x);}''',
        'go':'''package main
import "math"
import "unsafe"

func absI(x int32) int32 {if x<0{return -x};return x}
func absD(x float64) float64 {return math.Abs(x)}''',
        'ts':'// TypeScript uses number for scalar arithmetic and typed arrays for storage.'}[lang]
    for name in field_names:
        typ=types[lang][fieldtype(name)]
        zero='0.0' if fieldtype(name) else '0'
        pre+='\n'+{'vey':f'buffer {name}: {typ}[4096]','rs':f'static mut {name.upper()}: [{typ};4096] = [{zero};4096];',
            'cpp':f'alignas(16) static {typ} {name}[4096];','go':f'var {name} [4096]{typ}',
            'ts':f'export const {name}=new '+('Float64Array' if fieldtype(name) else 'Int32Array')+'(4096);'}[lang]
    if lang=='cpp':
        pre+='\nextern "C" void* ptr(int i){switch(i){'+''.join(f'case {j}:return {n};' for j,n in enumerate(field_names))+'default:return nullptr;}}'
    if lang=='rs':
        pre+='\n#[no_mangle]\npub unsafe extern "C" fn ptr(i:i32)->*mut u8{match i{'+''.join(
            f'{j}=>core::ptr::addr_of_mut!({n.upper()}).cast(),' for j,n in enumerate(field_names))+'_=>core::ptr::null_mut()}}'
    if lang=='go':
        pre+='\n//go:wasmexport ptr\nfunc ptr(i int32)uint32{switch i{\n'+''.join(
            f'case {j}:return uint32(uintptr(unsafe.Pointer(&{n})))\n' for j,n in enumerate(field_names))+'};return 0}\nfunc main(){}'
    return pre

def inputs(seed):
    gen=random.Random(seed)
    a=[gen.randrange(256) for _ in range(4096)]
    b=[gen.randrange(256) for _ in range(4096)]
    if seed==0:
        a=[i%256 for i in range(4096)]
        b=[255-v for v in a]
    if seed==-1:
        a=[0]*4096
        b=[255]*4096
    return a,b,[v/256 for v in a],[v/256 for v in b]

def call(fn,v):
    a,b,x,y=v
    if fn.__code__.co_varnames[0]=='a':
        return fn(a,b,[0]*4096,[0]*4096)
    return fn(x,y,[0.0]*4096,[0.0]*4096)

def generate():
    assert len(cases)==len({fn.__name__ for _,_,fn in cases})==120
    parts={lang:[prelude(lang)] for lang in backends}
    index=[]
    for i,(group,title,fn) in enumerate(cases):
        py=inspect.getsource(fn)
        src=ast.parse(py).body[0]
        code={'py':py[py.index('def '):]}
        for lang in backends:
            emitter=Emit(src,lang,i)
            rendered=emitter.run()
            parts[lang].append('// '+title+'\n'+rendered)
            code[lang]=rendered
        index.append(dict(id=fn.__name__,group=group,title=title,kind='double' if emitter.ret else 'int',code=code))
    for k,j in parts.items():(out/('suite.'+k)).write_text('\n\n'.join(j)+'\n')
    (out/'tasks.json').write_text(json.dumps(index,indent=2,ensure_ascii=False)+'\n')
    fixtures=[]
    for seed in [20261223,0,-1,341098]:
        v=inputs(seed)
        fixtures.append(dict(seed=seed,a=v[0],b=v[1],results=[call(fn,v) for _,_,fn in cases]))
    (out/'fixtures.json').write_text(json.dumps(fixtures,separators=(',',':'))+'\n')
    print('Generated',len(index),'tasks in',len(set(g for g,_,_ in cases)),'groups and',len(fixtures),'fixtures')

if __name__=='__main__':generate()
