// Standalone C11 back end. It consumes checked Veyra IR before any Wasm is emitted.
// All mutable storage belongs to a vy_state. Export wrappers turn traps into status codes.
import { analyze } from './index.mjs'
const ct = { bool: 'int32_t', int: 'int32_t', real: 'float', double: 'double', void: 'void' }
const carray = a => (a.kind === 'mask' ? 'uint32_t' : a.storage === 'byte' ? 'uint8_t' : ct[a.ty])
const id = s =>
  /^[A-Za-z_][A-Za-z_0-9]*$/.test(s) && !s.startsWith('u__')
    ? s
    : 'u__' + Array.from(s, c => c.codePointAt(0).toString(16)).join('_')
const lit = (ty, v) => {
  if (ty === 'bool' || ty === 'int') return v === -2147483648 ? 'INT32_MIN' : String(v)
  if (!Number.isFinite(v)) return Number.isNaN(v) ? 'NAN' : v > 0 ? 'INFINITY' : '(-INFINITY)'
  const s = Object.is(v, -0) ? '-0' : String(v)
  return s + (/[.e]/.test(s) ? '' : '.0') + (ty === 'real' ? 'f' : '')
}
const cast = (ty, x) => '((' + ct[ty] + ')(' + x + '))'
const field = s => (s.kind === 'state' ? 's->g' + s.index : 'l' + s.index)
const fnName = f => 'vf' + f.index
const argDecl = f => ['vy_state *s', ...f.params.map((p, i) => ct[p.ty] + ' l' + i)]
const exported = f =>
  `int vy_call_${id(f.name)}(${[...argDecl(f), ...(f.ty !== 'void' ? [ct[f.ty] + ' *out'] : [])].join(', ')})`
const decl = f => `static ${ct[f.ty]} ${fnName(f)}(${argDecl(f).join(', ')})`
const callArgs = f => ['s', ...f.params.map((p, i) => 'l' + i)].join(', ')
const rt = `
#include <stdlib.h>
#include <stdio.h>
#include <stdint.h>
#include <stddef.h>
#include <math.h>
#include <string.h>
#include <setjmp.h>
#include <errno.h>
#include <limits.h>

_Static_assert(sizeof(int32_t)==4 && sizeof(float)==4 && sizeof(double)==8,"Unsupported number representation");
_Static_assert((-2 >> 1)==-1 && INT32_MIN==(-2147483647-1),"Requires two's complement arithmetic shifts");
typedef struct vy_state vy_state;
`
const common =
  `
static _Noreturn void vy_fail(vy_state *s,int code){s->error=code;longjmp(s->jump,1);}
#if defined(__clang__) || defined(__GNUC__)
typedef uint32_t vy_vec __attribute__((vector_size(16)));
typedef int32_t vy_signed __attribute__((vector_size(16)));
static inline vy_vec vy_load4(const int32_t *p){ vy_vec v; memcpy(&v,p,16);return v; }
static inline vy_vec vy_broadcast(int32_t x){ uint32_t u=(uint32_t)x;return (vy_vec){u,u,u,u}; }
static inline vy_vec vy_vmin(vy_vec a, vy_vec b){vy_vec m=(vy_vec)((vy_signed)a<(vy_signed)b);return (a&m)|(b&~m);}
static inline vy_vec vy_vmax(vy_vec a, vy_vec b){vy_vec m=(vy_vec)((vy_signed)a>(vy_signed)b);return (a&m)|(b&~m);}
#endif
static inline int32_t vy_fbits(float x){int32_t i;memcpy(&i,&x,4);return i;}
static inline float vy_frombits(int32_t i){float x;memcpy(&x,&i,4);return x;}
static inline int32_t vy_index(vy_state *s,int32_t i,uint32_t n){
  if((uint32_t)i>=n)vy_fail(s,1);
  return i;
}
static inline int32_t vy_div(vy_state *s,int32_t a,int32_t b){
  if(!b||(a==INT32_MIN&&b==-1))vy_fail(s,2);
  return a/b;
}
static inline int32_t vy_rem(vy_state *s,int32_t a,int32_t b){
  if(!b)vy_fail(s,2);
  return b==-1?0:a%b;
}
static inline int32_t vy_trunc(double x){
  return isnan(x)?0:x>=2147483647.0?INT32_MAX:x<=-2147483648.0?INT32_MIN:(int32_t)x;
}
static inline int32_t vy_min_i(int32_t x,int32_t y){return x<y?x:y;}
static inline int32_t vy_max_i(int32_t x,int32_t y){return x>y?x:y;}
static inline int32_t vy_abs_i(int32_t x){return x<0?(int32_t)(0u-(uint32_t)x):x;}
static inline int32_t vy_clz(uint32_t x){return x?__builtin_clz(x):32;}
static inline int32_t vy_ctz(uint32_t x){return x?__builtin_ctz(x):32;}
static inline int32_t vy_popcnt(uint32_t x){return __builtin_popcount(x);}
static inline float vy_dot(const float *a,const float *b,int n){
  float s0=0,s1=0,s2=0,s3=0;
  int i=0;
  for(;i+3<n;i+=4){
    s0+=a[i]*b[i];s1+=a[i+1]*b[i+1];s2+=a[i+2]*b[i+2];s3+=a[i+3]*b[i+3];
  }
  float sum=(s0+s1)+(s2+s3);
  for(;i<n;i++)sum+=a[i]*b[i];
  return sum;
}
` +
  ['float', 'double']
    .map(
      ty => `
static inline ${ty} vy_min_${ty}(${ty} a,${ty} b){
  if(isnan(a)||isnan(b))return NAN;
  if(a==b)return signbit(a)?a:b;
  return a<b?a:b;
}
static inline ${ty} vy_max_${ty}(${ty} a,${ty} b){
  if(isnan(a)||isnan(b))return NAN;
  if(a==b)return signbit(a)?b:a;
  return a>b?a:b;
}
static inline ${ty} vy_round_${ty}(${ty} a){
  ${ty} lo=floor(a),r=a-lo;
  ${ty} y=lo+(r>0.5||(r==0.5&&fmod(lo,2.0)!=0.0));
  return y==0?copysign(0.0,a):y;
}
`,
    )
    .join('')

