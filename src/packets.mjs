import { generated, fail } from './parser.mjs'
import { constantScope } from './check.mjs'

// Wire format VY1: magic 56 59, version, packet ID, u16 little-endian length.
// Multi-byte numbers are little endian. Invalid input never commits a partial packet.
function generate(p) {
  const { name, nbytes, id, fields } = p
  const buffer = name + '_bytes'
  const header = [86, 89, 1, id, nbytes & 255, nbytes >> 8]
  const globals = [],
    args = [],
    guard = [],
    write = [],
    read = [],
    commit = []
  for (const [i, k] of header.entries()) {
    write.push(buffer + '[' + i + ']=' + k)
    read.push('if ' + buffer + '[' + i + ']!=' + k + ' {return false}')
  }
  for (const [i, f] of fields.entries()) {
    const n = name + '_' + f.name,
      v = 'arg' + i,
      loc = 'local' + i
    const ty = f.ty === 'byte' ? 'int' : f.ty
    args.push(v + ':' + ty)
    globals.push('state ' + n + ': ' + ty + ' = ' + (ty === 'bool' ? 'false' : '0'))
    if (f.ty === 'byte') guard.push('if ' + v + '<0 || ' + v + '>255 {return 0}')
    if (f.ty === 'real')
      guard.push('if !(' + v + '==' + v + ' && abs(' + v + ')<=3.402823466e38) {return 0}')
    const b = ty === 'real' ? 'floatBits(' + v + ')' : ty === 'bool' ? 'int(' + v + ')' : v
    const parts = []
    for (let j = 0; j < f.size; j++) {
      const where = buffer + '[' + (f.offset + j) + ']'
      write.push(where + '=' + b + ' >>> ' + 8 * j)
      parts.push('(' + where + ' << ' + j * 8 + ')')
    }
    const val = parts.join(' | ')
    if (ty === 'bool') read.push('if ' + buffer + '[' + f.offset + ']>1 {return false}')
    read.push(
      'let ' +
        loc +
        ' = ' +
        (ty === 'real' ? 'fromBits(' + val + ')' : ty === 'bool' ? 'bool(' + val + ')' : val),
    )
    if (ty === 'real')
      read.push('if !(' + loc + '==' + loc + ' && abs(' + loc + ')<=3.402823466e38) {return false}')
    commit.push(n + '=' + loc)
  }
  return `buffer ${buffer}:byte[${nbytes}]
    const ${name}_size=${nbytes}
    ${globals.join('\n')}
    pub fn ${name}_pack(${args.join(',')}) -> int {
      ${guard.join('\n')}
      ${write.join('\n')}
      return ${nbytes}
    }
    pub fn ${name}_unpack(n:int)->bool {
      if n!=${nbytes} {return false}
      ${read.join('\n')}
      ${commit.join('\n')}
      return true
    }`
}

export function lowerPackets(defs) {
  const out = [],
    byName = new Map(),
    consts = constantScope(),
    ids = new Set()
  for (const d of defs) {
    consts.record(d)
    if (d.kind !== 'packet') {
      out.push(d)
      continue
    }
    const name = d.id.text,
      id = consts.readInt(d.wire)
    if (!Number.isInteger(id) || id < 1 || id > 255 || ids.has(id))
      fail(d.id, 'Use a unique packet identifier from 1 to 255.')
    if (byName.has(name) || !d.fields.length || d.fields.length > 128)
      fail(d.id, 'Expected a new packet name and 1 to 128 fields.')
    ids.add(id)
    let nbytes = 6
    const keys = new Set([
      'bytes',
      'pack',
      'unpack',
      'size',
      '__proto__',
      'constructor',
      'prototype',
    ])
    const fields = d.fields.map(f => {
      const ty = f.ty,
        name = f.id.text
      if (keys.has(name)) fail(f.id, 'Duplicate or reserved field name.')
      if (ty === 'double') fail(f.id, 'Wire fields support int, real, byte and bool.')
      keys.add(name)
      const size = ty === 'byte' || ty === 'bool' ? 1 : 4,
        offset = nbytes
      nbytes += size
      return { name, ty, offset, size }
    })
    const p = { name, id, nbytes, fields }
    byName.set(name, p)
    out.push(...generated(generate(p), '<packet ' + name + '>'))
  }
  function visit(o) {
    if (!o || typeof o !== 'object') return
    if (Array.isArray(o)) {
      o.forEach(visit)
      return
    }
    if (o.kind === 'member' && o.a.kind === 'id' && byName.has(o.a.name)) {
      const p = byName.get(o.a.name)
      if (!['size', 'bytes'].includes(o.prop) && !p.fields.some(f => f.name === o.prop))
        fail(o.t, 'Unknown packet field.')
      o.kind = 'id'
      o.name = p.name + '_' + o.prop
      o.t = { ...o.t, text: o.name }
      delete o.a
    }
    if (o.kind === 'call' && o.name.includes('.')) {
      const [owner, method] = o.name.split('.')
      if (byName.has(owner)) {
        if (!['pack', 'unpack'].includes(method)) fail(o.t, 'Expected pack or unpack.')
        o.name = owner + '_' + method
        o.t = { ...o.t, text: o.name }
      }
    }
    for (const k of Object.keys(o)) if (k !== 't' && k !== 'file') visit(o[k])
  }
  if (byName.size) out.forEach(visit)
  return { defs: out, packets: [...byName.values()] }
}

export function packetCodec(vm, name) {
  const spec = vm.manifest?.packets?.find(p => p.name === name)
  if (!spec) throw Error('Unknown Veyra packet ' + name)
  const buf = vm.arrays[name + '_bytes']
  function pack(record, out) {
    const args = spec.fields.map(({ name, ty }) => {
      const v = record[name]
      if (
        ty === 'bool'
          ? typeof v !== 'boolean'
          : ty === 'real'
            ? typeof v !== 'number' || !Number.isFinite(Math.fround(v))
            : !Number.isInteger(v) ||
              (ty === 'byte' ? v < 0 || v > 255 : v < -2147483648 || v > 2147483647)
      )
        throw TypeError('Invalid ' + ty + ' for ' + name)
      return v
    })
    if (!vm.call(name + '_pack', ...args)) throw Error('Packet rejected')
    if (!out) return buf.slice()
    if (!(out instanceof Uint8Array) || out.length !== spec.nbytes)
      throw RangeError('Wrong output buffer length')
    out.set(buf)
    return out
  }
  function unpack(bytes) {
    if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes)
    if (!(bytes instanceof Uint8Array) || bytes.length !== spec.nbytes)
      throw RangeError('Wrong packet length')
    buf.set(bytes)
    if (!vm.call(name + '_unpack', buf.length)) throw Error('Invalid packet')
    const record = {}
    for (const f of spec.fields) {
      const v = vm.exports[name + '_' + f.name].value
      record[f.name] = f.ty === 'bool' ? !!v : v
    }
    return record
  }
  return { spec, pack, unpack }
}
