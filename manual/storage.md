# Storage, records and masks

All storage declarations have a positive capacity known at compile time. An instance starts with zeroed buffers. Data survives across function calls on that instance. Indices start at zero.

## Buffers

```veyra
buffer samples: double[8]
buffer pixels: byte[64]

pub fn main() -> int {
    samples[3] = 45.875
    pixels[0] = 257
    return int(samples[3]) + pixels[0]
}

test "byte writes keep the low eight bits" { assert main() == 46 }
```

A constant invalid index is a compile-time error. A dynamic invalid index traps unless the compiler proves the access is within the same allocation. Both negative indices and indices equal to `buffer.len` are outside the buffer. A Wasm bounds check alone would miss a write into the next column, so the language checks the logical allocation too.

## Fields

```veyra
field mote[10003] { x: real, speed: real, age: real }

pub fn step(dt: real) {
    each p in mote {
        p.age += dt
        p.x += p.speed * dt
    }
}

pub fn main() -> real {
    mote[10002].speed = 25.0
    step(40ms)
    return mote[10002].x
}
```

The three columns each contain 10,003 floats. Their combined payload is 120,036 bytes. Use `mote[i].x` for random access, `p.x` inside `each` and `p.index` for its row number. In JavaScript the typed view is `vm.arrays['mote.x']`.

An eligible `each` updates four real values at a time in WebAssembly SIMD. The last three rows above use the scalar path. An earlier row can influence a later row in a general loop. When row independence cannot be established, the compiler leaves the loop scalar. Inspect the decision with `veyra inspect` and compare against `--scalar`.

## Masks

```veyra
mask active[65]
mask hidden[65]
mask visible[65]

pub fn main() -> int {
    active[0] = true
    active[41] = true
    active[64] = true
    hidden[41] = true
    visible = active & !hidden
    var sum = 0
    for i in visible { sum += i }
    return sum
}

test "last bit" {
    assert main() == 64
    assert count(visible) == 2
}
```

`&` intersects, `|` unions, `^` computes symmetric difference and `!` complements. Whole-mask assignments require equal lengths. `for i in visible` enumerates set indices in increasing order. Avoid changing the iterated mask during traversal. A traversal reads one word at a time.

The first flag is bit zero of word zero. JavaScript sees a `Uint32Array`. A 65-bit set needs nine payload bytes and three visible words. The compiler can reserve more bytes for SIMD alignment. Padding bits do not belong to the set.

## UTF-8 bytes

```veyra
buffer label: byte[32]

pub fn main() -> int {
    let end = writeText(label, 0, "Café")
    assert end == 5
    assert textAt(label, 0, "Café")
    assert label[0] == byteAt("C")
    return utf8len("Café")
}
```

`writeText` returns the offset just past the written bytes or −1 on failure. An out-of-range write leaves the destination unchanged. `textAt` returns a boolean. `byteAt` accepts a literal encoding to exactly one byte. String literals use double quotes and JSON escapes. `writeText` and `textAt` accept up to 4,096 encoded bytes per literal. `utf8len` computes the encoded length at compile time, including for longer strings.

For a variable-length label, declare a bounded [text collection](collections.md). For raw input, the host can use `TextEncoder.encodeInto` to populate a byte buffer and pass the byte count to Veyra. The compiler for the [TypeScript subset](typescript.md) uses this approach.

## What the footprint means

Run `veyra inspect example.vey --json` and find `footprint`.

| Key | Unit and interpretation |
| --- | --- |
| `payload` | Bytes required by array data before alignment and mask padding |
| `alignment` | Padding within the reserved array layout |
| `pages` | Number of fixed 65,536-byte WebAssembly pages |
| `unused` | Bytes left at the end of the last page |
| `globals` | Logical byte widths of the scalar globals, separate from linear memory |

A function using only scalar values can emit no linear memory. One byte of declared buffer storage still needs a Wasm page. Host objects, compiled machine code, stacks, snapshots and renderer allocations are additional costs.
