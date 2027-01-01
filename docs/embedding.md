# Share a packet with a game server

An order number, a save revision or a server tick can outgrow a 32-bit integer.
The host can keep the original value and pass either a small elapsed time or
two 32-bit words. Both patterns avoid rounding large integers to floating point.

The [revision example](../examples/host/revision.vey) packs one unsigned value
into eight bytes. The [Rust host](../examples/host/revision.rs) checks the bits,
a bad read and the rounding of positive and negative numbers. The game loop
uses one context per worker.

## Choose a boundary

| Task | Use | Know the lifetime |
| --- | --- | --- |
| Simulate a frame from elapsed time | A bounded `int` delta in milliseconds | Validate the clock order and range before narrowing. Decide how to handle a suspended client. |
| Preserve every bit of a revision | Two `int` words, high then low, or eight bytes | Keep unsigned comparisons and rollover policy in the host. |
| Share one packet with WebAssembly | A typed view of the current linear memory | Borrow the view while the producer is idle. Renew it after a list can move or memory can grow. |
| Call from multiple native workers | One `--lib` state per worker | A single state requires serialized calls. No pointers survive a free. |
| Own the entire process and its failure path | A `--module-c` translation unit | It uses module storage and can terminate on a trap. It gives no general reentrancy guarantee. |

## Keep the original value

On the wire, the least significant byte comes first. The high bit of each
32-bit word may look negative in Veyra. The bits remain unchanged.

```veyra
buffer revision: byte[8]

pub fn putRevision(high: int, low: int) {
    for i in 0..4 {
        revision[i] = (low >>> (8 * i)) & 255
        revision[i + 4] = (high >>> (8 * i)) & 255
    }
}
```

`putRevision(-1, -2)` writes `fe ff ff ff ff ff ff ff`. The host can assemble
the value as `(high as u32 as u64) << 32 | (low as u32 as u64)` in Rust.
Converting the entire number to a JavaScript `Number` loses precision for
some values above 2⁵³. Read the bytes as a `BigInt` instead.

## Read the storage layout

```sh
make verify
./build/veyra test examples/host/revision.vey
./build/veyra inspect examples/host/revision.vey -o build/revision.json
./build/veyra build examples/host/revision.vey --strip -o build/revision.wasm
```

The array record carries both the type of an expression and its storage.
Here `ty` is `int` because reading a byte produces a 32-bit integer in
Veyra. The backing buffer has eight bytes in total.

```json
{"name":"revision","ty":"int","kind":"buffer","storage":"byte","size":8,"offset":0,"bytes":8}
```

This host function accepts ordinary fixed scalar buffers. A packed mask needs
bit addressing, and a tensor needs its own shape checks.

```js
function view(memory, row) {
  const layouts = new Map([
    ['byte', Uint8Array], ['int', Int32Array], ['bool', Int32Array],
    ['real', Float32Array], ['double', Float64Array]
  ])
  const T = layouts.get(row.storage ?? row.ty)
  if (row.kind !== 'buffer' || row.shape || !T) throw TypeError('Expected a scalar buffer')
  const width = T.BYTES_PER_ELEMENT
  const { offset, size, bytes, stride = width } = row
  if (![offset, size, bytes].every(n => Number.isSafeInteger(n) && n >= 0) ||
      stride !== width || offset % width || bytes !== size * width ||
      bytes > memory.buffer.byteLength - offset) {
    throw RangeError('Unexpected buffer layout')
  }
  return new T(memory.buffer, offset, size)
}
```

For the example above, after loading the module and its matching JSON report,
the following code reconstructs an exact 64-bit revision.

```js
const row = report.arrays.find(a => a.name === 'revision')
const bytes = view(instance.exports.memory, row)
instance.exports.putRevision(-1, -2)
const packet = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
const id = packet.getBigUint64(0, true)
if (id !== 18446744073709551614n) throw Error('Wrong revision')
```

A view is not a snapshot. If another thread can write the same storage, transfer
ownership first or copy under a synchronization protocol. A `MessagePort` between
workers can transfer a dedicated packet buffer. Limit the queue length, assign a
request ID, and define how duplicate writes are handled before enabling retries.

