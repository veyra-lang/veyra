# Rebuild the 120 cases

Run these commands at the root of the source tree or the extracted benchmark archive. The atlas uses Node.js built-ins, the local Veyra sources and the Python standard library. It does not import the project development dependencies.

```sh
python3 -B bench/atlas/verify.py
node bench/atlas/build.mjs
node bench/atlas/run.mjs
python3 -B bench/atlas/verify.py
```

The first command verifies the recorded data. The build regenerates the sources and fixtures, recompiles all implementations and writes executables to `.tmp/atlas`. The run command replaces `results/atlas.json`. Use `node bench/atlas/run.mjs --quick` after building to exercise all drivers without replacing the public evidence.

Use a POSIX host with a little-endian CPU, Node.js 22.18 or later, Python 3.10 or later, a system C/C++ toolchain, Rust with `wasm32-unknown-unknown`, Go with WASI reactor support and Zig. The recorded versions and flags are in `results/atlas.json`. Override executable paths with `RUSTC`, `ZIG`, `GO`, `CC`, `CXX` and `PYTHON`. The Rust target can be installed with `rustup target add wasm32-unknown-unknown`.

## Reading the result

- `cases.py` contains the Python references. `generate.py` translates a deliberately small common subset. Avoid assuming that the generated versions match expert hand-tuned libraries.
- All four inputs are checked. The last is timed. Inputs are common across implementations. Small integer data is held in 4,096-element arrays. Floating inputs are the corresponding values divided by 256.
- Each task has 21 measured batches, calibrated independently. For a task indexed by i and a round indexed by r, the first candidate is `(i + r) % count`. V8 has five candidates. The native harness has three. Native Go and CPython are separate comparisons.
- Benchmark times are nanoseconds per call. A faster implementation has a lower time. Ratios divide comparison time by Veyra time. The median of ratios weights each algorithm equally.
- Rust intervals use 800 paired bootstrap samples of the measured rounds. Bounds describe variation within this run. They are uncorrected for multiple comparisons, do not measure other platforms, and do not estimate load time, memory, energy or complete application latency.
- `verify.py` independently checks the reference values, a separate neighbourhood calculation for the image gradient, order balance, reported timing quantiles, ratios and bootstrap intervals. It cannot certify the behaviour of a particular machine at the time of recording.
