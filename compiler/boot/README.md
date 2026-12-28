# Starting from C11

The checkout contains a previous Veyra compiler translated to C11 in [seed.c](seed.c). The seed is a generated starting point, with no external runtime. [stage.c](stage.c) supplies standard input and output. [prepare.c](prepare.c) joins the checked-in Veyra modules in [source order](../engine/order) and embeds the library.

Run `make verify` from the repository root. The seed emits a first compiler. That compiler emits both C and WebAssembly for its own implementation. The newly built command must reproduce both outputs byte for byte.

## Changing the starting point

A normal compiler change does not require updating the seed. Before using syntax that the old seed cannot read, build the last compatible compiler, run its tests and keep the old seed and the tested revision. Use the resulting `build/veyra.c` as the next seed, then rebuild from an empty directory with `make BUILD=build/next verify`. Compare both sets of outputs and review the provenance. Do not edit the generated C manually.

Reproducibility checks detect accidental drift. They do not by themselves establish the trustworthiness of a compiler or toolchain.
