# Native executables and libraries

The native backend uses the checked program before Wasm emission. It emits C11, invokes a local compiler and links a system executable. The finished program has no dependency on a WebAssembly engine, Node.js or a running Veyra compiler. It can still depend on the platform C and math libraries.

## A command with arguments

Save `total.vey`.

```veyra
pub fn total(price: double, units: int = 3) -> double =
    price * double(units)

pub fn main() -> double = total(7.5)
```

```sh
npx veyra build total.vey --native --entry total -o invoice
./invoice 7.5
./invoice 7.5 4
npx veyra build total.vey --c -o total.c
```

The executable prints `22.5` and `30`. Inputs are positional. Pass a number, `true` or `false` according to the entry signature. A void function has no printed return value. Invalid arguments produce an error.

Install Clang or a compatible GCC toolchain. The builder looks up `cc` and `ar`. Set `CC` or `AR` to an executable path to choose another tool. The current driver expects Unix-style compiler flags. The release measurements use macOS arm64. Windows and cross-compilation are unverified.

## Embed the library

```sh
npx veyra build total.vey --lib -o prices.a
```

The result contains `prices.a` and `prices.h`. Save the following host as `invoice.c`.

```c
#include "prices.h"
#include <stdio.h>

int main(void) {
    vy_state *state = vy_new();
    if (!state) return 1;
    double amount = 0;
    int status = vy_call_total(state, 7.5, 4, &amount);
    if (status == 0) printf("%.2f\n", amount);
    vy_free(state);
    return status;
}
```

```sh
cc -std=c11 invoice.c prices.a -lm -o client
./client
```

The host prints `30.00`. Every public function takes a state pointer first. The caller passes all arguments, including any with a Veyra default. Functions with a result take a final output pointer. The wrapper returns a status code.

| Status | Meaning |
| --- | --- |
| 0 | Completed |
| 1 | Invalid index |
| 2 | Integer arithmetic trap |
| 3 | Budget exhausted |
| 4 | Invalid arguments or unexpected fallthrough |
| 5 | Assertion failed |
| 6 | Collection capacity, empty access or out-of-range position. Call `vy_error_line(state)` and `vy_error_column(state)` for the location. |

A metered native library starts every public `vy_call_*` with its original budget. Internal calls share that budget. A metered Wasm instance keeps the remaining balance across calls. Set `vm.exports.$fuel.value` before the next operation to replenish it. Neither interface automatically reverses the effects of earlier statements when a trap occurs.

## Storage ownership

`vy_new` allocates a separate state block. `vy_reset` restores the initial state. `vy_free` releases the block and invalidates pointers into it.

`vy_buffer(state, "point.x", &bytes)` returns the start of a named column and reports its byte count. `vy_global(state, "elapsed")` returns a scalar address. Missing names return a null pointer. Match the declared type and extent. The C caller is responsible for pointer lifetime, bounds and synchronisation.

Use separate instances for concurrent simulations. Do not call into a single state concurrently. This version exposes one generated symbol family per library. Two independent generated archives with the same public ABI cannot simply be linked into one host without symbol isolation.

## Floating-point policy

Native builds use `-O3 -ffp-contract=off -fno-math-errno`. Integer wrapping uses unsigned operations where necessary. Eligible loops can use vector extensions on Clang and GCC. Check numerical tolerances for platform transcendental functions. Identical low bits across every math library are not guaranteed.

The JavaScript API `compileC(source, {library: true})` from `@veyra-lang/veyra/native` returns `code`, `header` and `manifest` for an external build system. Only build trusted source outside the browser worker.
