# @veyra-lang/react

Use Veyra state and layouts in React, or try the separate small JSX renderer for client-only components.

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-react-0.1.3.tgz react react-dom
```

```tsx
import {load} from '@veyra-lang/veyra'
import {createStore, useVeyra} from '@veyra-lang/react'

const store = createStore(load('state balance=9 pub fn add(n:int){ balance+=n }'))

export function Counter() {
    const balance = useVeyra(store, vm => (vm.exports.balance as WebAssembly.Global).value)
    return <button onClick={() => store.call('add', 1)}>{Number(balance)}</button>
}
```

Keep the selector result stable. Return a scalar or a cached immutable snapshot. `store.batch` coalesces notifications. After writing directly to an array, call `store.notify()`. Use a fresh store for each server request so that two visitors cannot share state.

* `useCell(sheet, i)` subscribes to one cell from `@veyra-lang/tools`.
* `VirtualList` takes `count`, `label`, `estimate`, `height` and `renderItem(index, selected)`. It uses a Fenwick tree of heights. Avoid interactive descendants inside an option. Arrow keys, Home, End and Page Up/Down move the active row.
* `PointCloud` takes `x`, `y`, `domain={[xMin,xMax,yMin,yMax]}`, `label` and `description`. The chart has an HTML summary and a paged data table. Only the decorative canvas is hidden from the accessibility tree.
* `planKeys(previous, next)` returns the old indices, which entries can be retained and how many insertions, removals and moves are necessary.

## Rendering choices

For full React trees, the hooks above use React's own scheduler and server snapshot mechanism. `@veyra-lang/react/client` exposes React DOM root and hydration functions. Use ordinary React JSX settings.

`@veyra-lang/react/dom` is an experimental independent DOM renderer. Its keyed child planner runs in Veyra. It supports function components with one root element, text, events, refs, state, reducers, effects and memoisation. Import its own hooks and set `jsxImportSource` to `@veyra-lang/react` in files using this renderer. Keep React and Veyra roots separate. Suspense, transitions, portals, React Server Components, context and hydration belong to the React DOM path. Neither path promises a universal speedup.

Pass new coordinate arrays to `PointCloud` when the data changes. For arrays mutated in place, pass a changing `version` prop on the next React render. The [DOM comparison](https://veyra-lang.github.io/veyra/benchmarks/dom.html) shows when keyed planning saves work and when it costs more than a direct update.

[Live examples](https://veyra-lang.github.io/veyra/workshop/) · [MITNC-1.0](https://github.com/veyra-lang/veyra/blob/main/LICENSE)

## Keyed text rows

For a fixed template such as a score list or a queue, `createRows` keeps one ordinary HTML element per record. Keys are unique signed 32-bit integers. Each render reads all the input records. Label changes update existing text nodes.

```ts
import {createRows} from '@veyra-lang/react/dom'

const scores = createRows<{id: number, name: string}>(
    document.querySelector('ol')!,
    {key: r => r.id, text: r => r.name, keyAttribute: 'data-id'}
)

scores.render([{id: 3, name: 'Ash'}, {id: 7, name: 'Pine'}])
scores.columns(Int32Array.of(7, 3), ['Pine', 'Ash']) // move one element
scores.write([1], ['Cedar'])                       // edit position 1
scores.unmount()
```

`columns(keys, labels)` accepts typed arrays from a Veyra module. It snapshots both arrays so they can be filled again. `write(positions, labels)` checks all positions before editing the current order. Positions are zero-based. The maximum row count is 1,048,576. Rendering that many HTML nodes is expensive. Use `VirtualList` for a scrolling viewport. Keep nested markup, per-row hooks, refs and mixed tag names in the JSX renderer.

The release uses `@veyra-lang/veyra@0.1.3`. See the [package kit](https://veyra-lang.github.io/veyra/downloads/veyra-0.1.3-packages.zip) for the exact tarballs.
