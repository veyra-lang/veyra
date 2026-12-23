# Preview verification

This is a record of the 23 December 2026 run on one Apple M3 Pro. A result here covers the named input and platform. Check [the adoption guide](capabilities.md) before choosing a component for an application.

## Try a claim

| Question | How to check it |
| --- | --- |
| Can I use the language without a Wasm engine? | Build the [native example](native.md). Run the resulting executable from a clean shell. Inspect the emitted C with `--c`. |
| Can I edit a world without rebuilding it all? | In [Skyloam](https://veyra-lang.github.io/veyra/d/islands/), build a bridge. In the [voxel chapter](voxels.md), inspect the dirty set after changing a cell on a chunk boundary. |
| What happens when a prediction is wrong? | Open [The missing reply](https://veyra-lang.github.io/veyra/network/), send a gust and pause. Step until a server confirmation triggers a replay. |
| Is the toolchain faster than Rust? | Filter [the measured tasks](https://veyra-lang.github.io/veyra/benchmarks/) by target and group. Both targets have wins and losses. |
| Does the UI renderer replace React? | Compare [nine list operations](https://veyra-lang.github.io/veyra/benchmarks/dom.html). The independent renderer implements a smaller feature set, described in the [React guide](react.md). |

## Compilation and execution

The test suite passed 134 cases, including cross-backend numerical checks, packet validation, voxel meshing, invalid inputs, debugging and rollback. The documentation harness compiled and ran 43 Veyra listings in both debug and release configurations. All three landing-page tasks returned matching results in Veyra, Rust, C++, Go, TypeScript and Python.

The independent atlas verifier recomputed 480 reference outputs and checked 25,200 measured batches, their medians and the paired Rust intervals. See [the method](performance.md) and [the verification script](https://github.com/veyra-lang/veyra/blob/main/bench/atlas/verify.py). Each demo's case study reports the time for a particular operation with and without Veyra optimisations. In this run the optimised median was lower in 18 of 23 workloads. The five slower workloads are included in [the evidence file](https://veyra-lang.github.io/veyra/case/evidence.json).

The [TypeScript fixture corpus](https://github.com/veyra-lang/veyra/blob/main/results/typescript.json) contains 191 in-scope programs. The small checker agreed on acceptance and rejection with TypeScript 5.9.3 and 7.1.2 on this corpus. Seven additional examples exercise unsupported features. The comparison does not imply matching diagnostics or complete TypeScript semantics.

## Browsers and devices

The documentation, benchmark, workshop, motion and playground checks ran in Chromium 147 and WebKit 26.4. They included 1,440- and 390-pixel layouts, keyboard interaction, static workshop markup with scripting disabled and automated accessibility checks on the site pages in Chromium. The games and tools had separate interaction tests. The main flight test completed 24 gates in each engine.

The [keyed-list run](https://veyra-lang.github.io/veyra/benchmarks/dom.html) compares the original 0.1.1 renderer, the 0.1.2 JSX and fixed-template paths, production React DOM and two direct TypeScript variants. The harness verifies retained element identity and layout after every batch. Separate [browser tests](https://github.com/veyra-lang/veyra/blob/main/tools/lib/dom-fixture.mjs) covered parent and child effects, grouped keys, invalid updates, focus, selection, a Veyra score buffer and unmounting in Chromium, Firefox and WebKit.

The [WebGPU run](https://github.com/veyra-lang/veyra/blob/main/results/compute-chromium.json) compared seven kernels against WebAssembly in Chromium on Metal. The largest absolute difference was about 0.000122. The largest error divided by the greater of one and the magnitude of the reference value was below 0.00000045. This WebKit instance had no WebGPU adapter. Its [automatic fallback](https://github.com/veyra-lang/veyra/blob/main/results/compute-webkit.json) selected Wasm and produced identical values on all five inputs.

The [transport run](https://github.com/veyra-lang/veyra/blob/main/results/loopback.json) used 36 verified replies each for TCP, UDP, WebSocket and HTTP over the loopback interface. Chromium and WebKit each returned 32 ordered and 32 unordered packets through real RTC data channels using the test-only local relay. Direct peer negotiation timed out on this setup. MessageChannel is a separate in-page mode. See the [network chapter](network.md) for reproduction.

These were desktop browser engines and emulated viewport sizes. They do not establish device battery use, touch behaviour on a physical phone, screen reader compatibility or frame rates on other GPUs.

## Memory and security

- [Node memory measurements](https://github.com/veyra-lang/veyra/blob/main/results/memory.json) cover ten stress workloads. The net change in the `arrayBuffers` counter after explicit garbage collection was zero in each. The largest positive resident memory delta was 1,245,184 bytes. Both observations are specific to this run.
- The [renderer reachability test](https://github.com/veyra-lang/veyra/blob/main/results/dom-memory.json) retained references to three closed lists of 65,536 rows and a stale state setter. After explicit collection, none of the three private Wasm buffers (1,966,080 bytes each) or the 4 MiB state value remained reachable through the weak references. This Node test uses a minimal host. It excludes shared small-list workspaces, DOM engine allocations and process memory.
- [macOS leaks](https://github.com/veyra-lang/veyra/blob/main/results/native-memory.json) reported zero leaked bytes at exit for 1,000 sequential instances. Each instance had 1,080,641 bytes of declared arrays. The program created, used, reset and freed every state.
- [Clang 21 instrumentation](https://github.com/veyra-lang/veyra/blob/main/results/sanitizers.json) covered 480 native reference outputs, both single- and double-precision column paths, recovery after traps and eight sample programs. AddressSanitizer and UndefinedBehaviorSanitizer reported no failures in those checks. The exit-time leak test ran separately.
- npm reported no known advisories for the development tree and a separate consumer installation at the time of the check. The package builder restricted the file list and disabled lifecycle scripts. Six local archives passed installation, import, declaration generation and build checks. The [release manifest](https://veyra-lang.github.io/veyra/downloads/veyra-0.1.3-manifest.json) lists their exact contents and integrity data.

The review also corrected numerical stability at large logits, premature completion of sampled tests, state recovery after interrupted voxel loads, NodeNext declarations, stale network controls after pausing and the order of benchmark candidates. The [security chapter](security.md) describes the remaining trust boundaries. These finite checks are not a guarantee of security, absence of leaks or future dependency safety.
