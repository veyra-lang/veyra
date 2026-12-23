# TypeScript projects

There are three different tasks here. One checks a TypeScript project. Another removes type syntax from a standalone module. The third moves selected arithmetic into WebAssembly. A build may use all three.

## Add a Veyra file

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-typescript-0.1.3.tgz typescript
```

Save `tax.vey`.

```veyra
pub fn total(cents: int, rate: int = 7) -> int =
    cents + cents * rate / 100
```

Import it from `index.ts`.

```ts
import tax, {create} from './tax.vey'

const subtotal = 1800
console.log(tax.total(subtotal))       // 1926
console.log(create().total(1800, 10))  // 1980
```

```sh
npx tsv types tax.vey
npx tsv run index.ts
npx tsv build index.ts --browser -o dist/app.mjs
```

`tsv types` writes `tax.vey.d.ts`. It uses the parameter names and defaults from the compiled manifest. Regenerate it after changing the interface. The generated default export is lazy. A named `create` import compiles the module once and creates state only when requested. Buffer views live under `$arrays`, mutable Wasm globals under `$globals`.

## NodeNext projects

For ECMAScript modules, use `"type": "module"` in `package.json` or an entry ending in `.mts`. Generate declarations in the [arbitrary extension format](https://www.typescriptlang.org/tsconfig/allowArbitraryExtensions.html). This configuration does not require the DOM library for Veyra's numerical or network record APIs.

```json
{
  "compilerOptions": {
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "allowArbitraryExtensions": true,
    "target": "ESNext",
    "lib": ["ESNext"],
    "types": ["node"],
    "strict": true
  },
  "include": ["index.ts", "*.d.vey.ts"]
}
```

```sh
npm install --save-dev @types/node
npx tsv types --node tax.vey
npx tsv check
node --import @veyra-lang/typescript/register index.ts
```

The declaration for this mode is `tax.d.vey.ts`. Keep using `tsv types tax.vey` with bundler resolution. The declarations describe exports. The loader supplies the runtime behaviour. WebRTC still needs a browser implementation.

## Keep the official project compiler

```json
{
  "scripts": {
    "check": "tsv check -p tsconfig.json",
    "emit": "veyra-tsc -p tsconfig.json",
    "bundle": "tsv build src/index.ts --browser -o dist/app.mjs"
  }
}
```

`tsv check` invokes the TypeScript compiler resolved from the current project with `--noEmit`. `veyra-tsc` and `tsv tsc` pass arguments to that project's compiler, preserving its exit status. These commands delegate module resolution, JSX, generics, project references, declarations and diagnostics. Running `tsc` by itself does not bundle a `.vey` file.

This choice matters across TypeScript versions. The [TypeScript native port](https://github.com/microsoft/typescript-go) changed how parts of the compiler are delivered. The project path uses the installed CLI described by the [official compiler options](https://www.typescriptlang.org/docs/handbook/compiler-options.html) instead of assuming one internal JavaScript API.

## A checker written in Veyra

```ts
export function prefix(xs: number[]): number {
    let sum = 0
    for (let i: number = 0; i < xs.length; ++i) {
        sum += xs[i]
        xs[i] = sum
    }
    return sum
}
export const total = prefix([1, 3, 5, 7])
```

Save this as `scan.ts` and run `npx tsv fast scan.ts -o scan.mjs`. Another entry point is `npx veyra-tsc --engine=veyra scan.ts`. Both run the [Veyra frontend](https://github.com/veyra-lang/veyra/blob/main/packages/typescript/compiler.vey). It tokenises UTF-8 bytes, resolves lexical bindings, tracks primitive types, checks calls and removes annotations. The emitted module exports `total` with a value of 16.

The subset includes primitive annotations, homogeneous arrays, simple aliases, some unions, arithmetic, declarations, function calls, conditionals and structured loops. Unsupported syntax can report TSV90001. It has a 256 KiB source buffer, a bounded token table and an execution budget. Its successful result does not guarantee that the full TypeScript project is valid.

The recorded [compatibility corpus](https://github.com/veyra-lang/veyra/blob/main/results/typescript.json) contains 191 focused examples and seven outside the subset. The supported examples agreed on success versus failure with TypeScript 5.9.3 and 7.1.2. Diagnostic numbers and wording may differ. Test your own project with its installed compiler.

## Move a loop into WebAssembly

```ts
// @veyra size=65536
export function drift(x: Float32Array, vx: Float32Array, dt: number): void {
    for (let i = 0; i < x.length; i++) {
        x[i] += vx[i] * dt
    }
}
```

Save this as `particles.ts`. Run `npx tsv inspect particles.ts` to see the generated Veyra. The marker applies to a named exported function with a single forward loop. Use an index starting at zero, float arrays, numeric scalars, element-wise assignments and supported arithmetic. Use `+`, `-`, `*`, `/` and parentheses. The available `Math` functions are `abs`, `min`, `max`, `floor`, `ceil`, `trunc` and `sqrt`. Array writes may use `=`, `+=`, `-=`, `*=` and `/=`. Put separate writes on separate lines or end them with semicolons.

If a loop uses unsupported syntax or a different index, TSV keeps the original TypeScript. The CLI and plugins report the location and reason. `tsv inspect` returns both `kernels` and `skipped`. Collect these diagnostics in code with `onSkip` on the esbuild plugin or read `transformKernels(source).skipped`. Use `transformKernels(source, {strict: true})` to reject an unsupported marker explicitly.

The marker changes arithmetic to Float32 intermediates. JavaScript normally evaluates intermediates as doubles. The generated function copies referenced inputs into Wasm and written outputs back. If the array lengths differ, their underlying buffers alias, or WebAssembly validation fails, it calls the original loop. For many consecutive steps, a persistent Veyra module avoids repeated copies.

## Vite, esbuild and Node

```ts
import {defineConfig} from 'vite'
import veyra from '@veyra-lang/vite'

export default defineConfig({plugins: [veyra()]})
```

Install `@veyra-lang/vite` as a development dependency. `veyra({declarations: true})` writes declarations during build. See the [Vite plugin API](https://vite.dev/guide/api-plugin.html). For an existing esbuild pipeline, import `plugin` from `@veyra-lang/typescript` and add `plugin()` to its [plugin list](https://esbuild.github.io/plugins/). Esbuild handles extended project syntax. The optional `strictSubset` plugin setting reports non-fallback subset diagnostics during bundling.

In a trusted ESM project, `node --import @veyra-lang/typescript/register index.ts` installs synchronous [Node module hooks](https://nodejs.org/api/module.html) for local Veyra imports and marked TypeScript. [Node's own TypeScript constraints](https://nodejs.org/api/typescript.html) still apply. The loader, bundler and project compiler run with your process permissions.
