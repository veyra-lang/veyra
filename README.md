# The Veyra programming language

**Veyra is a high-performance programming language for games, simulations and data processing.** Compile a typed program to a native executable or a C library. WebAssembly support comes built in. Eligible parallel kernels also produce WebGPU shaders.

[Releases](releases/) · [Learn the language](docs/language.md) · [Game engine](https://github.com/veyra-lang/engine) · [How the compiler works](docs/compiler.md) · [Architecture and timings](docs/architecture.md) · [Build options](compiler/) · [Examples](examples/) · [Performance tests](tests/atlas/) · [Contribute](CONTRIBUTING.md)

The [scanner](compiler/engine/scan.vey), [parser](compiler/engine/expressions.vey), [optimizer](compiler/engine/optimizer.vey) and [code generators](compiler/engine/) are written in Veyra. A C11 toolchain builds the [first compiler](compiler/boot/). Veyra then compiles itself.

**Compiler source in this checkout** · **90.5% Veyra** · **9.5% C** · [How to verify](#source-and-community)

## Build from this branch

[Download Veyra 0.4.0](https://github.com/veyra-lang/veyra/releases/tag/v0.4.0) for macOS, Linux or Windows on ARM64 or x64. Extract the archive and run `./veyra --version` (Windows: `.\veyra.exe --version`). The included `hello.vey` returns `42`. See the [upgrade notes](releases/0.4.0.md), [npm installation options](https://github.com/veyra-lang/labs/tree/main/tools/native-npm) and [online playground](https://veyra-lang.github.io/veyra/lab/).

| What you want to do | Start here |
| --- | --- |
| Deliver a parcel using a private depot, a typed bag and a vector | [Run a complete two-file example](examples/dispatch/run.vey) |
| Share one function across several buffers | [Pass a range and iterate over its values](examples/buffer-parameters.vey) |
| Track many particles without copying an entire row on each update | [Named records and column storage](examples/particles.vey) |
| Combine files that both define `cost` | [Import the workshop modules](examples/workshop/repair.vey) |
| Find a calculation that mixes a time with an angle | [Units checked during compilation](docs/language.md#keep-time-and-angles-apart) |
| Give each state of a character its own data | [Cases with payloads and a complete match](docs/language.md#one-of-several-cases) |
| Find the line where an integer overflows | [Build with `--checked`](docs/language.md#stop-when-an-integer-overflows) |
| Reverse an incomplete purchase | [Guard one C module call](compiler/README.md#roll-back-a-purchase-in-a-c-module) |
| Check a recorded input stream across devices | [Compare a million steps](docs/replay.md) |
| Stop at a source line in a native debugger | [Build with debug information](compiler/README.md#stop-on-a-veyra-source-line) |

## Try it

For a prebuilt command, choose a [compiler archive](https://github.com/veyra-lang/veyra/releases) for your operating system and CPU. The [release guide](releases/) covers installation and the platform checks. If 0.2.0 fails to build a population count on ARM64, use the [0.2.1 fix](releases/0.2.1.md).

To build from source on Linux or macOS, run these commands from a terminal. On Windows, use the [LLVM-MinGW instructions](compiler/README.md#windows).

```sh
git clone https://github.com/veyra-lang/veyra.git
cd veyra
make -j2 verify
./build/veyra run examples/ten/quarry.vey
```

The result is `153`. A sphere cut into a block of stone and soil removed 153 voxels. Change the radius to one and run it again with `./build/veyra run examples/ten/quarry.vey 1`. This time only six voxels disappear. The [full example](examples/ten/quarry.vey) rebuilds just the affected chunks and checks the surface.

### Deliver one parcel

The [delivery example](examples/dispatch/run.vey) imports a [depot](examples/dispatch/depot.vey) by relative path. The bike carries a parcel in slot zero. Finding that slot returns a present integer. Searching again after delivery returns `none`, and the depot does not issue a second ticket.

```sh
./build/veyra run examples/dispatch/run.vey
./build/veyra test examples/dispatch/run.vey
./build/veyra test examples/dispatch/run.vey --update
```

The route covers 10 units in two seconds. Change the time to three seconds and preview the new distance. `--update` reports the exact expectation that would change. To save a reviewed copy alongside its dependency, add `-o examples/dispatch/longer.vey`. The command refuses an existing output file.

## One simulation, several targets

This [complete example](examples/flow.vey) moves 65,539 lamps and computes their brightness. A `field` stores each property in its own contiguous array. A `kernel` can update independent rows in parallel. A `flow` keeps the passes in order.

```veyra
field lamp[65_539] { position: real, speed: real, brightness: real }

kernel fn slide(dt: real, drag: real = 0.98) {
    each p in lamp {
        p.speed *= drag
        p.position += p.speed * dt
    }
}

kernel fn light(gain: real) {
    each p in lamp {
        p.brightness = sat(p.position * gain)
    }
}

flow frame(dt: real = 16ms, gain: real = 2.0) {
    slide(dt)
    light(gain)
}
```

```sh
./build/veyra run examples/flow.vey --threads 4
./build/veyra build examples/flow.vey --metadata -o build/lamps.wasm
./build/veyra inspect examples/flow.vey -o build/interface.json
make test
```

The native program prints the brightness of the final lamp, about `0.12544`. The interface file contains the shader code and the data each pass reads and writes. The [compiler guide](compiler/) explains the calling convention, memory limits and available targets.

### What to measure

| Need | Use | Check |
| --- | --- | --- |
| Repeating a simulation | [ReplayMath](docs/replay.md) and a fixed input tape | Compare state after every tick on the target runtimes |
| A small browser game | Stripped WebAssembly | Module bytes, linear memory and time to first frame |
| Frequent edits in a level editor | A compiler instance in a worker | First compile, repeated edits and memory per worker |
| A parallel simulation | A field, kernels and an ordered flow | Scalar and parallel outputs, dispatch overhead and frame time |
| A service with concurrent players | A native library and one state per worker | [Rust host example](examples/host/revision.rs), packed bytes and [failure handling](docs/embedding.md) |

See the [architecture comparison and raw measurements](docs/architecture.md) for what the compiler adds to each phase, including where a larger binary or an object cache costs more.

## Working with models and coding agents

[Train a flight controller](examples/ten/flight.vey) on a recorded trajectory, run [causal attention](examples/attention.vey) or inspect the [quantized decoder](examples/ledger/transformer.vey). To work on one function with a coding assistant, run `./build/veyra focus examples/ten/flight.vey main`. It produces a bounded task with relevant definitions and a revision identifier. [Check a proposed edit](docs/agents.md) locally before accepting it.

## For a game project

[Open a recorded game](https://veyra-lang.github.io/engine/studio/start.html#orchard). The inputs are stored independently of the display frame rate. Try moving the jump by one tick or giving the next pickup a different value. In a terminal agent, [select an observation](https://github.com/veyra-lang/engine/blob/main/manual/agents.md) and replay the edit against the same inputs.

| Task | Veyra | Another approach | Check first |
| --- | --- | --- | --- |
| Bootstrap a compiler | A generated C11 snapshot rebuilds the [Veyra implementation](compiler/engine/). | [Rust](https://rustc-dev-guide.rust-lang.org/building/bootstrapping/what-bootstrapping-does.html) starts with a previous compiler. | Toolchain versions and reproducibility on the build host |
| Update many objects | A [field and kernel](examples/flow.vey) describe independent rows and their data. | [Bevy](https://bevy.org/learn/quick-start/getting-started/ecs/) groups entities through components and systems. | Layout, scheduling and the final incomplete group |
| Test a level change | A recording and a [fixed input sweep](https://github.com/veyra-lang/engine/blob/main/manual/playtesting.md) identify when a jump works. | [Clay](https://clayengine.com/) offers agent playtesting in a native engine. | Whether the agent can reproduce the specific failed attempt |
| Ship the same rules | Export WebAssembly or compile C11 for a [platform host](https://github.com/veyra-lang/engine/blob/main/manual/ports.md). | [Unreal](https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project) builds and stages a complete project. | The target renderer, input devices, SDK and store requirements |

See the [engine comparison](https://veyra-lang.github.io/engine/compare/) for more workflows and [the measured physics examples](https://veyra-lang.github.io/engine/compare/#time) for the cost of the computations alone.

## Source and community

The [compiler in this checkout](compiler/) has 1,576,865 bytes of implementation source. Run `make sources` to count the files in your checkout.

| Source under `compiler/` | Files | Bytes | Share |
| --- | ---: | ---: | ---: |
| Veyra · language implementation and code generation | 149 | 1,426,971 | 90.5% |
| C · command-line hosts, runtime and bootstrap tools | 17 | 149,894 | 9.5% |

The count includes `.vey`, `.c` and `.h` files. It lists the [generated C translation](compiler/boot/seed.c) separately so the compiler is counted once. The standard library, examples and tests sit outside `compiler/`.

[GitHub Linguist](https://github.com/github-linguist/linguist/blob/main/lib/linguist/languages.yml) currently omits `.vey` files from the repository language bar. Python runs the [host test suite](tests/host/) and checks the portable math constants. Building and running the compiler requires no Python installation.

- [compiler/engine](compiler/engine/) holds the language implementation, optimizers and code generators. [compiler/boot](compiler/boot/) contains the starting compiler in C. The [native driver](compiler/driver.c) handles files and calls the system toolchain.
- [library](library/) contains embedded Veyra sources and optional source modules. [tests](tests/) covers language behaviour, errors, interoperability and numerical correctness.
- [Veyra Engine](https://github.com/veyra-lang/engine) contains the game runtime, renderer, Studio and replay tools. [Edit an island](https://veyra-lang.github.io/engine/) or [inspect a jump](https://veyra-lang.github.io/engine/guide/agents.html#jump-window).
- [Veyra Labs](https://github.com/veyra-lang/labs) maintains the site, interactive demos, integrations and comparative benchmarks. [Try Veyra in a browser](https://veyra-lang.github.io/veyra/).

This is a pre-1.0 preview. [Contributions](CONTRIBUTING.md), [bug reports](https://github.com/veyra-lang/veyra/issues/new?template=bug.yml) and [language proposals](https://github.com/veyra-lang/veyra/issues/new?template=feature.yml) are welcome.

Veyra is open source under the [MIT License](LICENSE). The Unicode data has [separate terms](compiler/UNICODE-LICENSE.txt). See the [security policy](SECURITY.md) for private reports.
