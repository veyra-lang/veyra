# What runs when a game starts?

A player can run a compiled Veyra game without installing Veyra. The build tool
and the game are separate programs. An editor that accepts new Veyra source at
runtime also hosts a compiler. Budget for that instance separately.

The [lamp simulation](../examples/flow.vey) moves 65,539 lamps and limits their
brightness to the interval from zero to one. The last three lamps matter.
A four-wide loop must still update them. This is the example used in the
cost study below.

## Follow one build

| Phase | Input | Runs here | What reaches the player |
| --- | --- | --- | --- |
| Bootstrap | [Saved C11 translation](../compiler/boot/README.md) and [Veyra source](../compiler/engine/order) | C compiler, two bootstrap stages, byte checks | No bootstrap tool |
| Check | UTF-8 bytes | Scanner, declarations, expression and type checks, memory planning | Diagnostics go to the developer |
| Browser build | Checked functions | [Wasm emitter](../compiler/engine/wasm.vey) and the selected optimization passes | Instructions, initial data and requested metadata |
| Native build | Checked functions | [C11 emitter](../compiler/engine/c.vey), system compiler, linker | Program code, data and required platform libraries |
| First frame | Compiled game and host inputs | Storage initialization, game operations and rendering | New game state and the frame |
| Further frames | Previous state and new input | Game operations and rendering | No source scanning or compilation unless the app requests it |

An import-free computation can still use memory. The stripped
[targets example](../examples/targets.vey) uses a single Wasm page. Only 24
bytes hold persistent shots. Sixteen bytes hold temporary flags and eight bytes
provide alignment. The remaining bytes are granularity of the page, which is
65,536 bytes. The browser, its machine code and its graphics buffers have their
own costs.

## Measured boundaries

