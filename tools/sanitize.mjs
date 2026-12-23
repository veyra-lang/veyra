// Run the generated C11 implementation, including its exported library ABI,
// under AddressSanitizer and UndefinedBehaviorSanitizer. No network or ports.
import { readFileSync as read, writeFileSync as write, mkdirSync, mkdtempSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { compileC } from '../src/native.mjs'
import { load } from '../src/index.mjs'
import assert from 'node:assert/strict'

const text = path => read(path, 'utf8')
const cc = process.env.CC || 'clang'
const flags = [
  '-std=c11',
  '-O1',
  '-g',
  '-fno-omit-frame-pointer',
  '-ffp-contract=off',
  '-fsanitize=address,undefined,float-cast-overflow',
  '-fno-sanitize-recover=all',
]
mkdirSync('.tmp', { recursive: true })
const folder = mkdtempSync(resolve('.tmp/native-sanitize-'))
const report = {
  cc: execFileSync(cc, ['--version'], { encoding: 'utf8' }).split('\n')[0],
  flags,
  cases: [],
}
function run(id, source) {
  const file = folder + '/' + id + '.c',
    program = folder + '/' + id
  write(file, source)
  execFileSync(cc, [...flags, file, '-lm', '-o', program], {
    timeout: 150000,
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const result = execFileSync(program, [], {
    timeout: 60000,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim()
  console.log(id, result)
  report.cases.push({ id, result })
  return result
}
const base = 'bench/atlas/generated/'
const tasks = JSON.parse(text(base + 'tasks.json')),
  fixtures = JSON.parse(text(base + 'fixtures.json'))
const artifact = compileC(text(base + 'suite.vey'), { library: true })
const numbers = arr => '{' + arr.map(k => String(k)).join(',') + '}'
const inputs = fixtures.map(f => [numbers(f.a), numbers(f.b), numbers(f.results)])
const host = `
int main(void) {
  static const struct {uint8_t a[4096],b[4096];double want[120];} fixtures[4]={
    ${inputs.map(row => '{' + row.join(',') + '}').join(',\n')}
  };
  vy_state *s=vy_new();
  if(!s)return 1;
  int32_t *a=vy_buffer(s,"a",NULL),*b=vy_buffer(s,"b",NULL);
  double *x=vy_buffer(s,"x",NULL),*y=vy_buffer(s,"y",NULL);
  for(unsigned int f=0;f<4;f++){
    for(unsigned int i=0;i<4096;i++){
      a[i]=fixtures[f].a[i]; b[i]=fixtures[f].b[i];
      x[i]=a[i]/256.;y[i]=b[i]/256.;
    }
    ${tasks
      .map(
        ({ kind }, i) => `{
      ${kind === 'double' ? 'double' : 'int32_t'} answer;
      const double want=fixtures[f].want[${i}];
      if(vy_call_task${i}(s,&answer)!=0||!isfinite((double)answer)||
        fabs((double)answer-want)>${kind === 'double' ? '1e-8*fmax(1.,fabs(want))' : '0.'}){
        fprintf(stderr,"Mismatch in task ${i} and fixture %d\\n",f);return 2;
      }
    }`,
      )
      .join('\n')}
    vy_reset(s);
  }
  vy_free(s);puts("480 reference outputs");return 0;
}`
assert.equal(run('atlas', artifact.code + host), '480 reference outputs')
const tiny = `buffer bytes:byte[17] mask chosen[17]
  world Land[17,9,16] chunk 8 {air,rock}
  net Model[2] {4 tanh 2 softmax}
  packet Move[12] {seq:int,x:real,held:bool}
  tensor a[2,7] tensor b[7,19] tensor c[2,19]
  pub fn main()->int{
    Model.seed(123)
    Model.target[0]=1.0
    repeat 12{Model.train(0.01)}
    Model.pack()
    Model.predict8()
    assert abs(Model.output[0]+Model.output[1]-1.0)<0.0001
    let size=Move.pack(21,3.5,true)
    assert Move.unpack(size)
    assert Move.seq==21
    a[1,6]=5.0 b[6,18]=7.0 matmul(a,b,c)
    assert c[1,18]==35.0
    Land.fill(0,0,0,17,9,16,Land.rock)
    Land.ball(8,5,7,3,Land.air)
    var faces=0
    for i in Land.dirty {faces+=Land.mesh(i)}
    for j in 0..17 {bytes[j]=j*15 chosen[j]=j%2==0}
    return faces+count(chosen)+bytes[16]
  }
  pub fn readAt(i:int)->int=bytes[i]
  pub fn divide(x:int,y:int)->int=x/y
  pub fn check(ok:bool){assert ok}
  pub fn exhaust(){while true{}}
`
const expected = load(tiny).call('main')
const wide = compileC(tiny)
assert.ok(wide.manifest.optimizations.some(item => item.kind === 'f32x4-columns'))
assert.ok(artifact.manifest.optimizations.some(item => item.kind === 'f64x2-columns'))
assert.equal(Number(run('columns', wide.code)), expected)
const module = compileC(tiny, { library: true, budget: 1000000 })
const wrapper = `
int main(void){
  for(int round=0;round<12;round++){
    vy_state *s=vy_new();
    if(!s)return 1;
    int32_t n=0;
    if(vy_call_main(s,&n)||n!=${expected})return 2;
    if(vy_call_readAt(s,-1,&n)!=1||vy_call_readAt(s,17,&n)!=1)return 3;
    if(vy_call_divide(s,42,0,&n)!=2||vy_call_divide(s,INT32_MIN,-1,&n)!=2)return 4;
    if(vy_call_exhaust(s)!=3||vy_call_main(NULL,&n)!=4||vy_call_check(s,0)!=5)return 5;
    if(vy_call_readAt(s,16,&n)||n!=240)return 6;
    vy_reset(s);if(vy_call_readAt(s,16,&n)||n)return 7;
    vy_free(s);
  }
  puts("12 state lifetimes and trap recovery");return 0;
}`
assert.equal(run('boundary', module.code + wrapper), '12 state lifetimes and trap recovery')
for (const id of [
  'island',
  'classifier',
  'attention',
  'masks',
  'route',
  'wave',
  'xor',
  'compute',
]) {
  const source = text('examples/' + id + '.vey'),
    expected = load(source).call('main')
  const result = Number(run(id, compileC(source).code))
  assert.ok(
    Number.isFinite(result) &&
      Math.abs(result - expected) <= 1e-6 * Math.max(1, Math.abs(expected)),
  )
}
write('results/sanitizers.json', JSON.stringify(report, null, 2) + '\n')
