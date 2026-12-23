# @veyra-lang/vite

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-typescript-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-vite-0.1.3.tgz typescript vite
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
