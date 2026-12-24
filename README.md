# Veyra

**An AI-native programming language for people and coding agents.** Train a small model in the browser, then compile the same code to a native executable. Veyra also targets WebAssembly and, for selected parallel loops, WebGPU.

**Contributions welcome.** [Make your first change](CONTRIBUTING.md) · [Report a bug](https://github.com/veyra-lang/veyra/issues/new?template=bug.yml) · [Suggest an improvement](https://github.com/veyra-lang/veyra/issues/new?template=feature.yml)

Veyra is source-available under the [MIT + NO CLAUDE License](LICENSE). Section 2 excludes Anthropic and related parties. Read the terms before using or sharing the code.

[Teach the windmill](https://veyra-lang.github.io/veyra/#teach) how fast to turn. Choose two speeds, press **Train** and change the wind. The orange dot is the network's prediction. Open the program to edit it or copy a task for your coding agent. Training runs on your device.

```veyra
net Mill[1] { 1 linear }
```

This line declares one input, one output, a weight and a bias. The [full program](examples/mill.vey) supplies the data and runs the learning loop. [Run it with your own inputs](https://veyra-lang.github.io/veyra/lab/#mill) or [inspect the compiler's implementation](https://veyra-lang.github.io/veyra/guide/learning.html).

Coding agents can read [a compact language guide](https://veyra-lang.github.io/veyra/llms.txt), check a patch against a memory budget and get structured diagnostics from `veyra check --json`. You choose your own assistant. Veyra never sends your source to a model.

[Language guide](https://veyra-lang.github.io/veyra/guide/) · [Demos](https://veyra-lang.github.io/veyra/#gallery) · [Benchmarks](https://veyra-lang.github.io/veyra/benchmarks/) · [Voxel sandbox](https://veyra-lang.github.io/veyra/d/islands/) · [Motion](https://veyra-lang.github.io/veyra/mark/)

```veyra
field stars[65_536] { x: real, vx: real }

pub kernel fn step(dt: real) {
    each star in stars {
        star.x += star.vx * dt
    }
}
```

The compiler lays out positions and velocities in two contiguous arrays. The WebAssembly loop updates four positions at once. The same source gives a browser a compute shader for the GPU. Use a regular `fn` for loops that depend on the previous row.

## Try it

[Open the playground](https://veyra-lang.github.io/veyra/lab/) to edit a program without installing anything. For a local project, use Node.js 22.18 or newer.

The preview is available from the source checkout. The named release `@veyra-lang/veyra@0.1.3` is still pending on npm. To try it locally, install the locked dependencies with npm.

```sh
git clone https://github.com/veyra-lang/veyra.git
cd veyra
npm ci --ignore-scripts
node src/cli.mjs guide
```

Save the following as `quote.vey`.

```veyra
pub fn main(units: int = 3) -> int = units * 14

test "four units" { assert main(4) == 56 }
```

```sh
node src/cli.mjs check quote.vey
node src/cli.mjs test quote.vey --both --coverage
node src/cli.mjs run quote.vey main 4
node src/cli.mjs build quote.vey -o quote.wasm
node src/cli.mjs build quote.vey --native -o quote
./quote 4
```

Both versions print `56`. A native build needs a local C compiler. The executable runs without Node.js or WebAssembly. Use `--lib -o quote.a` to generate an archive and C header.

## Keep memory predictable

A [bounded collection](https://veyra-lang.github.io/veyra/guide/collections.html) has a logical length and a declared capacity. In this example the fourth reading evicts the oldest one. The label uses UTF-8 and stores at most 32 bytes.

```veyra
ring samples: int[3]
text label[32]

pub fn main() -> int {
    samples.clear()
    for n in 1..=4 { samples.push(n) }
    label.set("Oldest ")
    label.appendInt(samples.first())
    return samples.first()
}

test "sliding window" {
    assert main() == 2
    assert label.equals("Oldest 2")
}
```

Use `list` when dropping an item would be a mistake. `tryPush` reports a full list without changing it. `push` on a full list stops the program at that operation.

## Packages

These are the package names reserved on npm. Check the version with `npm view @veyra-lang/veyra versions`. The staging placeholder does not include a compiler. Until version 0.1.3 appears, use the [local setup](#try-it).

| Name | What it provides |
| --- | --- |
| [@veyra-lang/veyra](https://www.npmjs.com/package/@veyra-lang/veyra) | Compiler, runtime, native backend, formatter, test coverage, language server, snapshots, weights and voxel helpers |
| [@veyra-lang/typescript](https://www.npmjs.com/package/@veyra-lang/typescript) | `tsv`, `veyra-tsc`, a Veyra frontend for small TS modules, a Node loader and an esbuild plugin |
| [@veyra-lang/vite](https://www.npmjs.com/package/@veyra-lang/vite) | Import `.vey` in Vite and compile annotated numeric loops |
| [@veyra-lang/net](https://www.npmjs.com/package/@veyra-lang/net) | Fixed binary records, connected channels and bounded prediction and replay, and a TCP, UDP, WebSocket and HTTP loopback test |
| [@veyra-lang/react](https://www.npmjs.com/package/@veyra-lang/react) | React hooks, a virtual list, a canvas chart with a data table and an independent experimental JSX renderer |
| [@veyra-lang/tools](https://www.npmjs.com/package/@veyra-lang/tools) | Ten precompiled tools for data, search, graphics and profiling |

The [workshop](https://veyra-lang.github.io/veyra/workshop/) shows how to use each tool. The [TypeScript guide](https://veyra-lang.github.io/veyra/guide/typescript.html) distinguishes the small Veyra checker from the official compiler used for full project semantics. The independent DOM renderer covers a subset of React-style components. Existing React applications can use the bindings with React DOM.

## How this repository is built

The bootstrap compiler runs in Node or in a browser. Its JavaScript frontend checks the program and writes WebAssembly bytes directly. The native backend emits C11 and invokes a C compiler. The output executable does not require JavaScript. The browser host supplies drawing, files and device APIs. The .vey modules own the numerical work.

| Directory | What to read |
| --- | --- |
| [src](src) | Parser, type checker, optimiser and backends |
| [game](game) and [gallery](gallery) | Veyra simulation code alongside its browser controls and rendering |
| [packages](packages) | The TypeScript frontend in Veyra, kernels and host bindings |
| [manual](manual) and [web](web) | Guides, runnable examples and the site |

GitHub's [language chart](https://github.com/github-linguist/linguist/blob/main/docs/overrides.md) omits extensions outside its language catalogue. Run `node tools/source-count.mjs` to count Veyra, JavaScript and TypeScript bytes per directory, excluding build output, dependencies and generated sources.

## A reproducible preview

The [120-task comparison](https://veyra-lang.github.io/veyra/benchmarks/) records raw samples, inputs, source and both wins and losses. On the recorded Apple M3 Pro run, the median Rust time divided by Veyra time was 0.940× in WebAssembly and 0.991× in native code. These results rule out a general claim of a fivefold speedup on this suite.

To work from the [source checkout](https://github.com/veyra-lang/veyra), install dependencies with `npm ci` and run `npm test`. `npm run build` regenerates the playable pages and documentation from the checked-in evidence. `npm start` serves the site on the loopback interface. The full benchmark build additionally needs Rust with the wasm32-unknown-unknown target, Zig, Go, Python 3 and a C/C++ toolchain.

Use [the editor and assistant guide](https://veyra-lang.github.io/veyra/guide/assistants.html) for the VS Code package and machine-readable diagnostics. Read the [security notes](https://veyra-lang.github.io/veyra/guide/security.html) before running user-supplied code. This is a preview release. Archive formats, compiler APIs and language syntax may change.

The [separate renderer comparison](https://veyra-lang.github.io/veyra/benchmarks/dom.html) measures nine list updates in Chromium and WebKit. It records both the cost and the number of moved elements. The [memory report](results/memory.json) measures ten stress workloads and separates buffer capacity from process memory.

## Why build a language now?

A browser tab can be a physics engine, an image editor, a recording studio and the place where a model learns from a drawing. It may have to do all four on a phone the user bought five years ago. A faster laptop, a larger server and a permanent connection all cost somebody money.

Veyra starts with three questions. What data has to exist? Which work can run together? What has to cross the boundary between the program and the machine running it?

* **Make storage visible.** A million yes-or-no flags need 125,000 bytes when packed. A voxel material can fit in one byte. The compiler reports the layout before the program runs.
* **Keep the loop close to the data.** Independent rows can use SIMD. A tensor operation can check its dimensions at build time. An edit to one block should leave distant chunks alone.
* **Let the host choose where to run.** Test the calculation in a browser. Reuse it in a native tool. Send suitable work to WebGPU when the savings cover the transfer.

Those choices have costs. Fixed capacities trade flexibility for predictable allocation. A renderer still needs its own resources. A small input can finish on the CPU before a GPU command reaches the front of the queue. That's why the examples include measurements and competing implementations.

## The wind between the islands

*Veyra* (VAY-rah) is a made-up name. This is the story we gave it.

On the first island, the miller used to send a boy uphill every morning to see which way the weather vane was pointing. One still morning the boy came running back too early.

“West wind,” he said.

“You never made it to the top.”

“I saw the mill on the next island turn. Then the one beyond it. Then all the way down the valley.”

The islanders called that wind *Veyra*. You could tell where it was going by watching a hundred sails turn together.

## Licence

Veyra is source-available under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE). Third-party libraries and fonts keep their own licences. See the [upstream licence template](https://github.com/the-shop/mitnc).
