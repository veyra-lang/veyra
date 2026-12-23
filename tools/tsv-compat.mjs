import { checkProject, checkSource } from '../packages/typescript/index.mjs'
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const dir = resolve('.tmp/tsv-compat')
mkdirSync(dir, { recursive: true })
const cases = []
function fixture(text) {
  cases.push({ text })
}
const types = ['number', 'string', 'boolean']
const literals = ['14', '"Veyra"', 'true']
for (const type of types)
  for (const literal of literals) {
    for (const name of ['height', 'value']) {
      fixture(`export const ${name}: ${type} = ${literal}`)
      fixture(`export function ${name}(): ${type} { return ${literal} }`)
      fixture(
        `export function use(${name}: ${type}) {return ${name}}\\nexport const answer = use(${literal})`.replace(
          '\\n',
          '\n',
        ),
      )
      fixture(`type Test = ${type}; export const ${name}: Test = ${literal}`)
      fixture(`export const ${name}: ${type}[] = [${literal}]`)
      fixture(
        `export function pick(${name}: ${type}[]) { return ${name}[0] } export const x = pick([${literal}])`,
      )
      fixture(`export let ${name}: ${type} | number = ${literal}`)
      fixture(`export function update(${name}: ${type}) { ${name}=${literal} }`)
    }
  }
for (const op of ['+', '-', '*', '/', '%', '<', '>', '===', '!='])
  for (const ty of types) {
    fixture(`export function compare(x: number, y:number):${ty} { return x ${op} y }`)
  }
for (const text of [
  'export function f(x:number){ let x=3; return x }',
  'export function f(x:number){ const x=3; return x }',
  'export function f(x:number){ {let x=3; x+=2} return x }',
  'export function f(x:number){ if(x>0){const x=3; return x} return x }',
  'export const x: number[] = [1,2,3]; x[0]=false',
  'export function x(a: number) { return a.length }',
  'export const x=1; x=3',
  'export const y:boolean=false; export const y:number=4',
  'export function ok(b:boolean):number { if(b){return 1} else {return 2} }',
  'export function bad(b:boolean):number { if(b){return 1} }',
  'export const a=[true,false]; export const size:number=a.length',
  'export function twice(n:number):number {return n*2} export const x=twice(1,2)',
  'export type T=number; export type T=string',
  'export const x=3 as number',
  'export let s:string="я"; s+="б"',
  'export const xs: number[]=[2,4,8]; export let sum=0; for(let i=0;i<xs.length;i++){sum+=xs[i]}',
  'export const a:string="é"; export const b: number=a[0]',
  'export const enabled:boolean=true; export const x:number = enabled ? 2 : 4',
  read('examples/typescript/simple.ts', 'utf8'),
  read('examples/typescript/scan.ts', 'utf8'),
])
  fixture(text)
for (const [i, t] of cases.entries()) {
  write(dir + '/test' + i + '.ts', t.text + '\n')
  const result = checkSource(t.text)
  t.veyra = result.ok ? 'ok' : result.unsupported ? 'unsupported' : result.diagnostic.code
}
const args = [
  '--noEmit',
  '--strict',
  '--target',
  'ES2022',
  '--module',
  'ESNext',
  '--skipLibCheck',
  '--pretty',
  'false',
  ...cases.map((_, i) => 'test' + i + '.ts'),
]
const official = checkProject(args, { cwd: dir, stdio: 'pipe' })
const older = spawnSync(
  process.execPath,
  [resolve('node_modules/typescript-compat/bin/tsc'), ...args],
  { cwd: dir, encoding: 'utf8' },
)
const info = {
  cases,
  versions: [
    official.version,
    JSON.parse(read('node_modules/typescript-compat/package.json')).version,
  ],
}
for (const [name, report] of [
  ['current', official],
  ['prior', older],
]) {
  assert.equal(report.status, 2, report.stderr || report.stdout.slice(-400))
  const lines = report.stdout.trim().split('\n')
  for (const line of lines) {
    const match = line.match(/test(\d+)\.ts\([^)]*\): error TS(\d+)/)
    if (!match) {
      if (line.includes('error TS')) throw Error(line)
      continue
    }
    const [, i, code] = match
    cases[i][name] ??= +code
  }
  for (const item of cases) item[name] ??= 'ok'
  const supported = cases.filter(x => x.veyra !== 'unsupported')
  const diff = supported.filter(x => (x.veyra === 'ok') !== (x[name] === 'ok'))
  console.log(
    name,
    cases.length,
    supported.length,
    'checked. Verdict differences',
    diff.length,
    diff.slice(0, 3),
  )
}
const outside = [
  'export const x = {name:"A"}',
  'export const run=<T>(x:T)=>x',
  'import {x} from "./x"',
  'export interface Item{size:number}',
  'export class T {}',
  'type State = {time:number}',
  'export function f(x:string){return ${x}}',
].map(text => ({ text, unsupported: !!checkSource(text).unsupported }))
info.outside = outside
write('results/typescript.json', JSON.stringify(info, null, 2) + '\n')
assert.ok(outside.every(x => x.unsupported))
assert.ok(
  cases.every(
    x =>
      x.veyra === 'unsupported' ||
      ((x.veyra === 'ok') === (x.current === 'ok') && (x.veyra === 'ok') === (x.prior === 'ok')),
  ),
)
