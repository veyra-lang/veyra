// A textual host should reject invalid numbers before the WebAssembly JS API
// can silently truncate or wrap them. Stripped Wasm has no parameter metadata.
export function parseArguments(manifest, name, values) {
  const params = manifest?.functions.find(f => f.name === name)?.params
  return values.map((n, i) => {
    const type = params?.[i]?.type
    if (type === 'int' || type === 'bool') {
      if (n === 'true' || n === 'false') return +(n === 'true')
      if (!/^[+-]?\d+$/.test(n) || Number(n) < -2147483648 || Number(n) > 2147483647)
        throw Error('Expected a signed 32-bit integer, got ' + n)
    } else if (!type && (n === 'true' || n === 'false')) return +(n === 'true')
    const value = Number(n)
    if (
      !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(n) ||
      !Number.isFinite(value) ||
      (type === 'real' && !Number.isFinite(Math.fround(value)))
    )
      throw Error('Expected a finite decimal value, got ' + n)
    return value
  })
}
