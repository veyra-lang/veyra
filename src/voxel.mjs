// Optional host helpers. The world, queries, ray traversal and meshing are Wasm exports.
const encoder = new TextEncoder()
function header(w) {
  const info = encoder.encode(JSON.stringify([w.width, w.height, w.depth, w.palette]))
  const bytes = new Uint8Array(8 + info.length)
  bytes.set([86, 89, 88, 49]) // VYX1
  new DataView(bytes.buffer).setUint32(4, info.length, true)
  bytes.set(info, 8)
  return bytes
}
export function voxelWorld(vm, name) {
  const spec = vm.manifest?.worlds?.find(w => w.name === name)
  if (!spec) throw Error('World not found: ' + name)
  const key = name + '_',
    cells = vm.arrays[key + 'cells'],
    dirty = vm.arrays[key + 'dirty']
  const { side, chunkX, chunkZ } = spec
  const head = header(spec)
  const functions = {}
  for (const [k, v] of Object.entries(vm.exports))
    if (k.startsWith(key) && typeof v === 'function') functions[k.slice(key.length)] = v
  function dirtyChunks() {
    const ids = []
    for (let i = 0; i < dirty.length; i++) {
      let m = dirty[i] >>> 0
      while (m) {
        const bit = 31 - Math.clz32(m & -m)
        if (i * 32 + bit < spec.chunks) ids.push(i * 32 + bit)
        m &= m - 1
      }
    }
    return ids
  }
  function origin(chunk) {
    return [
      (chunk % chunkX) * side,
      Math.floor(chunk / (chunkX * chunkZ)) * side,
      (Math.floor(chunk / chunkX) % chunkZ) * side,
    ]
  }
  function mesh(chunk) {
    if (!Number.isInteger(chunk) || chunk < 0 || chunk >= spec.chunks)
      throw RangeError('Bad chunk index')
    const n = functions.mesh(chunk)
    return vm.arrays[key + 'faces'].subarray(0, 2 * n)
  }
  function save() {
    // Split runs at 65,535 and fall back to raw bytes in high-entropy worlds.
    const bytes = new Uint8Array(head.length + 1 + cells.length)
    bytes.set(head)
    let off = head.length + 1
    for (let i = 0; i < cells.length;) {
      const first = i,
        id = cells[i++]
      while (i < cells.length && i - first < 65535 && cells[i] === id) i++
      if (off + 3 >= bytes.length) {
        bytes.set(cells, head.length + 1)
        return bytes
      }
      bytes[off++] = id
      bytes[off++] = i - first
      bytes[off++] = (i - first) >>> 8
    }
    bytes[head.length] = 1
    return bytes.slice(0, off)
  }
  function restore(bytes) {
    if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes)
    if (
      !(bytes instanceof Uint8Array) ||
      bytes.length <= head.length ||
      head.some((v, i) => bytes[i] !== v)
    )
      throw TypeError('Expected the same VYX1 world dimensions and palette')
    const data = new Uint8Array(cells.length),
      p = head.length + 1
    if (bytes[p - 1] === 0) {
      if (bytes.length !== p + cells.length) throw Error('Wrong cell count')
      data.set(bytes.subarray(p))
      if (data.some(id => id >= spec.palette.length)) throw Error('Bad material')
    } else if (bytes[p - 1] === 1) {
      let n = 0
      for (let i = p; i < bytes.length; i += 3) {
        const count = bytes[i + 1] + 256 * bytes[i + 2]
        if (
          i + 2 >= bytes.length ||
          bytes[i] >= spec.palette.length ||
          !count ||
          n + count > data.length
        )
          throw Error('Invalid run')
        data.fill(bytes[i], n, n + count)
        n += count
      }
      if (n !== data.length) throw Error('Incomplete world')
    } else throw Error('Unsupported world encoding')
    // When calls are metered the rebuild can stop mid-chunk. Reuse
    // the decoded buffer for rollback rather than allocating a third world.
    if (!vm.exports.$fuel) {
      cells.set(data)
      functions.rebuild()
      return
    }
    const counts = vm.arrays[key + 'filled'],
      solid = vm.exports[key + 'solid']
    const previous = counts.slice(),
      marks = dirty.slice(),
      total = solid.value
    for (let i = 0; i < cells.length; i++) {
      const before = cells[i]
      cells[i] = data[i]
      data[i] = before
    }
    try {
      functions.rebuild()
    } catch (err) {
      cells.set(data)
      counts.set(previous)
      dirty.set(marks)
      solid.value = total
      throw err
    }
  }
  return {
    ...functions,
    vm,
    spec,
    cells,
    dirtyChunks,
    mesh,
    origin,
    save,
    restore,
    ids: Object.fromEntries(spec.palette.map((p, i) => [p, i])),
  }
}
export function decodeFace(word, extent) {
  return {
    x: word & 63,
    y: (word >>> 6) & 63,
    z: (word >>> 12) & 63,
    dir: (word >>> 18) & 7,
    id: word >>> 21,
    width: extent & 255,
    height: extent >>> 8,
  }
}
