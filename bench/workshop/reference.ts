// Standalone TypeScript alternatives for the fixed, valid inputs in run.mjs.
// They implement the output contracts exercised here, not the entire public APIs.
export function sumTree(input: number[]) {
  const n = input.length,
    values = new Float64Array(2 * n - 1)
  values.set(input)
  for (let i = 0; i < n - 1; i++) values[n + i] = values[i * 2] + values[i * 2 + 1]
  function set(i: number, value: number) {
    values[i] = value
    while (i < 2 * n - 2) {
      const left = i & ~1
      i = n + (i >> 1)
      values[i] = values[left] + values[left + 1]
    }
    return values[2 * n - 2]
  }
  return { set, values }
}

export function extrema(a: Float64Array) {
  const n = a.length // Power of two for this workload.
  const lo = new Int32Array(n * 2).fill(-1),
    hi = lo.slice(),
    gaps = new Int32Array(n * 2)
  function lower(i: number, j: number) {
    if (i < 0) return j
    if (j < 0) return i
    return a[i] === a[j] ? Math.min(i, j) : a[i] < a[j] ? i : j
  }
  function upper(i: number, j: number) {
    if (i < 0) return j
    if (j < 0) return i
    return a[i] === a[j] ? Math.min(i, j) : a[i] > a[j] ? i : j
  }
  for (let i = 0; i < n; i++) {
    if (Number.isNaN(a[i])) gaps[n + i] = 1
    else lo[n + i] = hi[n + i] = i
  }
  for (let i = n - 1; i > 0; i--) {
    lo[i] = lower(lo[2 * i], lo[2 * i + 1])
    hi[i] = upper(hi[2 * i], hi[2 * i + 1])
    gaps[i] = gaps[2 * i] + gaps[2 * i + 1]
  }
  return function window(width: number, start: number, end: number) {
    const l = new Int32Array(width),
      h = new Int32Array(width),
      m = new Int32Array(width)
    const stride = (end - start) / width
    for (let b = 0; b < width; b++) {
      let i = start + n + Math.floor(stride * b),
        j = n + (b === width - 1 ? end : start + Math.floor(stride * (b + 1)))
      let low = -1,
        high = -1,
        missing = 0
      while (i < j) {
        if (i & 1) {
          low = lower(low, lo[i])
          high = upper(high, hi[i])
          missing += gaps[i++]
        }
        if (j & 1) {
          j--
          low = lower(low, lo[j])
          high = upper(high, hi[j])
          missing += gaps[j]
        }
        i >>= 1
        j >>= 1
      }
      l[b] = low
      h[b] = high
      m[b] = missing
    }
    return { lo: l, hi: h, gaps: m }
  }
}

export function graph(n: number, edges: number[][]) {
  const width = Math.ceil(n / 32),
    bits = new Uint32Array(width * n)
  const path = (a: number, b: number) => !!(bits[a * width + (b >> 5)] & (1 << (b & 31)))
  for (const [a, b] of edges) bits[a * width + (b >> 5)] |= 1 << (b & 31)
  for (let k = 0; k < n; k++) {
    const src = k * width
    for (let row = 0; row < n; row++) {
      if (!path(row, k)) continue
      const start = row * width
      for (let j = 0; j < width; j++) bits[start + j] |= bits[src + j]
    }
  }
  const counts = new Int32Array(n),
    nodes: { index: number; component: number; cycle: boolean; level: number; offset: number }[] =
      []
  let components = 0,
    levels = 0
  for (let i = 0; i < n; i++) {
    let component = -1,
      level = 0
    for (let j = 0; j < n; j++) {
      if (!path(j, i)) continue
      if (!path(i, j)) level++
      else if (j < i && component === -1) component = nodes[j].component
    }
    if (component === -1) component = components++
    nodes.push({ index: i, component, cycle: path(i, i), level, offset: counts[level]++ })
    levels = Math.max(levels, level + 1)
  }
  return { nodes, components, levels, path }
}

