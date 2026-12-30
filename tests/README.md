# Running the checks

Run `make test` from the repository root on macOS or Linux. This verifies the compiler's fixed point, checks the sample programs, executes native test blocks, checks invalid programs and compares threaded and sequential output. It also builds a library, a shader manifest and two WebAssembly modules. Make, a C11 compiler, an archiver and the standard shell tools are sufficient.

The [rejection cases](reject/) are intentionally invalid. The [ticket example with a bad edit](../examples/ten/tickets-wrong.vey) illustrates how changing an expected result can conceal a bug. The separate host test verifies the original contract.

## Deeper tests

`make audit` runs the host checks with the local compiler, a C11 and C++17 toolchain and Python with Wasmtime. `make sanitize-grids` instruments the native grid loops. See the [proof conditions and verification commands](../compiler/README.md#reading-an-optimization-decision).

The native host checks use Python 3 and a C/C++ toolchain. The WebAssembly checks also use the `wasmtime` Python package. They run test files in temporary directories.

```sh
python3 -B tests/host/library.py
python3 -B tests/host/buffer_parameters.py
python3 -B tests/host/records.py
python3 -B tests/host/enums.py
python3 -B tests/host/checked.py
python3 -B tests/host/replay.py
python3 -B tests/host/writable.py
python3 -B tests/host/ten.py
python3 -B tests/host/population.py
python3 -B tests/host/measures.py
python3 -B tests/host/optimizer.py --native --atlas
python3 -B tests/host/flow.py
python3 -B tests/host/debug.py
python3 -B tests/host/kernel.py
```

The [unit checks](host/measures.py) exercise arithmetic, control flow, time curves, diagnostics and the compiler reused across all eight output targets. To compare accepted output bytes with an older compiler, add `--reference /path/to/old/veyra.wasm`.

The [Atlas corpus](atlas/) compares returned values and memory across compilation modes. It checks correctness only. The [portable compiler guide](../compiler/README.md#windows) covers the Windows host.

The [replay check](host/replay.py) compares a million inputs and all state words in C and WebAssembly. See [ReplayMath](../docs/replay.md) for the optional browser and numerical accuracy checks.
