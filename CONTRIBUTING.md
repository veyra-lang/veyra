# Contributing to Veyra

You can help by reporting a problem, improving a guide, adding a small example or changing the compiler. You do not need a local build to report a bug or suggest a clearer explanation.

## Start here

- [Search existing issues](https://github.com/veyra-lang/veyra/issues) for the problem. A smaller reproduction helps even when someone has already reported it.
- [Report a bug](https://github.com/veyra-lang/veyra/issues/new?template=bug.yml) with the smallest example you can share, the expected result and the result you saw.
- [Propose an improvement](https://github.com/veyra-lang/veyra/issues/new?template=feature.yml). For a language change, show the code you write today and the code you would like to write.
- For a sensitive report, follow [the private reporting instructions](SECURITY.md). Public examples should contain no credentials, personal information or private code.

The source is public under [MITNC-1.0](LICENSE). Read the terms, including the exclusions in Section 2. Submit only material you have the right to contribute under these terms.

## Your first pull request

1. Pick a small change. For example, find a sentence in the [language guide](manual/language.md) that took two reads and add a concrete example. For a text-only edit, use the pencil button on GitHub and propose a change from your fork.
2. To work locally, [fork the repository](https://github.com/veyra-lang/veyra/fork). Replace `YOUR-USERNAME` with your GitHub name. You can run the checks without an npm account.

```sh
git clone https://github.com/YOUR-USERNAME/veyra.git
cd veyra
git switch -c clarify-example
npm ci --ignore-scripts
node src/cli.mjs run examples/hello.vey
```

3. The last command prints `385`, the sum of the first ten squares. Make your edit, then run the relevant checks. For a change to the guide, `npm run test:docs` runs the examples. For a change to language behaviour, add a focused test and run `node --test tests/core.test.mjs`. The [repository map](manual/repository.md) explains where to look.
4. Review the diff, commit only the files you changed and push your branch to your fork. For the guide example, use the commands below.

```sh
git diff
git add manual/language.md
git commit -m "Clarify the example in the language guide"
git push -u origin clarify-example
```

5. On your fork, choose **Compare & pull request**. Select `veyra-lang/veyra` and `main` as the destination. Explain the effect on users and how to verify it. Include a link to the issue if you have one. Push further edits to the same branch to update the pull request.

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

Open the address printed by `npm start`. The server binds to 127.0.0.1. A checkout includes the benchmark data, example weights, covers, video and release kits. The build writes to an ignored `docs/` folder. GitHub Pages serves the [gh-pages branch](https://github.com/veyra-lang/veyra/tree/gh-pages). You can build and test locally without permission to publish.

## Where a change belongs

Start with the [repository map](manual/repository.md). Change language rules, tests, guides and examples together when a rule affects all four. Keep generated pages out of source commits. Run `npm run check:layout` to check imports and package boundaries. Run `npm run check:pages` to test a clean build of the latest local commit. The latter uses a temporary checkout. It never pushes to GitHub.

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
