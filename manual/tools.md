# Ten modules for an application

```sh
npm install https://veyra-lang.github.io/veyra/downloads/veyra-lang-veyra-0.1.3.tgz https://veyra-lang.github.io/veyra/downloads/veyra-lang-tools-0.1.3.tgz
```

Import a function from the package or its named subpath. The package ships precompiled kernels for several capacities. A wrapper selects the smallest fitting binary and creates state on demand. Compiled modules are cached by size. Work buffers are separate for each instance.

## Formula engine

```ts
import {createSheet} from '@veyra-lang/tools/sheet'
const sheet = createSheet([4, 5, ['*', 0, 1], ['+', 2, 1]])
const off = sheet.subscribe(indices => console.log([...indices]))
sheet.batch([[0, 7], [1, 8]])
console.log(sheet.get(3)) // 64
off()
```

A formula is an operator and two input indices. Operators are `+`, `-`, `*`, `/`, `min` and `max`. Forward references work. Cycles fail during construction. A repeated edit in one batch uses the last supplied value. Only input cells can be edited. The listener receives a borrowed list of affected indices. Copy it to keep it. The upper limit is 1,048,576 cells.

## Time series

```ts
import {timeSeries} from '@veyra-lang/tools/series'
const series = timeSeries([5, NaN, 16, 200, 17])
series.range(2, 5) // min 16, max 200, peak index 3
series.window(2)   // lo, hi and gaps arrays
```

Ranges are half-open. NaN marks a missing measurement. An all-gap interval has index −1 for both extrema. Equal values favour the earliest sample. The index accepts 1,048,576 measurements and at most 8,192 columns per window. Use [Peak finder](https://veyra-lang.github.io/veyra/workshop/series.html) to locate a single slow frame.

## Graphs

```ts
import {dependencyGraph} from '@veyra-lang/tools/graph'
const graph = dependencyGraph(4, [[0, 1], [1, 2], [2, 1], [2, 3]])
graph.path(1, 1)     // true, through a cycle
graph.affected(0)    // [1, 2, 3]
graph.nodes[2].cycle // true
```

Edges go from prerequisite to dependent. Reachability uses packed rows. Mutually reachable nodes belong to the same component. `affected` excludes the starting node. The display level counts upstream nodes outside the component. It does not minimise edge crossings. The graph limit is 512 nodes.

## Vector and word search

```ts
import {vectorIndex, textIndex} from '@veyra-lang/tools'

const vectors = vectorIndex([1, 0, 0, 1, 1, 1], 2)
vectors.search([1, 0.1], 2)

const words = textIndex(['ice and snow', 'spring rain', 'ice'])
words.search('ice', 2)
```

Vector rows are contiguous. Supply your own embeddings and their width. The index stores Float32 values and accumulates in Float64. It scans every row and returns exact cosine ranking for stored values. Zero vectors are omitted. Limits are 4,096 dimensions, 262,144 rows and 4,194,304 elements in total.

Word search applies Unicode NFKC, lowercase and runs of letters, numbers and marks. Veyra accumulates a BM25 score on posting lists with k₁ = 1.2 and b = 0.75. Repeated query terms count once. Up to 65,536 documents and 1,048,576 unique document–term pairs fit. Both indices support a result count of 1 through 256. See the [BM25 reference](https://lucene.apache.org/core/9_9_0/core/org/apache/lucene/search/similarities/BM25Similarity.html).

## Before joining two tables

```ts
import {auditJoin} from '@veyra-lang/tools/join'
const plan = auditJoin([7, 7, null], [7, 7, 7, 9], {limit: 2})
plan.rows          // 6 matched pairs
plan.manyToMany    // one key appears twice on both sides or more
plan.unmatchedLeft // 1
plan.left          // two left row indices
```

Numeric and string keys are distinct. NaN, null and undefined do not match. The default output limit is zero. Count the rows first and materialise only the required prefix. The limit on either input length and the materialised prefix is 1,048,576. The output count can exceed a 32-bit integer.

## Text changes

```ts
import {diffLines} from '@veyra-lang/tools/diff'
const changes = diffLines('a\nb\n', 'a\nc\n')
const before = changes.filter(x => x.op !== 'insert').map(x => x.text).join('')
const after = changes.filter(x => x.op !== 'remove').map(x => x.text).join('')
```

Exact line endings are part of each token. Hirschberg's longest common subsequence algorithm uses two work rows and quadratic worst-case time. Each side can contain up to 8,192 lines. Pass large comparisons to a worker.

## Texture sheets

```ts
import {packSprites} from '@veyra-lang/tools/atlas'
const pack = packSprites([{width: 32, height: 24}, {width: 64, height: 64}],
                         {width: 256, padding: 2})
console.log(pack.sprites, pack.height, pack.occupancy)
```

The skyline algorithm packs taller sprites first and preserves the input order in its result. It calculates coordinates only. The caller must enforce hardware texture limits before allocating the final sheet. At most 4,096 rectangles fit. The width limit is 8,192 pixels. Use the [sprite packer](https://veyra-lang.github.io/veyra/workshop/atlas.html) for a PNG and a coordinate file.

## Skeletal motion

```ts
import {pose2D} from '@veyra-lang/tools/rig'
const arm = pose2D([-1, 0], [0,0,0, 8,0,0], [0,0,1.5, 8,0,0])
const world = arm.blend(0.5).slice()
```

Each parent index must precede its child. −1 starts a root. Local triples contain x, y and radians. Interpolation follows the shorter angular path. Each call overwrites a borrowed array of six [Canvas transform coefficients](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/transform) per bone. The limit is 16,384 bones.

## Profiling

```ts
import {cpuProfile, compareProfiles} from '@veyra-lang/tools/profile'
const oldRun = cpuProfile(JSON.parse(await beforeFile.text()))
const newRun = cpuProfile(JSON.parse(await afterFile.text()))
console.table(compareProfiles(oldRun, newRun).slice(0, 10))
```

A sampled [Chrome CPU profile](https://chromedevtools.github.io/devtools-protocol/tot/Profiler/) supplies nodes, sample IDs and time deltas in microseconds. The reader validates the tree and attributes each interval to one sample. Parent totals include descendants. The comparison sums only self time by name, URL, line and column. Comparing unrelated recordings or sources that moved between lines can be misleading. There is a 131,072-node limit.

## Memory and scheduling

The `bytes` property, where present, counts reserved Wasm linear memory. Host maps, input strings, generated JavaScript objects and copied results use additional space. These operations are synchronous. Profile on the target device before putting a large operation on the browser main thread.
