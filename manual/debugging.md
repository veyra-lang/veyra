# Debugging and tests

The fastest route to a small failing example is to make the failing input an argument. Keep the simulation state inside one instance. A replay then needs only the source and those arguments.

## Find a failed write

Save the following as `walk.vey`.

```veyra
buffer distance: int[8]

state total = 0

pub fn walk(count: int = 5) -> int {
    for i in 0..count {
        let step = i + 1
        distance[i] = step
        total += step
    }
    return total
}

test "three steps" {
    assert walk(3) == 6
    assert distance[2] == 3
}
```

```sh
npx veyra check walk.vey
npx veyra test walk.vey --both
npx veyra debug walk.vey walk 9 --trace 3
```

The buffer has eight entries. At the ninth write the debugger reports `V3001`, index 8, length 8 and the name `distance`. The earlier writes have already happened. At this point `total` is 36 and the new local `step` is 9.

```sh
npx veyra debug walk.vey walk 9 --break 8
npx veyra debug walk.vey walk 9 --break 8 --skip 3
npx veyra debug walk.vey walk 9 --step 27 --json
npx veyra debug walk.vey walk 8
```

The first command pauses before the first write. The second skips the first three statement events. The third replays to an exact event. With an argument of eight the program returns 36. If callers need arbitrary lengths, choose an explicit policy for overflow instead of silently clipping an input.

[Run this example in the browser](https://veyra-lang.github.io/veyra/lab/#debug). Back and Step replay a fresh instance. Previous host mutations, clocks and random input supplied outside the program must be recreated by the caller.

## Embedded tests

A test gets a fresh instance. A failed `assert` stops that test. For a direct comparison, a debug build reports both evaluated operands when the checker has retained the comparison in the program. It does not evaluate a function with side effects twice.

```veyra
state sum = 0

fn accumulate(n: int) -> int {
    sum += n
    return sum
}

test "accumulate on one instance" {
    assert accumulate(4) == 4
    assert accumulate(3) == 7
}

test "a second instance starts empty" {
    assert sum == 0
}
```

Normal builds omit tests. `check` includes them for type checking. `test` runs with a budget of ten million units per test unless overridden. `--both` repeats each passing case in a fresh optimised build without a budget. Use this flag only for trusted terminating code.

## Generate repeatable inputs

Save this program as `byte.vey` or open the [sampling example](https://veyra-lang.github.io/veyra/lab/#properties).

```veyra
pub fn clampByte(n: int) -> int = clamp(n, 0, 255)

test "fits in a byte" for n in samples(512, seed: 37) {
    let v = clampByte(n)
    assert v >= 0
    assert v <= 255
    assert clampByte(v) == v
}

test "monotone" for a, b in samples(256) {
    if a <= b { assert clampByte(a) <= clampByte(b) }
}
```

```sh
npx veyra test byte.vey --both --coverage
npx veyra test byte.vey --coverage --json
```

`samples` supplies 1 to 16 immutable signed integer inputs per trial. The count is a literal from 1 through 65,536. The optional seed is an integer from zero through 2,147,483,647 and defaults to 1. The first eight trials rotate through 0, 1, −1, both signed limits, 31, 32 and 255. Later values depend on the seed, argument position and trial number. To sample an index in a 256-entry table, use `n & 255`.

All trials in a single test run as a loop in the same instance. Reset any state that should be independent between trials. Use `continue` to skip an input. An early `return` or a `break` from the generated trial loop is a compile error. A `break` inside an explicit nested loop is allowed. A failed assertion stops the test. Change the first upper bound from 255 to 256 to see the failure on trial 3, with `n` equal to 2,147,483,647. The debug report includes the zero-based `$sample` index and the visible inputs at the failed assertion. Keep the concrete failure as a regression test. The runner does not shrink inputs.

## Read the coverage report

`--coverage` counts how often user statements in the debug module are reached. It excludes test bodies and generated helpers. Statements on one line may have different columns. A statement that traps after entry is reached. A covered conditional can still have an untested branch. The report lists each site with file, function, line, column and hit count. The second, optimised pass of `--both` adds no hits.

For a programmatic session, enable `vm.inspector.watch({coverage: true})` on a debug build before calling the entry point. Read `vm.inspector.coverage()` afterwards. A new watch resets the counters. Release builds have no callback for this feature.

## Errors worth handling

| Code | Meaning | Next action |
| --- | --- | --- |
| V0000 | Paused before a statement | Inspect `locals`, `globals` and `history` |
| V0001 | Command or host error | Check the message, arguments and file paths |
| V1001 | General source diagnostic | Start at `file`, `line` and `column` |
| V2101 | Incompatible types | Correct the declaration or convert explicitly |
| V2102 | Unknown name | Inspect the optional spelling suggestion |
| V3001 | Dynamic bounds failure | Inspect `buffer`, `index` and `length` |
| V3002 | Integer division trap | Check the divisor and signed limits |
| V3003 | Failed assertion | Inspect the source expression and available operands |
| V3005 | Collection bounds or capacity | Check `.len` and `.capacity`. Use `tryPush` or `tryAppend` to handle a full collection. |
| V3004 | Budget exhausted | Check termination before raising the limit |

## Inspect an instance programmatically

```js
import {readFileSync} from 'node:fs'
import {load, RuntimeFault} from '@veyra-lang/veyra'

const source = readFileSync('walk.vey', 'utf8')

const vm = load(source, {debug: true, fuel: 50000, file: 'walk.vey'})
vm.inspector.watch({trace: 10, step: 7})
try {
    vm.call('walk', 5)
} catch (error) {
    if (!(error instanceof RuntimeFault)) throw error
    console.log(error.code, error.line, error.locals)
    console.table(vm.inspector.history())
}
```

Debug builds use scalar statements, callbacks and source excerpts. They can be substantially slower and may disclose source text. Release builds omit the callbacks. Test both before shipping a numerical change.
