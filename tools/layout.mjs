// Check the dependency boundaries that should survive a package split.
// Parse actual imports, re-exports and literal dynamic imports. Example
// strings embedded in tests and HTML are not dependencies.
import { readFileSync as read, readdirSync as ls, existsSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { isBuiltin } from 'node:module'
import ts from 'typescript-compat'
import { configs, manifest } from './npm/manifests.mjs'

const root = resolve('.')
const issues = []
const published = new Map(configs.map(cfg => [manifest(cfg).name, manifest(cfg)]))
const graph = new Map()
function problem(path, reason) {
  issues.push(path + ' — ' + reason)
}
function* files(folder) {
  for (const e of ls(folder, { withFileTypes: true })) {
    if (e.name.startsWith('.') || ['node_modules', 'dist'].includes(e.name)) continue
    const path = join(folder, e.name)
    if (e.isDirectory()) yield* files(path)
    else if (e.isFile() && /\.mjs$/.test(path)) yield path
  }
}
function* imports(file) {
  const tree = ts.createSourceFile(
    file,
    read(file, 'utf8'),
    ts.ScriptTarget.Latest,
    false,
    ts.ScriptKind.JS,
  )
  const names = []
  function visit(node) {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier)
      names.push(node.moduleSpecifier.text)
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    )
      names.push(node.arguments[0].text)
    ts.forEachChild(node, visit)
  }
  visit(tree)
  yield* names
}
function packageName(spec) {
  return spec
    .split('/')
    .slice(0, spec.startsWith('@') ? 2 : 1)
    .join('/')
}
function inside(parent, path) {
  const p = relative(parent, path)
  return p !== '..' && !p.startsWith('..' + sep) && resolve(parent, p) === resolve(path)
}
let examined = 0
for (const cfg of configs) {
  const pkg = manifest(cfg)
  const dir = resolve(cfg.source ?? 'packages/' + cfg.id)
  const roots = cfg.id === 'veyra' ? ['src', ...cfg.files.filter(s => s === 'compiler')] : ['.']
  const allowed = { ...pkg.dependencies, ...pkg.peerDependencies }
  const links = Object.keys(allowed).filter(name => name.startsWith('@veyra-lang/'))
  graph.set(pkg.name, links)
  for (const name of links) {
    if (!published.has(name)) problem(pkg.name, 'undeclared workspace package ' + name)
    else if (pkg.dependencies?.[name] && allowed[name] !== published.get(name).version)
      problem(
        pkg.name,
        'expected ' + name + ' ' + published.get(name).version + ', dependency is ' + allowed[name],
      )
  }
  const parts = (cfg.id === 'veyra' ? cfg.files : pkg.files).map(s => resolve(dir, s))
  for (const sub of roots)
    for (const path of files(join(dir, sub))) {
      const label = relative(root, path)
      if (!parts.some(p => inside(p, path))) continue
      examined++
      for (const spec of imports(path)) {
        if (isBuiltin(spec)) continue
        if (spec.startsWith('.')) {
          const target = resolve(dirname(path), spec)
          if (!existsSync(target)) problem(label, 'missing ' + spec)
          if (!parts.some(p => inside(p, target)))
            problem(label, 'crosses release boundary ' + spec)
          if (inside('src', path) && !inside('src', target))
            problem(label, 'compiler core imports ' + spec)
        } else {
          const dependency = packageName(spec)
          if (dependency !== pkg.name && !Object.hasOwn(allowed, dependency))
            problem(label, 'missing manifest dependency ' + dependency)
          if (published.has(dependency)) {
            const key = '.' + spec.slice(dependency.length)
            if (!Object.hasOwn(published.get(dependency).exports, key))
              problem(label, 'private package entry point ' + spec)
          }
        }
      }
    }
}
function visit(name, stack = []) {
  if (stack.includes(name))
    return problem(name, 'circular dependency ' + [...stack, name].join(' / '))
  for (const dep of graph.get(name) || []) visit(dep, [...stack, name])
}
for (const name of graph.keys()) visit(name)
for (const [name, deps] of graph)
  console.log(name, deps.length ? 'uses ' + deps.join(', ') : 'has no Veyra package dependency')
for (const issue of issues) console.error(issue)
if (!examined || issues.length) process.exitCode = 1
console.log(examined, 'runtime modules,', issues.length, 'boundary issues')
