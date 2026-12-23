// An independent small DOM renderer. The React binding in index.mjs has
// separate hooks and keeps React's own scheduler and hydration path.
import { createElement, Fragment } from './jsx-runtime.mjs'
import { planner, rowPlanner } from './layout.mjs'
export { createElement, Fragment }
// Small siblings use a shared, single-page workspace. The planner copies
// the result before returning and never runs user code. A larger workspace
// belongs to its root and can be collected when the root is released.
const smallPlan = planner()
const noKeys = new Int32Array(0)
const TEXT = Symbol('text')
let rendering
function depsEqual(prev, now) {
  return (
    !!prev &&
    !!now &&
    prev.length === now.length &&
    prev.every((value, i) => Object.is(value, now[i]))
  )
}
function hook(kind, init) {
  if (!rendering) throw Error('Hooks can only run inside a Veyra DOM component.')
  const component = rendering
  const i = component.cursor++
  if (!component.hooks[i]) {
    if (component.props !== null) throw Error('Hook order changed')
    component.hooks[i] = { kind, ...init(component) }
  }
  if (component.hooks[i].kind !== kind) throw Error('Hook order changed')
  return component.hooks[i]
}
export function useState(initial) {
  const h = hook('state', component => {
    const slot = { value: typeof initial === 'function' ? initial() : initial }
    return {
      slot,
      set(next) {
        if (component.disposed) return
        const value = typeof next === 'function' ? next(slot.value) : next
        if (!Object.is(value, slot.value)) {
          slot.value = value
          component.root.schedule()
        }
      },
    }
  })
  return [h.slot.value, h.set]
}
export function useReducer(reduce, initial, init) {
  const [value, set] = useState(() => (init ? init(initial) : initial))
  const ref = useRef(reduce)
  ref.current = reduce
  return [value, useCallback(action => set(v => ref.current(v, action)), [set])]
}
export function useRef(initial) {
  return hook('ref', () => ({ box: { current: initial } })).box
}
export function useMemo(create, inputs) {
  const h = hook('memo', () => ({}))
  if (!depsEqual(h.inputs, inputs)) {
    h.value = create()
    h.inputs = inputs
  }
  return h.value
}
export function useCallback(fn, inputs) {
  return useMemo(() => fn, inputs)
}
function effect(create, inputs, layout) {
  const component = rendering
  const h = hook(layout ? 'layout' : 'effect', () => ({ token: 0 }))
  if (depsEqual(h.inputs, inputs)) return
  h.inputs = inputs
  const token = ++h.token
  const queue = layout ? 'layout' : 'passive'
  component[queue] ??= []
  component[queue].push(() => {
    if (token !== h.token || component.disposed) return
    if (typeof h.dispose === 'function') h.dispose()
    h.dispose = create()
  })
}
export function useEffect(create, inputs) {
  effect(create, inputs, false)
}
export function useLayoutEffect(create, inputs) {
  effect(create, inputs, true)
}
function ref(target, value) {
  if (typeof target === 'function') target(value)
  else if (target != null) target.current = value
}
const empty = Object.freeze([])
const blank = Object.freeze(Object.create(null))
const scalar = value =>
  typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint'
