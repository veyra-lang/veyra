# Voxel worlds

[Skyloam](https://veyra-lang.github.io/veyra/d/islands/) starts with a declaration of 160 × 80 × 160 cells and a material palette. This chapter builds a smaller world and follows a single edit from the palette to a renderable face.

## Cut a tunnel

```veyra
world Land[32, 16, 32] chunk 8 { air, rock, grass, copper }

pub fn main() -> int {
    Land.fill(0, 0, 0, 32, 6, 32, Land.rock)
    for x, z in Land {
        Land[x, 6, z] = Land.grass
    }
    Land.line(0, 3, 10, 31, 3, 10, Land.air)
    Land.ball(8, 3, 10, 2, Land.air)
    Land[8, 2, 10] = Land.copper
    return Land.top(8, 10)
}

test "tunnel and roof" {
    assert main() == 6
    assert Land[4, 3, 10] == Land.air
    assert Land[8, 2, 10] == Land.copper
}
```

Save the example as `tunnel.vey`. Each cell stores the index of a material in one byte. Material zero must be `air`. The top of the roof is at y = 6. The fill has an exclusive upper corner, while the line includes its last point.

Use `for x,z in Land` for a height map. Use `for x,y,z in Land` to visit every cell. The x coordinate varies fastest. The linear cell index is `x + width * (z + depth * y)`.

## Pick, remove and place

```veyra
world Pit[16, 16, 16] chunk 8 { air, stone, torch }

pub fn main() -> int {
    Pit[3, 1, 4] = Pit.stone
    let material = Pit.pick(3.5, 6.5, 4.5, 0.0, -1.0, 0.0, 8.0)
    if material == 0 { return -1 }
    Pit[Pit.hitX + Pit.nx, Pit.hitY + Pit.ny, Pit.hitZ + Pit.nz] = Pit.torch
    return Pit.top(3, 4)
}

test "torch sits above the selected face" { assert main() == 2 }
```

`pick` walks cell boundaries along a ray. A hit returns a material and records `hitX`, `hitY`, `hitZ`, the outward normal `nx`, `ny`, `nz` and the hit distance. Put a block at the hit coordinate to replace it, or add the normal to place a neighbour. Starting inside a solid gives a zero normal. A zero direction or a miss returns zero. Traversal has an 8,192-step limit.

## Mesh only changed chunks

```js
import {readFileSync} from 'node:fs'
import {load, voxelWorld, decodeFace} from '@veyra-lang/veyra'

const vm = load(readFileSync('tunnel.vey', 'utf8'))
vm.call('main')
const grid = voxelWorld(vm, 'Land')
const meshes = new Map()
for (const chunk of grid.dirtyChunks()) {
    const faces = grid.mesh(chunk).slice()
    meshes.set(chunk, {origin: grid.origin(chunk), faces})
    if (faces.length) console.log(decodeFace(faces[0], faces[1]))
}
```

Each visible rectangle occupies two 32-bit words. `decodeFace` returns its local coordinates, direction, material, width and height. Add the chunk origin before drawing. The mesher groups adjacent visible faces only when their material agrees. It discards faces blocked by solid neighbours, including neighbours in another chunk.

`grid.mesh` returns a view into shared scratch storage. Copy it before the next mesh call or consume it immediately. A completed mesh clears that chunk's dirty bit. If metered execution stops halfway through a dirty chunk, refill the budget and try again. Treat the scratch buffer as incomplete until then. Write through `set` to preserve occupancy counts. If a trusted importer edits `grid.cells` directly, call `grid.rebuild()` before meshing.

## Send a face to a renderer

The six directions in order are +X, −X, +Y, −Y, +Z, −Z. Width extends along Z for an X face and X otherwise. Height extends along Z for a Y face and Y otherwise. The origin already includes the outward shift on a positive face.

```js
function quad(origin, words, offset = 0) {
    const {x, y, z, dir, width, height, id} =
        decodeFace(words[offset], words[offset + 1])
    const axis = dir >> 1
    const positive = (dir & 1) === 0
    const corners = [[0, 0], [width, 0], [width, height], [0, height]]
    const vertices = corners.map(([u, v]) => [
        origin[0] + x + (axis === 0 ? 0 : u),
        origin[1] + y + (axis === 1 ? 0 : v),
        origin[2] + z + (axis === 0 ? u : axis === 1 ? v : 0)
    ])
    const triangles = (axis === 2) === positive
        ? [0, 1, 2, 0, 2, 3]
        : [0, 2, 1, 0, 3, 2]
    return {vertices, triangles, id}
}
```

The triangles wind counterclockwise when seen from outside. Advance by two words per face. Offset the triangle indices by four for each additional face when concatenating them into one mesh. [Skyloam's renderer](https://github.com/veyra-lang/veyra/blob/main/gallery/islands/scene.mjs) adds corner shading and GPU buffers.

## A practical lookup table

| Operation on `Land` | Use |
| --- | --- |
| `width`, `height`, `depth`, `side` | Read the world extents and chunk edge length |
| `inside(x,y,z)`, `index(x,y,z)` | Check bounds and calculate a linear offset |
| `get(x,y,z)`, `set(x,y,z,id)` | Read air outside the world. Change a valid cell and maintain dirty bits |
| `fill`, `replace` | Edit a half-open box. Replace takes old and new material IDs |
| `line`, `ball` | Carve, place ore or paint a brush stroke |
| `count(id)`, `solid` | Count a material or read the maintained occupied-cell count |
| `top(x,z)` | Highest occupied y or −1 |
| `neighbors(x,y,z)` | Number of occupied face neighbours |
| `overlaps(x0,y0,z0,x1,y1,z1)` | Test a box against occupied cells |
| `noise(x,z,seed)` | Sample deterministic two-dimensional terrain noise |
| `chunkId(x,y,z)`, `dirty`, `markAll()` | Find and invalidate mesh work |
| `rebuild()` | Recompute occupancy and invalidate chunks after a bulk load |
| `mesh(chunk)` | Return a quad count and populate `faces` |

## Saving a world

```js
const snapshot = grid.save()
grid.set(8, 2, 10, grid.ids.air)
grid.restore(snapshot)
console.log(grid.get(8, 2, 10) === grid.ids.copper)
```

A VYX1 snapshot records dimensions, palette and cells. It uses run-length encoding when that shortens the file and falls back to raw bytes otherwise. The reader validates the complete stream before replacing the live cells. If a metered rebuild fails, `restore` rolls back the cells, occupancy counters and dirty marks. It leaves the spent budget exhausted. Inventory, player state, world rules and save migration remain the game's responsibility.

## Limits

Chunk sides may be 4, 8, 16 or 32. Each dimension is between 1 and 2,048 and the total is capped at 67,108,864 cells. The palette contains 2 to 256 entries including air. A larger chunk reduces bookkeeping but raises worst-case scratch and rebuild costs. Lighting, textures, animation, chunk streaming and multiplayer authority are host or game policies.
