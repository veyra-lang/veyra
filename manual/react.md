# React and the independent renderer

There are two ways to put Veyra behind a user interface. Keep React DOM for an existing application, including server rendering and hydration. Or try the smaller Veyra DOM renderer in an isolated client root. They use different hooks.

## Subscribe to a scalar

```sh
npm install react react-dom @veyra-lang/veyra @veyra-lang/react
```

```tsx
import {load} from '@veyra-lang/veyra'
import {createStore, useVeyra} from '@veyra-lang/react'

export function makeCounter() {
    return createStore(load(
        'state clicks=0 pub fn add(n:int){ clicks+=n }'
    ))
}

export function Counter({store}: {store: ReturnType<typeof makeCounter>}) {
    const n = useVeyra(store, vm =>
        Number((vm.exports.clicks as WebAssembly.Global).value)
    )
    return <button onClick={() => store.call('add', 1)}>{n}</button>
}
```

Construct the store once per independent tree. For a server, give each request its own state. The first client snapshot must match the server snapshot. The binding uses [useSyncExternalStore](https://react.dev/reference/react/useSyncExternalStore) and React's ordinary [hydration path](https://react.dev/reference/react-dom/client/hydrateRoot).

Return a scalar or a cached immutable result from a selector. A fresh array on every read is unstable. A mutable typed array returned by reference can change without React detecting a different identity. Use a scalar version as the snapshot and read the view in a drawing effect when needed.

`store.call` notifies subscribers even if a call traps after a partial write. `store.batch` coalesces notifications. It does not roll back failed operations. Call `store.notify()` after direct buffer edits.

## Display many rows

```tsx
import {VirtualList} from '@veyra-lang/react'

export function Jobs() {
    return <VirtualList
        count={100000}
        label="Jobs"
        estimate={36}
        height={360}
        overscan={4}
        renderItem={(i, selected) =>
            <span>{i + 1} {selected ? 'selected' : ''}</span>}
    />
}
```

A Fenwick tree stores row heights. A prefix sum finds the offset of a given row. The inverse lookup finds the row at a scroll position. Both take logarithmic time after construction. `rowLayout(n, height).measure(i, h, anchor)` returns the offset correction needed to keep the anchor at the same position.

The component exposes a single-select listbox. Arrow keys, Page Up, Page Down, Home and End move the active descendant. Only visible rows, overscan and the active item exist in the DOM. Follow the [WAI-ARIA listbox guidance](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) and keep interactive controls outside individual options. A complex data grid needs different semantics.

## Use Canvas for points

```tsx
import {PointCloud} from '@veyra-lang/react'

export function Trace() {
    return <PointCloud
        label="Frame time"
        description="A single spike at the second sample."
        domain={[0, 4, 0, 200]}
        x={[1, 2, 3]}
        y={[16, 173, 17]}
        pageSize={10}
    />
}
```

The server emits a figure, caption, status and the first table page. A client effect draws visible points using a device-pixel-aware backing buffer. The decorative canvas is hidden from the accessibility tree. The table supports paging and selection by keyboard.

The layout copies the coordinates into a Wasm buffer. Pass new arrays when points change. If a simulation mutates its existing arrays, pass a changing `version` such as a frame number so the canvas and the table use the same snapshot. A React render still needs to be scheduled. Keep the coordinate values within the finite Float32 range.

A canvas bitmap has no inherent document structure. The [Canvas reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/canvas) explains the accessibility implications. Provide a real description of the result. For pages that need search indexing, put the essential content in server HTML and link to stable paginated URLs. The component does not make every hidden point or virtualised row discoverable by search engines. See [Google's JavaScript SEO guidance](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics).

## A client root without React DOM

```tsx
/** @jsxImportSource @veyra-lang/react */
import {createRoot, useState} from '@veyra-lang/react/dom'

function Counter({label}: {label: string}) {
    const [n, inc] = useState(0)
    return <button onClick={() => inc(x => x + 1)}>{label} {n}</button>
}

const root = createRoot(document.getElementById('sample')!)
root.render(['a','b','c'].map(key => <Counter key={key} label={key} />))
root.render(['c','a','b'].map(key => <Counter key={key} label={key} />))
console.log(root.stats.moves) // 1
```

The host maps keys to previous positions. A Veyra kernel computes the longest increasing subsequence. Existing nodes in that sequence stay put and the others move in reverse destination order. A retained key of the same type keeps its component state. Stable keys matter for [state identity](https://react.dev/learn/preserving-and-resetting-state).

This independent renderer supports basic HTML, SVG, refs, function components with one root, state, reducers, memoisation, callbacks and effects. It has no React context, concurrent scheduling, Suspense, portals, server components or hydration. Use React DOM for these requirements. Do not mix the two hook implementations inside a component.

## What to measure

An algorithm can avoid scanning a million rows on one edit. It cannot remove the browser's costs for layout, painting and assistive technology. Measure the same inputs and visible result in production builds. Include startup, transfer and keyboard interactions. A React render measurement alone excludes part of the [render and commit cycle](https://react.dev/learn/render-and-commit).

The [keyed-list measurements](https://veyra-lang.github.io/veyra/benchmarks/dom.html) compare nine updates with React DOM and a direct TypeScript implementation in Chromium and WebKit. Inspect moves and time separately. An update with fewer moves can still lose if planning or layout dominates.

Try [the two renderers](https://veyra-lang.github.io/veyra/workshop/renderer.html) together and the [virtualised formula table](https://veyra-lang.github.io/veyra/workshop/).
