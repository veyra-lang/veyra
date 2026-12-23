# Security and deployment

Treat the compiler, the generated module and the surrounding application as three separate trust boundaries. A module that handles bad indices correctly can still consume too much time. A host with broad permissions can expose data that the module could never access by itself.

## Trusted code versus editable input

| Input | Intended treatment |
| --- | --- |
| Versioned application source | Review, compile, test and bundle it as application code |
| Visitor-edited playground source | Compile and run in a disposable worker with a size cap, a memory ceiling, a budget and a wall-clock timeout |
| Unfamiliar Wasm or native binaries | Keep outside a privileged application. Inspect provenance and imports before choosing a sandbox |
| A third-party TypeScript project | Treat its configuration, dependencies, plugins, scripts and compiler as executable code |
| Images, CSV, weights and saves | Limit sizes and validate structure and values before use |
| Network messages | Authenticate peers separately and validate every application-level field and permission |

The public playground accepts at most 65,536 UTF-16 code units. A worker limits the array layout to 16 MiB and charges calls and loops against 28 million units for normal execution. The parent stops an overlong job after five seconds. The TypeScript tab presents emitted text. It never evaluates that text as JavaScript. Downloaded release modules do not retain the playground execution budget.

Worker isolation reduces the impact of a slow computation on interaction. A worker still shares the browser's process and origin policies. These controls are not a general-purpose hostile-code service. See the [WebAssembly security model](https://webassembly.org/docs/security/) and [OWASP input validation guidance](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html).

## Wasm and native code

Generated modules check logical indices even when two arrays share a memory page. A proof pass can remove checks when a range is known. Tests cover negative indices, tails, step direction, wrapping arithmetic and updates to a loop bound. A programming error can still produce a valid but incorrect value.

Use a metered build for interruptible calculations. An execution budget does not cap recursion depth, compiler allocations, a slow host function or GPU work. Apply operating-system resource limits to untrusted workloads. The CLI, native builder, Node module hook, Vite plugin and project compiler are designed for trusted local development.

Native calls return status codes. The C host owns pointer lifetime. The language cannot protect a pointer retained after `vy_free`. Use a separate instance per concurrent caller and inspect the generated header whenever you change a signature.

## Data handling

The SafeTensors reader checks the supplied layer names, tensor ranks, element widths, byte offsets and finite values against the declared architecture. It prepares the entire update before replacing weights. It does not evaluate Python objects. The packed VYN1 and voxel VYX1 readers also validate layout before committing.

The browser demos process selected files locally. The network example contacts its own static HTTP sample on request and asks the browser for two local RTC peers. The transport CLI binds only to loopback. The optional test relay is local, ephemeral and separate from the deployed site. A binary header is not identity or authentication. Remote deployment needs a transport and an application policy appropriate to the system.

Do not put confidential source in a debug build intended for publication. Its metadata includes source paths, line excerpts and names. Avoid embedding credentials in sample code, issue reports or URLs.

## Static site restrictions

The site builder adds a [Content Security Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) to each HTML document. It computes a digest for every bundled inline program. External script loads are limited to the same origin. The policy permits [WebAssembly compilation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src), local worker blobs and inline styles. It does not grant general JavaScript string evaluation. A policy inside a page cannot prevent tampering by a party that can replace the whole page. Protect the publishing account and the branch separately.

## Reproduce the release checks

```sh
npm ci --ignore-scripts
npm audit
npm test
npm run check:types
npm run test:packages -- --online
python3 tools/npm/inspect.py
python3 tools/check-distribution.py
node tools/sanitize.mjs
npm run stress
```

The packaging script stages only named files, compares the actual tar contents with the declared set and installs the six archives in an empty project. The inspector checks archive integrity, file types and known secret patterns without printing matched values. The checks cannot detect every secret, dependency issue or logic error. [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/) reports known advisories for the submitted dependency tree.

Use [AddressSanitizer](https://clang.llvm.org/docs/AddressSanitizer.html) and [UndefinedBehaviorSanitizer](https://clang.llvm.org/docs/UndefinedBehaviorSanitizer.html) on native integration builds. Record the platform and test path. A passing run covers that configuration only.

Read the [preview verification record](verification.md) for the exact runs and their limitations.

## Reporting

Read the repository's [security policy](https://github.com/veyra-lang/veyra/blob/main/SECURITY.md) for private reporting and scope. No independent audit, security certification or general proof of memory safety is claimed for this preview.
