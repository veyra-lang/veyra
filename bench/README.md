# Reproducing the measurements

- [Atlas](atlas/README.md) contains the 120 algorithms and their independent checks. The suite compares native and Wasm targets separately.
- `node bench/build.mjs` rebuilds the layout experiments in `prebuilt` from source. Use `npm run bench` for the full input sizes and 25 rounds. Set `PYTHON` to a Python interpreter with NumPy to include that baseline.
- `npm run bench:dom` runs two Veyra JSX versions, Veyra Rows, production React DOM and two direct TypeScript variants. Install Playwright Chromium and WebKit. It reads the 0.1.1 package from `docs/downloads` after checking its integrity and writes `results/dom-0.1.2.json`. The original three-way report stays in `results/dom.json`. Run `npm run test:dom` for component and focus checks in Chromium, Firefox and WebKit.
- `npm run bench:tools` compares ten workshop operations with independent TypeScript implementations.
- `npm run bench:demos` compares the optimised and reference implementations of one operation per demo. It checks matching scalar returns, final global values and memory bytes.
- `npm run stress` records the Node process and array buffer counters.

Each command replaces the corresponding JSON in `results`. Keep a copy of earlier runs when comparing compiler revisions. The [performance guide](../manual/performance.md) describes the scope and limitations of each experiment.