// A keyed Fragment is a scope for its descendants, even with no wrapper
// element. Tokens are local to the parent and retained for one revision.
const groups = Symbol('key scopes')
function validateDescendants(v) {
  if (typeof v.type !== 'string') return
  const children = v.props.children
  if (children && typeof children === 'object') flatten(children, undefined, true)
}
function flatten(value, previous, validate) {
  const list = []
  function level(input, before, grouped) {
    const scope = { scopes: new Map(), keys: new Map(), positions: [] }
    const seen = new Set()
    let position = 0
    function add(item) {
      if (item == null || typeof item === 'boolean') return
      if (Array.isArray(item)) {
        for (const child of item) add(child)
        return
      }
      if (scalar(item)) item = { type: TEXT, key: null, props: String(item) }
      else if (!item.type || !item.props) throw TypeError('Expected text or an element')
      const key = item.key
      if (key != null) {
        if (seen.has(key)) throw Error('Duplicate key')
        seen.add(key)
      }
      if (item.type === Fragment) {
        if (key == null) add(item.props.children)
        else {
          scope.scopes.set(key, level(item.props.children, before?.scopes.get(key), true))
          position++
        }
        return
      }
      if (validate) validateDescendants(item)
      if (grouped) {
        let token
        if (key == null) {
          token = before?.positions[position] ?? Symbol()
          scope.positions[position] = token
        } else {
          token = before?.keys.get(key) ?? Symbol()
          scope.keys.set(key, token)
        }
        list.push({ type: item.type, key: token, props: item.props })
      } else list.push(item)
      position++
    }
    add(input)
    return scope
  }
  const scope = level(value, previous, false)
  if (scope.scopes.size) list[groups] = scope
  return list
}
function elements(value, old, validate = false) {
  if (value == null || typeof value === 'boolean') return empty
  if (Array.isArray(value)) {
    // The usual output of rows.map(...). Never store or mutate the caller's array.
    for (let i = 0; i < value.length; i++) {
      const v = value[i]
      if (!v?.type || v.type === Fragment || !v.props || Array.isArray(v))
        return flatten(value, old[groups], validate)
      if (validate) validateDescendants(v)
    }
    return value
  }
  if (value?.type && value.type !== Fragment && value.props) {
    if (validate) validateDescendants(value)
    return [value]
  }
  return flatten(value, old[groups], validate)
}
function cleanup(node) {
  if (node.disposed) return
  node.disposed = true
  if (node.hooks) {
    for (const hook of node.hooks) {
      if (typeof hook.dispose === 'function') hook.dispose()
      if (hook.kind === 'state') hook.slot.value = undefined
    }
    node.layout = node.passive = null
  } else if (node.type !== TEXT) {
    if (node.linked) ref(node.props.ref, null)
    if (node.events)
      for (const name in node.props) {
        if (Object.hasOwn(node.props, name) && /^on/i.test(name) && node.props[name])
          node.el.removeEventListener(name.slice(2).toLowerCase(), node.props[name])
      }
  }
  for (const child of node.children) cleanup(child)
  // Holding a stale state setter should never keep a detached subtree alive.
  if (node.hooks) {
    node.hooks = empty
    node.root = null
  }
  node.el = node.props = null
  node.children = empty
}
const html = 'http://www.w3.org/1999/xhtml',
  svg = 'http://www.w3.org/2000/svg'
const forbidden = new Set([
  'script',
  'iframe',
  'object',
  'embed',
  'style',
  'link',
  'base',
  'meta',
  'foreignobject',
  'animate',
  'animatemotion',
  'animatetransform',
  'set',
  'discard',
  'frame',
  'frameset',
])
function prop(el, name, value, old) {
  if (name === 'children' || name === 'key' || name === 'ref') return
  if (/^(?:aria|data)-[\w-]+$/.test(name)) {
    if (value == null) el.removeAttribute(name)
    else el.setAttribute(name, String(value))
    return
  }
  if (/^on/i.test(name)) {
    if (value != null && typeof value !== 'function')
      throw TypeError('Event handlers must be functions')
    const event = name.slice(2).toLowerCase()
    if (old) el.removeEventListener(event, old)
    if (value) el.addEventListener(event, value)
    return
  }
  if (name === 'style') {
    if (value != null && (typeof value !== 'object' || Array.isArray(value)))
      throw TypeError('Style must be an object')
    for (const k of Object.keys(old || {}))
      if (!value || !Object.hasOwn(value, k)) {
        if (k.startsWith('--')) el.style.removeProperty(k)
        else el.style[k] = ''
      }
    if (value)
      for (const [k, v] of Object.entries(value)) {
        if (['__proto__', 'constructor', 'prototype'].includes(k))
          throw Error('Unsupported style key')
        if (k.startsWith('--')) el.style.setProperty(k, v ?? '')
        else el.style[k] = v ?? ''
      }
    return
  }
  if (['value', 'checked', 'selected', 'muted'].includes(name) && el.namespaceURI === html) {
    el[name] = value ?? (name === 'value' ? '' : false)
    return
  }
  if (name === 'className') name = 'class'
  if (name === 'htmlFor') name = 'for'
  if (
    !/^[a-zA-Z_][\w:-]*$/.test(name) ||
    /^(srcdoc|innerhtml|outerhtml|dangerouslysetinnerhtml)$/i.test(name)
  )
    throw Error('Unsupported attribute ' + name)
  if (value == null || (value === false && !/^(aria|data)-/.test(name))) {
    el.removeAttribute(name)
    return
  }
  const string = value === true && !/^(aria|data)-/.test(name) ? '' : String(value)
  if (
    /^(?:href|xlink:href|src|action|formaction)$/i.test(name) &&
    /^(javascript|vbscript|data):/i.test(string.replace(/[\u0000-\u0020]+/g, ''))
  )
    throw Error('Unsupported URL scheme')
  el.setAttribute(name, string)
}

