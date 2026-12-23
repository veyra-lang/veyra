# Reproducing the measurements

- [Atlas](atlas/README.md) contains the 120 algorithms and their independent checks. The suite compares native and Wasm targets separately.
- `node bench/build.mjs` rebuilds the layout experiments in `prebuilt` from source. Use `npm run bench` for the full input sizes and 25 rounds. Set `PYTHON` to a Python interpreter with NumPy to include that baseline.
- `npm run bench:dom` measures production React DOM, Veyra DOM and a purpose-built keyed TypeScript list. Playwright Chromium and WebKit are required.
- `npm run bench:demos` compares the optimised and reference implementations of one operation per demo. It checks matching scalar returns, final global values and memory bytes.
- `npm run stress` records the Node process and array buffer counters.

Each command replaces the corresponding JSON in `results`. Keep a copy of earlier runs when comparing compiler revisions. The [performance guide](../manual/performance.md) describes the scope and limitations of each experiment.
