# Find the right source file

Take the windmill as an example. Its learning rule lives in [mill.vey](https://github.com/veyra-lang/veyra/blob/main/examples/mill.vey). The [home page builder](https://github.com/veyra-lang/veyra/blob/main/web/site/landing.mjs) compiles that file to WebAssembly. A [browser module](https://github.com/veyra-lang/veyra/blob/main/web/site/mill.mjs) sends it the two examples and applies the predicted speed to the [island renderer](https://github.com/veyra-lang/veyra/blob/main/web/site/island.mjs). The [browser test](https://github.com/veyra-lang/veyra/blob/main/tools/mill-test.mjs) changes the examples and checks that the editor reproduces the answer.

Change the learning rule and the test in one commit. A reader can then check out that revision and get the matching compiler, program, renderer and test.

## Map of the source tree

| If you want to change… | Start here | Check your change with |
| --- | --- | --- |
| The meaning of an expression | [Parser and type checker](https://github.com/veyra-lang/veyra/tree/main/src) | `npm test` |
| A build target | [WebAssembly](https://github.com/veyra-lang/veyra/blob/main/src/emit.mjs), [native](https://github.com/veyra-lang/veyra/blob/main/src/native.mjs) or [WebGPU](https://github.com/veyra-lang/veyra/blob/main/src/wgsl.mjs) | `npm test` and an example on that target |
| Integration with another tool | [Installable packages](https://github.com/veyra-lang/veyra/tree/main/packages) and [manifests](https://github.com/veyra-lang/veyra/blob/main/tools/npm/manifests.mjs) | `npm run check:layout` and `npm run test:packages -- --online` |
| Editing support | [Extension](https://github.com/veyra-lang/veyra/tree/main/editor) and [language service](https://github.com/veyra-lang/veyra/blob/main/src/language-service.mjs) | `npm test` |
| A small standalone program | [Examples](https://github.com/veyra-lang/veyra/tree/main/examples) | `node src/cli.mjs test examples/mill.vey --both` |
| Game rules, drawing or input | [Demos](https://github.com/veyra-lang/veyra/tree/main/gallery) or [flight game](https://github.com/veyra-lang/veyra/tree/main/game) | `npm run build` and the browser tests |
| A performance claim | [Workloads](https://github.com/veyra-lang/veyra/tree/main/bench) and [recorded inputs and results](https://github.com/veyra-lang/veyra/tree/main/results) | `npm run test:atlas` |
| A chapter or a code listing | [English source](https://github.com/veyra-lang/veyra/tree/main/manual) and [site](https://github.com/veyra-lang/veyra/tree/main/web) | `npm run test:docs` and `npm run test:links` after a build |

## Why the packages share a repository

A change to the memory layout can affect training, native output, editor hints and the TypeScript declarations in a single release. Keeping those checks in the same revision lets the author catch a stale declaration before publishing any package. The browser examples also exercise the compiler used by the command line.

Installation stays granular. The compiler has no dependency on the games, the site or React. The React adapter can depend on the compiler without pulling in the TypeScript toolchain. The Vite plugin uses that toolchain. Run `npm run check:layout` to inspect these edges. It checks literal JavaScript imports, package versions, private entry points and cycles between published packages. The installation tests cover files loaded at runtime and generated declarations.

A separate repository makes sense when a tool has an independent release calendar, stable interfaces and its own maintainers, or when it needs different write access. For example, an editor extension that works with several published compilers could test that range in its own project. Until then, a split adds a release dependency to every change that crosses the interface.

## How a page gets published

The [main branch](https://github.com/veyra-lang/veyra/tree/main) contains sources and build inputs. Recorded footage, cover images, extension binaries and previously published package kits are under `web/static`. This keeps local builds independent of the production server. The build writes to an ignored `docs/` directory. The [gh-pages branch](https://github.com/veyra-lang/veyra/tree/gh-pages) contains just the published site.

Run the following checks after committing a candidate.

```sh
npm run check:pages
git fetch origin gh-pages
python3 tools/pages.py --prepare
```

The first command builds the latest local commit in a temporary directory. Add `-- --offline` when the npm cache is warm. The last command builds and checks the site again and prepares a local Pages commit. Its parent is the last published revision. The script compares the old versioned downloads by Git object ID. If any of those bytes changed, the release stops. An unchanged build produces no commit.

Review the reported diff, then push the prepared commit using the printed command. Publishing never needs a force push. If another release won the race, fetch it and rebuild. Verify the [deployment](https://github.com/veyra-lang/veyra/actions) and test the public URLs before announcing a release. See the [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) for the branch and root-folder settings.
