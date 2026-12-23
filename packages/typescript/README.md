# @veyra-lang/typescript

Bring a Veyra module into an existing TypeScript application. Keep the project's own TypeScript compiler for project semantics and use Veyra for selected numeric loops.

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-typescript-0.1.3.tgz typescript
```

```veyra
// energy.vey
pub fn energy(mass: real, speed: real = 4.0) -> real = mass * speed * speed / 2.0
```

```ts
// index.ts
import energy, {create} from './energy.vey'

console.log(energy.energy(3))        // 24
console.log(create().energy(4, 2))  // 8, isolated instance
```

```sh
npx tsv types energy.vey
npx tsv run index.ts
npx tsv build index.ts --browser -o dist/app.mjs
npx tsv check -p tsconfig.json
npx veyra-tsc -p tsconfig.json
node --import @veyra-lang/typescript/register index.ts
```

`tsv run` runs trusted project code. `tsv build` uses esbuild. The Node hook handles local `.vey` imports and annotated `.ts` modules in an ESM project. Node's own TypeScript restrictions still apply. The generated default export is lazy. Reuse it for module-level state, or call `create()` for independent instances. Generate declarations again after an API change.

## Fast module checker

`compiler.vey` tokenises UTF-8, tracks local bindings and simple type masks, checks calls and erases annotations. `tsv fast module.ts -o module.mjs` invokes just this compiler. `tsv tsc --engine=veyra module.ts` selects the same single-file path. It covers primitive annotations, homogeneous arrays, simple type aliases, functions, assignments, arithmetic and structured loops. Unsupported syntax can return TSV90001. It is an experimental subset and can miss errors.

`tsv check` and `veyra-tsc` use the locally installed `typescript` package for tsconfig, JSX, generics, project references, declaration files and module resolution. There is no global replacement for `tsc`. The project's official checker remains authoritative.

For ESM projects using NodeNext resolution, set `allowArbitraryExtensions` to `true` and run `tsv types --node tax.vey` to write `tax.d.vey.ts`. Use `node --import @veyra-lang/typescript/register index.ts` to load Veyra modules in Node. For bundlers, keep using `tsv types tax.vey`.

## Opt in to single precision

```ts
// @veyra size=65536
export function drift(x: Float32Array, vx: Float32Array, dt: number): void {
    for (let i=0; i<x.length; i++) {
        x[i] += vx[i] * dt
    }
}
```

Use `tsv inspect file.ts` to see the Veyra source and module size. The generated module copies input arrays into WebAssembly and copies written columns back. Its arithmetic rounds intermediate values to Float32. Use the marker only where this precision change is acceptable. A missing Wasm engine, a different length or a shared backing buffer selects the original loop. For hot paths with repeated calls, keep the arrays in a `.vey` module to avoid these copies.

[Guide](https://veyra-lang.github.io/veyra/guide/typescript.html) · [MITNC-1.0](https://github.com/veyra-lang/veyra/blob/main/LICENSE)
