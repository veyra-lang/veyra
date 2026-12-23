# Working on Veyra

Read [LICENSE](LICENSE) before contributing. For a sensitive report, follow [SECURITY.md](SECURITY.md).

## Local setup

Use Node.js 22.18 or newer, npm, Python 3, a C11 toolchain and a static library archiver. This preview was tested on Apple Silicon. No registry login is required for local development.

```sh
npm ci --ignore-scripts
npm test
npm run check:types
npm run check:typescript
npm run build
npm run test:links
npm start
```

Open the address printed by `npm start`. The development server listens on 127.0.0.1. The published tree is `docs/`. Edit the sources under `web/`, `manual/`, `game/`, `gallery/` and `brand/`, then rebuild. A plain checkout includes the benchmark data, sample weights, gallery covers, original animation exports and release archives.

## A compiler change

1. Add a minimal test under `tests/`. Include an invalid case and a boundary input if relevant.
2. Keep the unoptimised reference enabled. Compare results with and without SIMD. A new vector path needs inputs below, at and above the vector width.
3. For a language change, update the English reference, the examples and the editor support. Run `npm run test:docs` and `npm run build:bindings`.
4. For a native change, run `node tools/sanitize.mjs` with a working Clang AddressSanitizer runtime. On macOS `node tools/native-memory.mjs` checks a separate executable at exit.
5. For performance claims, include inputs, raw runs, versions, devices and correctness checks. See [the atlas](bench/atlas/README.md). Never discard a slower valid result because of its direction.

## Browser checks

Install the matching browser executables with `npx playwright-core install chromium webkit` and leave the local server running for the HTTP examples.

```sh
node tools/site-test.mjs http://127.0.0.1:4173/ --all --axe
node tools/site-test.mjs http://127.0.0.1:4173/ --all --webkit
node tools/gallery-test.mjs http://127.0.0.1:4173/ --both --audit
node tools/lab-test.mjs
node tools/motion-test.mjs
node tools/smoke.mjs --more
```

WebGPU needs a compatible device and driver. Run `node tools/gpu-check.mjs` for hardware output. On a browser without a GPU adapter, `node tools/gpu-check.mjs --webkit --check-fallback` verifies automatic Wasm execution. The optional [WebRTC checks](manual/network.md#reproduce-the-transport-tests) require Go and permission to bind a loopback port.

## Packages and release files

The root manifest is private. [Package definitions](tools/npm/manifests.mjs) control the six release artifacts. Use `npm run test:packages -- --online` for an install in a new directory. Without `--online` the fixture expects the dependencies in the local npm cache. Run `python3 tools/npm/inspect.py` on the exact archives. Neither command publishes anything.

`npm run build:kit` creates the downloadable archives for a fresh version and refuses to replace existing archives with different bytes. Use it when preparing a new version. `python3 tools/check-distribution.py` checks the Pages bundle and compares archived source files with the checkout. The editor package is built with `node tools/editor.mjs` with `vsce` on the path. Do not copy private configuration, credentials or user files into the published tree.
