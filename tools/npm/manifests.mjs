import { readFileSync as read } from 'node:fs'
const root = JSON.parse(read(new URL('../../package.json', import.meta.url)))
export const release = JSON.parse(read(new URL('./release.json', import.meta.url)))
const { version, repository, homepage, engines, publishConfig, license } = root
const core = { '@veyra-lang/veyra': version }
const toolsMap = {
  sheet: 'createSheet',
  series: 'timeSeries',
  graph: 'dependencyGraph',
  vectors: 'vectorIndex',
  text: 'textIndex',
  join: 'auditJoin',
  diff: 'diffLines',
  atlas: 'packSprites',
  rig: 'pose2D',
  profile: 'cpuProfile, compareProfiles',
}
const output = (id = 'index') => ({ types: './' + id + '.d.mts', import: './' + id + '.mjs' })
const files = (...ids) => ids.flatMap(id => [id + '.mjs', id + '.d.mts'])
export const configs = [
  {
    id: 'veyra',
    description: root.description,
    source: '',
    bin: root.bin,
    exports: root.exports,
    files: ['src', 'examples/*.vey'],
  },
  {
    id: 'typescript',
    description: 'TypeScript tools, a Veyra module checker, a Node loader and an esbuild plugin.',
    bin: { tsv: './cli.mjs', 'veyra-tsc': './tsc.mjs' },
    files: [
      ...files('index', 'register'),
      'compiler.wasm',
      'compiler.vey',
      'bridge.mjs',
      'engine.mjs',
      'cli.mjs',
      'tsc.mjs',
    ],
    exports: {
      '.': output(),
      './register': output('register'),
      './compiler.wasm': './compiler.wasm',
    },
    dependencies: { ...core, esbuild: root.devDependencies.esbuild },
    peerDependencies: { typescript: '>=5.7.0' },
    peerDependenciesMeta: { typescript: { optional: true } },
  },
  {
    id: 'tools',
    description: 'Data, graphics and developer tools powered by precompiled Veyra modules.',
    dependencies: core,
    files: [...files('index'), 'runtime.mjs', 'gen', 'kernels', ...files(...Object.keys(toolsMap))],
    exports: {
      '.': output(),
      ...Object.fromEntries(Object.keys(toolsMap).map(id => ['./' + id, output(id)])),
    },
    generate: Object.fromEntries(
      Object.entries(toolsMap).map(([id, f]) => [
        id + '.d.mts',
        `export {${f}} from './index.mjs'\n`,
      ]),
    ),
  },
  {
    id: 'react',
    description:
      'React bindings, accessible visualisations and a separate experimental JSX renderer with a Veyra keyed planner.',
    dependencies: core,
    files: [
      ...files('index', 'jsx-runtime', 'client', 'dom'),
      'layout.mjs',
      'runtime.mjs',
      'gen',
      'kernels',
    ],
    exports: {
      '.': output(),
      './dom': output('dom'),
      './client': output('client'),
      './jsx-runtime': output('jsx-runtime'),
      './jsx-dev-runtime': output('jsx-runtime'),
    },
    peerDependencies: { react: '>=18.2 <20', 'react-dom': '>=18.2 <20' },
  },
  {
    id: 'net',
    description:
      'Binary packet codecs, RTC and WebSocket bindings, TCP framing and a local transport lab.',
    dependencies: { ...core, ws: root.devDependencies.ws },
    bin: { 'veyra-net': './local.mjs' },
    files: [...files('index'), 'local.mjs', 'prediction.mjs'],
    exports: { '.': output() },
  },
  {
    id: 'vite',
    description: 'Import a .vey module or opt TypeScript loops into Veyra with Vite.',
    dependencies: { '@veyra-lang/typescript': version },
    peerDependencies: { vite: '>=6.0 <9' },
    files: files('index'),
    exports: { '.': output() },
  },
]
export function manifest({
  id,
  description,
  bin,
  exports,
  files,
  dependencies,
  peerDependencies,
  peerDependenciesMeta,
}) {
  const name = '@veyra-lang/' + id
  return {
    name,
    version: release.packages[id] ?? version,
    description,
    type: 'module',
    license,
    engines,
    homepage,
    repository: id === 'veyra' ? repository : { ...repository, directory: 'packages/' + id },
    bugs: { url: 'https://github.com/veyra-lang/veyra/issues' },
    exports: { ...exports, './package.json': './package.json' },
    bin,
    dependencies,
    peerDependencies,
    peerDependenciesMeta,
    publishConfig,
    files: [...files, 'LICENSE', 'README.md'],
  }
}
