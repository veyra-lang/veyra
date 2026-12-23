import {
  createRoot,
  createRows,
  Fragment,
  createElement as h,
  useState,
  useReducer,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
} from '../../packages/react/dom.mjs'
import { jsx } from '../../packages/react/jsx-runtime.mjs'
import { load } from '../../src/index.mjs'

let checks = 0
function ok(test, msg) {
  checks++
  if (!test) throw Error(msg)
}
function rejects(fn, pattern) {
  try {
    fn()
  } catch (error) {
    ok(pattern.test(error.message), error.message)
    return
  }
  throw Error('Expected ' + pattern)
}
function host() {
  const el = document.createElement('div')
  document.body.appendChild(el)
  return el
}

window.checkDOM = async () => {
  const parent = host()
  const root = createRoot(parent)
  const log = []
  let stale
  function Sensor({ id, button }) {
    const ref = useRef(null)
    const [count, add] = useReducer((v, step) => v + step, 0)
    const [on, flip] = useState(false)
    if (id === 1) stale = flip
    const label = useMemo(() => id + ' x ' + count + ' ' + on, [id, count, on])
    useEffect(() => {
      log.push('on ' + id)
      return () => log.push('off ' + id)
    }, [])
    useLayoutEffect(() => {
      log.push('visible ' + id)
      return () => log.push('hide ' + id)
    }, [])
    if (!button) return h('span', null, 'Hidden')
    return h(
      'button',
      {
        ref,
        className: on ? 'hot' : 'cold',
        onClick: () => {
          add(1)
          add(2)
          flip(v => !v)
        },
      },
      label,
    )
  }
  const sensors = (ids, button = true) => ids.map(id => h(Sensor, { key: id, id, button }))
  root.render(sensors([0, 1, 2]))
  await Promise.resolve()
  const b = parent.children[1]
  b.click()
  await Promise.resolve()
  ok(b.textContent === '1 x 3 true' && root.stats.updates === 2, 'Hook batch')
  b.focus()
  const move = root.render(sensors([1, 0, 2]))
  ok(move.moves === 1 && b === parent.firstChild && b.className === 'hot', 'Keyed state')
  ok(document.activeElement === b, 'Focus survives a move')
  root.render(sensors([1, 0, 2], false))
  ok(parent.firstChild.tagName === 'SPAN', 'Component swaps tag')
  root.render(sensors([1, 0, 2]))
  ok(parent.firstChild.textContent === '1 x 3 true', 'Component state survives a tag change')
  root.render(sensors([2, 0]))
  const updates = root.stats.updates
  stale(true)
  b.click()
  await Promise.resolve()
  ok(root.stats.updates === updates, 'No updates from detached node')
  ok(
    log.filter(s => s === 'off 1').length === 1 && log.filter(s => s === 'hide 1').length === 1,
    'Disposal',
  )
  const ref = { current: null }
  const text = (x, attrs = {}) => h('p', { ref, ...attrs }, x)
  root.render(text('normal', { title: 'Tip', style: { color: 'red', '--space': '7px' } }))
  const p = parent.firstChild,
    oldText = p.firstChild
  root.render(text(26n, { 'aria-pressed': false, 'data-x': true }))
  ok(
    ref.current === p && p.firstChild === oldText && p.textContent === '26',
    'Single text preserves identity',
  )
  ok(
    !p.hasAttribute('title') &&
      !p.style.color &&
      !p.style.getPropertyValue('--space') &&
      p.getAttribute('aria-pressed') === 'false' &&
      p.dataset.x === 'true',
    'Remove CSS and attributes',
  )
  root.render(text(''))
  root.render(text('back'))
  ok(p.textContent === 'back', 'Empty text transition')
  root.render(text([null, false, 1, '!', h(Fragment, null, h('span', null, '?'))]))
  ok(p.innerHTML === '1!<span>?</span>', 'Mixed children')
  root.render(text(false))
  ok(p.childNodes.length === 0, 'No children')
  root.render(text(['a', h('strong', null, 'b')]))
  root.render(text('unboxed'))
  ok(p.textContent === 'unboxed' && p.childNodes.length === 1, 'Nested to scalar')
  root.render(h('svg', { viewBox: '0 0 2 2' }, h('circle', { r: 1 })))
  ok(
    !ref.current && parent.querySelector('circle').namespaceURI === 'http://www.w3.org/2000/svg',
    'SVG and detaching a ref',
  )
  root.render(h('input', { value: 'one', checked: true }))
  const input = parent.firstChild
  input.value = 'changed'
  input.checked = false
  root.render(h('input', { value: 'one', checked: true }))
  ok(input.value === 'one' && input.checked, 'Controlled value')
  root.render(h('input', { key: 0 }))
  const unmanaged = parent.firstChild
  unmanaged.value = 'kept'
  root.render([h('i', { key: 'lead' }), h('input', { key: 0 })])
  ok(parent.lastChild === unmanaged && unmanaged.value === 'kept', 'Uncontrolled value')
  unmanaged.focus()
  unmanaged.setSelectionRange(1, 3, 'backward')
  root.render([h('input', { key: 0 }), h('i', { key: 'lead' })])
  ok(
    document.activeElement === unmanaged &&
      unmanaged.selectionStart === 1 &&
      unmanaged.selectionEnd === 3,
    'Preserve input selection',
  )
  root.render(
    h(
      'select',
      { value: 'b' },
      ['a', 'b'].map(value => h('option', { key: value, value }, value)),
    ),
  )
  ok(parent.firstChild.value === 'b', 'Controlled select')
  const make = arr => arr.map(id => jsx('i', { 'data-key': String(id), children: String(id) }, id))
  const keys = Array.from({ length: 100 }, (_, i) => i)
  root.render(make(keys))
  const first = parent.firstChild
  const duplicate = [...keys.slice(0, -1), 0]
  rejects(() => root.render(make(duplicate)), /Duplicate key/)
  ok(
    parent.children.length === 100 && parent.firstChild === first,
    'Duplicate keys rejected before writes',
  )
  root.render(make([...keys].reverse()))
  ok(parent.lastChild === first && root.stats.moves === 99, 'Integer reorder')
  root.render(make(['a', 'b', ...keys]))
  ok(parent.children[2] === first, 'Keys change representation')
  rejects(() => root.render(make(['a', 'a', ...keys])), /Duplicate key/)
  root.render(make(['b', ...keys]))
  ok(parent.children[1] === first, 'Render after invalid keys')
  root.render([h('i', { key: 1 }), h('u', null, 'here'), h('b', { key: 2 })])
  const middle = parent.children[1]
  root.render([h('b', { key: 2 }), h('u', null, 'here'), h('i', { key: 1 })])
  ok(middle === parent.children[1], 'Unkeyed position among keyed rows')
  root.render(h('section', null, make(keys)))
  const sub = parent.firstChild
  root.render(h('section', null, make([...keys.slice(1), 0])))
  ok(parent.firstChild === sub && sub.lastChild.textContent === '0', 'Nested keys')
  const layoutOrder = []
  function Child() {
    const mark = useRef(null)
    useLayoutEffect(() => {
      layoutOrder.push(mark.current?.nodeName ?? 'missing')
    }, [])
    return h('label', { ref: mark }, 'Ready')
  }
  function Parent() {
    const mark = useRef(null)
    useLayoutEffect(() => {
      layoutOrder.push(mark.current?.nodeName ?? 'missing')
    }, [])
    return h('section', { ref: mark }, h(Child))
  }
  root.render(h(Parent))
  ok(
    layoutOrder.join(',') === 'LABEL,SECTION',
    'Child layout precedes parent and sees attached refs',
  )
  function Named({ id }) {
    const [original] = useState(id)
    return h('span', null, id + '=' + original)
  }
  const fragments = ids =>
    ids.map(id => h(Fragment, { key: id }, h(Named, { id }), h('small', { key: 'note' }, id)))
  root.render(fragments(['A', 'B']))
  const firstSpan = parent.firstChild,
    firstNote = parent.children[1]
  root.render(fragments(['B', 'A']))
  ok(
    parent.textContent === 'B=BBA=AA' &&
      parent.children[2] === firstSpan &&
      parent.lastChild === firstNote,
    'Keyed fragment owns nested state and locals',
  )
  root.render([
    h(Fragment, { key: 'B' }, h(Fragment, { key: 'deep' }, h(Named, { id: 'B' }))),
    h('strong', { key: 'a' }, 'tail'),
  ])
  ok(parent.textContent === 'B=Btail', 'Nested fragment scope')
  const good = h('section', { title: 'before' }, make([1, 2]))
  root.render(good)
  const section = parent.firstChild
  rejects(() => root.render(h('section', { title: 'after' }, make([1, 1]))), /Duplicate key/)
  ok(
    section.title === 'before' && section === parent.firstChild,
    'A rejected child list cannot change its parent',
  )
  root.render(good)
  ok(parent.firstChild.title === 'before', 'Next commit is valid')
  const Invalid = () => h('div', null, make([0, 0]))
  rejects(() => root.render([h('i', null, 'before'), h(Invalid)]), /Duplicate key/)
  root.render(good)
  ok(
    parent.children.length === 1 && parent.firstChild.title === 'before',
    'Recover from a component that throws',
  )
  root.unmount()
  root.unmount()
  rejects(() => root.render('x'), /unmounted/)
  for (const node of [
    h('script'),
    h('iframe'),
    h('animate'),
    h('a', { dangerouslySetInnerHTML: {} }),
    h('div', { onClick: 'x' }),
    h('a', { href: 'data:,example' }),
  ]) {
    rejects(() => createRoot(parent).render(node), /Unsupported|handlers/)
  }
  const apphost = host()
  const list = createRows(apphost, {
    tag: 'button',
    key: x => x.id,
    text: x => x.name,
    keyAttribute: 'data-id',
    className: 'tag',
  })
  const rows = keys.map(id => ({ id, name: 'row ' + id }))
  const start = list.render(rows)
  ok(start.created === 100 && start.moves === 0, 'Row mount')
  const original = Array.from(apphost.children)
  let state = 43
  const rand = n => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) >>> 8) % n
  for (let turn = 0; turn < 90; turn++) {
    const order = rows.slice()
    for (let i = order.length - 1; i > 0; i--) {
      const j = rand(i + 1)
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    const next = list.render(order)
    ok(next.created === 0 && next.removed === 0, 'No churn')
    for (let i = 0; i < order.length; i++)
      ok(apphost.children[i] === original[order[i].id], 'Identity after random permutation')
  }
  const sim = load(
    'buffer key:int[2] buffer score:int[2] pub fn fill(){key[0]=1 key[1]=0 score[0]=93 score[1]=66}',
  )
  sim.call('fill')
  list.columns(sim.arrays.key, sim.arrays.score)
  ok(apphost.firstChild === original[1] && apphost.textContent === '9366', 'Real Veyra columns')
  sim.arrays.key.reverse()
  sim.arrays.score[0] = 77
  list.columns(sim.arrays.key, sim.arrays.score)
  ok(apphost.firstChild === original[0] && apphost.textContent === '7766', 'Reused mutable buffer')
  ok(
    list.write(Int32Array.of(1), ['<b>hi</b>']).text === 1 && !apphost.querySelector('b'),
    'Escaped sparse update',
  )
  const before = apphost.innerHTML
  rejects(() => list.columns([2, 2], [5, 4]), /Duplicate key/)
  rejects(() => list.columns([0.3], [1]), /integer keys/)
  rejects(() => list.columns([0], [1, 2]), /one label/)
  rejects(() => list.write([1, 3], [1, 2]), /position/)
  rejects(() => createRows(apphost, { tag: 'style' }), /text element/)
  rejects(() => createRows(apphost, { keyAttribute: 'onclick' }), /data attribute/)
  ok(apphost.innerHTML === before, 'Invalid updates cannot partially commit')
  list.columns([], [])
  ok(!apphost.firstChild, 'Clear')
  list.unmount()
  rejects(() => list.columns([3], [3]), /unmounted/)
  const slow = host()
  Object.defineProperty(slow, 'moveBefore', { value: undefined })
  const fallback = createRows(slow, { tag: 'button' })
  fallback.columns([1, 2], ['first', 'last'])
  const end = slow.lastChild
  end.focus()
  fallback.columns([2, 1], ['last', 'first'])
  ok(slow.firstChild === end && document.activeElement === end, 'insertBefore focus fallback')
  fallback.unmount()
  return { checks, atomicMoves: !!parent.moveBefore }
}
