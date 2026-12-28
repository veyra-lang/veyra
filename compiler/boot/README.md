# Starting from C11

The checkout contains a previous Veyra compiler translated to C11 in [seed.c](seed.c). The seed is a generated starting point, with no external runtime. [stage.c](stage.c) supplies standard input and output. [prepare.c](prepare.c) joins the checked-in Veyra modules in [source order](../engine/order) and embeds the library.

Run `make verify` from the repository root. The seed emits a first compiler. That compiler emits both C and WebAssembly for its own implementation. The newly built command must reproduce both outputs byte for byte.

## Current seed

The C file comes from [a423bb5](https://github.com/veyra-lang/veyra/tree/a423bb52d11b0930a4b578fa03a9bd2036e44f40). That revision still builds with the previous seed. The new host asks the seed for its own input and output limits, so the very first stage can read compiler sources above one mebibyte.

To reproduce the change, check out that revision in a new directory, run `make verify` and compare the following SHA-256 digests.

| File in that build | SHA-256 |
| --- | --- |
| `compiler/boot/seed.c` | `7a0a9fcb99d580c48206848dbcd12a04fb51bf3b96ff7886f47735e949b69663` |
| `build/compiler.vey` | `609ee4ad2ca6ed83175f5293ca2a027c61e8ca9b4050490c6f2d6edcbeca38c2` |
| `build/veyra.c` (current seed) | `099d5d8baccdf905b0f5bc22a00470c4b5fcb1048153eb1af7ca41b90c44ff8f` |
| `build/veyra.wasm` | `287b7f628e2d2c146f5a2e30e61511dd2c77db986e96647f593fe454bba754b5` |

## Changing the starting point

A normal compiler change does not require updating the seed. Before using syntax that the old seed cannot read, build the last compatible compiler, run its tests and keep the old seed and the tested revision. Use the resulting `build/veyra.c` as the next seed, then rebuild from an empty directory with `make BUILD=build/next verify`. Compare both sets of outputs and review the provenance. Do not edit the generated C manually.

Reproducibility checks detect accidental drift. They do not by themselves establish the trustworthiness of a compiler or toolchain.
