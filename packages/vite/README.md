# @veyra-lang/vite

```sh
npm install @veyra-lang/veyra
npm install -D vite @veyra-lang/vite @veyra-lang/typescript
```

```ts
// vite.config.ts
import {defineConfig} from 'vite'
import veyra from '@veyra-lang/vite'

export default defineConfig({plugins: [veyra()]})
```

```veyra
// price.vey
pub fn total(price: double, units: int) -> double = price * double(units)
```

```ts
import price from './price.vey'
document.body.textContent = String(price.total(7.5, 3))
```

Run `npx tsv types price.vey` for declarations. Set `veyra({declarations: true})` to write them alongside imported modules during a Vite build. The plugin also lowers annotated `// @veyra size=N` loops in TypeScript. Those loops opt into single-precision intermediates and copy arrays across the Wasm boundary.

[Compiler guide](https://veyra-lang.github.io/veyra/guide/typescript.html) · [MITNC-1.0](https://github.com/veyra-lang/veyra/blob/main/LICENSE)