These are local measurements of two builds. The earlier compiler is
[8c3d326](https://github.com/veyra-lang/veyra/commit/8c3d3263fadf73a53db0e0d8c96e8fa887a2b7cf).
The later compiler emits the Wasm compiler with SHA-256
`79d452f60aafe0aadaf5fe33e33e41f33eb0eeecf7308b2c806972d2e57e08b4`.
The [run record](../tests/measurements/flow-arm64.json) contains inputs,
platform, every round and both first-launch observations. Lower values are
better for all rows. Timings are medians of 21 alternating rounds on one
Apple M3 Pro running macOS with Apple Clang 17.

| Measurement | Earlier | Later | Interpretation |
| --- | ---: | ---: | --- |
| CPU simulation step | 46.82 µs | **17.62 µs** | 2.66× improvement. All 21 rounds were faster. |
| Command to check the file | 3.35 ms | 3.27 ms | Process startup included |
| Command to produce Wasm | 3.40 ms | 3.44 ms | Close medians. No speed claim. |
| Command to produce C | 3.28 ms | 3.21 ms | Stops before the system toolchain |
| Build a native executable | 68.83 ms | 67.90 ms | Includes the compiler and linker |
| Reuse a native object and link | 78.08 ms | 72.95 ms | Preprocessing and linking remain expensive on this small file |
| Start the previously launched executable, simulate and print | 3.08 ms | 3.04 ms | Does not measure first use |
| Stripped simulation module | **341 B** | 889 B | Packed instructions and a tail add code |
| Simulation linear memory | 851,968 B | 851,968 B | Same three arrays and alignment |
| Compiler linear memory | 36,896,768 B | **35,586,048 B** | 1.25 MiB less space reserved per Wasm compiler instance |

The very first launch of the newly built simulation took **725 ms** and
**721 ms** respectively. Each is a single observation. Process creation and
operating-system checks are inside that measurement. No attempt is made to
attribute the delay to a particular system service.

Each timed simulation batch contains 96 different inputs. The
[driver](../tests/host/flow_cost.c) uses a separate C translation unit and
compares every position, speed and brightness bit against a direct reference
after each batch. Initialization and checking are outside the timed interval.
Rendering and input handling are outside the experiment too. The ratio says
nothing about the frame rate of a complete scene or a different processor.

```sh
make verify
python3 -B tests/host/cost.py --out build/local-cost.json
# Supply the other compiler explicitly for a paired run.
python3 -B tests/host/cost.py --before /path/to/old/veyra --rounds 21 --out build/paired-cost.json
```

The compiler now keeps `real` minimum and maximum operations in their original
width. It can pack eligible `each` loops while still checking the shader.
The [flow tests](../tests/host/flow.py) compare scalar and packed memory at 13
sizes, check the resource graph and verify native runs with 1, 2, 3 and 7
threads. A dynamic partial range cannot assume that it owns the whole array.
Its bounds are checked once at entry. Its rows then use the same lanes as the
whole kernel, and a scalar loop finishes the last ones. The tests compare
every column at 13 row counts with up to eight threads.

## Choosing an architecture

Different choices solve different engineering problems. Each row gives the
cost that would matter when choosing a compiler for a particular project.

| Decision | Veyra | Another proven design | What to measure or verify |
| --- | --- | --- | --- |
| Build the first compiler | Make and saved C11 source, followed by self-compilation | [Rust bootstrap](https://rustc-dev-guide.rust-lang.org/building/bootstrapping/what-bootstrapping-does.html) starts with an earlier compiler binary by default | Trust in the starting toolchain, reproducibility, clean build time |
| Read an expression | Precedence climbing, signatures before bodies, reusable storage | [Clang](https://clang.llvm.org/doxygen/ParseExpr_8cpp_source.html) also uses operator precedence. [Rust](https://rustc-dev-guide.rust-lang.org/the-parser.html) builds a syntax tree. | Nested syntax, recovery after an error, source locations and memory |
| Represent a program | Fixed token workspace and short-lived expression trees | [Rust](https://rustc-dev-guide.rust-lang.org/overview.html) uses multiple intermediate forms for different analyses | Peak workspace, rich cross-function analysis, incremental edits |
| Optimize native code | Prove local transformations and then use the system C optimizer | [Go](https://go.dev/src/cmd/compile/README) has an SSA optimizer. [Rust](https://rustc-dev-guide.rust-lang.org/backend/codegen.html) normally uses LLVM. | Correctness on unusual inputs, fallback frequency, generated code size and end-to-end time |
| Ship to a new platform | C11 plus target toolchain, headers and runtime libraries | [Nim](https://nim-lang.org/docs/nimc.html) also offers C output. [Zig](https://ziglang.org/learn/overview/) exposes cross-target builds directly. | Test the finished program on every claimed target. A successful cross-compile only produces a file. |
| Compile in a browser | Write Wasm directly, reuse a compiler instance, request metadata when needed | An ahead-of-time build can instead ship only the game module | Download size, cold startup, edit latency and memory per worker |
| Pass state across languages | Explicit library state, status returns, typed shared buffers | Plain generated C modules use a single instance | Ownership, lifetime of views, error recovery, concurrent callers |
| Schedule game work | Independent field rows and ordered kernel passes | Hosts can schedule individual ranges or consume generated WebGPU shaders | Copy cost, dispatch cost, device limits and equality of results |

## Where to look if something is slow

- **Slow edit.** Start with [phase timings](compiler.md#measure-stages). Token lengths
  up to 127 bytes and a line-break flag share one byte. Longer tokens use a
  separate end position per 128-byte source block. Two tokens that long cannot
  start in the same block because token spans do not overlap.
- **Unexpected compiler limit.** Check [the workspace](../compiler/engine/arena.vey).
  Source and emitted data have separate bounds. The source area also holds
  generated declarations. [Scanning](../tests/host/scan_tokens.py) and
  [location tests](../tests/host/scan_limits.py) cover long tokens, Unicode,
  comments, malformed suffixes and the final byte of a full input.
- **Slow first build.** Compare C emission, full compilation and a cache hit on
  your actual project. The opt-in cache verifies the preprocessed unit and
  always links again. It can cost more than it saves on a small source file.
- **Slow frame.** Compare `--no-opt`, `--scalar` and a normal build on the
  same input. Inspect the emitted plans. A runtime guard may choose the
  scalar path even when a plan exists. Test rendering separately.
- **A network replay diverges.** Compare exact input and output buffers before
  comparing screenshots. Use [the packet guide](embedding.md) for storage
  widths and halfway rounding. Arithmetic with NaN inputs may choose a
  different NaN sign or payload between targets and optimization levels.
  Treat those bits as data only when using explicit byte or integer copies.
