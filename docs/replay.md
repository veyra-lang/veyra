# Repeating a simulation with ReplayMath

Use [ReplayMath](../library/replay.vey) when a `real` value affects the next tick and the same inputs need to reproduce the same state. The module is optional. Existing programs retain their built-ins, storage layout and host API. Build from a checkout with named module support.

```veyra
import ReplayMath { atan2_32, sin32, canonicalBits }

pub fn steer(y: real, x: real) -> int {
    let direction = atan2_32(y, x)
    return canonicalBits(sin32(direction))
}
```

Save the snippet as `steer.vey`. Run `build/veyra inspect steer.vey --with library/replay.vey`. The only host entry is `steer`. The math module needs no imports or persistent memory.

## Numbers and edge cases

Each math function takes and returns IEEE binary32 (`real`). It uses binary64 intermediates. Angles are in radians.

| Function | Domain and boundary behavior |
| --- | --- |
| `sin32(x)`, `cos32(x)` | All finite inputs. Sine preserves signed zero. Cosine of either zero is 1. Infinite inputs give a quiet NaN. |
| `atan2_32(y, x)` | Returns an angle in [−π, π]. The sign of y selects the side of the x-axis. At (±0, +0) the answer is ±0, and at (±0, −0) it is ±π. Infinite pairs select their diagonal. |
| `exp32(x)` | Natural exponential, including subnormal results. Overflows to positive infinity and underflows to positive zero. |
| `log32(x)` | Natural logarithm for positive numbers. Either zero gives negative infinity. Negative inputs give a quiet NaN. Positive infinity stays positive. |
| `canonicalBits(x)` | Returns an `int` with the original 32 bits except that every NaN becomes `0x7fc00000`. |

A NaN argument gives a canonical quiet NaN. Serialize state inside Veyra with `canonicalBits` before crossing a host number boundary. This operation is explicit. Raw buffers, other arithmetic and built-in functions keep their existing semantics. Do not rely on a particular NaN payload after a host conversion.

The trigonometric reduction splits π/2 for ordinary angles. At and above 2²⁰ radians it extracts a quadrant and fraction using five 24-bit pieces of a 216-bit expansion of 2/π. A 24-bit significand times a 24-bit piece fits exactly in binary64. The remaining small interval uses polynomial interpolation at Chebyshev nodes. The [coefficient script](../tools/replay-coefficients.py) regenerates the coefficients at two decimal precisions.

## The replay boundary

Use the default Veyra compiler settings. For a manually compiled C export, use IEEE binary32 and binary64 arithmetic with round-to-nearest, ties-to-even, gradual underflow and `-ffp-contract=off`. Avoid fast math, reassociation, extended-precision intermediates and flushing subnormals to zero. A fused multiply-add can change the next state even with the same math library. Keep input order, initial values, time steps and floating-point reduction order fixed. GPU output, wall clocks and external events are outside this contract.

## Try one million ticks

```sh
make -j2 verify
build/veyra test tests/host/replay/edges.vey --with library/replay.vey
build/veyra run examples/replay/courier.vey --with library/replay.vey
build/veyra build examples/replay/courier.vey --with library/replay.vey --strip -o build/courier.wasm
```

The [courier](../examples/replay/courier.vey) crosses the map boundary 731 times. It accepts a packed steering command at 60 Hz. A fixed sequence changes every 45 ticks. To use your own input, call `steer(command)` once per tick. The low two bytes are horizontal and vertical stick positions centered on 128. Bit 16 applies the brake.

Call `restart()`, then `record(count)` to reproduce the fixture. Each call writes up to 10,000 rows, replacing earlier rows in `trace`. Consume the first `count` rows before the next call. The nine little-endian 32-bit words contain the tick number, input, position, velocity, heading, heat and crossing count. [Checkpoints](../examples/replay/checkpoints.json) include 11 individual rows and a digest over all 36,000,000 bytes.

## Verify the target

- `make audit` runs the [C and Wasmtime comparison](../tests/host/replay.py) with different chunk sizes and optimization levels. Every tick and 100,000 numeric test vectors are compared byte for byte.
- Run `python3 -B tests/host/replay.py --native-only` to compare three C builds with the stored checkpoints and digest. On Windows use `python -B tests/host/replay.py --native-only --cc clang.exe` after building the compiler with LLVM-MinGW.
- To include Node.js and the three browser engines, follow the [Labs replay study](https://github.com/veyra-lang/labs/tree/main/bench/replay).
- With MPFR, GMP and pkg-config installed, run the optional numerical check below. It compares binary32 results against bounding 256-bit values rounded to binary32. A disagreement between the two bounds fails the reference check. The sampled acceptance limit is one adjacent binary32 step, with exact exceptional values and signs. This is not a proof of correct rounding over every input.

```sh
mkdir -p build/replay
build/veyra build tests/host/replay/portable.vey --with library/replay.vey --module-c -o build/replay/portable.c
cc -std=c11 -O3 -ffp-contract=off -fno-math-errno build/replay/portable.c tests/host/replay/accuracy.c $(pkg-config --cflags --libs mpfr gmp) -lm -o build/replay/accuracy
build/replay/accuracy --full
```
