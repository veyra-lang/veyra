# Contributing to Veyra

A clearer example, an unexpected result or a small patch can all help. Read the [licence and exclusions](LICENSE). Submit only changes you have the right to contribute under those terms.

[Report a bug](https://github.com/veyra-lang/veyra/issues/new?template=bug.yml) · [Suggest an improvement](https://github.com/veyra-lang/veyra/issues/new?template=feature.yml) · [Report a security issue privately](SECURITY.md)

## Your first change

1. [Fork Veyra](https://github.com/veyra-lang/veyra/fork). Clone the fork, replacing `YOUR-USERNAME` with your GitHub name.

```sh
git clone https://github.com/YOUR-USERNAME/veyra.git
cd veyra
git switch -c clarify-example
make -j2 verify
./build/veyra run examples/hello.vey
```

2. You should see `385`, the sum of the first ten squares. Try `./build/veyra run examples/hello.vey 3`. It should print `14`. A good first change is to add an example to [the language guide](docs/language.md) and check that its expected answer is reproducible.
3. For a compiler fix, add a small failing example in [tests](tests/). Change the source in [compiler/engine](compiler/engine/) and run `make test`. A new source file must also appear in [the source order](compiler/engine/order). Test an invalid input or a boundary when relevant.
4. Commit the files you changed. For the guide example, run the following.

```sh
git diff
git add docs/language.md
git commit -m "Explain how the input changes the sum"
git push -u origin clarify-example
```

5. Choose **Compare & pull request** on your fork. Target `veyra-lang/veyra` and `main`. Include the behaviour before and after the change, how to check it, and any tests you could not run. Push follow-up commits to the same branch.

## Choosing the right file

| Area | Source |
| --- | --- |
| New syntax | [Scanner](compiler/engine/scan.vey), [declarations](compiler/engine/declarations.vey), [expressions](compiler/engine/expressions.vey), [statements](compiler/engine/statements.vey) |
| Types and diagnostics | [Types](compiler/engine/types.vey), [symbols](compiler/engine/symbols.vey), [messages](compiler/host/messages.h) |
| Optimization and code generation | [Optimizer](compiler/engine/optimizer.vey), [WebAssembly](compiler/engine/wasm.vey), [C11](compiler/engine/c.vey), [WGSL](compiler/engine/wgsl.vey) |
| Game and learning primitives | [Terrain](compiler/engine/terrain.vey), [networks](compiler/engine/networks.vey), [library](library/) |
| Native tools | [POSIX driver](compiler/driver.c), [Windows driver](compiler/win32.c), [runtime](compiler/runtime/) |
| Editor, demos, site, packages and comparisons | [Veyra Labs](https://github.com/veyra-lang/labs) |

For a performance claim, include the target, hardware, flags, exact input, correctness check and raw timings. Check scalar and optimized outputs on the same inputs, including a short final vector and invalid indices. Preserve valid slower results. [Further checks](tests/README.md) exercise both native code and WebAssembly.

Keep generated programs and build output outside commits. The [bootstrap seed](compiler/boot/) has its own update procedure.
