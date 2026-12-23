// Bindings for real React trees, with no patched React or JSX runtime.
import {
  createElement as h,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { rowLayout, pointLayout } from './layout.mjs'
export { rowLayout, pointLayout, planKeys } from './layout.mjs'
export { createElement, Fragment } from 'react'

export function createStore(vm) {
  const listeners = new Set()
  let version = 0,
    depth = 0,
    mutated = false
  function notify() {
    if (depth) {
      mutated = true
      return
    }
    mutated = false
    version++
    for (const fn of [...listeners]) fn()
  }
  function batch(fn) {
    depth++
    try {
      return fn(vm)
    } finally {
      if (--depth === 0 && mutated) notify()
    }
  }
  return {
    vm,
    get version() {
      return version
    },
    subscribe(fn) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
    notify,
    batch,
    call(name, ...args) {
      try {
        return vm.call(name, ...args)
      } finally {
        notify()
      }
    },
  }
}

/** select must return a scalar or a cached immutable snapshot. */
export function useVeyra(store, select) {
  const get = useCallback(() => select(store.vm, store.version), [store, select])
  return useSyncExternalStore(store.subscribe, get, get)
}

export function useCell(sheet, index) {
  const subscribe = useCallback(
    fn =>
      sheet.subscribe(ids => {
        if (ids.includes(index)) fn()
      }),
    [sheet, index],
  )
  const read = useCallback(() => sheet.get(index), [sheet, index])
  return useSyncExternalStore(subscribe, read, read)
}

export function VirtualList({
  count,
  estimate = 32,
  height = 360,
  overscan = 3,
  label,
  renderItem,
  rowHeight,
  onSelect,
  initialIndex = 0,
  className,
}) {
  if (typeof label !== 'string' || !label.trim())
    throw Error('VirtualList needs an accessible label')
  const rows = useMemo(() => {
    if (count === 0) return null
    const layout = rowLayout(count, estimate)
    if (rowHeight) for (let i = 0; i < count; i++) layout.measure(i, rowHeight(i))
    return layout
  }, [count, estimate, rowHeight])
  const [offset, setOffset] = useState(0),
    [choice, setChoice] = useState(initialIndex),
    [hasFocus, focus] = useState(false)
  const ref = useRef(null),
    id = useId()
  const active = Math.min(count - 1, Math.max(0, choice))
  const show = useCallback(
    (index, notify) => {
      if (!rows) return
      const row = Math.min(rows.length - 1, Math.max(0, index)),
        y = rows.offset(row),
        end = y + rows.height(row)
      const target = ref.current
      if (target) {
        if (y < target.scrollTop) target.scrollTop = y
        else if (end > target.scrollTop + height) target.scrollTop = end - height
        setOffset(target.scrollTop)
      }
      setChoice(row)
      if (notify) onSelect?.(row)
    },
    [rows, height, onSelect],
  )
  useEffect(() => {
    if (rows) show(active, false)
  }, [rows, height])
  if (!rows) return h('div', { role: 'status', className }, label + ' · 0')
  const range = rows.window(Math.min(offset, Math.max(0, rows.total - height)), height, overscan)
  const shown = Array.from({ length: range.end - range.start }, (_, i) => range.start + i)
  if (active < range.start || active >= range.end) shown.push(active)
  const keydown = event => {
    const jump = Math.max(1, Math.floor(height / estimate))
    const actions = {
      ArrowUp: active - 1,
      ArrowDown: active + 1,
      PageDown: active + jump,
      PageUp: active - jump,
      Home: 0,
      End: count - 1,
      Enter: active,
      ' ': active,
    }
    if (Object.hasOwn(actions, event.key)) {
      event.preventDefault()
      show(actions[event.key], true)
    }
  }
  return h(
    'div',
    {
      ref,
      className,
      role: 'listbox',
      'aria-label': label,
      tabIndex: 0,
      'aria-activedescendant': id + '-' + active,
      onFocus: () => focus(true),
      onBlur: () => focus(false),
      onKeyDown: keydown,
      onScroll: event => setOffset(event.currentTarget.scrollTop),
      style: { height, overflow: 'auto', position: 'relative', overflowAnchor: 'none' },
    },
    h(
      'div',
      { role: 'presentation', style: { position: 'relative', height: rows.total } },
      shown.map(i =>
        h(
          'div',
          {
            key: i,
            id: id + '-' + i,
            role: 'option',
            'aria-selected': active === i,
            'aria-posinset': i + 1,
            'aria-setsize': count,
            style: {
              position: 'absolute',
              top: rows.offset(i),
              height: rows.height(i),
              left: 0,
              right: 0,
              outline: hasFocus && active === i ? '2px solid currentColor' : undefined,
              outlineOffset: -2,
              cursor: 'pointer',
            },
            onClick: () => {
              ref.current.focus({ preventScroll: true })
              show(i, true)
            },
          },
          renderItem(i, active === i),
        ),
      ),
    ),
  )
}

// Canvas is a visual enhancement. Text, the selected datum and the paged
// table are normal HTML and are included in the server response.
export function PointCloud({
  label,
  description,
  x,
  y,
  domain,
  version,
  width = 960,
  height = 410,
  color = '#bd4219',
  pageSize = 12,
  onSelect,
  format = String,
}) {
  if (
    typeof label !== 'string' ||
    !label.trim() ||
    typeof description !== 'string' ||
    !description.trim()
  )
    throw Error('Provide a chart label and a text description.')
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 256)
    throw RangeError('Invalid page size')
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1 ||
    width > 4096 ||
    height > 4096
  )
    throw RangeError('Invalid canvas dimensions')
  const layout = useMemo(() => pointLayout(x, y), [x, y, version])
  const canvas = useRef(null),
    [index, setIndex] = useState(0),
    [page, setPage] = useState(0)
  const len = layout.length,
    active = Math.max(0, Math.min(index, len - 1)),
    at = Math.min(page, Math.max(0, Math.ceil(len / pageSize) - 1))
  const start = at * pageSize,
    end = Math.min(len, start + pageSize)
  useEffect(() => {
    const c = canvas.current,
      dpr = Math.min(globalThis.devicePixelRatio || 1, 2)
    c.width = Math.floor(width * dpr)
    c.height = Math.floor(height * dpr)
    const ctx = c.getContext('2d')
    if (!ctx) return
    const v = layout.map(domain, width, height)
    ctx.scale(dpr, dpr)
    ctx.fillStyle = color
    ctx.globalAlpha = 0.6
    let selected = -1
    for (let i = 0; i < v.length; i++) {
      ctx.fillRect(v.x[i] - 1.5, v.y[i] - 1.5, 3, 3)
      if (v.rows[i] === active) selected = i
    }
    if (selected >= 0) {
      ctx.globalAlpha = 1
      ctx.beginPath()
      ctx.arc(v.x[selected], v.y[selected], 6, 0, Math.PI * 2)
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }, [layout, domain[0], domain[1], domain[2], domain[3], color, width, height, active])
  function choose(i) {
    setIndex(i)
    setPage(Math.floor(i / pageSize))
    onSelect?.(i)
  }
  const button = (label, action, disabled) =>
    h('button', { type: 'button', onClick: action, disabled }, label)
  function pick(event) {
    const r = canvas.current.getBoundingClientRect()
    const hit = layout.pick(
      ((event.clientX - r.left) * width) / r.width,
      ((event.clientY - r.top) * height) / r.height,
      14,
    )
    if (hit >= 0) choose(hit)
  }
  return h(
    'figure',
    null,
    h('figcaption', null, h('strong', null, label), ' ', description),
    h('canvas', {
      ref: canvas,
      'aria-hidden': 'true',
      onClick: pick,
      width,
      height,
      style: { width: '100%', height: 'auto' },
    }),
    h(
      'p',
      { role: 'status' },
      len ? `${active + 1} / ${len}  ·  ${format(x[active])}, ${format(y[active])}` : 'No data',
    ),
    h(
      'details',
      null,
      h('summary', null, 'Data table'),
      h(
        'table',
        null,
        h('caption', null, label + ' · ' + (len ? start + 1 : 0) + '–' + end),
        h(
          'thead',
          null,
          h(
            'tr',
            null,
            ['Point', 'X', 'Y'].map(k => h('th', { key: k, scope: 'col' }, k)),
          ),
        ),
        h(
          'tbody',
          null,
          Array.from({ length: end - start }, (_, i) => i + start).map(i =>
            h(
              'tr',
              { key: i },
              h(
                'th',
                { scope: 'row' },
                button(String(i + 1), () => choose(i), false),
              ),
              h('td', null, format(x[i])),
              h('td', null, format(y[i])),
            ),
          ),
        ),
      ),
      button('Previous', () => setPage(at - 1), at === 0),
      button('Next', () => setPage(at + 1), end === len),
    ),
  )
}
