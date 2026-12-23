# @veyra-lang/tools

Ten in-process data structures and algorithms. Import the function you use. Each entry ships several precompiled WebAssembly sizes. Instantiation chooses the smallest one that fits. The library never fetches code or data.

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-tools-0.1.3.tgz
```

```ts
import {createSheet, auditJoin} from '@veyra-lang/tools'

const quote = createSheet([20, 3, ['*', 0, 1], 40, ['+', 2, 3]])
quote.set(1, 4)   // visits cells 1, 2 and 4
quote.get(4)      // 120

const plan = auditJoin([7, 7, 9], [7, 7, 7, 8], {limit: 2})
plan.rows         // 6, even though we requested only two pairs
plan.manyToMany   // 1 key has duplicates on both sides
```

| Import | Contract |
| --- | --- |
| `createSheet(cells)` | Numbers and binary formulas. A formula names its inputs by index. Cycles fail during construction. Division follows IEEE 754. |
| `timeSeries(values)` | Half-open range queries and per-pixel extrema with original sample indices. Use NaN for gaps. |
| `dependencyGraph(n, edges)` | Directed reachability, component IDs, cycle membership and a drawing order. Edges go from prerequisite to dependent. |
| `vectorIndex(data, width)` | Exact cosine scores over supplied row-major embeddings. Zero vectors are omitted. No model is downloaded. |
| `textIndex(documents)` | Unicode word runs, NFKC, lowercase and BM25 ranking. No stemming or linguistic segmentation. |
| `auditJoin(left, right)` | Stable inner join. Numbers and strings are distinct. Missing keys never match. No output pairs by default. |
| `diffLines(before, after)` | Line-level edit list preserving CR, LF and CRLF. Quadratic worst-case time. |
| `packSprites(sizes, options)` | A deterministic skyline layout, in input order. No rotation. A caller draws the pixels. |
| `pose2D(parents, a, b)` | Parent-first triples of x, y and radians. `blend(t)` reuses its output matrices. |
| `cpuProfile(data)` | Sampled Chrome CPU profiles. `compareProfiles(a,b)` compares self time by function, URL and position. |

The `bytes` property, where present, counts reserved linear memory. It excludes JavaScript objects, strings, the WebAssembly engine and results copied out of the instance. Run large workloads in a worker. Capacities and examples are in the [workshop](https://veyra-lang.github.io/veyra/workshop/).

Distributed under [MITNC-1.0](https://github.com/veyra-lang/veyra/blob/main/LICENSE).
