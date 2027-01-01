# Veyra releases

Use the [release page](https://github.com/veyra-lang/veyra/releases) for published compilers. Source commits, test receipts, release assets and registry versions are independent. If a binary is unavailable for your platform, use [the source build](../compiler/README.md).

| Version | Source | Test records | Notes |
| --- | --- | --- | --- |
| [0.4.0](https://github.com/veyra-lang/veyra/releases/tag/v0.4.0) | [11636ed](https://github.com/veyra-lang/veyra/tree/11636ed125bb7983afefc65a0d78d0e632b2c74b) | [Six targets](native/0.4.0/verification.json) · [Timings](native/0.4.0/timings.json) | [Checked arithmetic, records, vectors and imports](0.4.0.md) |
| [0.3.0](https://github.com/veyra-lang/veyra/releases/tag/v0.3.0) | [93a43cc](https://github.com/veyra-lang/veyra/tree/93a43cc2e62a72fe5695eaddeadbbc0387e0c072) | [Six targets](native/0.3.0/verification.json) · [Timings](native/0.3.0/timings.json) | [Views, records, modules and replay](0.3.0.md) |
| 0.2.1 | [a95a6a6](https://github.com/veyra-lang/veyra/tree/a95a6a63c4b948f8551ff684a6666b68faf1f44c) | [Six targets](native/0.2.1/verification.json) · [timings](native/0.2.1/timings.json) | [Population count fix](0.2.1.md) |
| 0.2.0 | [a73450a](https://github.com/veyra-lang/veyra/tree/a73450a17450f9e143b6db9f9a0417e432e7f178) | [Six targets](native/0.2.0/verification.json) · [timings](native/0.2.0/timings.json) | [Changes and limits](0.2.0.md) |

The [0.4.0 binary index](native/0.4.0/binaries.json) records the executables from two independent builds. The [npm package index](native/0.4.0/packages.json) lists the platform archives and selector. The [download checksums](https://github.com/veyra-lang/veyra/releases/download/v0.4.0/SHA256SUMS) cover the public GitHub release files.

The [0.3.0 workflow](https://github.com/veyra-lang/veyra/actions/runs/52646894750) compared a million-tick courier replay and 100,000 numeric vectors on Windows, Linux and macOS. The complete recordings for each test had the same digest on all three systems. The [binary index](native/0.3.0/binaries.json) describes the six distributable commands. Two independent builds produced identical files for each target. The [package index](native/0.3.0/packages.json) identifies locally tested tarballs. Check the registry separately before selecting a package version.

The 0.2.1 checks built each executable twice. All six pairs matched byte for byte. The [binary index](native/0.2.1/binaries.json) and [package index](native/0.2.1/packages.json) identify what was tested. The latter records locally installed packages. Check the registry separately for public availability.

Run the [ARM64 example](../tests/population.vey) and [differential checks](../tests/host/population.py) after upgrading a program that counts set bits. The optimized example returns 24777.

## Upgrade a project

1. Save a copy of the project, compiler version, package lock and a recording or fixture with known outputs. Keep the prior executable in its own folder.
2. Select your operating system and CPU. Check the archive’s SHA-256 against the published list. Extract into a fresh folder. Verify the internal checksums and run `veyra --version` from that folder.
3. Recompile a small project first. Compare the output, public signatures, buffer offsets and storage types in `veyra inspect`. Run the same recording through the old and new builds and compare results on your target.
4. Regenerate host bindings when the interface changes. Keep the runtime and build dependencies from the same tested set. If a check fails, restore the previous compiler, lock file, bindings and saved project together. Report a [small reproduction](../CONTRIBUTING.md).

## Release policy

Veyra is in preview. An accepted language or ABI change can require migration in a minor release. A patch should preserve public contracts. Versions are immutable once published. Use a fresh version to replace faulty artifacts. A date alone is never a reason to release an unverified build.

Review queued changes each week. Prepare a candidate when a fix or capability is ready. Group compatible changes in a monthly minor when the upgrade path and target checks are complete. A correctness, data-loss or security issue can warrant an earlier patch. This is a maintainer procedure. The tools do not publish on a schedule.

## Reproduce a release

- Pin the source before building. Run `make verify` from a clean directory, then `make audit` and `make sanitize-grids` with the tools in the [compiler guide](../compiler/README.md). The bootstrap must reproduce its C and Wasm outputs byte for byte.
- Build the compiler twice with independent working directories. Audit the selected files, licenses, compiler revision, digest and target format. Use the [distribution tools](https://github.com/veyra-lang/labs/tree/main/tools/native-npm) from the matching Labs checkout. Record native, translated, virtualized and cross-compiled checks separately.
- Exercise fresh installation, offline reinstallation, update, rollback and deliberate corruption. Run a small game and boundary tests on each host. Compare answers and memory before timings. Record benchmark inputs and include regressions.
- Stage a draft at the exact compiler commit. Download and rehash every asset. Review target coverage and migration notes, then publish. Read the public tag and repeat the download checks. Review the registry separately. A failed publication leaves the preceding release available.
- On a bad release, keep the historical evidence, document affected configurations and direct users to the most recent verified build. Reproduce the fault in a regression test before publishing a corrected version.

The checksum file next to the executable verifies the extracted contents. The one in this repository under `native/VERSION` verifies the recorded metadata. The asset named `SHA256SUMS` on a release page verifies downloads. None is a publisher certificate.
