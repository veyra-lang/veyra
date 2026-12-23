# Performance and memory

A speed ratio needs a workload, a comparison and a machine. In the [interactive results](https://veyra-lang.github.io/veyra/benchmarks/) the ratio is the other implementation's median time divided by Veyra's median time. A result below one favours the other implementation.

## What the 120 tasks measure

Twelve groups contain ten independent algorithms each. The same source generator emits an implementation in five target languages from a restricted Python reference. This keeps loop bounds and representations close. It also excludes many optimisations an experienced author could introduce by changing the algorithm.

Each driver validates four deterministic input sets. Only the last set is timed. The suite warms up and chooses batch sizes for 21 timed rounds. In the V8 group and the native C harness every task rotates its starting implementation. The harness checks the balance. Native Go and CPython run separately. Input generation, process startup and compilation are outside the measured interval. The browser-target table comes from the Node implementation of V8. It is not a survey of browser engines.

For Rust, paired resampling of the timed rounds produces an interval for each ratio. A point estimate can favour one implementation while its interval crosses one. The chart labels that outcome unclear. The experiment covers one machine and one toolchain combination per target.

| Target | Veyra faster | Unclear | Rust faster | Median ratio |
| --- | ---: | ---: | ---: | ---: |
| WebAssembly | 31 | 11 | 78 | 0.940× |
| Native | 18 | 43 | 59 | 0.991× |

These are the recorded Apple M3 Pro results. They do not support the original 5–10× goal across workloads. Both tables include substantial losses. The [raw report](https://veyra-lang.github.io/veyra/benchmarks/atlas.json) contains individual samples, machine details, compiler versions and seeds.

## Compare representations before languages

In the separate packed-mask benchmark, a million flags occupy 128 KiB per column. A byte-per-flag column occupies 1 MiB. Veyra completed the packed operation in roughly 5.97 µs. Rust using bytes took about 46.28 µs. Rust with packed words took about 5.76 µs. The large ratio mostly describes storage and work per instruction. See [all layouts](https://veyra-lang.github.io/veyra/benchmarks/#layout).

The three layout experiments also test movement and routing. A movement batch starts from the same state and runs exactly seventeen steps. The driver checks the bytes after the batch. The grid calculation minimises cost when allowed moves are east and south.

## Reproduce the suite

Use a POSIX host with Node.js, Python 3, Rust including `wasm32-unknown-unknown`, Zig, Go, and C and C++ compilers. The recorded versions and flags are in the report. The build looks at `RUSTC`, `ZIG`, `GO`, `CC`, `CXX` and `PYTHON` when an executable is outside the ordinary search path.

```sh
npm ci
npm test
npm run bench:atlas
python3 -B bench/atlas/verify.py
npm run bench
npm run bench:demos
npm run stress
```

The full atlas rebuilds all targets. The separate layout test reads checked-in reference binaries under `bench/prebuilt`. Rebuild them with `node bench/build.mjs` before changing their sources. NumPy results appear only when Python can import NumPy.

For each [demo](https://veyra-lang.github.io/veyra/#gallery), the measured operation compares default Veyra with the same code compiled with the optimiser and SIMD disabled. The driver checks the result, globals and final memory. Drawing and I/O are excluded. A small or negative difference is still reported. This comparison examines the compiler settings. It cannot establish a win against another language.

## User interface measurements

The [DOM comparison](https://veyra-lang.github.io/veyra/benchmarks/dom.html) measures attached lists with 120 or 1,200 keyed rows. It includes a direct TypeScript implementation with the same minimum-move algorithm as Veyra. Use `npm run bench:dom` with Playwright's Chromium and WebKit installed. The [raw report](https://veyra-lang.github.io/veyra/benchmarks/dom-0.1.2.json) separates commit, forced layout, mutation counts and frame callbacks.

## Memory experiments

The [stress report](https://github.com/veyra-lang/veyra/blob/main/results/memory.json) contains ten workloads. After warm-up, the driver records process memory, runs a fixed batch, requests garbage collection and samples again. It checks buffer identity for fixed instances, enforces a history cap and releases temporary instances. One run included 720 fresh 1 MiB instances, 120,000 state-history operations and 300,000 subscription cycles.

In that run, the final `arrayBuffers` counter matched its starting value in all ten tests. Heap and resident size changed. Runtime caches, the allocator, browser rendering, the process stack and native libraries live outside the language's fixed buffers. A finite run cannot prove that every program is free from leaks.

On macOS, use `node tools/native-memory.mjs` to check a separate executable with the system leak detector. The [exit-time result](https://github.com/veyra-lang/veyra/blob/main/results/native-memory.json) covers 1,000 sequential allocations, updates, resets and releases. An exit-time check does not measure how high memory use rose while the program was running.

## Optimise a real application

1. Measure the action from input to a visible correct result. Record the device, browser, viewport and workload.
2. Keep the same data layout in both versions. Compare a typed-array implementation with a typed-array implementation.
3. Include data transfer. A Wasm kernel that finishes in a microsecond can still make a small task slower.
4. Use `inspect` to see whether a loop was widened. Compare with `--scalar`. Remove one change at a time.
5. Check correctness at sizes just below, equal to and just above a vector group or chunk boundary.
6. Measure again after a long session. Separate peak memory, retained memory and time spent collecting garbage.