// Slots, indices and key maps live as long as their siblings. No root-global
// key cache: two nested lists may use the same keys without sharing a lookup.
function collectIds(items, type, match) {
  const n = items.length
  if (n < 16 || n > 1048576 || typeof items[0].key !== 'number') return
  const keys = new Int32Array(n)
  let asc = true
  for (let i = 0; i < n; i++) {
    const id = items[i].key
    if (typeof id !== 'number' || id !== (id | 0) || items[i].type !== type) return
    if (i > 0 && keys[i - 1] >= id) asc = false
    keys[i] = id
  }
  if (match && !asc) match(noKeys, keys)
  return keys
}
function slot(v, position) {
  return { type: v.type, key: v.key, props: null, el: null, position, children: empty }
}
let lastTag
function create(doc, type, inSVG) {
  if (type !== lastTag || typeof type !== 'string') {
    if (
      typeof type !== 'string' ||
      !/^[a-zA-Z][\w-]*$/.test(type) ||
      forbidden.has(type.toLowerCase())
    )
      throw Error('Unsupported tag')
    lastTag = type
  }
  return inSVG || type === 'svg' ? doc.createElementNS(svg, type) : doc.createElement(type)
}
function move(parent, el, anchor) {
  // An atomic move keeps focus, selection and other live element state.
  if (parent.moveBefore) parent.moveBefore(el, anchor)
  else parent.insertBefore(el, anchor)
}
function focusBeforeMove(parent, keep) {
  if (!keep || parent.moveBefore) return
  const focused = parent.getRootNode().activeElement
  if (!focused || focused === parent || !parent.contains(focused)) return
  const { selectionStart: start, selectionEnd: end, selectionDirection: direction } = focused
  return () => {
    if (!parent.contains(focused) || parent.getRootNode().activeElement === focused) return
    focused.focus({ preventScroll: true })
    if (typeof start === 'number' && typeof focused.setSelectionRange === 'function')
      focused.setSelectionRange(start, end, direction)
  }
}
function attributes(node, old, props) {
  const el = node.el
  if (old !== blank) {
    for (const k in old) {
      if (
        k !== 'children' &&
        k !== 'key' &&
        k !== 'ref' &&
        Object.hasOwn(old, k) &&
        !Object.hasOwn(props, k)
      )
        prop(el, k, null, old[k])
    }
  }
  for (const k in props) {
    if (k === 'children' || k === 'key' || k === 'ref' || !Object.hasOwn(props, k)) continue
    const value = props[k]
    if (
      !Object.is(old[k], value) ||
      k === 'checked' ||
      (k === 'value' && el.value !== String(value ?? ''))
    ) {
      if (/^on/i.test(k)) node.events = true
      prop(el, k, value, old[k])
    }
  }
}

