# Veyra compiler

[Veyra source files](engine/) parse programs, resolve names, check types and generate WebAssembly, C11 and WebGPU shaders. A [POSIX driver](driver.c) or [Windows driver](win32.c) handles files and starts local tools. The compiler builds from this repository alone. Browser hosts and project integrations live in [Veyra Labs](https://github.com/veyra-lang/labs).

[Follow one expression through the compiler](../docs/compiler.md) or inspect the [bootstrap provenance](boot/README.md).

## Build from a checkout

From the repository root, use Make and a C11 toolchain with the system math library. On macOS or Linux, start with these commands.

```sh
make verify
./build/veyra check examples/hello.vey
./build/veyra run examples/hello.vey main 10
./build/veyra test examples/factorial.vey
./build/veyra build examples/hello.vey --metadata -o build/hello.wasm
```

The third command prints `385`. The fourth checks two tests, including the exact digits of 25 factorial. No Node.js installation, WebAssembly runtime, network connection or package download is required for these steps.

The build has two starting inputs. [A previous compiler saved as C](boot/seed.c) supplies the initial executable. The [source assembler](boot/prepare.c) combines the files in [engine/order](engine/order), the standard Veyra code for decimal integers and terrain, and the optional [thread pool](runtime/pool.h). Each compiler stage consumes this same `build/compiler.vey`.

1. The seed emits C for the current compiler. The local C toolchain builds that first stage.
2. The first stage emits `build/veyra.c` and `build/veyra.wasm`. The host links the C implementation into `build/veyra`.
3. The new executable rebuilds both outputs from source. `make verify` requires the C and Wasm files to match byte for byte. Platform linkers may add identifiers to executable files.

The standalone command can now check programs, inspect their interfaces and emit Wasm or C on its own. Linking or running a native program needs `cc`. Archiving a static library also needs `ar`.

## Everyday commands

```sh
./build/veyra run examples/factorial.vey 25 --show product
./build/veyra inspect examples/compute.vey -o build/compute.json
./build/veyra build examples/compute.vey --native --threads 4 -o build/particles
./build/veyra build examples/compute.vey --native --cpu native -o build/particles-local
./build/particles
./build/veyra test examples/factorial.vey --json
./build/veyra test examples/factorial.vey --wasm -o build/tests.wasm
./build/veyra build examples/debug.vey --trace -o build/debug.wasm
```

The first command prints `15511210043330985984000000`. The program normally returns its digit count. `--show product` selects the decimal integer after the entry function completes.

- Use `--entry NAME` for a different public entry in a native executable. For `run`, a function name can also follow the input file.
- Resolve local modules with `import Market from "market.vey" { sell }`. Paths are relative to the importing file and cannot include parent directories or symlinks. The POSIX `focus` and `patch` commands include the ordered dependencies in the revision. For explicit units pass `--with earlier.vey` repeatedly. The host inserts `\n;\n` between files. A single dash reads one program from standard input.
- `--max-bytes N` limits declared storage, independently of the compiler workspace. `--budget N` limits function entries and entered loop iterations. Setting or appending UTF-8 text also charges one unit per copied byte before the write. Positive native budgets also cap active calls in recursive cycles at 256. Larger recursive functions can reach the limit earlier. Leave headroom for the stack size of your target.
- `--scalar` turns off Wasm vector instructions. `--no-opt` disables optional Veyra optimizations. `--size` selects scalar Wasm or native `-Os`. `--balanced` selects `-O2`. Release builds use `-O3` for native applications. `--debug` selects native `-O0 -g` and disables Veyra optimizations.
- `--cpu native` opts a native executable or static library into host instructions. The driver uses `-mcpu=native` on Arm and `-march=native` on x86. Omit the option for distribution. Rebuild a CPU-specific object on each host. The incremental cache separates the two modes.
- `run` and `test` check integers by default. A checked executable records file-local UTF-16 locations, operands and the immediate caller. Checked test JSON keeps the declaration at `testFile` and `testLine`. On failure `file`, `line` and `column` identify the operation. Checked Wasm metadata includes `integerFaults` and `runtimeFaults` when needed. Before each call clear `$integerFault` and `$runtimeFault`, read the nonzero one-based index on a trap, and use `$faultLeft` and `$faultRight` for the relevant integer operands.
- `--metadata` adds the `veyra` custom section with typed interfaces, storage descriptions, charts, computation plans and locations for checked collection, random range and decimal operations. The native driver records only the last component of each source path in ordinary Wasm metadata. The direct command otherwise emits stripped Wasm by default. A raw Wasm export requires every argument, including optional source parameters. Booleans travel as integers.
- `--trace` adds source excerpts and debugger callbacks to Wasm. It implies metadata. Keep it off in release artifacts that must not contain source lines.
- `--tests` includes test entries and checks arithmetic by default. Use `build --tests --release` for an additional wrapping comparison. The `test` and `run` commands always check arithmetic. Normal builds validate test bodies and leave them out. The native `test` command resets storage and budget between tests and reports failed samples. It exits with 0 for success, 1 for a failure and 2 for no tests or invalid arguments.

The driver checks destination paths against inputs and writes through a staging location. A path that names an existing source, symbolic link or special file is rejected. Run `./build/veyra --help` for the available command forms.

### Incremental native builds

```sh
./build/veyra build examples/hello.vey --native --incremental build/hello-cache -o build/hello
```

Repeat the command to test reuse. The cache holds one local object in a private directory you control. The host checks the preprocessed source, compiler headers, build settings and cached bytes. It always relinks. A changed input can cause a whole-object rebuild. On POSIX hosts a likely hit lets the linker start in a private directory while the preprocessor checks the current inputs. A different header discards that link and triggers a fresh compilation. A failed preprocessor or a missing program cannot replace the last valid output. Reuse still has a cost on small applications. Use a separate trusted cache per project.

## Stop on a Veyra source line

Build the example from the repository root and ask LLDB to stop inside its loop.

```sh
./build/veyra build examples/hello.vey --native --debug -o build/hello
lldb --batch -o 'breakpoint set --file hello.vey --line 5' -o 'run 10' -o bt build/hello
```

The breakpoint lands on `total += sqr(i)`. A debugger sees the original file and one-based line for functions and statements. Local names and columns come from the generated C. A line with no executable instructions may resolve to the next instruction. For Veyra names and UTF-16 columns, use the WebAssembly debugger.

The same flag adds C11 `#line` directives to `--c` and `--module-c`. File names keep the spelling supplied to the driver, including paths passed with `--with`. Compile the emitted C from the same directory with debug information enabled. Use absolute source paths if you plan to move the C file. Debug output can reveal these names. A normal build and `--no-opt` alone omit the directives. The existing `--trace` option still selects WebAssembly only.

On macOS, keep `build/hello.dSYM` beside `build/hello`. The driver runs `dsymutil` before releasing its temporary object. A temporary `run --debug` or `test --debug` leaves no symbol bundle. Use `test --debug --json` to see the file and local line of a test in a multi-file program. The debug object cache compares the original C and working directory as well as preprocessed code, so moving a statement invalidates its old line table.

## Embed a native library

[Pass a 64-bit revision through Rust and WebAssembly](../docs/embedding.md) with checked calls and byte-packed storage.

```sh
./build/veyra build examples/hello.vey --lib --prefix totals -o build/totals.a
```

Save this host in `build/customer.c`.

```c
#include "totals.h"
#include <stdio.h>

int main(void) {
    totals_state *program = totals_new();
    if (!program) return 1;
    int32_t answer;
    int status = totals_call_main(program, 10, &answer);
    if (!status) printf("%d\n", (int)answer);
    totals_free(program);
    return status;
}
```

```sh
cc -std=c11 build/customer.c build/totals.a -lm -o build/customer
./build/customer
```

Each `totals_new()` creates an independent state. Threads can use separate instances. Serialize calls using the same instance. `totals_reset` restores the initial data and releases growable allocations. `totals_free` ends the lifetime of every borrowed pointer.

All public calls take the state pointer and every argument. A function with a scalar result takes one output pointer. A record result takes one pointer per leaf, in declaration order. Every pointer must be non-null before the body can run. Only a successful call writes that result. A failure returns a status and leaves any earlier writes to the program state visible. A fresh public call resets the budget. The immutable JSON returned by `totals_manifest()` includes `library.functions`, mapping original names to exact C symbols. This also handles Unicode identifiers.

| Status | Meaning |
| --- | --- |
| 0 | Completed |
| 1 | Invalid index or row range |
| 2 | Integer division or remainder error |
| 3 | Work budget exhausted |
| 4 | Null argument or invalid return path |
| 5 | Assertion failed |
| 6 | Collection access or capacity error |
| 7 | Empty random range |
| 8 | Decimal overflow or zero divisor |
| 9 | Metered native call depth exceeded |
| 10 | Integer result out of range in a build with `--checked` |

Call `totals_error_line` and `totals_error_column` before the next operation to read a saved location. A zero means the trap has no saved source location. The location for collection, random, decimal, depth and integer range errors is in the combined source.

Use `totals_buffer(program, "point.x", &bytes)` to borrow a column and `totals_global(program, "elapsed")` for a state variable. A growable collection can start with a null pointer and zero capacity. Reacquire its pointer and size after any operation that can increase capacity. Allocation counters are private. The host is responsible for respecting declared types and sizes.

The default prefix is `vy`. A custom prefix starts with an ASCII letter and uses up to 128 ASCII letters or digits, with optional single underscores between segments. Two separate headers with distinct prefixes can coexist in C or C++. The host stages both files and retains the previous header until archive replacement succeeds. A normal failed second rename triggers rollback. Separate file names cannot guarantee one atomic filesystem transaction across a crash.

A [named field layout](../docs/language.md#one-layout-for-several-fields) is a source-level declaration. The compiler checks its members and instantiates the same typed columns as an inline field. The host sees the field names, column names, element counts and storage offsets. It does not need to reconstruct an array of C structs. [The record tests](../tests/host/records.py) compare generated code, metadata and shaders for both forms.

A [local record](../docs/language.md#keep-an-earlier-position) lives in scalar slots. Loads evaluate one row index and read each column once. Replacement stages all member expressions before the first destination store. The trace lists qualified locals such as `next.x`. A same-row copy with overrides can skip unchanged columns when the compiler proves the index stable and the expressions free from interfering calls. A single changed column can use the same Wasm instructions as a direct field update. The destination is checked first. With several changes, the compiler stages the results to avoid a partial write if the last expression fails. Whole-record assignment provides no locks or rollback of earlier calls. [Equivalence and failure checks](../tests/host/product_values.py) compare complete stripped programs and memory after traps.

A [record in a signature](../docs/language.md#pass-a-record-and-return-the-next-one) expands to one parameter per member at its position in the list. WebAssembly returns one result per member, so a module that returns records needs a host with multi-value support. Every engine with fixed-width SIMD has it. C returns a small private `struct` by value. Neither form uses linear memory or shared scratch storage. An exported record can nest other records. Its leaves must be int, bool, real or double. An exported signature has up to 128 input slots.

The function manifest has one entry in `params` per input slot, with names such as `b.pos.x`. For a record return it uses `result: "record"` and an ordered `results` array of names and types, even for one leaf. A raw WebAssembly call returns one scalar for one slot and an array for multiple slots. With metadata, JavaScript `vm.call` returns an array for every record, converting boolean results. Native static libraries that expose records identify this contract with `library.abi` equal to 2. Scalar-only libraries retain version 1. A record return from the low-level C module uses the generated C type. For a stable host binding use the static library and the generated header. [C, C++ and Wasm examples](../tests/host/records.py) check null pointers and preservation of all output slots on failure.

An [enum value](../docs/language.md#one-of-several-cases) is a record whose first slot is the case number, counted from zero in declaration order. Each distinct pair of payload name and type has a block of one or more scalar slots. Previously declared records and enums are expanded in member order. The constructor clears the unused slots in the case it constructs. Equality checks the active payloads. A host can edit columns directly, so a row read validates each active tag before exposing the value. A stale tag under an inactive case is ignored. A match tests case numbers in the order of its arms and skips the test for the last case that remains. In metadata, `enums` lists stored cases with their payload columns. The name `item.where.x` identifies a leaf, and `column` contains its storage name after resolving collisions. A nested tag descriptor has an `enum` field pointing to its own case table. A tag in a column or a global carries the matching `enum` name. Names declared inside modules include the module name. Debug traces also describe local enums. Private enums without stored instances add no schema to release metadata.

Private [buffer parameters](../docs/language.md#one-function-for-several-buffers) take a native typed pointer or a Wasm byte offset and a hidden element count. Public signatures stay scalar. No separate buffer appears in the manifest. The same local storage reservation covers all nested readers. The C pointer is const unless a private parameter requests [indexed writes](../docs/language.md#change-a-buffer-through-a-helper). Calls are synchronous. A read may observe a change through a module-level name, so native code never assumes exclusive access.

A value loop over a fixed buffer or a buffer parameter reads the current element before its body. The compiler can apply the same integer reduction rules to `for value in samples` and `for i, value in samples`. A counted loop over `0..samples.len` can omit the bounds check for `samples[i]` when `i` is exactly that loop's immutable index. Access through a second parameter still needs its own check. The default Wasm profile also considers straight-line integer reductions over one such input. It handles full groups using SIMD and includes the tail. Calls, writes to the source, branches and floating-point reductions stay on the ordered path. Inspect [the checked program](../tests/buffer-parameters.vey) for `proved-bounds` and `i32x4-dynamic-range`.

`--module-c` is the single-instance interface used to bootstrap the compiler. Its `vx_` functions use static storage and a failed runtime check exits the program. `vy_columns()`, `vy_globals()`, `vy_column(id)` and `vy_global(id)` follow the array and global order in the native inspection report. Out-of-range indices return null pointers. For recoverable errors in a host application, use `--lib`. See [how to link two programs](../examples/host/link/) for a checked Rust host and separate C wrappers.

## Name a portable C module

With `--module-c`, `--prefix gain` changes `vx_step` to `gain_vx_step` and `vy_column` to `gain_vy_column`. `inspect --native --prefix gain` prints the corresponding host symbols. Use the same prefix at inspection and build time. The [linking example](../docs/embedding.md#link-two-portable-c-modules) calls two identically named entries from one C program.

## Roll back a purchase in a C module

An ordinary `--module-c` export exits on a failed check. A checked `--lib` call reports an error but keeps earlier writes. For a single-owner module that must restore the balance and the bag together, use `--module-c --atomic` with a positive work budget. This is a C host interface. The source language and existing calls keep their semantics.

```sh
build/veyra build examples/host/atomic/shop.vey --module-c --prefix shop --atomic --budget 2000 -o build/shop.c
build/veyra inspect examples/host/atomic/shop.vey --native --prefix shop --atomic --budget 2000
cc -std=c11 -O2 -ffp-contract=off -fno-math-errno build/shop.c examples/host/atomic/main.c -lm -o build/purchase
build/purchase
```

The [shop](../examples/host/atomic/shop.vey) starts with 100 coins and one empty slot. It subtracts 50 coins before pushing an item. The [C host](../examples/host/atomic/main.c) first declines an order, then accepts it, then tries to buy another item. The last call hits a full bag.

```text
status -1, coins 100, items 0
status 0, coins 50, items 1
status 5, coins 50, items 1
```

`shop_vy_atomic_bytes()` returns the number of bytes needed to save the current state. `shop_vy_atomic(limit, body, context)` checks that limit before invoking `int body(void *context)`. Return exactly 1 to commit or 0 to reject. Convert numeric result codes explicitly, for example `return shop_vx_pay(price) == 0;`. The host must check the **outer status** before publishing a receipt.

| Outer status | Result |
| --- | --- |
| 0 | Committed |
| −1 | Rejected by the body, state restored |
| −2 | Missing body or invalid return value. Invalid votes roll back. |
| −3 | Nested call on the same module. The nested body did not run. |
| −4 | Snapshot exceeds the byte limit or invalid collection bookkeeping |
| −5 | Snapshot allocation failed before the body ran |
| Positive | Checked module trap, state restored. Codes include 1 for bounds, 2 for integer division, 3 for fuel, 5 for assertions and collection failures, 9 for excessive call depth and 10 for integer range errors in a checked build. |

The budget is fresh for each guarded call. Fuel consumed by a failed call stays consumed. Read state through the existing accessors or start another guarded call after exhausting the budget. A raw export called outside this boundary can still exit the process.

The snapshot includes all scalar state, fixed columns and currently reserved collection bytes. It excludes local scratch space, the native stack and the execution counter. The snapshot limit applies to this copy. Use the compiler's `--max-bytes` to limit declared guest storage. Growth can move a collection even when its logical capacity is restored. Reacquire borrowed pointers after any attempt. The implementation clears newly reserved bytes on rollback and may retain the larger physical allocation.

Keep one owner and serialize all access. Use a short synchronous C callback that invokes only this module and decides whether to commit. A checked trap uses `longjmp` and skips the rest of the callback. Do not cross C++ or foreign cleanup frames, lock resources, nest modules or jump out of the callback. The boundary cannot undo host writes, file or network operations, signals, process termination or hardware faults. Use a database transaction for durable updates.

The `moduleC.atomic` section names both additional symbols and records the work budget. Omitting `--prefix` yields `vy_atomic` and `vy_atomic_bytes`. Embedding tools can request this mode for one build with the additive compiler export `compileAtomic(length, target, maximum)`, using target 2 or 5. The ordinary `compile` entry keeps its original signature and never inherits an earlier atomic request.

## GPU kernels and row ranges

`kernel fn` declares an independent computation. Every target validates it, including a stripped CPU-only build. A pointwise kernel accepts real arguments, immutable real calculations before the loop and one `each` over a field. Each access uses the current row of a fixed real column that covers the whole iteration range. The kernel writes at least one column. A matrix kernel consists of a single `matmul` or `affine` operation with checked dimensions. Use an ordinary `fn` for algorithms with dependencies between rows.

The `compute` array in metadata contains WGSL, workgroup dimensions, input uniforms, read columns and write columns. A write-only output that extends past the dispatched rows is also uploaded so its untouched tail survives the round trip. A `flow` describes an ordered series of kernel calls. Submitting GPU work and copying results back are explicit host actions.

Each `compute[i].range` describes a companion entry for a half-open interval of rows. The first two arguments are signed integers `begin` and `end`, followed by the kernel arguments. The entry checks `0 <= begin <= end <= rows` before its first store. The rows then need no checks and use the same vector lanes as the whole kernel. The field `width` in `range.slices` counts elements per row. Zero marks a read-only input needed in full by every partition. The original Wasm entry and its companion share storage. A library exposes the stateful C wrapper through `range.cName`.

`--threads N` selects up to 64 lanes for native executables and C output. The calling thread participates. A failed worker creation can reduce the available parallelism. After a job, a worker watches for the next one for at most 50 microseconds if the previous gap was that short, and then sleeps. The caller runs the part of any worker that has not started. Workers do not watch when there are more lanes than processors, or during the 16 jobs after one in which a worker was late. Multi-lane execution requires an unmetered program. Metered Wasm executes on the CPU. GPU execution depends on the device and floating-point results can differ slightly across backends.

## Compiler interface

A compiler instance owns all mutable working storage. Do not call one instance concurrently. Copy its output before the next operation. The native seed ABI uses `vx_source()`, `vx_output()` and `vx_` prefixes on function names. The Wasm module exposes its source bytes at offset zero and output at offset `inputCapacity()`. `outputCapacity()` gives the byte limit on the result. `tokenCapacity()` includes sentinel slots. These functions work on the stripped compiler too.

1. Call `configure(level, budget, tests)`. Use level 0 to disable optimizations, 1 for scalar optimizations or 2 for the default speed profile. Level 3 requests the scalar metered Wasm optimizer. It requires a positive budget and a non-test build. It is unavailable for C output. Levels 0 through 2 keep the original metered instruction stream. The integer checking policy is independent of this level. Zero budget disables metering.
2. For optional settings, `chooseEntry`, `choosePrefix` and `chooseShow` copy a UTF-8 name from the source buffer. Pass its length in bytes, or zero to clear the setting. `parallelism(1)` restores serial native execution.
3. Call `tracing(0)` to clear earlier debugger settings and file registrations. For targets 3 and 4, optionally register source files with `traceUnit` as described below. This gives test declarations and runtime faults file-local coordinates even with tracing disabled.
4. Optionally call `integerChecks(1)` for [checked integers](../docs/language.md#stop-when-an-integer-overflows), or `integerChecks(0)` to clear an earlier request. Unmetered Wasm can use range proofs for immutable values, fixed loop indices and bounded counters. Each scalar operand still runs in order. [Checked vector loops](../docs/compiler.md#checked-vector-loops) keep the scalar path for a group that may overflow. The final Wasm pass operates on the checked instructions at the requested level. Targets 0 and 7 stop without recording the site, so use target 3 to identify it.
5. Copy the source to the input buffer. Call `compile(length, target, maximum)`. On success the return value is the number of output bytes. A negative result is the negated diagnostic number. `errorOffset()` reports the byte position. The host displays one-based lines and UTF-16 columns. On a failed body, `diagnosticCount()` counts up to 20 independent errors. Use `selectDiagnostic(i)` to select a zero-based item and obtain its positive status, or zero for an invalid index. Read the existing error accessors after each selection. Index zero is initially selected. A new compilation clears the list. Scanning, signature and resource errors still stop the build immediately.

| Target | Output |
| ---: | --- |
| 0 | Stripped Wasm |
| 1 | C11 executable source or C test runner |
| 2 | C11 single-instance module |
| 3 | Wasm with a `veyra` metadata section |
| 4 | JSON describing a Wasm build |
| 5 | JSON describing a native module |
| 6 | C11 library source followed by its header. `headerOffset()` gives the split byte. |
| 7 | Stripped Wasm plus an optional detached manifest. Copy the Wasm bytes, then call `copyManifest()` once. |

Target 7 reports the exports and storage of the stripped module. It omits runtime fault flags and row wrappers absent from that file. The compiler retains shader text for the host. A failed compilation invalidates the previous result.

For C targets, copy the code and any header out before calling `copyManifest()`. This optional operation writes the JSON for the completed build into the same output buffer. Read that JSON before another operation. The library version lists exact public symbols and any row-range wrappers. A library reuses the embedded description. For C code without embedded shaders, this request regenerates only the shader bodies needed for the report.

Calling `configure` prepares the next compilation. It leaves the completed build's control globals and budget intact for `copyManifest()`. Keep the input and prefix unchanged until you have copied the report. A failed build discards the previous report and resets earlier source diagnostics.

### Source diagnostics

On a failed build, keep the low-level status returned by `compile`. Read `errorOffset()` for the zero-based UTF-8 byte position and `errorWidth()` for the token's width in UTF-16 code units. The first line and column are both 1. Treat a carriage return followed by a line feed as one line break.

`errorCode()` gives the language-level diagnostic number. An unresolved identifier has compiler status `V8006` and language diagnostic `V2102`. A zero value means that only the original compiler status is available. The native driver's JSON and the browser's `CompilerDiagnostic` expose these as `code` and `sourceCode`. The top-level language API and editor show the language diagnostic.

Call `errorText(0)` for a specific message and `errorText(1)` for a suggestion. Each returns a UTF-8 byte count and replaces the output buffer. Copy the first part before requesting the second. Zero means to use the standard message or omit the suggestion, respectively. Suggestions use names visible at the error site. Each compilation resets this information.

### Runtime faults in release metadata

An optimized Wasm module can identify an invalid operation without debugger callbacks. The metadata for a site gives its file, line, column, function and operation. The names come from the source units registered by the host. Pass public display names when sharing a build. Source excerpts and local values require tracing.

| Diagnostic | Exported global | Metadata array |
| --- | --- | --- |
| `V3005` | `$collectionFault` | `collectionFaults` |
| `V3006` | `$randomFault` | `randomFaults` |
| `V3007` | `$bigFault` | `bigFaults` |
| `V3009` | `$integerFault` | `integerFaults` |

For `V3001`, a checked site retains the full field name and, for a tensor, the axis. A site with `enumTag: true` reports the invalid tag and the number of declared cases. A host receives `tag` and `caseCount` on that fault. An ordinary index fault has `index` and `length`.

For raw exports, clear each available global to zero before a call. After a trap, a positive number selects the record at that number minus one. Leave other traps unclassified when every global stays zero. The package's `vm.call` handles this automatically. A stripped module omits these globals and metadata tables.

### Debugging and replay

For native source locations, select `tracing(3)` with target 1 or 2 and register the ordered files with `traceUnit`. This mode disables optional optimization and adds no debugger imports. Reset with `tracing(0)` before compiling a different target.

`tracing(1)` enables `debug.step`, `debug.value` and `debug.trap`. `tracing(2)` adds `debug.frame` for resumable recordings. Use target 3 or 4. Both modes disable optional optimization. Calling `tracing` again clears the file table. If you have multiple files, copy each UTF-8 file name into the output buffer and call `traceUnit(nameBytes, startByte)` for each file in order. The first start is zero. Starts are byte positions in the combined source. With no file registrations the source name is `<source>`.

| Callback | Contract |
| --- | --- |
| `step(site: i32) -> i32` | Return 0 to continue, or 1 to request the live values at this statement. |
| `value(number: f64)` | Receive the next local in `manifest.debug.sites[site].visible` order. |
| `frame(site: i32)` | Finish a selected event and allow execution to resume. |
| `trap(site: i32, a: f64, b: f64)` | Report a paused statement or failed condition with its original operands. |

A non-recording breakpoint uses `trap` with code `V0000`. Faults `V3001` through `V3007` distinguish invalid indices, integer arithmetic, assertions, the work budget, collections, random ranges and decimal integers. `V3009` reports an integer result out of range in a checked build. The debugger receives each operand exactly once. If a trap callback returns, the module executes an unreachable instruction. This prevents an unchecked operation from proceeding.

Frame recordings and snapshots across generated collection or decimal helpers retain up to 32 live variables. Statement sites include file coordinates, current bindings and the original source excerpt, limited to 320 UTF-16 units. The table accepts up to 256 source units and 65,536 bytes of UTF-8 file names. Recording is a debugging aid. Apply execution and memory limits when hosting editable programs.

## Windows

Install LLVM-MinGW and put its `bin` folder on `PATH`. Open a Windows command prompt in the root of the source tree. The [build script](../build-windows.cmd) starts from the same C seed as the POSIX build. A [C11 comparison tool](boot/compare.c) checks both rebuilt outputs byte for byte.

```bat
build-windows.cmd
build\veyra.exe check examples\hello.vey
for %I in (clang.exe) do set "VEYRA_CC=%~$PATH:I"
build\veyra.exe run examples\hello.vey main 10 --cc "%VEYRA_CC%"
build\veyra.exe build examples\hello.vey --native --debug --cc "%VEYRA_CC%" -o build\hello.exe
build\veyra.exe build examples\hello.vey --lib --cc "%VEYRA_CC%" -o totals.a
```

The `run` command prints `385`. The library build writes `totals.a` and `totals.h`. The `for` command resolves the full compiler path. Use `%%I` and `%%~$PATH:I` in a batch file.

After installation the Windows host writes Wasm, C or JSON directly. Pass a full compiler path with `--cc` for native executables, `run`, native tests and static libraries. For an archive, the driver looks for `llvm-ar.exe` or `ar.exe` beside the compiler. To choose another archiver, pass its full path with `--ar`. The driver recognizes `zig.exe` and uses its `cc` and `ar` subcommands.

The Windows driver uses UTF-16 paths and UTF-8 program text. Cross-compilation and tests under Wine cover a subset of hardware and toolchains. See [the Windows verification harness](../tests/host/windows.py) for the exact commands.

## Unicode and workspace limits

Identifiers start with an underscore or a Unicode letter. Subsequent characters may also be numbers or combining marks. Spellings are compared as UTF-8 without normalization. Text literals accept JSON escapes, including surrogate pairs. The scanner rejects malformed UTF-8 before parsing.

The identifier table derives from [UnicodeData.txt for Unicode 17.0](https://www.unicode.org/Public/17.0.0/ucd/UnicodeData.txt). The [Unicode license](UNICODE-LICENSE.txt) ships with the compiler. The packed table is part of [unicode.vey](engine/unicode.vey), so building requires no download. To check a local copy of the data file, run the following in a checkout.

```sh
cc -std=c11 -O2 tests/host/unicode.c -o build/check-unicode
./build/check-unicode UnicodeData.txt compiler/engine/unicode.vey
```

| Resource | Bound |
| --- | ---: |
| Input including separators and generated helpers | 2 MiB |
| Output including optional metadata and header | 8 MiB |
| Tokens including final marker | 393,214 or fewer |
| Functions plus test bodies and generated helpers | 8,192 |
| Parameters per source function | 128 |
| Parameter slots across the file | 32,768 |
| Live bindings | 32,767 |
| Array columns | 8,192 |
| Enums, their cases and distinct payloads | 1,024, 4,096 and 8,192 |
| Arms in one match | 96 |
| Expression nodes per statement | 8,191 |
| Parser and expression depth | 96 |
| Storage in a compiled program | 256 MiB by default |
| Decimal integers | 1,024 variables of up to 65,536 decimal digits each |
| Charts | 32 distinct titles of up to 100 UTF-16 units each |
| Release fault records | 65,536 per Wasm module with metadata |

Large metadata records use the free end of the output arena. The compiler reserves a small gap for fixed compiler literals. A build can reach a workspace limit before the final file reaches 8 MiB. On `V8002`, reduce the program or omit optional metadata. This diagnostic is independent of the program's `--max-bytes` setting.

## Reading an optimization decision

In Wasm, `loop-invariant-float` identifies an inner loop whose repeated operations were moved before the loop. Eligible expressions use unchanged float locals, or an unchanged signed int converted to a float with a constant offset. A write on any path, including after the last read or before a continue, disqualifies an input. Loads and calls stay in their original positions. The [control-flow tests](../tests/host/invariants.py) compare the results and memory after both successful calls and traps.

Run `build/veyra inspect tests/host/optimizer/grids.vey --native` and look at the `optimizations` array. The compiler records a decision for each eligible loop family in a function. The following cases come from [these complete programs](../tests/host/optimizer/grids.vey).

| Decision | Why the compiler can group work | What can prevent it |
| --- | --- | --- |
| `native-affine-neighbours` | Each read is in bounds. Advancing one column advances every address by one element. Overlapping tail lanes carry zero weight. | Changing a source row during the scan can invalidate the next read. |
| `native-conditional-write` | The first store and its conditional correction belong to the same cell. The compiler combines them before one write. | Reading an earlier cell may observe the first store. |
| `native-modular-prefix` | Dropping high bits under a mask of the form `2^k − 1` preserves every lower bit of a later addition. | A mask with holes, another assignment to the running value or an unrelated recurrence needs a different proof. |
| `native-pivot-update` | Whole rows are equal or disjoint. A runtime check determines whether the pivot remains unchanged at its own position. | If the pivot would change, the original ordered loop runs. |

These transformations preserve 32-bit wrapping. The native backend emits a checked scalar path for unsupported toolchains and incomplete groups. Execution metering keeps its original charge order. The [grid checker](../tests/host/grid.py) compares error codes, answers, two live globals and every byte of both arrays over 512 inputs per function. It also checks rejected cases and tails.

### Descending integer updates

`native-reverse-groups` identifies a checked C11 prefix for targets with AVX2 enabled. Other targets retain the ordinary native lowering, including any established alignment step. For example, each update of a delay line reads an earlier sample.

```veyra
buffer samples: int[96]

pub fn echo(delay: int) -> int {
    var p = samples.len - 1
    while p >= delay {
        samples[p] += samples[p - delay]
        p -= 1
    }
    return p
}
```

Start at the last element. For a nonnegative delay, neither the current element nor an earlier one has yet been replaced. The compiler can read an entire group, calculate new values with the original 32-bit wrapping rules, then commit that group once. Groups move towards the beginning of the array. Even a delay shorter than the group is safe. With AVX-512F enabled, a full group contains 64 results. An additional 16-result group handles shorter spans. Targets with AVX2 alone keep the 16-result group. The largest temporary holds 256 bytes.

The pass checks the direction, fixed integer storage, pure operations, single write and step of one. Entry guards check all endpoints and dynamic distances. If a guard fails, the original checked loop still executes, including any writes before a trap. After a successful guard, the prefix also finishes the remaining rows in descending order. These rows use the same endpoint proof as the groups. On a target without AVX2, the preprocessor removes this prefix. Calls, a read of a future result, a writable view, a second store, branches, tracing and execution budgets retain the ordinary path. The marker reports a guarded plan. An individual invocation can take the scalar path, and the C toolchain decides which machine instructions to use.

[The reverse-loop tests](../tests/host/optimizer/reverse.vey) include both eligible and ordered-only cases. Compare all stored bytes and the cursor after partial completion with `python3 -B tests/host/reverse.py --build-dir build --widths`.

### Runtime digit tables

A small lookup table can assign two separate costs to the digits of a packed sample. Here each sample stores two 4-bit channels.

```veyra
buffer samples: int[512]
buffer cost: int[16]

pub fn bill(initial: int) -> int {
    var total = initial
    var word = 0
    for i in 0..samples.len {
        word = samples[i]
        total += cost[word & 15] + cost[word >>> 4]
    }
    return total
}
```

The native inspector reports `native-table-digits` for an eligible loop. The compiler checks a fixed input range of at least 96 entries, two local assignments, matching 1- to 4-bit digit widths and one unmodified table. An input may come from one column or a wrapping sum, difference or bitwise combination of two columns. The implementation always reads the current table contents. On little-endian AArch64 with NEON or an x86 target with the required SSSE3 builtins, it can look up 16 samples together.

Before narrowing, all required table entries must be between 0 and 127 and every combined key in a group must fit in two digits. A failed check starts the original ordered code at the first unprocessed sample. A key outside this compact range can still be valid for a larger table. The original upper index check decides whether it traps. A final scalar suffix publishes the full outgoing key. Partial writes, wrapping and trap order are preserved. Other toolchains use the ordinary loop.

Run `python3 -B tests/host/table_digits.py --build-dir build` for [independent tables and invalidation cases](../tests/host/table-digits.vey). The test checks return values, input storage, global state, error messages and execution budgets.

### Checks and branches in a finished function

Most plans above recognize a loop while it is being read. A last WebAssembly step sees each function once it is complete, so it also serves loops that no plan matched. Here the guard on `j` protects both accesses, and the hole moves towards the start.

```veyra
buffer cells: int[96]

pub fn sort() {
    for i in 1..cells.len {
        let v = cells[i]
        var j = i - 1
        while j >= 0 && cells[j] > v {
            cells[j + 1] = cells[j]
            j -= 1
        }
        cells[j + 1] = v
    }
}
```

| Decision | What changes | Why the result is the same |
| --- | --- | --- |
| `split-conditions` | A failed operand of `&&` or `\|\|` leaves the condition at once. No 0 or 1 is built only to be tested. | Operands keep their order. A right operand that could trap still runs only after its guard. |
| `branchless-choice` | A short arm of plain assignments becomes a selection. Two exits to one label or two limits of one value become a single test. | Only arithmetic that cannot fail runs early. A repeated read may join the test before it when that test has just read the same address with no write in between. |
| `foot-tested-loop` | The first test runs in front of the loop and a copy of it decides each repetition. | Both forms run the same tests and bodies in the same order. |
| `proved-bounds` | An index check disappears. | An interval analysis shows that the check cannot fail. |
| `shared-access-base` | `cells[j]` and `cells[j + 1]` use one address and two displacements. | The index is nonnegative and neither the sum nor the scaled address leaves the 32-bit range. |
| `lane-conversion` | `int(x)` of a floating value uses one lane of the vector conversion. The scalar form needs a branch and a second conversion on x86. | Both saturate and turn NaN into zero. |

Exits from a loop stay separate branches, because a loop repeats more often than it ends and its exits are easy to predict.

The [interval analysis](engine/valueranges.vey) gives every operand a value number, so a test also narrows the copies and simple sums made from it. A loop starts from an assumed interval for each local it assigns. Trials widen the assumption until every repetition fits, then try the narrower interval that the repetitions really produced. One last walk checks the entry and every repetition of each loop against the final assumptions. Only that walk may remove a check. An unknown instruction, a full table or an exhausted step allowance leaves the original function as it was. A call discards what is known about globals.

A selection costs the same on every input. It is faster than a branch that is hard to predict and slower than one that always goes the same way. Binary searches with random keys gain, and repeated searches for one key lose. The step runs neither with an execution budget nor with `--no-opt` or `--trace`. With `--scalar` it leaves loops tested at their head and uses no vector conversion. The C11 backend leaves these decisions to the C toolchain.

### Helpers, short loops and mixed lanes

The same step can work on several rows at once. It starts from finished instructions, so the names, the nesting and the split into statements do not matter. This loop mixes a helper, a conversion, integer hashing and a real sum:

```veyra
buffer level: real[4096]

fn grain(x: int) -> real {
    var h = x * 374761393
    h = (h ^ (h >>> 13)) * 1274126177
    return real(h & 65535) / 65536.0
}

pub fn fill() -> real {
    var sum = 0.0
    for i in 0..level.len {
        level[i] = grain(int(level[i]) + i)
        sum += level[i]
    }
    return sum
}
```

| Decision | What changes | Conditions |
| --- | --- | --- |
| `inlined-call` | [A small helper](engine/inline.vey) is copied into its caller, together with its checks and early returns. | The helper has no loop, does not call itself and has at most 64 instructions inside a loop or 10 outside. A helper below its caller is compiled ahead of its turn. |
| `unroll` | [A loop of up to eight known steps](engine/copies.vey) inside another loop is written out. Each copy reads its step as a constant. | At most 480 instructions, or 900 for up to four steps when a comparison uses the step. `break` and `continue` keep their targets. |
| `mixed-lanes` | [Four rows run at once](engine/lanes.vey), with integers, reals, bytes, comparisons, selections and conversions in one body. | See below. |
| `carried-load` | A value stored for the next row stays in a local instead of being read back. | Every store in the loop lies a known distance from the load. |

A vector loop needs one index that rises by one, a straight body and addresses that follow the index row by row. A test in front of the loop covers what is not known earlier. It asks for at least four rows, for index checks that hold in every row and for written ranges that are apart from the others. If the test fails, the original loop runs from the first row, so a trap still happens at its own row with the same memory. Two accesses to one array are fine when the distance between them cannot change the order of a write inside a group of four.

Real sums, products and limits add their four lanes one after another, in the order of the scalar loop. The answer has the same bits as with `--no-opt`. Integer sums and bit folds collect lanes and join them at the end. An assignment in an arm of `if` becomes a selection, and a store in an arm writes back the rows that the arm does not reach. Such a loop computes both sides. A read that its own test has not allowed yet has to stay inside the memory of the module, and the selection discards its value.

These loops stay ordered: nested arms, a check inside an arm, a conditional assignment whose last match is needed after the loop, a division of integers, 64-bit reals, a lookup through another array, an inclusive range, a step other than one, a break and a value that depends on the previous row in any other way than a sum. The C11 backend leaves this work to the C toolchain, which sees the same loops. `--scalar` keeps calls and loops as they are written.

[The lane tests](../tests/host/optimizer/lanes.vey) cover each form next to a similar loop that has to stay ordered.

### A value from the preceding row

`i32x4-previous` marks a loop that reads what the preceding row assigned, such as `inside` when counting words or `old` in a sum of differences. The [plan](engine/previous.vey) shifts the new values by one lane and takes the first one from the preceding group. The local needs exactly one unconditional assignment per row, after its readers. The assigned value may not depend on any carried local or read the column that the loop writes. Integers, booleans and comparisons qualify. An accumulator, a conditional update or a value from two rows back keeps the ordered loop.

`i32x4-columns` extends the plan for products of floating rows and columns to integers, in WebAssembly and in C11. Each lane holds the sum for one column of the result, so the right operand is read along its rows. Integer sums wrap, which makes their order irrelevant. All ranges must be fixed and in bounds, and the result has to live in a third column.

[The body tests](../tests/host/optimizer/shortcuts.vey) and [the carried values](../tests/host/optimizer/previous.vey) include loops that must fail at an exact row. The [optimizer check](../tests/host/optimizer.py) compares the answer, the trap, all globals and all memory at three levels and five budgets.

## Independent checks

Run `make audit` for the portable host suites, or `make audit PYTHON=/path/to/python` to select an environment with Wasmtime. With a C compiler and runtime that support AddressSanitizer and UndefinedBehaviorSanitizer, use `make sanitize-grids` for additional memory checks.

The source checkout includes extra checks for maintainers. The diagnostic check uses the Python standard library to run the native driver and a compiled program. It checks Unicode locations, suggestions, source limits and runtime faults. The lesson check links all ten tutorial projects and one deliberately incorrect ticket edit under distinct C prefixes. It uses two preceding units per build, compares 33 answers from 22 independent states and checks the lamp kernel's last partial row. The library check uses Python, C11 and C++17. The Wasm checks additionally use the Python `wasmtime` package. GPU device execution requires a WebGPU browser.

```sh
python3 -B tests/host/diagnostics.py --build-dir build
python3 -B tests/host/library.py --build-dir build
python3 -B tests/host/ten.py --build-dir build
python3 -B tests/host/kernel.py --build-dir build
python3 -B tests/host/debug.py --build-dir build
python3 -B tests/host/locations.py --build-dir build
python3 -B tests/host/workspace.py --build-dir build
python3 -B tests/host/grid.py --build-dir build
python3 -B tests/host/flow.py --build-dir build
python3 -B tests/host/optimizer.py --build-dir build --native
python3 -B tests/host/windows.py --build-dir build --zig zig --cpu aarch64
```

The last command builds a Windows test directory. Running `sh verify.sh /path/to/wine` in that directory checks the standalone host. Run `sh clang.sh /path/to/wine 'Z:\path\to\clang.exe' 'Z:\path\to\llvm-ar.exe'` to exercise a Windows C toolchain. See [debug.py](../tests/host/debug.py) for the corresponding Linux cross-build and the [numerical test corpus](../tests/atlas/) for the cross-target checks.