## Agree on rounding before sending positions

`round` picks the nearest integer. When the input is exactly halfway, the
even integer wins. This matters when serializing positions and scores.

| Value | Veyra `round` | JavaScript `Math.round` |
| ---: | ---: | ---: |
| 0.5 | 0 | 1 |
| 1.5 | 2 | 2 |
| 2.5 | 2 | 3 |
| −1.5 | −2 | −1 |
| −2.5 | −2 | −2 |

Give quantization one owner. Running the same Veyra function on both sides
also avoids divergent rounding rules. Validate that the input is finite and
within your packet range before conversion.

## Link more than one program

Two libraries can each declare `pub fn step(x: int) -> int`. Give each build
a separate prefix. The functions in this example become `gain_call_step`
and `spend_call_step`.

```sh
./build/veyra build examples/host/link/step_a.vey --lib --prefix gain -o build/libgain.a
./build/veyra build examples/host/link/step_b.vey --lib --prefix spend -o build/libspend.a
rustc --edition=2024 -O examples/host/link/pair.rs -L build -l static=gain -l static=spend -l m -o build/pair
./build/pair
```

The [host](../examples/host/link/pair.rs) prints `9 13`. Each counter has
separate storage and a checked call. It also opens a second pair and
checks that the new counters start at 3 and 20.

### Link two portable C modules

From the 0.3.0 source line, name each translation unit directly. After `make verify`, run these commands from the compiler repository root.

```sh
./build/veyra build examples/host/link/step_a.vey --module-c --prefix gain -o build/gain.c
./build/veyra build examples/host/link/step_b.vey --module-c --prefix spend -o build/spend.c
cc -std=c11 -O2 -ffp-contract=off -fno-math-errno build/gain.c build/spend.c examples/host/link/namespaced.c -lm -o build/counters
./build/counters
```

The [C host](../examples/host/link/namespaced.c) prints `9 13`. The prefixed modules have distinct functions (`gain_vx_step` and `spend_vx_step`) and storage helpers. List their exported names with `./build/veyra inspect examples/host/link/step_a.vey --native --prefix gain`. Omitting `--prefix` keeps the existing public names.

Each translation unit owns one set of static state. Use [instance libraries](../compiler/README.md#embed-a-native-library) when several players need independent copies of one program. To restore a rejected purchase inside one C module, see [guarded calls](../compiler/README.md#roll-back-a-purchase-in-a-c-module).

### Existing projects with 0.2.x

For those releases, see [two small C wrappers](../examples/host/link/README.md#keep-portable-c-snapshots).
The 0.2.0 and 0.2.1 `--module-c` interfaces each export `vy_column`,
`vy_columns`, `vy_global` and `vy_globals`, even for programs without any
fields. A wrapper renames those four symbols within one translation unit.
Also rename any overlapping `vx_` exports. This preserves static storage
and the process exit on a failed check.

## Run the Rust host

Run these commands from the repository root on macOS or Linux with Rust 2024
edition support and the system C toolchain.

```sh
./build/veyra build examples/host/revision.vey --lib --prefix rev -o build/librevision.a
rustc --edition=2024 -O examples/host/revision.rs -L build -l static=revision -l m -o build/revision-host
./build/revision-host
```

The [complete host](../examples/host/revision.rs) owns the pointer, requires
an exclusive borrow for each call and frees the instance on drop. It neither
shares raw state between workers nor infers safety from an empty manifest.
For generated bindings, check `library.abi` and `library.functions` in
`rev_manifest()` against the generated `librevision.h`. Reject an unknown
interface version. Read result storage only when status is zero.
An invalid index returns status 1. Earlier writes in the same call may
already have succeeded. See [the full status table](../compiler/README.md#embed-a-native-library).

Run `python3 -B tests/host/embedding.py --rust` in the audit environment
to compare seven exact values, the error result and 2,048 rounding ties on
both targets. The example uses an unsigned revision, including 2⁶⁴ − 1. The two-word interface keeps existing callers working. For internal arithmetic and buffer views, use [integer words](language.md#exact-integer-words).
