# Veyra library

## Optional modules

Pass [replay.vey](replay.vey) with `--with library/replay.vey` to opt into binary32 [replay math](../docs/replay.md). Its functions use arithmetic in Veyra and have no host math imports.

## Embedded operations

These files implement operations expanded by the compiler. The [source assembler](../compiler/boot/prepare.c) includes their text in the compiler, so a deployed program needs no library search path.

- [decimal.vey](decimal.vey) stores signed integers in groups of four decimal digits and checks bounds before committing a result.
- [world.vey](world.vey) handles material grids, ray selection and chunk meshes.
- [volume.vey](volume.vey) handles sampled densities and surface extraction.

The compiler supplies the storage dimensions and private names. To try the operations in a standalone program, run the [factorial](../examples/factorial.vey), [quarry](../examples/ten/quarry.vey) or [surface](../examples/arch.vey) example.
