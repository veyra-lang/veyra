# Time, state and live changes

A simulation tick has one job. Given the previous state and the next input, produce the following state. Let the host decide when to draw it.

## A fixed step

The first file contains the simulation. Each call to `move` advances the position by one 120th of a second. `main` calls it 120 times and returns the position after one simulated second. Save the source as `motion.vey`.

```veyra
state x = 0.0
state speed = 0.0

pub fn move(axis: real) {
    speed = (speed + axis * 0.35) * 0.98
    x += speed / 120.0
}

pub fn main() -> real {
    repeat 120 { move(1.0) }
    return x
}
```

### Call the simulation from JavaScript

The compiler produces `motion.wasm`. The JavaScript below is a separate file you write. Save it as `host.mjs` next to `motion.vey`. This version calls `load` to compile the source in memory. To use the downloaded binary instead, use the binary loader in [WebAssembly and JavaScript](wasm.md).

The host owns the clock. It keeps the same instance across frames and limits catch-up time after the tab has been in the background.

```js
import {readFileSync} from 'node:fs'
import {load, Timeline} from '@veyra-lang/veyra'

const source = readFileSync('motion.vey', 'utf8')

const vm = load(source)
const history = new Timeline(vm, {steps: 600, maxBytes: 1024 * 1024})
let carry = 0
function advance(seconds, axis) {
    carry += Math.min(seconds, 0.1)
    while (carry >= 1 / 120) {
        history.save()
        vm.call('move', axis)
        carry -= 1 / 120
    }
    return vm.exports.x.value
}

console.log(advance(1 / 120, 1)) // One step
```

Run `node host.mjs`. The first step moves the particle about 0.00286 units. The larger value from `main()` above represents 120 steps.

`history.rewind(30)` restores up to thirty saved ticks and returns the actual number restored. Saving after a rewind creates a new future. Once the ring fills, the oldest state is overwritten. `history.clear()` resets its cursor.

History stores the entire used array layout and eight bytes per captured scalar global. `$fuel` is excluded. Read `history.width` and `history.capacity` before choosing a history length. Keep large particle clouds and other disposable effects in a second instance.

## Edit a running function

```js
import {LiveModule} from '@veyra-lang/veyra'

const live = new LiveModule(
    'state x = 0 pub fn tick() -> int { x += 1 return x }',
    {budget: 5000}
)
live.call('tick') // 1
live.replace('state x = 0 pub fn tick() -> int { x += 5 return x }')
live.call('tick') // 6
live.undo()
live.call('tick') // 7
```

Undo restores the previous code and transfers the current compatible state. It does not rewind the value from 6 to 1. Use `Timeline` for that purpose.

A proposed edit compiles into its own instance. The runtime checks the original public functions, global types and compatible array layouts. State moves by name, so physical offsets may change. The optional `probe(vm)` runs against a separate copy. If the probe throws, the edit never goes live.

```js
import {readFileSync} from 'node:fs'
import {LiveModule} from '@veyra-lang/veyra'

const source = readFileSync('motion.vey', 'utf8')
const tuning = new LiveModule(source, {
    budget: 12000,
    probe(vm) {
        vm.call('move', 1)
    },
    validate(vm) {
        const x = vm.exports.x.value
        if (!Number.isFinite(x) || Math.abs(x) > 5000) {
            throw Error('Outside the playable area')
        }
    }
})
```

Each `live.call` takes a checkpoint. A trap, a non-finite numeric return or a thrown validator restores the checkpoint and can revert the last edit. This costs a memory copy per call. Reserve it for changes that need rollback. Direct calls into `live.vm.exports` bypass this protection.

## Three different ways to keep the past

| Demo | Stored state | Reason |
| --- | --- | --- |
| [Second Take](https://veyra-lang.github.io/veyra/case/echo.html) | Per-frame x and y tracks | Past actors must remain visible alongside the player |
| [Red Thread](https://veyra-lang.github.io/veyra/case/silk.html) | Bounded instance checkpoints | A changed release time needs the earlier rope state |
| [Skyloam](https://veyra-lang.github.io/veyra/case/islands.html) | Cells and game-specific metadata | A large world should survive a browser restart |

The examples have no automatic audio playback. Only the sequencer and audio restoration lab produce audio, and both require an explicit action.
