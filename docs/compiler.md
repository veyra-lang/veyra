# How Veyra reads a program

Try following this function from source text to a running program.

```veyra
pub fn score(hp: int, armor: int) -> int {
    return hp + armor * 2
}

test "armor counts twice" {
    assert score(7, 3) == 13
}
```

Save the listing as `score.vey` and run `./build/veyra test score.vey`. The compiler source is in [compiler/engine](../compiler/engine/). The [driver](../compiler/driver.c) reads your files, sets options and calls `vx_compile`. The browser calls the same entry in a WebAssembly build.

## Read the expression

1. [Scan](../compiler/engine/scan.vey). `scanFrom` reads the UTF-8 bytes and finds six tokens in the return statement. They are `return`, `hp`, `+`, `armor`, `*` and `2`. A token records its kind and its byte range. Identifiers also get a lookup hash. Comments are skipped, with line breaks retained for the return rule.
2. [Collect declarations](../compiler/engine/declarations.vey). `signature` remembers that `score` takes two integers and returns an integer. `skipBody` saves the body range. This allows functions to call others declared later in the file.
3. [Read the body](../compiler/engine/statements.vey). `functionBody` binds the two parameters. `statement` recognizes `return` and asks for an integer expression. [Name lookup](../compiler/engine/symbols.vey) checks the source spelling, so a hash collision cannot turn one identifier into another.
4. [Group the operators](../compiler/engine/expressions.vey). `expression` reads an operand and then consumes operators by binding strength. The rank for `*` is 11, above the 10 for `+`. The result is `hp + (armor * 2)`. Parentheses in `(hp + armor) * 2` instead make the answer 20.
5. [Check the result](../compiler/engine/types.vey). `validate` rejects a type mismatch and records the result type on the expression. [Instruction generation](../compiler/engine/lower.vey) uses the checked tree. A native call cannot quietly change the order of effects in a source expression.

