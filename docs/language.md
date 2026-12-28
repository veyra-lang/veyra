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
- `round` chooses the nearest integer, breaking ties toward the even integer. For example, `round(2.5)` produces `2.0` and `round(-1.5)` produces `-2.0`. Use the same rule for packet encoding on every host.
- A `field` groups `int`, `bool`, `real` and `double` columns. For eight-bit data, use a separate `buffer data: byte[16]`. The [host guide](embedding.md) covers byte views and exact 64-bit revisions.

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

## Local arrays and persistent arrays

Use `buffer` for either array. **Where you declare it controls how long its values last.**

- Outside a function, the values belong to the program instance and survive the next call.
- Inside a function, the array is local. Each call starts from the given values, or from zero if no values were supplied.

Suppose a game gives you one point for each different target you hit in a round. You hit target 2 three times. It earns one point.

```veyra
// Score each target once.
buffer shots = [2, 0, 2, 1, 2, 0]

pub fn main() -> int {
    buffer hit: bool[4]
    var score = 0
    for i in 0..shots.len {
        let target = shots[i]
        if !hit[target] {
            hit[target] = true
            score += 1
        }
    }
    return score
}
```

Read `hit[2]` as “Have I already hit target 2 in this round?” A check mark means yes.

| Shot | Target 0 | Target 1 | Target 2 | Target 3 | Score |
| --- | :---: | :---: | :---: | :---: | ---: |
| Start | · | · | · | · | 0 |
| 2 | · | · | ✓ | · | 1 |
| 0 | ✓ | · | ✓ | · | 2 |
| 2 again | ✓ | · | ✓ | · | 2 |
| 1 | ✓ | ✓ | ✓ | · | 3 |
| 2 again | ✓ | ✓ | ✓ | · | 3 |
| 0 again | ✓ | ✓ | ✓ | · | 3 |

The function returns **3**. Run it again with the same shots and you get **3** again. Move the line `buffer hit: bool[4]` above `main` and leave the marks in place. The second round now scores **0**.

| What the game needs | What to use |
| --- | --- |
| The list of shots, available after the function returns | `buffer shots` |
| One number that changes as you score | `var score` |
| A private checklist for just this round | `buffer hit` inside `main` |

Try [the full example](../examples/targets.vey). Change the last `0` to `3`. All four targets now score. Restore the original list before running the tests.

```sh
./build/veyra run examples/targets.vey
./build/veyra test examples/targets.vey
```

### When does this save memory?

Two functions that run one after the other can share temporary storage. If one calls the other while still using its own array, both arrays need separate space. The compiler calculates the reservation before the program runs. There is no heap allocation on entry. Clearing the elements still takes time. Keep a large map in a regular buffer if you only change a few tiles per frame.

The [larger arena example](../examples/scratch.vey) has two tasks. First count the occupied cells in a wave. Then count repeated projectile hits. Each task uses 4,096 integers. A third array in the calling function keeps the results.

| Array | Time in use | Bytes for elements |
| --- | --- | ---: |
| `heat` | First task only | 16,384 |
| `hits` | Second task only | 16,384 |
| `frame` | Across both tasks | 64 |

The first two arrays share a slot. The temporary reservation is **16,384 + 64 = 16,448 bytes**. Giving each array its own permanent space would take 32,832 bytes before any alignment. The four public display counters use another 16 bytes either way.

```sh
./build/veyra inspect examples/scratch.vey
./build/veyra run examples/scratch.vey main 17
./build/veyra test examples/scratch.vey
```

The run counts 906 occupied cells and 11 repeated hits. It combines the two counts as `906 * 1000 + 11`, returning `906011`. Inspection gives `footprint.payload = 16` bytes and `footprint.scratch = 16448` bytes. The report calls this reusable space `scratch`. It omits the field if a build uses no temporary arrays. Alignment and unused page tails are counted separately.

### Lifetime rules

- Declare local arrays at the start of a function or test, before executable statements. Give each a positive constant length. A call always starts with the declared initial state, even after an earlier call returned early or trapped.
- A temporary name belongs only to its function or test. Read and write indexed elements, use `.len`, or fill a range. You can return one element. You cannot return the buffer or borrow it from another function.
- `byte`, `int`, `bool`, `real` and `double` are supported. For example, `buffer hit = [false; 4]` works in either position. Lists of literal values, explicit element types and repeated constants follow the same rules in both scopes. Runtime lengths are rejected. Use a list for growable data or a module-level buffer for persistent values.
- The compiler builds a conservative call graph, including helpers and pipelines. A direct or indirect cycle that can re-enter an owner is rejected. Recursion without an owned temporary is permitted. A helper called through that recursion still reserves its own space alongside its active callers.
- The compiler keeps distinct storage for byte, integer/Boolean, real and double elements. For each family it reserves the longest simultaneously active chain, including the owner’s local buffers. The temporary figure sums these family peaks. It can exceed the largest sum along one mixed-type path. This preserves typed native access without unsafe pointer casts.
- Each slab begins at a 16-byte boundary. Alignment, permanent storage, scratch and the declared upper bounds of growing data must fit `--max-bytes`. The program performs no heap allocation to enter a scratch scope.
- With metering enabled, entry still costs one unit. Initializing a temporary costs one extra unit per element. An insufficient budget stops the call before that array is written. Prior user writes elsewhere are not rolled back.
- Ordinary test builds validate scratch scopes and initialize them per generated sample. Unpublished test bodies add no storage to a release module. Kernel and flow bodies cannot declare local arrays. Give parallel workers disjoint rows of a fixed column.
- The same compiled Wasm module may be instantiated multiple times. Give each concurrent native caller its own library state. Serialize access to any one instance, including host callbacks. The standalone C module has a single state.

A local name can shadow an ordinary module buffer. The original module value is still visible outside the function. Duplicate declarations in the same scope are rejected. Local slots do not appear in the public buffer list. A host with raw access to Wasm linear memory can still inspect or corrupt the bytes. A local buffer guarantees initialization for language-level use. It does not cryptographically erase memory on exit or provide a security boundary against a hostile host.

### Diagnostics

| Code | What to change |
| --- | --- |
| `V2610` | Move the declaration before the function’s first executable statement. |
| `V2611` | Move the temporary owner outside the recursive cycle. |
| `V2612` | Use fixed, disjoint rows for a kernel, or own the temporary in an ordinary serial function. |
| `V2613` | Supply a positive compile-time count that fits the supported address range. |
| `V2614` | Use a named call whose lifetime the compiler can establish. |
| `V2616` | Replace the older `scratch` spelling with `buffer` to use an initializer. |
| `V8013` | Reduce the simultaneous footprint or increase the declared storage budget. |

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
