# Evaluate a language before adopting it

Start with the constraints of one product. A browser game, a data pipeline and a payment service give different weights to asset loading, data layout and recovery from failure. The table below describes the 0.1 implementation. A host feature requires JavaScript, an operating system library or another runtime.

## Engineering checklist

| Area | Available in this release | Boundary to test |
| --- | --- | --- |
| Types and inference | Monomorphic functions, local inference, numeric conversions, bool and checked tensor shapes | No generic user-defined types, traits, unions or nullable references |
| Names and scope | Unicode identifiers, nested lexical scopes, immutable and mutable locals | Source units share a namespace. No module-level privacy beyond non-exported functions |
| Data layout | Fixed arrays, bounded lists, circular buffers, UTF-8 text, columns and bit sets | Unbounded containers and object graphs live in the host |
| Ownership and lifetime | Per-instance state, views and explicit native lifetime | No borrow checker. A host can retain or mutate a view |
| Numeric semantics | Wrapping 32-bit integers, f32 and f64, explicit casts, strict expression order | Transcendental functions and GPU rounding can differ |
| Safety | Logical bounds checks, static checks for literal indices, memory ceilings and optional metering | Host imports, C pointers, compilation resources and recursion need separate controls |
| Error handling | Diagnostics with locations, assertions, traps and native status codes | No typed exception system or general result type |
| Control flow | Ranges, masks, match, guards, pipelines, named parameters and parallel assignment | No closures or first-class functions |
| Algorithms and libraries | Tensor operations, dense training, voxel operations, packets, ten packaged kernels | No general filesystem or string library |
| Parallel work | Independent rows, explicit GPU compute, Web Workers in hosts | No language-level scheduler, threads, async functions or shared-memory protocol |
| Interoperability | JavaScript views, C headers, Node loader, TypeScript declarations, Vite and esbuild integration | Native ABI and binary formats may change during preview |
| Testability | Embedded checks, seeded integer samples, statement coverage and replay | No automatic shrinking of failing inputs or branch coverage |
| Editing | Formatting, syntax colours, file-local LSP diagnostics, outline, completion and definition lookup | No automated rename or cross-file semantic navigation |
| Debugging | CLI and browser step replay, locals, source positions and bounded history | No native source-level debugger adapter |
| Release engineering | CLI, npm packages, reproducible benchmark inputs, separate website | No package manager intrinsic to Veyra or long-term compatibility policy |
| Performance | Raw measurements, checked results, independent baselines, SIMD and shader output | No universal speed claim or guaranteed deadline on a specific device |
| Documentation | Executable examples, memory accounting, case studies and source links | A preview guide is not a formal standard |
| Licence | MITNC-1.0, with its exclusion and redistribution conditions | Read the [actual licence](https://github.com/veyra-lang/veyra/blob/main/LICENSE) before using or distributing the work |

## What other ecosystems make easy to ask

The following sources informed the checklist. They are a sample of established language designs. No single survey can cover every language, compiler, runtime and library.

| Reference | Question to bring to a Veyra review |
| --- | --- |
| [Rust ownership](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) and [recoverable errors](https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html) | Which code owns a buffer and how does the caller recover from a failed operation? |
| [Cargo tests](https://doc.rust-lang.org/cargo/guide/tests.html) | Can a new contributor reproduce the tests with one command? |
| [C11 draft](https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf) and [C++ Core Guidelines](https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines) | Where are the numeric, ABI and resource lifetime assumptions? |
| [TypeScript narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html) and [generics](https://www.typescriptlang.org/docs/handbook/2/generics.html) | Which mistakes can the type system reject without a runtime branch? |
| [Go modules](https://go.dev/doc/modules/managing-dependencies) and [Effective Go](https://go.dev/doc/effective_go) | How do dependency versions, formatting and team conventions travel between projects? |
| [Python typing](https://docs.python.org/3/library/typing.html) | How do callers know the accepted shapes and input types at a dynamic boundary? |
| [Zig reference](https://ziglang.org/documentation/master/) | What can be resolved before runtime and who supplies the allocator? |
| [Kotlin null safety](https://kotlinlang.org/docs/null-safety.html) | How is an absent value represented? A sentinel like −1 needs a documented contract. |
| [Swift concurrency](https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/), [Java virtual threads](https://docs.oracle.com/en/java/javase/25/core/virtual-threads.html) and [Dart async](https://dart.dev/language/async) | Where does work suspend, who cancels it and how does a caller avoid blocking the UI? |
| [Julia performance tips](https://docs.julialang.org/en/v1/manual/performance-tips/) | Which allocations and memory access patterns dominate the hot path? |
| [C# LINQ](https://learn.microsoft.com/en-us/dotnet/csharp/programming-guide/concepts/linq/) | What work does a compact query actually perform? |
| [OCaml variants](https://dev.realworldocaml.org/variants.html) and [Haskell type classes](https://www.haskell.org/onlinereport/haskell2010/haskellch6.html) | Can a public API encode all valid cases without undocumented numeric tags? |
| [Lua memory management](https://www.lua.org/manual/5.4/manual.html#2.5) and [AssemblyScript concepts](https://www.assemblyscript.org/concepts.html) | What runtime ships with an embedded program? |
| [Clojure data structures](https://clojure.org/reference/data_structures) and [Elixir processes](https://hexdocs.pm/elixir/processes.html) | Can updates be isolated and replayed without copying unbounded state? |
| [WebAssembly execution](https://webassembly.github.io/spec/core/exec/index.html) and [WebGPU](https://www.w3.org/TR/webgpu/) | What is guaranteed by the target, and what must the compiler or host enforce? |

## A practical adoption test

Take one representative operation that already has a trusted result. Include the largest permitted input, an empty input, an invalid request and the first call after page load. Compare:

1. Time until the correct output is visible, including any copies and device synchronisation.
2. Peak and retained memory, including arrays, snapshots and host objects.
3. Bundle bytes and the effect on first use.
4. Debugging time when a teammate changes one assumption.
5. The smallest fallback that keeps the product usable if an optional backend fails.

Use the incumbent implementation when the measured gains do not justify another compiler, binary format or integration boundary. A Veyra module can be removed independently if its host-facing tests are precise.