export function vectors(data: Float32Array, width: number) {
  const rows = data.length / width,
    scale = new Float64Array(rows)
  for (let i = 0; i < rows; i++) {
    let sum = 0
    for (let j = i * width; j < (i + 1) * width; j++) sum += data[j] * data[j]
    scale[i] = sum ? 1 / Math.sqrt(sum) : 0
  }
  return (q: Float32Array, k: number) => {
    const best: { index: number; similarity: number }[] = []
    let norm = 0
    for (let i = 0; i < width; i++) norm += q[i] * q[i]
    if (!norm) return best
    norm = Math.sqrt(norm)
    for (let i = 0; i < rows; i++) {
      if (!scale[i]) continue
      let dot = 0
      for (let j = 0; j < width; j++) dot += q[j] * data[i * width + j]
      const similarity = (dot * scale[i]) / norm
      if (best.length === k && best[k - 1].similarity >= similarity) continue
      let at = best.length
      while (at > 0 && best[at - 1].similarity < similarity) at--
      best.splice(at, 0, { index: i, similarity })
      if (best.length > k) best.pop()
    }
    return best
  }
}

function tokens(text: string) {
  return (
    text
      .normalize('NFKC')
      .toLowerCase()
      .match(/[\p{L}\p{N}\p{M}]+/gu) || []
  )
}
export function bm25(docs: string[]) {
  const lists = new Map<string, number[]>(),
    bias = new Float64Array(docs.length)
  let length = 0
  for (const [id, doc] of docs.entries()) {
    const words = tokens(doc),
      freq = new Map<string, number>()
    length += words.length
    bias[id] = words.length
    for (const word of words) freq.set(word, (freq.get(word) || 0) + 1)
    for (const [key, n] of freq) {
      let entries = lists.get(key)
      if (!entries) lists.set(key, (entries = []))
      entries.push(id, n)
    }
  }
  const mean = Math.max(1, length) / docs.length
  for (let i = 0; i < docs.length; i++) bias[i] = 1.2 * (0.25 + (0.75 * bias[i]) / mean)
  const scores = new Float64Array(docs.length),
    items = new Int32Array(docs.length)
  let touched = 0
  return (q: string, k: number) => {
    for (let i = 0; i < touched; i++) scores[items[i]] = 0
    touched = 0
    for (const word of new Set(tokens(q))) {
      const list = lists.get(word)
      if (!list) continue
      const df = list.length / 2,
        weight = Math.log(1 + (docs.length - df + 0.5) / (df + 0.5))
      for (let j = 0; j < list.length; j += 2) {
        const index = list[j],
          tf = list[j + 1]
        if (!scores[index]) items[touched++] = index
        scores[index] += (weight * tf * 2.2) / (tf + bias[index])
      }
    }
    const result: { index: number; score: number }[] = []
    for (let j = 0; j < touched; j++) {
      const index = items[j],
        score = scores[index]
      const last = result[k - 1]
      if (last && (last.score > score || (last.score === score && last.index < index))) continue
      let at = result.length
      while (at > 0) {
        const prev = result[at - 1]
        if (prev.score > score || (prev.score === score && prev.index < index)) break
        at--
      }
      result.splice(at, 0, { index, score })
      if (result.length > k) result.pop()
    }
    return result
  }
}

type Key = number | string | null
export function join(a: Key[], b: Key[], limit: number) {
  const groups = new Map<Key, { matches: number[]; uses: number }>()
  let rows = 0,
    unmatchedLeft = 0,
    unmatchedRight = 0,
    manyToMany = 0,
    written = 0
  const l = new Int32Array(limit),
    r = new Int32Array(limit)
  for (let j = 0; j < b.length; j++) {
    const id = b[j]
    if (id === null || Number.isNaN(id)) {
      unmatchedRight++
      continue
    }
    let group = groups.get(id)
    if (!group) groups.set(id, (group = { matches: [], uses: 0 }))
    group.matches.push(j)
  }
  for (let i = 0; i < a.length; i++) {
    const group = groups.get(a[i])
    if (!group) {
      unmatchedLeft++
      continue
    }
    group.uses++
    rows += group.matches.length
    for (let j = 0; j < group.matches.length && written < limit; j++) {
      l[written] = i
      r[written++] = group.matches[j]
    }
  }
  for (const { matches, uses } of groups.values()) {
    if (!uses) unmatchedRight += matches.length
    if (uses > 1 && matches.length > 1) manyToMany++
  }
  return {
    rows,
    unmatchedLeft,
    unmatchedRight,
    manyToMany,
    left: l.slice(0, written),
    right: r.slice(0, written),
  }
}

