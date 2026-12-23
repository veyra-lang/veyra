# Command reference

With a local installation, prefix each command below with `npx` or run it from an npm script. A checkout can substitute `node src/cli.mjs` for `veyra`.

| Command | Result |
| --- | --- |
| `veyra --version` | Compiler version |
| `veyra guide` | Compact language primer and independent examples |
| `veyra guide arrays --json` | One topic for an editor or coding assistant |
| `veyra fmt main.vey` | Print a formatted version without overwriting the original |
| `veyra fmt main.vey --check` | Exit with code 1 if the file needs formatting |
| `veyra fmt main.vey -o clean.vey` | Write a separate formatted file |
| `veyra check main.vey` | Parse, type check declarations and tests, then validate the Wasm module |
| `veyra test main.vey` | Run each embedded test in a fresh debug instance |
| `veyra test main.vey --coverage` | Count reached user statements across tests |
| `veyra test main.vey --both` | Repeat each passing test with release optimisations and no budget |
| `veyra inspect main.vey` | Show the manifest and optimisation choices |
| `veyra run main.vey score 5 true` | Call the exported function with numeric or boolean arguments |
| `veyra debug main.vey main --step 4` | Replay up to a source statement and show current values |
| `veyra build main.vey -o app.wasm` | Emit a WebAssembly binary |
| `veyra build main.vey --native -o app` | Compile an executable via a system C compiler |
| `veyra build main.vey --lib -o app.a` | Produce a static archive and `app.h` |
| `veyra build main.vey --c -o app.c` | Emit C11 source |
| `veyra-lsp` | Start the language server on standard input and output |

## Shared options

`--with earlier.vey` adds declarations before the main file. Repeat it in dependency order. These files share one namespace. There are no package imports inside a Veyra source file.

`--json` prints machine-readable results. A failed check exits with status 1 and writes a diagnostic to standard error. A failed embedded test includes its name and location in the test report. Use `-` for source on standard input. A build from standard input needs an explicit output file.

`--scalar` disables Veyra vectorisation. The native executable builder also disables the C compiler's loop and SLP vectorisation where supported.

`--max-bytes N` rejects a declared array layout larger than N. Use plain bytes, `512KiB` or `16MiB`. A value of zero permits scalar-only programs. The ceiling applies to logical storage and inter-array alignment. It excludes unused space in the last Wasm page, compiler memory, stacks and the host process. The default is 256 MiB.

`--budget N` meters calls and loops. N is a positive signed 32-bit integer. The budget counts abstract work, not wall-clock milliseconds. An unmetered program can run forever. The browser playground uses a separate timeout.

`--strip` removes name and Veyra metadata sections from a Wasm build. The host then needs its own layout information. A stripped binary cannot supply defaults to the generic runtime.

`--entry name` chooses the public function used by a native executable. `run` accepts the entry after the file path. `run` and `inspect` accept prebuilt trusted `.wasm` files too.

## Argument checking

With source or a Wasm manifest, `run` accepts decimal integers in the signed 32-bit range for `int` and `bool` parameters. The spellings `true` and `false` map to 1 and 0. Decimal fractions and scientific notation are available for `real` and `double`. Overflow and non-finite inputs are rejected. A stripped binary has no parameter types for this check, so the engine's own argument conversion applies. Calls through the JavaScript API follow WebAssembly conversion rules.

## Multiple source files

```veyra
// rates.vey
const TAX = 7
```

```veyra with=rates
// invoice.vey
pub fn main(amount: int = 300) -> int = amount + amount * TAX / 100
```

```sh
npx veyra run invoice.vey --with rates.vey
npx veyra build invoice.vey --with rates.vey --native -o invoice
./invoice 600
```

The first command prints `321` and the last prints `642`.

## Package commands

The [TypeScript integration](typescript.md) installs `tsv` and `veyra-tsc`. The [network package](network.md) installs `veyra-net`. Their release versions match the compiler version.

## Special numeric results

JSON has no number syntax for non-finite results. `run --json` returns the strings `"NaN"`, `"Infinity"` and `"-Infinity"` for them and `"-0"` for negative zero. A function without a return value produces `null`. Finite values other than negative zero remain numbers. The same encoding applies to numeric defaults in the module's JSON metadata. `readManifest` and `instantiate` decode the defaults before a call.
