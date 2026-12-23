# WebAssembly and JavaScript

Use a compiled module when a browser or Node application owns the input and the display. Compiling, instantiating and calling are separate operations. Compile once per source revision. Create one instance per independent simulation.

## A module with two columns

```veyra
field point[1024] { x: real, velocity: real }
state elapsed = 0.0

pub fn advance(dt: real = 125ms) {
    each p in point {
        p.x += p.velocity * dt
    }
    elapsed += dt
}

pub fn main() -> real {
    point[0].velocity = 16.0
    advance()
    return point[0].x
}
```

Save the source as `points.vey` and build it with `npx veyra build points.vey -o points.wasm`. A typical browser entry bundled with Vite looks like this.

```js
import {instantiate} from '@veyra-lang/veyra'

const response = await fetch(new URL('./points.wasm', import.meta.url))
if (!response.ok) throw Error('Could not load points.wasm')
const module = await WebAssembly.compile(await response.arrayBuffer())
const one = instantiate(module)
const two = instantiate(module)

one.arrays['point.velocity'].fill(16)
one.call('advance')
console.log(one.arrays['point.x'][0]) // 2
console.log(two.arrays['point.x'][0]) // 0
```

The views point directly at linear memory. Writing a view changes what Veyra reads. Take `.slice()` when you need an independent copy. Keep the instance alive for as long as its state is needed. A retained view keeps its buffer reachable.

## Compile from source

```js
import {compile, instantiate, load} from '@veyra-lang/veyra'

const source = 'pub fn square(x: int) -> int = x * x'
const artifact = compile(source, {maxBytes: 262144})
console.log(artifact.manifest.footprint)
const vm = instantiate(artifact)
console.log(vm.call('square', 9)) // 81
console.log(load(source).call('square', 4)) // 16
```

`compile` returns bytes and a manifest. `load` combines compilation and instantiation. `instantiate` accepts an artifact, trusted module or byte sequence. Passing the artifact itself retains metadata even when the binary has been stripped.

`vm.call` resolves default arguments and converts a declared boolean return to JavaScript `true` or `false`. For a known hot path, `vm.exports.advance(0.125)` calls the raw function. Supply all parameters. The raw ABI uses numeric booleans. A mutable global is a `WebAssembly.Global` with a `value` property.

## Without the package at runtime

```js
const response = await fetch('./points.wasm')
if (!response.ok) throw Error('Missing module')
const {instance} = await WebAssembly.instantiate(
    await response.arrayBuffer(), {math: Math}
)
console.log(instance.exports.main()) // 2
```

The output uses ordinary Wasm. Some numerical functions import from the `math` namespace. Read `WebAssembly.Module.imports(module)` before instantiating bytes. Debug modules also use the Veyra debug callbacks.

## Budget and lifetime

An instance containing arrays declares equal minimum and maximum memory sizes. `memory.grow(1)` cannot add another page. The compiler option `maxBytes` applies to the array layout before rounding to pages. It does not bound the host process.

```js
const vm = load('pub fn spin() { while true {} }', {fuel: 500})
try {
    vm.call('spin')
} catch (error) {
    console.log(error instanceof WebAssembly.RuntimeError)
}
```

Reset `vm.exports.$fuel.value` yourself before another metered call. A trap can leave earlier writes in memory. Use [LiveModule](games.md) for rollback around a host call. For editable programs, combine an execution budget with an isolated worker and a wall-clock timeout.

The [WebAssembly execution specification](https://webassembly.github.io/spec/core/exec/index.html) defines the underlying machine. See [MDN's module and instance guide](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts) for the browser API.