export function createRoot(container) {
  if (!container?.ownerDocument) throw TypeError('Expected a container element')
  const doc = container.ownerDocument
  const plan = planner(),
    match = rowPlanner()
  let queued = false,
    dead = false,
    touched = false,
    building = false,
    view,
    current = empty
  const stats = { moves: 0, created: 0, removed: 0, text: 0, updates: 0 }
  const root = {
    refs: [],
    layout: [],
    passive: [],
    schedule() {
      if (!queued && !dead) {
        queued = true
        queueMicrotask(() => {
          if (queued && !dead) render(view)
        })
      }
    },
  }
  function component(parent, node, props, inSVG) {
    const prev = rendering
    node.root = root
    node.hooks ??= []
    node.cursor = 0
    let out
    try {
      rendering = node
      out = elements(node.type(props), node.children, true)
    } finally {
      rendering = prev
    }
    if (node.cursor !== node.hooks.length) throw Error('Hook order changed')
    if (out.length > 1) throw Error('A component must return one root element or null')
    const child = out[0] ?? { type: TEXT, props: '', key: null }
    let item = node.children[0]
    if (item && (item.type !== child.type || item.key !== child.key)) {
      cleanup(item)
      item = null
    }
    if (!item) {
      item = slot(child, 0)
      node.children = [item]
    }
    patch(parent, item, child.props, inSVG)
    if (node.el && item.el !== node.el && node.el.parentNode === parent)
      parent.replaceChild(item.el, node.el)
    node.el = item.el
    node.children[groups] = out[groups]
    // Commit refs first. Effects run child before parent within each phase.
    if (node.layout) {
      root.layout.push(...node.layout)
      node.layout = null
    }
    if (node.passive) {
      root.passive.push(...node.passive)
      node.passive = null
    }
  }
  function patch(parent, node, props, inSVG) {
    touched = true
    const type = node.type
    const old = node.props
    if (type === TEXT) {
      if (old === null) node.el = doc.createTextNode(props)
      else if (old !== props) {
        node.el.data = props
        stats.text++
      }
    } else if (typeof type === 'function') component(parent, node, props, inSVG)
    else {
      if (!old) {
        node.el = create(doc, type, inSVG)
        stats.created++
      }
      const el = node.el
      attributes(node, old || blank, props)
      const value = props.children
      if (scalar(value)) {
        // A single text child needs no synthetic VNode, array or key index.
        // On an edit preserve the Text node as well as its parent.
        if (old && scalar(old.children)) {
          if (old.children !== value) {
            const text = String(value)
            if (el.firstChild) el.firstChild.nodeValue = text
            else el.textContent = text
            stats.text++
          }
        } else {
          if (node.children.length) {
            for (const child of node.children) cleanup(child)
            stats.removed += node.children.length
            node.children = empty
          }
          el.textContent = String(value)
        }
      } else {
        if (old && scalar(old.children)) el.textContent = ''
        if (value != null || node.children.length)
          node.children = reconcile(
            el,
            node.children,
            elements(value, node.children),
            inSVG || type === 'svg',
          )
      }
      if (type === 'select' && props.value != null) el.value = props.value
      if (old?.ref !== props.ref) {
        if (node.linked) {
          node.linked = false
          ref(old.ref, null)
        }
        if (props.ref)
          root.refs.push(() => {
            if (!node.disposed) {
              node.linked = true
              ref(props.ref, el)
            }
          })
      }
    }
    node.props = props
  }

  function mount(parent, items, inSVG) {
    const list = new Array(items.length)
    let byKey
    const ids = collectIds(items, items[0].type, match)
    for (let i = 0; i < items.length; i++) {
      const v = items[i],
        node = slot(v, i)
      list[i] = node
      if (ids || v.key == null) continue
      byKey ??= new Map()
      if (byKey.has(v.key)) throw Error('Duplicate key')
      byKey.set(v.key, node)
    }
    list.byKey = byKey
    list.ids = ids
    if (items[groups]) list[groups] = items[groups]
    for (let i = 0; i < list.length; i++) {
      patch(parent, list[i], items[i].props, inSVG)
      parent.appendChild(list[i].el)
    }
    return list
  }

  function reconcile(parent, old, items, inSVG) {
    const n = items.length
    if (!old.length) return n ? mount(parent, items, inSVG) : empty
    if (!n) {
      for (const node of old) cleanup(node)
      stats.removed += old.length
      parent.replaceChildren()
      return empty
    }
    if (old.length === n) {
      let i = 0
      while (i < n && old[i].type === items[i].type && old[i].key === items[i].key) i++
      if (i === n) {
        for (let j = 0; j < n; j++) patch(parent, old[j], items[j].props, inSVG)
        if (old[groups] || items[groups]) old[groups] = items[groups]
        return old
      }
    }
    const result = new Array(n)
    const ids = old.ids && collectIds(items, old[0].type)
    let byKey = old.byKey,
      keep,
      order,
      live,
      added
    if (ids) {
      const diff = match(old.ids, ids)
      order = diff.order
      live = diff.live
      keep = diff.keep
      for (let i = 0; i < n; i++) result[i] = order[i] === -1 ? slot(items[i], i) : old[order[i]]
    } else {
      order = new Int32Array(n)
      live = new Uint8Array(old.length)
      if (old.ids) {
        byKey = new Map()
        for (const node of old) byKey.set(node.key, node)
      }
      let changed = false,
        previous = -1
      // Resolve every key before mutating a node. Index 2 marks a known key
      // that changed type: it counts for duplicate checks but needs a new node.
      for (let i = 0; i < n; i++) {
        const v = items[i],
          key = v.key
        const node = key == null ? (old[i]?.key == null ? old[i] : null) : byKey?.get(key)
        if (node) {
          const j = node.position
          if (live[j]) throw Error('Duplicate key')
          if (node.type === v.type) {
            order[i] = j
            live[j] = 1
            result[i] = node
            if (j < previous) changed = true
            previous = j
            continue
          }
          live[j] = 2
        }
        order[i] = -1
        result[i] = slot(v, i)
        if (key != null) {
          added ??= new Map()
          if (added.has(key)) throw Error('Duplicate key')
          added.set(key, result[i])
        }
      }
      keep = changed ? (n <= 2048 ? smallPlan : plan)(order).keep : null
    }
    for (let i = 0; i < n; i++) patch(parent, result[i], items[i].props, inSVG)
    for (let i = 0; i < n; i++) result[i].position = i
    for (let i = 0; i < old.length; i++)
      if (live[i] !== 1) {
        if (byKey && old[i].key != null) byKey.delete(old[i].key)
        const el = old[i].el
        cleanup(old[i])
        el.remove()
        stats.removed++
      }
    if (added) {
      if (!byKey?.size) byKey = added
      else for (const [key, node] of added) byKey.set(key, node)
    }
    result.byKey = byKey?.size ? byKey : undefined
    result.ids = ids
    if (items[groups]) result[groups] = items[groups]
    const restore = focusBeforeMove(parent, keep)
    let anchor = null
    for (let i = n - 1; i >= 0; i--) {
      const el = result[i].el
      if (order[i] === -1) parent.insertBefore(el, anchor)
      else if (keep && !keep[i]) {
        stats.moves++
        move(parent, el, anchor)
      }
      anchor = el
    }
    restore?.()
    return result
  }
  function render(next) {
    if (dead) throw Error('This root is unmounted')
    if (building) throw Error('A render is already in progress')
    queued = false
    stats.moves = stats.created = stats.removed = stats.text = 0
    building = true
    touched = false
    const refs = root.refs.length,
      layout = root.layout.length,
      passive = root.passive.length
    try {
      const items = elements(next, current, true)
      if (!stats.updates) container.replaceChildren()
      current = reconcile(container, current, items, container.namespaceURI === svg)
    } catch (error) {
      // A component or host callback can throw after earlier siblings changed.
      // Invalidate that tree so a later render cannot reuse partial records.
      root.refs.length = refs
      root.layout.length = layout
      root.passive.length = passive
      if (touched) {
        current.forEach(cleanup)
        current = empty
        view = null
        queued = false
        container.replaceChildren()
      }
      throw error
    } finally {
      building = false
    }
    view = next
    stats.updates++
    if (root.refs.length) for (const fn of root.refs.splice(0)) fn()
    if (root.layout.length) for (const fn of root.layout.splice(0)) fn()
    if (root.passive.length) {
      const after = root.passive.splice(0)
      queueMicrotask(() => after.forEach(fn => fn()))
    }
    return { ...stats }
  }
  return {
    render,
    unmount() {
      if (dead) return
      if (building) throw Error('A render is already in progress')
      dead = true
      queued = false
      current.forEach(cleanup)
      current = empty
      view = null
      match.release()
      plan.release()
      container.replaceChildren()
    },
    get stats() {
      return { ...stats }
    },
  }
}