6. [Finish the function](../compiler/engine/polish.vey). An optimized WebAssembly build decodes the completed body once more. It copies small helpers into their callers, removes index checks that cannot fail, simplifies branches and runs four rows of a straight loop at once. [The decisions and their conditions](../compiler/README.md#checks-and-branches-in-a-finished-function) appear in `veyra inspect`.

The compiler uses recursive descent for statements and precedence climbing for expressions. The [expression storage](../compiler/engine/expressions.vey) is reused across statements. Most of the program does not need to be held as one object tree. The entire token list is retained during a build. See [the main pass order](../compiler/engine/main.vey) and [the actual capacities](../compiler/engine/arena.vey).

A short token stores its byte count and the preceding line break together. Long tokens use [a separate position table](../compiler/engine/arena.vey). [The source locator](../compiler/engine/librarysites.vey) fills checkpoints as needed. [Compare the design and measure the resulting game](architecture.md).

## Where the compiler itself comes from

A first checkout needs a C11 toolchain, Make and the system math library.

```text
compiler/boot/seed.c + stage.c    -- system C compiler --> seed
compiler/engine/*.vey + library  -- prepare ----------> compiler.vey
compiler.vey                     -- seed -------------> stage1.c
stage1.c + stage.c               -- system C compiler --> stage1
compiler.vey                     -- stage1 -----------> veyra.c and veyra.wasm
veyra.c + driver.c               -- system C compiler --> veyra
compiler.vey                     -- veyra ------------> rebuilt.c and rebuilt.wasm
```

The [seed](../compiler/boot/README.md) is a saved translation of an earlier compiler. That version already knows how to read a scanner written in Veyra. The [source assembler](../compiler/boot/prepare.c) includes `scan.vey` as the third module in the [ordered list](../compiler/engine/order). It joins files and embeds library text. The seed then parses the combined source.

Run [`make verify`](../Makefile) to compare the last two pairs of C and WebAssembly outputs byte for byte. The check concerns those generated files. It does not assert identical executable metadata across operating systems.

### Why there are so many names in seed.c

The generated C file is for the system compiler. Make changes to the Veyra source. The generated names follow the compiler’s numbering.

| Prefix | Example | What it holds | Runtime cost |
| --- | --- | --- | --- |
| `a` | `a0` | An array of source bytes or one column of a field | The array reserves storage. The operating system may load pages as they are touched. |
| `g` | `g0` | Mutable state such as the first error code | Storage in the compiler instance |
| `f` | `f0` | An internal function | The C optimizer can inline or discard it. |
| `v` | `v0` | A parameter, a local or a temporary result | The C optimizer can merge values, keep them in registers or use stack space. |

The buffers belong to the compiler. A standalone game built ahead of time includes the game’s buffers. An application that also compiles user code, such as a playground, must separately budget for its compiler instance.

To inspect your own expression, use the commands below. Look for `vx_score` in `build/score.s`. Exact instructions depend on the target and toolchain.

```sh
./build/veyra build score.vey --module-c -o build/score.c
cc -std=c11 -O2 -ffp-contract=off -S build/score.c -o build/score.s
./build/veyra build score.vey --strip -o build/score.wasm
```

### Reusing the preceding store

In a range such as `for i in 1..n { path[i] = min(path[i-1]+1, cost[i]) }`, the value stored on one iteration supplies the next read. The scalar C and Wasm emitters can keep that value in a local even when `n` is unknown. Every destination is still checked as needed and written in order. A byte store keeps only its low eight bits.

The proof compares resolved columns and induction slots. It handles constant strides in either direction and a common local offset. If the first subscript might fail, the original read stays inside its expression until a store succeeds. Empty ranges and skipped conditional arms cannot introduce a new trap.

This scalar path requires a single store to fixed storage. Calls, mutable views and additional statements can change what the next iteration reads. The compiler declines this path when it cannot rule those effects out. Other loop plans have their own checks. Use `veyra inspect` and `veyra inspect --native` to look for `forward-stores`. The [differential checks](../tests/host/forwarding.py) compare both targets with optimizations disabled, including memory after a fault.

### Checked vector loops

The Wasm emitter can group four integer rows when their reads and writes are independent within that group. A known stride of one allows a whole span to share a pointer. For a clipped window it executes the first and last cells as scalar operations. A test on the outer induction variable can also keep a special first row on the original path. A dependence on a write one, two or three cells earlier rules out the four-lane plan. A distance of four is safe because each group commits before the next starts.

For checked arithmetic a local bound must come from an immutable operand or a proved counter. A local counter may have one additive update site. The compiler bounds all its possible values by multiplying the maximum trip counts of enclosing loops and the largest change per iteration, including either sign. An unknown trip count or an ambiguous second write keeps the check.

The [checked emitter](../compiler/engine/checkedloops.vey) also accepts private computations ending in a store, a min/max reduction or a bounded counter update. It checks sums, differences, negation and absolute values across four lanes. A proved bound can replace several checks of monotone additions with one test of the initial value. If any operation could overflow, it discards the pending group and runs the original scalar body from that index. A running prefix retains its incoming carry. The first actual failure still reports the original operands and source location, and preceding stores are visible. If any remaining check lacks a matching vector instruction, the compiler retains the scalar body. Tracing and execution budgets keep their original execution order.

The [integer tests](../tests/host/checked.py) exercise each fault position, untaken branches, private values, competing writes and partial stores. The [window examples](../tests/host/optimizer/row-stores.vey) also check boundaries, unaligned starts, and loads from an adjacent row.

### Widened integer sums

A [separate Wasm plan](../compiler/engine/wordfolds.vey) recognizes a single addition to an `i64` or `u64` local. Each term is an integer widened from `int`, or a product of two such values. Two pairs of 64-bit lanes retain both halves of each product. The plan only reads fixed, bounded arrays and pure values. It leaves a short suffix on the original scalar path.

In checked mode the plan reserves headroom for the initial sum and every partial result. It checks a group's operand bounds before adding any lane. For unsigned computations, a negative `int` converts to a large unsigned value. An unproved conversion or a value outside the bound returns to scalar evaluation at the current group. [Exact Python arithmetic](../tests/host/words.py) checks the whole result, discarded partial products, deliberate wrap and fault locations. Inspect a module for `i64x2-reduction` to see whether the compiler applied this plan.

### Search across rows

When each row compares a score against the same candidate range, the [row search](../compiler/engine/ranking.vey) can keep the best index and score for several rows in parallel. Each lane still sees candidates in order. Strict comparisons select the first winning tie. Inclusive comparisons replace an earlier tie. If none wins, the initial score and index survive. An unordered floating comparison leaves the previous result intact.

The plan requires bounded reads, private temporaries and one or two disjoint output columns. A shared write, an unproved offset, a call with observable effects or an extra branch leaves the scalar implementation in place. Look for `ranked-rows` in the manifest. The [independent tie oracle](../tests/host/ranking.py) checks both index and score, including a partial final group.

### Skip inactive bytes

A [byte scan](../compiler/engine/bytescan.vey) can bypass sixteen iterations of a classifier if none of the bytes match a branch and any pending local flag is inactive. For example, a quote parser must still consume the byte following an escape at the end of the previous block. A classifier with an unconditional `else`, observable work before the test, or an unproved load keeps its original loop. A block with possible matches also takes the original path. The [scanner tests](../tests/host/byte_scan.py) cover dense data, early returns, escapes, writes to upcoming input and traps. The manifest label is `byte-scan`.

The [native emitter](../compiler/engine/wordnative.vey) can also accumulate a checked result in a private temporary. It verifies the operand bounds and initial headroom before committing. A failed guard keeps the original accumulator and runs the scalar loop. It cannot perform a visible write or call during this tentative pass. On both targets, multiplying two signed 32-bit values after widening to 64 bits fits by construction. The same reasoning does not apply to the signed product of two unsigned 32-bit values.

### Shared grid checks

A grid that computes one output from several neighbouring values can [check an input plane](../compiler/engine/checkedplanes.vey) once before its outer range. The decision requires immutable input storage, bounded dimensions and exactly one inner loop per row. A value beyond the guard threshold restores the original group checks. The [grid controls](../tests/host/stride_native.py) include writes to the input between rows, a shared input and output, and a second pass after mutation.

### Native list ranges

The [range planner](../compiler/engine/listranges.vey) records every access to a single integer list. It checks the live length once for indexed reads and writes, or the remaining capacity for appends. A cursor may stay still on a skipped row. Every possible increment counts toward the bound, including increments on mutually exclusive branches. Insufficient space, a change of stride or a call that might change the list can require the original loop. A failed append still leaves earlier items in place. A loop that discards the last items down to a valid length can change the length directly. Discarding items preserves their storage.

For example, four appends inside a single range can describe a stream of groups with different increments.

```veyra
list pixels: int[] limit 65536

pub fn add(n: int, start: int) -> bool {
    if n < 0 || n > (pixels.limit - pixels.len) / 4 { return false }
    if !pixels.reserve(pixels.len + n * 4) { return false }
    for i in 0..n {
        let k = start + i
        pixels.push(k)
        pixels.push((k *% 17 +% 3) & 255)
        pixels.push((k *% 23) & 255)
        pixels.push(255)
    }
    return true
}
```

The [four-lane emitter](../compiler/engine/listvectors.vey) advances the linear terms in registers and applies the masks to the current values. In a checked build the fast path first establishes that every `start + i` fits. Other expressions retain their scalar checks. The code generated for a target without the required vector support keeps a portable path.

A [checked range](../compiler/engine/listproofs.vey) may scan complete rows for bounded inputs. The proof requires all reads to precede the writes in a row. Every store must land in that row or an earlier one. The compiler propagates absolute bounds through intermediate values, including conditional updates, and keeps division checks. A failed guard runs the original loop before making any changes. The [comparison test](../tests/host/list_ranges.py) covers overflow, capacity, forward overlap, repeated reads and negative truncation targets. Look for `native-list-range` in the native library manifest.

Native library recovery jumps handle synchronous language errors. On Darwin the generated C uses the paired `_setjmp` and `_longjmp` entry points. Veyra leaves the signal mask alone. Compile with `-DVY_SAVE_SIGNAL_MASK` to use the regular C pair there.

### Compact Wasm and short actions

[Wasm signatures](../compiler/engine/wasm.vey) can share a type index after records, hidden arguments and results have been flattened. The encoder checks every byte of a candidate before reuse. Import and function indices stay fixed. The [section tests](../tests/host/compact.py) include 130 definitions with two distinct signatures and several compiler configurations on one instance.

A [small function](../compiler/engine/inline.vey) can leave the fields of its direct return on the stack in declaration order. Early record returns keep their calls. The [loop copier](../compiler/engine/copies.vey) may expand a short top-level loop with floating arithmetic or a specialized action. Cold integer loops keep their branches. Only unreachable private copies can [lose their old bodies](../compiler/engine/residual.vey).

A [cached cell](../compiler/engine/registers.vey) has a constant, aligned address in an allocated column. Stores still reach memory immediately. A call or a write that could overlap refreshes cached values. State variables keep their host-visible stores even when the next read uses a local. The [action tests](../tests/host/actions.py) check memory, signed zero, global state, branch exits and traps.

### Bounded execution

Level 3 keeps each [budget charge](../compiler/engine/meter.vey) and its optional fault site together through scalar Wasm optimization. Copying a function also copies its entry charge. A loop still pays for each entered iteration. An unknown charge sequence, including variable-size fill and scratch initialization, keeps the original body. Tracing stays on the reference path. [Metered controls](../tests/host/metered.py) check exhaustion, arithmetic and bounds failures, visible writes and source locations across budgets.

For a [checked bit walk](../compiler/engine/checkedwalk.vey), an increasing positive cursor can at most double on each update. A checked store that could overflow resumes the original loop at that cell. For a descending query the compiler accumulates in 64 bits with a bias of 2³¹. Any nonzero upper half at any step requires a scalar replay. A later subtraction cannot cancel a previous failure. [Cross-target controls](../tests/host/stride_native.py) cover intermediate overflow, short walks and partial writes.

On AArch64 with Clang 14 or later, a [guarded pair of divisions](../compiler/engine/divisions.vey) may use a scoped floating-point directive. This keeps division inside the branch in short scalar neighbor loops with two dependent accumulators. General array reductions remain eligible for automatic vectorization. No reciprocal approximation or fast-math flag is introduced.

## Design choices

| Question | Current decision | Cost to check | How to check it |
| --- | --- | --- | --- |
| How can a function call a later one? | Record signatures and token ranges first | Braced functions must be traversed to find their end | Time the declarations phase on many small functions and large bodies. |
| How much space does parsing use? | Reuse indexed arrays for the compiler’s tokens and expressions | A small source still needs an instance. A very large one can exceed a limit. | Inspect the [workspace regression tests](../tests/host/workspace.py) and the memory of the compiler separately from the result. |
| How can a helper read part of a track? | Pass a typed buffer parameter and a half-open interval. | Indexing checks the current length. A reader sees later writes through the original name. | Try the [two tracks](../examples/buffer-parameters.vey) and [boundary tests](../tests/host/buffer_parameters.py). |
| What does a local array cost? | Determine its lifetime from its scope. Reuse disjoint call storage. | Initialization costs work on every entry. Recursive owners and shared parallel access are restricted. | Inspect [the arena example](../examples/scratch.vey) and run [the local array tests](../tests/local-buffers.vey). |
| How fast is a browser edit? | Emit Wasm bytes directly. Keep the compiler alive in the worker. | Module validation, host data transfer and drawing still cost time. | Measure opening a fresh session separately from edits in the running session. |
| How fast is a native build? | Generate C11 and reuse the platform toolchain. | A cold build must run an external compiler and linker. | Time the entire build and C generation independently. Repeat with and without a populated object cache. |
| What does the editor parse? | The compiler supplies build diagnostics. [Labs](https://github.com/veyra-lang/labs) maintains an additional syntax index for formatting, jumps and hints. | Two implementations can disagree on partial input. | Test valid, incomplete and malformed programs, including Unicode ranges and comments. |

## Measure stages

On a POSIX host with Python 3.10 or later and a C11 compiler, run these commands from the repository root.

```sh
make verify
python3 tests/host/stages.py --output build/phases.json
python3 tests/host/stages.py --emit-c --source examples/targets.vey --output build/native-emission.json
```

The [profiler](../tests/host/stages.py) creates a disposable compiler with five timestamp calls and separately builds an uninstrumented control. The [timer](../tests/host/stages.c) checks the output of **every** invocation against the normal compiler. The timer excludes input copying, process startup, file access, and checking the output. Each process runs two warm-up batches and records every timed batch. Results report medians, in microseconds on the terminal and nanoseconds in JSON.

`scan` is the first pass through the supplied bytes. `declarations` includes any work to expand language features such as worlds and networks. `plan` covers memory planning, trial checks and other preparation. `bodies` combines expression parsing, type checking, optimization and emission. It is not a measurement of parsing alone. The total measured by the ordinary compiler is authoritative for this in-process experiment. The instrumented timing has clock overhead, and phase medians need not sum to the median total.

Related implementations include [Go’s expression parser](https://go.dev/src/cmd/compile/internal/syntax/parser.go#L873), [Clang’s binary expression parser](https://clang.llvm.org/doxygen/ParseExpr_8cpp_source.html#l00316) and [Rust’s scanner and syntax tree](https://rustc-dev-guide.rust-lang.org/the-parser.html). Shared parsing techniques do not imply equal build times or equivalent language features.