export function diff(a: string, b: string) {
  const split = (s: string) => s.match(/[^\r\n]*(?:\r\n|[\r\n])|[^\r\n]+$/g) ?? []
  const left = split(a),
    right = split(b),
    keys = new Map<string, number>()
  function intern(t: string) {
    if (!keys.has(t)) keys.set(t, keys.size)
    return keys.get(t)!
  }
  const l = left.map(intern),
    r = right.map(intern)
  const width = r.length + 1,
    table = new Uint16Array((l.length + 1) * width)
  for (let i = l.length - 1; i >= 0; i--) {
    for (let j = r.length - 1; j >= 0; j--) {
      const k = i * width + j
      table[k] = l[i] === r[j] ? 1 + table[k + width + 1] : Math.max(table[k + 1], table[k + width])
    }
  }
  const result: { op: string; text: string }[] = []
  let i = 0,
    j = 0
  while (i < l.length || j < r.length) {
    const k = i * width + j
    if (i < l.length && j < r.length && l[i] === r[j]) {
      result.push({ op: 'equal', text: left[i++] })
      j++
    } else if (j === r.length || (i < l.length && table[k + width] >= table[k + 1]))
      result.push({ op: 'remove', text: left[i++] })
    else result.push({ op: 'insert', text: right[j++] })
  }
  return result
}

type Size = { width: number; height: number }
export function atlas(sizes: Size[], width: number, pad: number) {
  const order = sizes
    .map((s, index) => ({ ...s, index }))
    .sort((a, b) => b.height - a.height || b.width - a.width || a.index - b.index)
  const line = new Int32Array(width),
    deque = new Int32Array(width)
  let height = 0
  const sprites: (Size & { x: number; y: number })[] = new Array(sizes.length)
  for (const o of order) {
    const w = o.width + 2 * pad,
      h = o.height + 2 * pad
    let pos = 0,
      top = Infinity,
      l = 0,
      r = 0
    for (let x = 0; x < width; x++) {
      while (l < r && deque[l] <= x - w) l++
      while (l < r && line[deque[r - 1]] <= line[x]) r--
      deque[r++] = x
      if (x + 1 >= w && line[deque[l]] < top) {
        top = line[deque[l]]
        pos = x - w + 1
        if (top === 0) break
      }
    }
    line.fill(top + h, pos, pos + w)
    height = Math.max(height, top + h)
    sprites[o.index] = { ...sizes[o.index], x: pos + pad, y: top + pad }
  }
  const pixels = sizes.reduce((a, b) => a + b.width * b.height, 0)
  return { width, height, sprites, occupancy: pixels / (width * height) }
}

export function rig(parents: Int32Array, a: Float32Array, b: Float32Array) {
  const output = new Float32Array(parents.length * 6)
  return (t: number) => {
    for (let i = 0; i < parents.length; i++) {
      const j = i * 3,
        p = parents[i] * 6,
        q = i * 6
      const x = a[j] + (b[j] - a[j]) * t,
        y = a[j + 1] + (b[j + 1] - a[j + 1]) * t
      const delta = b[j + 2] - a[j + 2]
      const r = a[j + 2] + t * Math.atan2(Math.sin(delta), Math.cos(delta))
      const c = Math.cos(r),
        s = Math.sin(r)
      output[q] = p < 0 ? c : output[p] * c - output[p + 1] * s
      output[q + 1] = p < 0 ? s : output[p + 1] * c + output[p] * s
      output[q + 2] = -output[q + 1]
      output[q + 3] = output[q]
      output[q + 4] = p < 0 ? x : output[p + 4] + output[p] * x - output[p + 1] * y
      output[q + 5] = p < 0 ? y : output[p + 5] + output[p + 1] * x + output[p] * y
    }
    return output
  }
}

type Input = {
  nodes: { id: number; children: number[]; callFrame: { functionName: string } }[]
  samples: number[]
  timeDeltas: number[]
}
export function profile({ nodes, samples, timeDeltas }: Input) {
  const ids = new Map(nodes.map((o, i) => [o.id, i]))
  const frames = nodes.map(o => ({
    name: o.callFrame.functionName,
    url: '',
    line: -1,
    column: -1,
    parent: -1,
    self: 0,
    total: 0,
  }))
  for (const [i, n] of nodes.entries()) for (const k of n.children) frames[ids.get(k)!].parent = i
  let micros = 0
  for (let i = 0; i < samples.length; i++) {
    const delta = timeDeltas[i]
    micros += delta
    frames[ids.get(samples[i])!].self += delta
  }
  // The trace fixture is a balanced tree with shallow recursion.
  function visit(index: number): number {
    let total = frames[index].self
    for (const child of nodes[index].children) total += visit(ids.get(child)!)
    return (frames[index].total = total)
  }
  visit(0)
  return { micros, frames }
}