// A fixed text template for integer-keyed streams from Veyra or JavaScript.
// Keeps real elements for selection, find-in-page and assistive technology.
// No virtual nodes, custom components or HTML parsing in this path.
export function createRows(container, { tag = 'li', key, text, keyAttribute, className } = {}) {
  if (container?.namespaceURI !== html) throw TypeError('Expected an HTML container')
  const doc = container.ownerDocument
  if (
    typeof tag !== 'string' ||
    !/^(li|option|p|div|span|td|th|dt|dd|output|pre|code|button|label|strong|em|small|h[1-6])$/.test(
      tag,
    )
  )
    throw TypeError('Expected a text element')
  if (
    keyAttribute != null &&
    (typeof keyAttribute !== 'string' || !/^data-[a-z][a-z0-9-]*$/.test(keyAttribute))
  )
    throw TypeError('Expected a data attribute')
  if (className != null && typeof className !== 'string') throw TypeError('Expected a class name')
  const match = rowPlanner()
  let ids = noKeys,
    values = empty,
    nodes = empty,
    updates = 0,
    dead = false,
    busy = false
  function ready() {
    if (dead) throw Error('This list is unmounted')
    if (busy) throw Error('A list update is already in progress')
  }
  function count(n) {
    if (!Number.isSafeInteger(n) || n < 0 || n > 1048576)
      throw RangeError('Expected up to 1048576 rows')
    return n
  }
  function assign(el, value) {
    if (el.firstChild) el.firstChild.nodeValue = value
    else el.textContent = value
  }
  function make(id, value) {
    const el = doc.createElement(tag)
    if (keyAttribute) el.setAttribute(keyAttribute, String(id))
    if (className) el.className = className
    if (tag === 'button') el.type = 'button'
    el.textContent = value
    return el
  }
  function commit(rows, columns, labels) {
    ready()
    busy = true
    try {
      const n = count(rows.length)
      if (columns && labels.length !== n) throw RangeError('Expected one label per key')
      const next = new Int32Array(n),
        outputs = new Array(n)
      let same = ids.length === n,
        sorted = true,
        created = 0,
        moves = 0,
        edits = 0
      // Snapshot mutable inputs before the first DOM write. This also handles
      // arrays backed by a Veyra instance whose producer reuses its buffers.
      for (let i = 0; i < n; i++) {
        const row = rows[i]
        const id = columns ? row : key(row, i)
        if (typeof id !== 'number' || id !== (id | 0))
          throw TypeError('Expected signed 32-bit integer keys')
        if (id !== ids[i]) same = false
        if (i > 0 && next[i - 1] >= id) sorted = false
        next[i] = id
        const value = columns ? labels[i] : text(row, i)
        if (!scalar(value)) throw TypeError('Expected a text or numeric label')
        outputs[i] = String(value)
      }
      const m = ids.length
      if (!m) {
        if (!sorted) match(noKeys, next)
        if (!updates && container.firstChild) container.replaceChildren()
        nodes = new Array(n)
        for (let i = 0; i < n; i++) container.appendChild((nodes[i] = make(next[i], outputs[i])))
        created = n
      } else if (!n) {
        nodes = empty
        container.replaceChildren()
      } else if (same) {
        for (let i = 0; i < n; i++)
          if (outputs[i] !== values[i]) {
            assign(nodes[i], outputs[i])
            edits++
          }
      } else {
        const { order, live, keep } = match(ids, next)
        const placed = new Array(n)
        for (let i = 0; i < n; i++) {
          const j = order[i]
          if (j < 0) {
            placed[i] = make(next[i], outputs[i])
            created++
          } else {
            placed[i] = nodes[j]
            if (values[j] !== outputs[i]) {
              assign(placed[i], outputs[i])
              edits++
            }
          }
        }
        for (let j = 0; j < m; j++) if (!live[j]) nodes[j].remove()
        const restore = focusBeforeMove(container, keep)
        let anchor = null
        for (let i = n - 1; i >= 0; i--) {
          const el = placed[i]
          if (order[i] === -1) container.insertBefore(el, anchor)
          else if (keep && !keep[i]) {
            move(container, el, anchor)
            moves++
          }
          anchor = el
        }
        restore?.()
        nodes = placed
      }
      ids = next
      values = outputs
      return { moves, created, removed: m + created - n, text: edits, updates: ++updates }
    } finally {
      busy = false
    }
  }
  return {
    render(rows) {
      if (typeof key !== 'function' || typeof text !== 'function')
        throw TypeError('Supply key and text functions for object rows')
      return commit(rows, false)
    },
    columns(keys, labels) {
      return commit(keys, true, labels)
    },
    write(indices, labels) {
      ready()
      busy = true
      try {
        const n = count(indices.length)
        if (n !== labels.length) throw RangeError('Expected one label per position')
        const positions = new Int32Array(n),
          output = new Array(n)
        for (let i = 0; i < n; i++) {
          const j = indices[i],
            value = labels[i]
          if (!Number.isInteger(j) || j < 0 || j >= ids.length)
            throw RangeError('Invalid row position')
          if (!scalar(value)) throw TypeError('Expected a text or numeric label')
          positions[i] = j
          output[i] = String(value)
        }
        let edits = 0
        for (let i = 0; i < n; i++) {
          const j = positions[i]
          if (values[j] === output[i]) continue
          assign(nodes[j], output[i])
          values[j] = output[i]
          edits++
        }
        return { moves: 0, created: 0, removed: 0, text: edits, updates: ++updates }
      } finally {
        busy = false
      }
    },
    unmount() {
      if (dead) return
      ready()
      dead = true
      nodes = values = empty
      ids = noKeys
      match.release()
      container.replaceChildren()
    },
  }
}
