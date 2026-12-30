# Link two Veyra programs in one application

Both programs export `step`. One adds to a balance that starts at 3. The other subtracts from a separate balance that starts at 20. The [Rust host](pair.rs) and [C host](step_host.c) both produce `9 13`. The examples below use Veyra 0.2.1, a POSIX shell and a C11 toolchain. Run the commands in this directory.

## Give each library a name

Use `--lib` for a server. It provides independent instances, generated headers and a status for each call. Check that status before reading the output. A failed operation can still change state. Give each worker its own instance, or serialize access to a shared instance.

```sh
veyra build step_a.vey --lib --prefix gain -o libgain.a
veyra build step_b.vey --lib --prefix spend -o libspend.a
rustc --edition=2024 -O pair.rs -L . -l static=gain -l static=spend -l m -o pair
./pair
```

The two functions become `gain_call_step` and `spend_call_step`. Each accepts the state allocated by its own constructor. The host checks a second pair as well. Both counters there retain their starting values. The [underlying Veyra programs](step_a.vey) can [keep the same names](step_b.vey).

For a C-only example, [quantize](grid.vey) multiplies the input by four and [offset](offset.vey) adds two. The [host](library_host.c) passes the first result to the second function. It prints `42`.

```sh
veyra build grid.vey --lib --prefix grid -o grid.a
veyra build offset.vey --lib --prefix offset -o offset.a
cc -std=c11 library_host.c grid.a offset.a -lm -o library_pair
./library_pair
```

## Use a prefix with portable C

For 0.3.0, run the [two-module example](../../../docs/embedding.md#link-two-portable-c-modules). The [C host](namespaced.c) calls both `step` functions and also verifies that their storage helpers use separate addresses.

## Keep portable C snapshots

The direct `--module-c` interface has static storage. A failed runtime check can exit the process. Veyra 0.2.0 and 0.2.1 accept `--prefix` only with `--lib`. Their default module interface exports the same four storage helpers even when a program declares no buffers or globals.

Compile the [first wrapper](grid_unit.c) and the [second wrapper](offset_unit.c) separately. Each wrapper supplies local names before including its generated file. For example, `grid_unit.c` contains the following lines.

```c
#define vy_column grid_column
#define vy_columns grid_columns
#define vy_global grid_global
#define vy_globals grid_globals
#include "grid.generated.c"
```

```sh
veyra build grid.vey --module-c -o grid.generated.c
veyra build offset.vey --module-c -o offset.generated.c
cc -std=c11 -O2 -ffp-contract=off -fno-math-errno grid_unit.c offset_unit.c module_host.c -lm -o module_pair
./module_pair
```

Each wrapper owns one generated source. Pass only the wrappers and [host](module_host.c) to the C compiler. Their public functions have different names, so `vx_quantize` and `vx_offset` stay unchanged. A build system can supply equivalent preprocessor definitions separately for each file.

When both programs export `step`, the [first](step_a_unit.c) and [second](step_b_unit.c) wrappers also rename `vx_step`. The host checks that the two columns and global values occupy independent storage.

```sh
veyra build step_a.vey --module-c -o step_a.generated.c
veyra build step_b.vey --module-c -o step_b.generated.c
cc -std=c11 -ffp-contract=off -fno-math-errno step_a_unit.c step_b_unit.c step_host.c -lm -o states
./states
```

Review overlapping function names and named buffer accessors whenever the interface changes. Keep each wrapper in a separate translation unit. Suppressing duplicate symbols can silently direct both callers to the wrong storage.

## Verify the boundary

From the repository root, build the compiler with `make verify`. Run `python3 -B tests/host/linkage.py` on a POSIX machine with Python 3, `nm` and a C compiler. Add `--rust` to test both pairs in the Rust host as well.

The [check](../../../tests/host/linkage.py) uses a temporary build. It verifies both the expected collisions and the working hosts. It checks all five generated C files for changes after compilation. The direct division-by-zero case runs in a child process. The library version returns status 2, leaves the result untouched and succeeds on the next call.