function emitFunction(mod, f, array) {
  const lines = []
  let indent = 1,
    index = 0
  function ln(s) {
    lines.push('  '.repeat(indent) + s)
  }
  function open(s) {
    ln(s + ' {')
    indent++
  }
  function close() {
    indent--
    ln('}')
  }
  function tmp(ty, body) {
    const n = 't' + index++
    ln(ct[ty] + ' ' + n + (body == null ? '' : ' = ' + body) + ';')
    return n
  }
  const fuel = () => {
    if (mod.fuel) ln('if(' + field(mod.fuel) + '<=0)vy_fail(s,3); --' + field(mod.fuel) + ';')
  }
  const saved = new Map()
  function idx(q) {
    if (q.cached && saved.has(q.cached)) return saved.get(q.cached)
    const i = expr(q.index)
    return q.proved ? i : tmp('int', `vy_index(s,${i},${q.arr.size}u)`)
  }
  function load(q) {
    const i = idx(q),
      base = array(q.arr)
    if (q.arr.kind === 'mask') return tmp('bool', `(${base}[${i}>>5] >> (${i}&31)) & 1u`)
    return tmp(q.ty, (q.ty === 'bool' ? '!!' : '') + base + '[' + i + ']')
  }
  function binary(ty, op, x, y) {
    if (ty === 'int') {
      if (op === '/') return `vy_div(s,${x},${y})`
      if (op === '%') return `vy_rem(s,${x},${y})`
      if (op === '<<' || op === '>>>' || op === '>>')
        return `(int32_t)(${op === '>>' ? '' : '(uint32_t)'}(${x}) ${op === '>>>' ? '>>' : op} ((uint32_t)(${y})&31u))`
      if (['+', '-', '*'].includes(op)) return `(int32_t)((uint32_t)(${x}) ${op} (uint32_t)(${y}))`
    }
    return `(${x}) ${op} (${y})`
  }
  function builtin(q) {
    const [x, y, z] = q.args.map(expr),
      op = q.name,
      ty = q.ty
    const calc = op => 'vy_' + op + '_' + (ty === 'int' ? 'i' : ct[ty])
    const min = (a, b) => `${calc('min')}(${a},${b})`
    const max = (a, b) => `${calc('max')}(${a},${b})`
    const sat = v => min(max(v, lit(ty, 0)), lit(ty, 1))
    switch (op) {
      case 'floatBits':
        return 'vy_fbits(' + x + ')'
      case 'fromBits':
        return 'vy_frombits(' + x + ')'
      case 'min':
        return min(x, y)
      case 'max':
        return max(x, y)
      case 'abs':
        return ty === 'int'
          ? 'vy_abs_i(' + x + ')'
          : (ty === 'real' ? 'fabsf' : 'fabs') + '(' + x + ')'
      case 'sqr':
        return binary(ty, '*', x, x)
      case 'clamp':
        return min(max(x, y), z)
      case 'sat':
        return sat(x)
      case 'smooth': {
        const t = tmp(ty, sat(x))
        return `(${t}*${t}) * (3 - 2*${t})`
      }
      case 'mix':
        return `(${x}) + ((${y}) - (${x})) * (${z})`
      case 'fract':
        return `(${x}) - ${ty === 'real' ? 'floorf' : 'floor'}(${x})`
      case 'round':
        return calc(op) + '(' + x + ')'
      case 'clz':
      case 'ctz':
      case 'popcnt':
        return 'vy_' + op + '(' + x + ')'
      default:
        return op + (ty === 'real' ? 'f' : '') + '(' + x + ')'
    }
  }
  function word(mask, j) {
    const m = array(mask) + '[' + j + ']',
      n = mask.size % 32
    return n ? `(${m} & (${j}==${mask.size >>> 5}?${-1 >>> (32 - n)}u:~0u))` : m
  }
  function expr(q) {
    const ty = q.ty
    switch (q.kind) {
      case 'num':
        return lit(ty, q.value)
      case 'read':
        return q.sym.kind === 'state' ? tmp(ty, field(q.sym)) : field(q.sym)
      case 'load':
        return load(q)
      case 'matrix': {
        const i = idx(q.parts[0]),
          j = idx(q.parts[1])
        return tmp('int', i + '*' + q.parts[1].arr.size + '+' + j)
      }
      case 'dot': {
        const l = tmp('int', `vy_index(s,${expr(q.left)},${q.a.size - q.len + 1}u)`)
        const r = tmp('int', `vy_index(s,${expr(q.right)},${q.b.size - q.len + 1}u)`)
        if (mod.fuel) {
          const budget = field(mod.fuel)
          ln(`if(${budget}<${q.len >> 2}) { ${budget}=0; vy_fail(s,3); } ${budget}-=${q.len >> 2};`)
        }
        return tmp('real', `vy_dot(${array(q.a)}+${l},${array(q.b)}+${r},${q.len})`)
      }
      case 'convert': {
        const x = expr(q.x)
        return tmp(ty, ty === 'int' ? `vy_trunc(${x})` : ty === 'bool' ? `(${x})!=0` : cast(ty, x))
      }
      case 'binary': {
        const x = expr(q.a)
        if (q.op === '&&' || q.op === '||') {
          const t = tmp('bool', x)
          open('if(' + (q.op === '||' ? '!' : '') + t + ')')
          ln(t + ' = ' + expr(q.b) + ';')
          close()
          return t
        }
        const y = expr(q.b)
        return tmp(ty, binary(q.a.ty, q.op, x, y))
      }
      case 'unary': {
        const x = expr(q.x)
        return tmp(
          ty,
          q.op === '-' && ty === 'int'
            ? '(int32_t)(0u-(uint32_t)(' + x + '))'
            : q.op + '(' + x + ')',
        )
      }
      case 'choose': {
        const test = expr(q.test),
          t = tmp(ty)
        open('if(' + test + ')')
        ln(t + ' = ' + expr(q.yes) + ';')
        close()
        open('else')
        ln(t + ' = ' + expr(q.no) + ';')
        close()
        return t
      }
      case 'match': {
        const key = expr(q.key),
          t = tmp(ty)
        for (const [i, arm] of q.arms.entries()) {
          open((i ? 'else ' : '') + (arm.pat ? `if(${key}==${expr(arm.pat)})` : ''))
          ln(t + ' = ' + expr(arm.value) + ';')
          close()
        }
        return t
      }
      case 'builtin':
        return tmp(ty, builtin(q))
      case 'call': {
        const params = []
        if (q.order) for (const j of q.order) params[j] = expr(q.args[j])
        for (let i = 0; i < q.args.length; i++) params[i] ??= expr(q.args[i])
        const math = mod.imports.includes(q.sym)
        const call = math
          ? `${q.sym.name}(${params.map(s => '(double)(' + s + ')').join(',')})`
          : `${fnName(q.sym)}(${['s', ...params].join(',')})`
        if (ty === 'void') {
          ln(call + ';')
          return ''
        }
        return tmp(ty, call)
      }
      case 'count': {
        const n = tmp('int', '0'),
          j = 'j' + index++
        open(`for(int32_t ${j}=0;${j}<${Math.ceil(q.mask.size / 32)};${j}++)`)
        fuel()
        ln(n + ' += vy_popcnt(' + word(q.mask, j) + ');')
        close()
        return n
      }
      default:
        throw Error('Unsupported expression ' + q.kind)
    }
  }
  function maskTerm(x, j) {
    if (x.kind === 'mask') return array(x.sym) + '[' + j + ']'
    if (x.kind === 'not') return '(~' + maskTerm(x.a, j) + ')'
    return '(' + maskTerm(x.a, j) + ' ' + x.kind + ' ' + maskTerm(x.b, j) + ')'
  }
  function sweep({ sym, forward, test, margin, search, arr, needle, value }) {
    function lane(x) {
      if (x.scalar) return 'vy_broadcast(' + expr(x.scalar) + ')'
      if (x.vector) return 'vy_load4(' + array(x.vector.arr) + '+(' + expr(x.vector.index) + '))'
      const l = lane(x.l),
        r = lane(x.r)
      if (x.op === 'min' || x.op === 'max') return 'vy_v' + x.op + '(' + l + ',' + r + ')'
      return '(' + l + x.op + r + ')'
    }
    const id = field(sym)
    ln('#if defined(__clang__) || defined(__GNUC__)')
    open('while(' + id + (forward ? ' <= ' : ' >= ') + '(' + expr(test.b) + ')+(' + margin + '))')
    if (!forward) ln(id + '-=3;')
    if (search) {
      ln(
        'vy_vec match=(vy_vec)(vy_load4(' +
          array(arr) +
          '+' +
          id +
          ')==vy_broadcast(' +
          expr(needle) +
          '));',
      )
      ln('if(match[0]|match[1]|match[2]|match[3])break;')
    } else {
      ln('vy_vec item=' + lane(value) + ';')
      ln('memcpy(' + array(arr) + '+' + id + ',&item,16);')
    }
    ln(id + (forward ? '+=4;' : '-=1;'))
    close()
    ln('#endif')
  }
  function tiled(s, start) {
    const { a, b, c, acc, lanes, blocks, width, k, end, initial, expose, depth } = s.tile
    const jt = field(s.idx),
      kt = field(depth)
    const scalar = ct[acc.ty],
      zeros = Array(lanes).fill(expr(initial)).join(',')
    ln('#if defined(__clang__) || defined(__GNUC__)')
    open(`for(int32_t ${jt}=0;${jt}<${end};${jt}+=${width})`)
    ln(`typedef ${scalar} packed_t __attribute__((vector_size(16)));`)
    for (let i = 0; i < blocks; i++) ln(`packed_t acc${i}={${zeros}};`)
    open(`for(int32_t ${kt}=0;${kt}<${k};${kt}++)`)
    const l = load(a),
      r = idx(b)
    ln(`packed_t coeff={${Array(lanes).fill(l).join(',')}};`)
    for (let i = 0; i < blocks; i++) {
      ln(`packed_t rhs${i}; memcpy(&rhs${i},${array(b.arr)}+(${r})+${i * lanes},16);`)
      ln(`acc${i}+=coeff*rhs${i};`)
    }
    close()
    const out = idx(c)
    for (let i = 0; i < blocks; i++)
      ln(`memcpy(${array(c.arr)}+(${out})+${i * lanes},&acc${i},16);`)
    if (expose) ln(`${field(acc)}=acc${blocks - 1}[${lanes - 1}];`)
    close()
    ln(start + ' = ' + end + ';')
    ln('#endif')
  }
  function statements(body, stop = 'break;') {
    for (const s of body) {
      switch (s.kind) {
        case 'init':
          ln(`${ct[s.sym.ty]} ${field(s.sym)} = ${expr(s.x)};`)
          break
        case 'set': {
          const q = s.a
          if (s.transfer) {
            const { src, dest, append, count, bytes } = s.transfer
            const n = count ? field(count) : String(bytes.length)
            const at = append ? field(q.sym) : '0'
            if (src) ln(`if((uint32_t)${n}>${src.size}u)vy_fail(s,1);`)
            ln(
              `if((uint32_t)${at}>${dest.size}u || (uint32_t)${n}>${dest.size}u-(uint32_t)${at})vy_fail(s,1);`,
            )
            if (mod.fuel) {
              const budget = field(mod.fuel)
              ln(`if(${budget}<${n}){${budget}=0;vy_fail(s,3);} ${budget}-=${n};`)
            }
            if (src || bytes.length) {
              const from = src ? array(src) : '(const uint8_t[]){' + bytes.join(',') + '}'
              ln(`memmove(${array(dest)}+${at},${from},(size_t)${n});`)
            }
          }
          if (q.kind === 'read') {
            ln(field(q.sym) + ' = ' + expr(s.x) + ';')
            break
          }
          const i = idx(q)
          if (s.compound) saved.set(q, i)
          const val = expr(s.x)
          if (q.arr.kind === 'mask') {
            const l = array(q.arr) + '[' + i + '>>5]'
            ln(`${l} = (${l} & ~(1u<<(${i}&31))) | ((uint32_t)!!(${val})<<(${i}&31));`)
          } else ln(array(q.arr) + '[' + i + '] = ' + val + ';')
          break
        }
        case 'maskset': {
          const m = s.dest,
            j = 'j' + index++
          open(`for(int32_t ${j}=0;${j}<${Math.ceil(m.size / 32)};${j}++)`)
          fuel()
          ln(array(m) + '[' + j + '] = ' + maskTerm(s.value, j) + ';')
          close()
          if (m.size % 32) ln(`${array(m)}[${m.size >>> 5}] &= ${-1 >>> (32 - (m.size % 32))}u;`)
          break
        }
        case 'pair': {
          const x = tmp(s.x.ty, expr(s.x)),
            y = tmp(s.y.ty, expr(s.y))
          ln(field(s.a.sym) + ' = ' + x + ';')
          ln(field(s.b.sym) + ' = ' + y + ';')
          break
        }
        case 'assert': {
          const guard = expr(s.test)
          if (s.t?.collection)
            ln(`if(!(${guard})){s->line=${s.t.line};s->column=${s.t.col};vy_fail(s,6);}`)
          else ln('if(!(' + guard + '))vy_fail(s,5);')
          break
        }
        case 'discard':
          expr(s.x)
          break
        case 'return':
          ln(s.x ? 'return ' + expr(s.x) + ';' : 'return;')
          break
        case 'branch': {
          const test = expr(s.test)
          open('if(' + (s.negate ? '!' : '') + test + ')')
          statements(s.yes, stop)
          close()
          if (s.no.length) {
            open('else')
            statements(s.no, stop)
            close()
          }
          break
        }
        case 'while': {
          if (s.sweep) sweep(s.sweep)
          open('for(;;)')
          ln('if(!(' + expr(s.test) + ')) break;')
          fuel()
          statements(s.body)
          close()
          break
        }
        case 'range': {
          const start = tmp('int', expr(s.start)),
            end = tmp('int', expr(s.end)),
            k = 'r' + index++
          if (s.tile) tiled(s, start)
          open(`for(int64_t ${k}=${start};${k}${s.inclusive ? '<=' : '<'}${end};++${k})`)
          fuel()
          ln(`int32_t ${field(s.idx)}=(int32_t)${k};`)
          statements(s.body)
          close()
          break
        }
        case 'bits': {
          const j = 'w' + index++,
            m = 'm' + index++,
            done = 'done' + index++
          open(`for(int32_t ${j}=0;${j}<${Math.ceil(s.mask.size / 32)};${j}++)`)
          fuel()
          ln('uint32_t ' + m + ' = ' + word(s.mask, j) + ';')
          open('while(' + m + ')')
          ln(`int32_t ${field(s.idx)}=${j}*32+vy_ctz(${m});`)
          ln(m + ' &= ' + m + '-1;')
          fuel()
          statements(s.body, 'goto ' + done + ';')
          close()
          close()
          ln(done + ': ;')
          break
        }
        case 'break':
          ln(stop)
          break
        case 'continue':
          ln('continue;')
          break
        default:
          throw Error('Unsupported statement ' + s.kind)
      }
    }
  }
  fuel()
  f.params.forEach((p, i) => {
    if (p.ty === 'bool') ln('l' + i + ' = !!l' + i + ';')
  })
  statements(f.checked)
  if (f.ty !== 'void') ln('vy_fail(s,4);')
  return decl(f) + ' {\n' + lines.join('\n') + '\n}\n'
}
function mainFunction(f) {
  if (!f)
    throw Error(
      'Native executables require a public entry. Define pub fn main(), choose --entry, or use --lib.',
    )
  const param = f.params
    .map((p, i) => {
      const expr =
        p.ty === 'int' || p.ty === 'bool'
          ? `vy_int(argv[${i + 1}])`
          : `vy_real(argv[${i + 1}],${p.ty === 'real' ? 1 : 0})`
      const rhs = p.defaultValue
        ? `argc>${i + 1} ? ${expr} : ${lit(p.ty, p.defaultValue.value)}`
        : expr
      return `  ${ct[p.ty]} l${i} = ${rhs};`
    })
    .join('\n')
  const print = {
    int: 'printf("%d\\n",(int)result);',
    bool: 'puts(result?"true":"false");',
    real: 'printf("%.9g\\n",(double)result);',
    double: 'printf("%.17g\\n",result);',
    void: '',
  }
  return `
static void bad_arg(void){fputs("Invalid numeric argument\\n",stderr);exit(2);}
static int32_t vy_int(const char* x){
  if(!strcmp(x,"true"))return 1;
  if(!strcmp(x,"false"))return 0;
  if(!*x||strspn(x,"+-0123456789")!=strlen(x))bad_arg();
  char *end; errno=0; long n=strtol(x,&end,10);
  if(errno || end==x || *end || n<INT32_MIN || n>INT32_MAX)bad_arg();
  return (int32_t)n;
}
static double vy_real(const char* x,int single){
  if(!*x||strspn(x,"+-0123456789.eE")!=strlen(x))bad_arg();
  char *end;errno=0;double n=strtod(x,&end);
  if(end==x||*end||!isfinite(n)||(single&&fabs(n)>=0x1.ffffffp127))bad_arg();
  return n;
}
int main(int argc,char **argv){
  if(argc<${f.params.filter(p => !p.init).length + 1} || argc>${f.params.length + 1}){
    fputs("Incorrect number of arguments\\n",stderr);return 2;
  }
${param}
  vy_state *s=vy_new();
  if(!s){ fputs("Cannot allocate state\\n",stderr);return 2; }
  ${f.ty === 'void' ? '' : ct[f.ty] + ' result;'}
  int status=vy_call_${id(f.name)}(${callArgs(f)}${f.ty === 'void' ? '' : ', &result'});
  if(status==6){
    fprintf(stderr,"V3005 at line %d, column %d: invalid collection access or insufficient capacity\\n",s->line,s->column);
    vy_free(s);return 1;
  }
  vy_free(s);
  if(status){fprintf(stderr,"Veyra trap %d\\n",status);return 1;}
  ${print[f.ty]}
  return 0;
}`
}
export function compileC(input, { library = false, entry = 'main', budget = 0, ...options } = {}) {
  if (!Number.isInteger(budget) || budget < 0 || budget > 2147483647)
    throw RangeError('Invalid execution budget.')
  if (options.debug) throw TypeError('The source debugger requires WebAssembly.')
  const { mod, manifest } = analyze(input, { ...options, fuel: budget > 0 })
  if (mod.fuel) mod.fuel.value = budget
  const arrays = new Map(mod.arrays.map((a, i) => [a, 'a' + i]))
  const api = mod.funcs.filter(f => f.pub)
  const header = `#ifndef VEYRA_MODULE_H
#define VEYRA_MODULE_H
#include <stdint.h>
#include <stddef.h>
#ifdef __cplusplus
extern "C" {
#endif
typedef struct vy_state vy_state;
vy_state *vy_new(void);
void vy_free(vy_state *);
void vy_reset(vy_state *);
void *vy_buffer(vy_state *, const char *name, size_t *bytes);
void *vy_global(vy_state *, const char *name);
int vy_error_line(const vy_state *);
int vy_error_column(const vy_state *);
/* Return 0 on success, 1 bounds, 2 arithmetic, 3 fuel, 4 bad arguments, 5 assertion, 6 collection. */
${api.map(f => exported(f) + ';').join('\n')}
#ifdef __cplusplus
}
#endif
#endif
`
  const code = `/* Generated by Veyra. C11, strict FP, no WebAssembly runtime. */
${rt}
struct vy_state {
  jmp_buf jump;
  int error, line, column;
${mod.states.map(s => '  ' + ct[s.ty] + ' g' + s.index + ';').join('\n')}
${mod.arrays.map((a, i) => '  _Alignas(16) ' + carray(a) + ' a' + i + '[' + (a.kind === 'mask' ? Math.ceil(a.size / 32) : a.size) + '];').join('\n')}
};
${common}
void vy_reset(vy_state *s) {
  if(!s)return;
  memset(s,0,sizeof(*s));
${mod.states
  .filter(s => s.value !== 0 || Object.is(s.value, -0))
  .map(s => '  ' + field(s) + '=' + lit(s.ty, s.value) + ';')
  .join('\n')}
}
vy_state *vy_new(void){
  vy_state *s=malloc(sizeof(*s));
  if(s)vy_reset(s);
  return s;
}
void vy_free(vy_state *s){free(s);}
int vy_error_line(const vy_state *s){return s?s->line:0;}
int vy_error_column(const vy_state *s){return s?s->column:0;}
void *vy_buffer(vy_state *s,const char *name,size_t *bytes){
  if(!s||!name)return NULL;
${mod.arrays.map((a, i) => '  if(!strcmp(name,"' + a.name + '")){if(bytes)*bytes=sizeof(s->a' + i + ');return s->a' + i + ';}').join('\n')}
  return NULL;
}
void *vy_global(vy_state *s,const char *name){
  if(!s||!name)return NULL;
${mod.states.map(g => '  if(!strcmp(name,"' + g.name + '"))return &' + field(g) + ';').join('\n')}
  return NULL;
}

${mod.funcs.map(f => decl(f) + ';').join('\n')}
${mod.funcs.map(f => emitFunction(mod, f, a => 's->' + arrays.get(a))).join('\n')}
${api
  .map(
    f => `${exported(f)} {
  if(!s${f.ty === 'void' ? '' : ' || !out'})return 4;
  s->line=s->column=0;
  ${f.canTrap ? 'if(setjmp(s->jump))return s->error;' : ''}
  ${mod.fuel ? field(mod.fuel) + '=' + budget + ';' : ''}
  ${f.ty === 'void' ? '' : '*out='}${fnName(f)}(${callArgs(f)});
  return 0;
}`,
  )
  .join('\n')}
${library ? '' : mainFunction(api.find(f => f.name === entry))}
`
  return { code, header, manifest }
}
