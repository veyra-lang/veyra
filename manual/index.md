# Start with a moving particle

Veyra is an AI-native programming language for browser games and real-time applications. You can [teach a windmill](https://veyra-lang.github.io/veyra/#teach), [train an autopilot](https://veyra-lang.github.io/veyra/play/) or [build a voxel bridge](https://veyra-lang.github.io/veyra/d/islands/) before installing anything.

A Veyra program describes the rules, storage and calculations. The host supplies the window, files and network connections. If you work with a coding agent, give it the [short reference](https://veyra-lang.github.io/veyra/primer.txt) and a test for the behaviour you want. The [assistant guide](assistants.md) explains how to check the code it returns.

This is the 0.1 preview. Start with a function that you can check against the current implementation in your application. Measure the cost of moving its inputs as well as running the function.

## The first minute

Open the [playground](https://veyra-lang.github.io/veyra/lab/) or use Node.js 22.18 or later. These examples use a local installation. The compiler emits WebAssembly itself. A native executable additionally needs a C compiler and system linker.

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz
npx veyra --version
```

The URL installs the exact npm archive served with this guide. Its [digest](https://veyra-lang.github.io/veyra/downloads/veyra-0.1.3-SHA256SUMS.txt) and [file manifest](https://veyra-lang.github.io/veyra/downloads/veyra-0.1.3-manifest.json) are available separately. The npm registry spelling is `@veyra-lang/veyra@0.1.3`. If your registry lists only a placeholder, use the direct link. For the other chapters, download the [complete package kit](https://veyra-lang.github.io/veyra/downloads/veyra-0.1.3-packages.zip) and install the listed tarballs together as described in `INSTALL.txt`. All six tarballs in the kit have the same version.

Save the following program as `flight.vey`. It moves three bodies by a quarter of a second and returns the position of the last one.

```veyra
field bodies[3] { x: real, vx: real }

pub fn advance(dt: real = 250ms) {
    each body in bodies {
        body.x += body.vx * dt
    }
}

pub fn main() -> real {
    bodies[2].vx = 8.0
    advance()
    return bodies[2].x
}

test "distance equals speed times time" {
    assert main() == 2.0
    advance(500ms)
    assert bodies[2].x == 6.0
}
```

```sh
npx veyra check flight.vey
npx veyra test flight.vey
npx veyra run flight.vey
npx veyra build flight.vey -o flight.wasm
npx veyra build flight.vey --native -o flight
./flight
```

Both runs print `2`. A call to `main` on the same live instance a second time returns `4`. The velocity is assigned again, but the position was already two. Use independent instances or an explicit reset when running separate simulations.

## Three decisions worth knowing

**A record reads like a row and occupies columns.** The compiler gives `x` and `vx` separate contiguous storage. JavaScript gets typed views into those columns. A renderer can upload positions without reading velocities. The example uses only three rows. Increase it to 65,539 to see vector groups of four and a tail of three in an eligible loop.

**A declaration can describe a whole data structure.** The declaration `world Land[64,32,64] chunk 16 { air, rock }` defines a byte grid, a dirty set and operations for ray traversal and meshing. The compiler generates ordinary checked Veyra for those operations. The game loop can ask which chunks changed.

**The computer running the program can change.** Build a Wasm module for a browser, a native executable for a batch job or a static library for another engine. Mark a suitable operation `kernel fn` to emit a WebGPU shader as well. Choose a device at the call site and include transfers in measurements.

## Choose a path

| Goal | Start here | Try it |
| --- | --- | --- |
| Learn the language | [Expressions and functions](language.md) | [Small examples](https://veyra-lang.github.io/veyra/lab/) |
| Embed a calculation | [WebAssembly](wasm.md) | [TypeScript](typescript.md) |
| Ship a command-line tool | [Native code](native.md) | [Command reference](cli.md) |
| Make a game | [Time and state](games.md) | [Voxel terrain](voxels.md) |
| Train a network | [Tensors](tensors.md) | [Learning from examples](learning.md) |
| Update an interface | [React](react.md) | [Ten modules](tools.md) |
| Investigate a failure | [Debugging](debugging.md) | [Editor and AI tools](assistants.md) |
| Evaluate adoption | [Capabilities](capabilities.md) | [Performance](performance.md) and [security](security.md) |

## Where it fits

A web application benefits when a small, well-defined part of its work dominates an interaction. For example, an image editor can pass decoded pixels into one buffer, register a frame stack and then draw the result. Calling across the language boundary for each pixel would erase much of that benefit.

Use [lists, rings and UTF-8 text](collections.md) when you can choose a maximum size. Use platform libraries for unbounded storage, TLS, databases and UI controls. Veyra 0.1 has no general object heap, garbage collector, promises, OS thread library or built-in package resolver. A package can supply these services through its host.

## Why now

The device receiving a page might also be the machine training a model, drawing a city and mixing audio. Each copy of a million positions spends memory bandwidth and battery. Each extra server pass spends time and money. A newer device is an expensive default requirement.

Veyra lets the author choose the representation, see its cost before allocation and keep repeated work close to the data. A packed mask and a fixed loop are unglamorous choices. They are also choices you can measure.
