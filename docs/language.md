# Writing a Veyra program

Veyra is a statically typed, compiled language for programs that keep data between calls. A program can be a command, a library owned by another application, or a WebAssembly module. Top-level data belongs to one instance. Every test starts with fresh state.

## Start with a value you can check

Save this program as `sum.vey`.

```veyra
pub fn main(n: int = 10) -> int {
    var total = 0
    for i in 1..=n {
        total += sqr(i)
    }
    return total
}

test "three squares" {
    assert main(3) == 14
}
```

```sh
./build/veyra run sum.vey
./build/veyra run sum.vey 3
./build/veyra test sum.vey
```

The first command prints `385`. The next one uses your argument and prints `14`. The last one checks the same calculation with an isolated instance. An assertion that fails reports its source location.

- `pub` exposes a function to the host. A function without `pub` is private. A single expression can follow `=` in place of a block.
- `let` names an immutable value. `var` introduces a mutable local. `state` declares a value that survives the next call.
- `1..=n` includes `n`. `0..n` stops before `n`. A `repeat` loop takes a count.
- `int` is a signed 32-bit integer. Addition, subtraction and multiplication wrap. `byte` stores the low eight bits in packed storage. `real` is a 32-bit float, `double` a 64-bit float, and `bool` is true or false. Conversion between typed numerical values is explicit.

## Data and memory

```veyra
buffer height = [1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0]
buffer level: int[height.len]
buffer lights = [false; 32]
buffer alpha: byte[] = [255; 1024]

pub fn main() -> int {
    lights.fill(true, 2, 5)
    level.fill(height[6])
    return int(lights[4]) + level[0]
}

test "the end is exclusive" {
    assert main() == 8
    assert !lights[1] && !lights[5]
    assert alpha[1023] == 255
}
```

A constant list gives a buffer its type and size. `[value; count]` repeats one value. Omit the initializer for zeroed memory. A full buffer can be refilled in place. Optional start and end positions select a half-open range. The arguments are evaluated once, left to right. Invalid constant ranges fail compilation. Dynamic bounds and any work budget are checked before the first write.

Fixed buffers and fields have known storage costs. A `field` stores records in parallel columns. `each` walks rows. A counted list or text with a capacity has a fixed limit. A growable collection reserves space on demand up to a declared ceiling. Use `tryPush` or `tryAppend` to handle a full collection explicitly. [Run both kinds of storage](../examples/grow.vey).

A [big integer](../examples/factorial.vey) has a decimal digit budget. Use a suffix `n` to keep a large integer literal exact, including digits beyond machine precision. `./build/veyra run examples/factorial.vey 25 --show product` prints the full number.

## Data-parallel code

The [lamp simulation](../examples/flow.vey) has two passes. The first updates a position on each row. The second reads the resulting position to set a light level. The compiler checks the row accesses of a `kernel` before it can dispatch in parallel. A `flow` preserves the order of its kernel calls. A CPU host can choose the number of threads. The WebGPU interface includes source for the shader, uniform values and the columns each pass reads or writes. A graphics application still needs a device and a host to submit work.

A plain `fn` can also update a row using the results of a previous row. Use that form for a running total or other loop-carried dependency. [Catch rain between ridges](../examples/tour/basin.vey) uses the tallest ridge seen so far.

## Machine learning

```veyra
net Dial[1] { 1 linear }

pub fn main() -> real {
    Dial.seed(42)
    repeat 200 {
        for i in 0..3 {
            let x = real(i - 1)
            Dial.input[0] = x
            Dial.target[0] = 2.0 * x + 1.0
            Dial.train(rate: 0.05, momentum: 0.3)
        }
    }
    Dial.input[0] = 0.25
    Dial.predict()
    return Dial.output[0]
}

test "interpolate" {
    assert abs(main() - 1.5) < 0.001
}
```

The network learns from three points. It then predicts a fourth point that never appeared in the loop. The [flight controller](../examples/ten/flight.vey) compares a learned controller with a recording in a different wind.

For explicit math, `tensor` holds a vector or matrix. `causal` restricts how far a row can look ahead during attention. `dotI8` multiplies packed signed bytes with a 32-bit sum. The [decoder](../examples/ledger/transformer.vey) combines signed dot products with rotary positions, normalization and a cache. Its weights are separate from the source.

## Running, tracing and shipping

| Goal | Command |
| --- | --- |
| Check a file with structured diagnostics | `./build/veyra check sum.vey --json` |
| Inspect exports, memory and views | `./build/veyra inspect examples/current.vey` |
| Produce WebAssembly with trace callbacks | `./build/veyra build examples/current.vey --trace -o build/current.wasm` |
| Run a parallel program locally | `./build/veyra run examples/flow.vey --threads 4` |
| Link an executable | `./build/veyra build sum.vey --native -o build/sum` |
| Generate a static library and its C header | `./build/veyra build sum.vey --lib --prefix totals -o build/totals.a` |
| Prepare a small task for an assistant | `./build/veyra focus sum.vey main` |

A `view` describes a chart of real program storage. [Particle motion](../examples/current.vey) exposes a path and a plot of one coordinate. The compiler records their definitions in metadata. A host can show them live or use the debugger callbacks to render a timeline. [Read the host interface](../compiler/README.md#debugging-and-replay).

Read the [examples directory](../examples/README.md), [agent workflow](agents.md) and [compiler limits](../compiler/README.md#unicode-and-workspace-limits) for more detail.
