// Resolve lexical bindings on the original tree, before packet, voxel, text
// and tensor helpers expand into ordinary functions and storage.
import { fail } from './parser.mjs'

const expanded = new Set(['world', 'packet', 'net', 'tensor', 'list', 'ring', 'text'])
export function sourceScopes(defs, { references, tests = false } = {}) {
  const globals = new Map()
  let checkLocals = !!references
  for (const d of defs) {
    if (d.test !== undefined) continue
    const name = d.id.text
    if (name.startsWith('_seq_')) fail(d.id, 'This prefix is reserved for collection storage.')
    if (globals.has(name)) fail(d.id, 'The name ' + name + ' is already in use.')
    globals.set(name, d)
    if (expanded.has(d.kind) || d.byte) checkLocals = true
  }
  if (!checkLocals) return
  const scopes = []
  function local(t) {
    for (let i = scopes.length - 1; i >= 0; i--)
      if (scopes[i].has(t.text)) return scopes[i].get(t.text)
  }
  function bind(t, kind, ty) {
    if (!t) return
    if (t.text.startsWith('_seq_')) fail(t, 'This prefix is reserved for collection storage.')
    if (expanded.has(globals.get(t.text)?.kind))
      fail(t, 'Local name shadows a module declaration for ' + t.text + '.')
    const entry = { id: t, kind, ty }
    scopes.at(-1).set(t.text, entry)
    references?.set(t.pos, entry)
  }
  function expression(x) {
    if (x === null || typeof x !== 'object') return
    if (x.kind === 'id' && x.t) {
      const entry = local(x.t)
      if (entry) references?.set(x.t.pos, entry)
      return
    }
    if (x.kind === 'call') {
      if (x.name === 'textAt' || x.name === 'writeText') {
        const target = x.args[0]?.x
        if (target?.kind === 'id' && local(target.t))
          fail(target.t, 'Expected a byte buffer. This name refers to a local binding.')
      }
      for (const item of x.args) expression(item.x)
      return
    }
    for (const k of Object.keys(x))
      if (k !== 't' && k !== 'file' && k !== 'id' && k !== 'label') expression(x[k])
  }
  function body(list, setup) {
    scopes.push(new Map())
    if (setup) setup()
    for (const s of list) {
      for (const key of ['a', 'b', 'x', 'y', 'test', 'start', 'end']) if (s[key]) expression(s[key])
      if (s.kind === 'let' || s.kind === 'var') bind(s.id, s.kind, s.ty)
      if (s.body)
        body(s.body, () => {
          const owner = globals.get(s.world?.text ?? s.mask?.text)
          const element = owner?.kind === 'list' || owner?.kind === 'ring' ? owner.ty : 'int'
          if (s.ids)
            for (const [i, id] of s.ids.entries()) bind(id, 'for', i === 1 ? element : 'int')
          else
            bind(
              s.id,
              s.kind === 'each' ? 'each' : 'for',
              s.kind === 'each' ? s.field.text : element,
            )
        })
      if (s.yes) body(s.yes)
      if (s.no) body(s.no)
    }
    scopes.pop()
  }
  for (const d of defs) {
    if (d.kind !== 'fn' || (d.test !== undefined && !tests)) continue
    body(d.body, () => {
      for (const p of d.params) bind(p.id, 'parameter', p.ty)
      for (const t of d.samples?.inputs ?? []) bind(t, 'sample', 'int')
    })
  }
}
