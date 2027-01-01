# Writing a Veyra program

Veyra is a statically typed, compiled language for programs that keep data between calls. A program can be a command, a library owned by another application, or a WebAssembly module. Top-level data belongs to one instance. Every test starts with fresh state.

## Start with a value you can check

Save this program as `sum.vey`.

```veyra
pub fn main(n: int = 10) -> int {
    var total = 0
    for i in 1..=n {
        total += sqr(i)
    }
    return total
}

test "three squares" {
    assert main(3) == 14
}
```

```sh
./build/veyra run sum.vey
./build/veyra run sum.vey 3
./build/veyra test sum.vey
```

The first command prints `385`. The next one uses your argument and prints `14`. The last one checks the same calculation with an isolated instance. An assertion that fails reports its source location.

- `pub` exposes a function to the host. A function without `pub` is private. A single expression can follow `=` in place of a block.
- `let` names an immutable value. `var` introduces a mutable local. `state` declares a value that survives the next call.
- `1..=n` includes `n`. `0..n` stops before `n`. A `repeat` loop takes a count.
- `int` is a signed 32-bit integer. `run` and `test` [check arithmetic](#stop-when-an-integer-overflows). A plain `build` wraps addition, subtraction and multiplication. `byte` stores the low eight bits in packed storage. `real` is a 32-bit float, `double` a 64-bit float, and `bool` is true or false. Conversion between typed numerical values is explicit.
- `round` chooses the nearest integer, breaking ties toward the even integer. For example, `round(2.5)` produces `2.0` and `round(-1.5)` produces `-2.0`. Use the same rule for packet encoding on every host.
- A `field` groups `int`, `bool`, `real` and `double` columns. For eight-bit data, use a separate `buffer data: byte[16]`. The [host guide](embedding.md) covers byte views and exact 64-bit revisions.

An unsuffixed decimal in `double(0.1)` is rounded directly to binary64, just like `0.1f64`. A typed `real`, an explicit `f32` literal and an integer division keep their own precision before conversion. Write `double(real(0.1))` if you need the old binary32 rounding.

## Exact integer words

Use `i64` for signed 64-bit quantities, `u32` for unsigned 32-bit values and `u64` for unsigned 64-bit values. They work in constants, locals, fixed and local buffers, private functions and their buffer views. Pass words through a named buffer at the host boundary. JavaScript receives a `BigInt64Array`, `Uint32Array` or `BigUint64Array`. Each exported argument or result slot, persistent global, record member and GPU parameter still uses one of the original scalar types.

~~~veyra
fn hash64(letters: byte[]) -> u64 {
    var hash = u64(0xcbf29ce484222325)
    for b in letters {
        hash ^= u64(b)
        hash *%= 0x100000001b3
    }
    return hash
}
~~~

The [complete example](../tests/words.vey) checks both halves of the result and an initializer above 2^53. Decimal, hexadecimal and binary literals are parsed as exact words. Signed base-prefixed literals can spell bit patterns. An integer cast keeps the low bits when narrowing and extends the sign of a signed operand when widening. For example `int(u64(0xffffffff))` is -1. Shift counts are int and use the low 5 or 6 bits. Signed `>>` preserves the sign. `>>>` fills with zeros. Division by zero and signed minimum divided by -1 stop execution. The corresponding remainder by -1 is zero.

Checks cover addition, subtraction, multiplication, negation and absolute value. Use the explicit wrapping operators for hashes. The private numeric constraint covers int, real and double. Functions that use extended integers skip the original signed 32-bit loop and bytecode rewrites. In a mixed program, independent leaf functions can still use SIMD. Functions that call other user code keep the conservative path. Both backends emit native integer operations.

## Stop when an integer overflows

A shop raises a price by a third at each level. At level 55 the price passes the largest `int`. The product wraps to a negative number, so buying the upgrade adds gold.

```veyra
state gold = 1000

pub fn spend(level: int = 55) -> int {
    var cost = 100
    for i in 0..level {
        cost = cost * 4 / 3
    }
    if cost > gold {
        return -1
    }
    gold -= cost
    return gold
}

pub fn main() -> int = spend()
```

Save this as `shop.vey`. The default run stops before the multiplication can change the balance.

```text
$ veyra run shop.vey
V3009 at shop.vey:6:21: integer result out of range (multiply 551696213, 4)
  called from main at shop.vey:15:24
```

`run` and `test` check integer arithmetic by default. Use `build --checked` to keep these checks in a WebAssembly module, a native program, C output or a library. Use `inspect --checked` for matching metadata. A plain `build` or `build --release` still wraps, so this particular program prints `696061814` in that profile. A compiled .wasm file keeps the policy it was built with.

- **What stops.** `+`, `-`, `*`, their compound forms, negation, `abs` and `sqr` stop when the exact result does not fit in an `int`. `int(x)` stops when `x` is NaN or outside the range. Dropping a fraction is still allowed, so `int(2.9)` is `2`. Storing a number outside 0 to 255 in a `byte` buffer stops too. Write `value & 255` to keep the low byte.
- **What does not.** Shifts and the bit operators `&`, `|`, `^` and `~` have no overflow. `real` and `double` follow floating-point rules. Converting a large `int` to `real` rounds. Built-in helpers such as `rng`, `big` and `dotI8` keep their own rules.
- **Constants.** A constant that does not fit is a compile error in a checked build.

Hashes and random generators rely on wrapping. Write `+%`, `-%` or `*%` there. They keep the low 32 bits in every build and have the same precedence as `+`, `-` and `*`. `+%=`, `-%=` and `*%=` update a value. On a `byte` buffer they wrap at 256.

```veyra
pub fn pick(seed: int, choices: int) -> int {
    var h = seed *% 0x9e3779b9 +% 0x16b47a2d
    h = (h ^ (h >>> 15)) *% 0x2c1b3c6d
    return ((h ^ (h >>> 12)) & 0x7fffffff) % choices
}

pub fn main() -> int = pick(7, 100)
```

This prints `58` with and without `--checked`. [Both functions with their tests](../examples/checked.vey) are in one example.

Checked builds skip source rewrites that could move a trap. Optimized, unmetered WebAssembly can omit an index or arithmetic check when its operands prove the result fits. In a loop over `0..8`, for example, `i * 2 + 1` always fits in a 16-element array. A call or a failing subexpression used to compute an index still runs in order. The final pass works on the remaining checked instructions. Use `--no-opt` to compare. In an unchecked build `+%` and `+` produce the same bytes. The 0.3.0 downloads do not have this option or the wrapping operators. Build from source to use them.

## Keep time and angles apart

A timer starts at `500ms`. A dial points at `90deg`. Adding those two values is a mistake. The compiler points to the `+` in `500ms + 90deg` and reports the expected and actual units. To turn the dial over time, multiply by an angular speed.

```veyra
pub fn main() -> real {
    let speed = 180deg / 1s
    let elapsed = 250ms + 250ms
    let angle = speed * elapsed
    return angle / 1deg
}
```

Run `./build/veyra run examples/turn.vey` to see `90`. Dividing by `1deg` expresses a result in degrees. Dividing by `1ms` expresses a time in milliseconds. Use `real(500ms)` to get the plain value `0.5` in seconds, or `real(90deg)` to get approximately `1.5707964` in radians. A cast with `real(x)` or `double(x)` deliberately removes the unit from its result. The ordinary rules for rounding and converting numbers still apply. The compiler checks the inside of a cast first, so `real(500ms + 90deg)` still fails.

### What the compiler can check

* `s` and `ms` mean time. `deg` means angle. These suffixes keep their original floating-point representation. The checks run at compile time. Exported functions and memory layouts are unchanged.
* `const` and `let` keep known units. This includes each named member of an immutable record constructor and a copy of that record. A sign, `abs`, rounding or `fract` preserves them. Products and quotients combine units. `sqr` doubles the powers. `sqrt` halves even powers. The compiler tracks each power from −7 to 7, with no attempt to infer fractional or larger powers.
* Addition, subtraction, comparison, `min`, `max`, `clamp`, the endpoints of `mix`, both alternatives of a choice, and a `match` require compatible known units. A plain number can stand for a quantity in the unit of its neighbour, so `max(0, 20ms)` works. A ratio such as `250ms / 1s` also works as a plain number.
* `sin`, `cos` and `tan` accept angles or plain radians. `atan2` requires compatible arguments. Marked arguments give a marked angle. The fraction in `mix` and the inputs of `asin`, `acos`, `atan`, `sat` and `smooth` take plain numbers. Writing `smooth(elapsed / 1s)` makes the time scale explicit.
* A curve uses seconds for the time axis. Keyframe values with explicit units agree with one another. A curve with angle values returns an angle from `.at(t)` and an angular speed from `.velocity(t)`. A marked time axis gives `.duration` and `.period` a time unit.

### Where a unit stops

This is a check on expressions with explicit evidence. Function parameters and ordinary function results, mutable variables, persistent state, buffer reads, mutable records and snapshots of field rows have no declared units. A plain `real` parameter might hold an angular speed. The compiler therefore leaves `rate * 1s` unmarked when `rate` is unknown. Untracked operations and powers outside the supported range also drop the fact. Untagged trigonometric calculations do not introduce new annotations. The checker cannot establish that an external caller supplied a time in seconds. Name that expectation in the function and document it for the caller.

## Share game rules without sharing every name

The cloth merchant and the sailmaker both use a private type called `Quote` and a private helper called `clampCost`. They also both offer a function called `cost`. Choose a local name for each price at the call site.

```veyra
module Market {
    fn clampCost(x: int) -> int = max(1, x)
    pub fn cost(count: int) -> int = count * clampCost(3)
}

module Forge {
    fn clampCost(x: int) -> int = clamp(x, 3, 18)
    pub fn cost(damage: int) -> int = clampCost(damage / 2)
}

import Market { cost as cloth }
import Forge { cost as labour }

pub fn main() -> int = cloth(3) + labour(12)

test "three bolts and one repair" {
    assert main() == 15
}
```

The [complete workshop](../examples/workshop/repair.vey) also checks inventory and charges a wallet. It starts with 27 coins. Three bolts cost 9 and labour costs 6, so the first repair leaves 12.

```sh
cd examples/workshop
../../build/veyra check repair.vey --with market.vey --with forge.vey
../../build/veyra run repair.vey --with market.vey --with forge.vey
../../build/veyra test repair.vey --with market.vey --with forge.vey
../../build/veyra build repair.vey --with market.vey --with forge.vey -o repair.wasm
```

### What can cross a boundary

| Write inside a module | Who can use it |
| --- | --- |
| `fn`, `struct`, `enum` or `const` | Only code in the same block, including its tests |
| `pub fn`, `pub struct`, `pub enum` or `pub const` | Other code that imports the name explicitly |
| `state` | The defining block. Instance storage persists between calls. |
| `import Market { cost as cloth }` | The importing scope only. Call `cloth(...)` there. Other modules import from the original owner. |
| `test` | The normal test runner. A release checks the test body and omits the test entry. |

Only a top-level `pub fn` outside named modules publishes an application entry point. A module API never creates host imports or wrappers. A module can pass a checked read-only or writable buffer to another module's function. The [merchant](../examples/workshop/market.vey) takes `stock: mut int[]`. The [game](../examples/workshop/repair.vey) owns the backing array, chooses the range and records the result. The ordinary bounds, lifetime, mutation and overlap checks still apply.

A module may hold private `state`. Only that block can name it. The host sees qualified names such as `Market.sold` so saving and restoring a simulation includes module data. Keep buffers, kernels and library extensions at the application level. The host can inspect that storage. Inside named modules use parameters, local buffers, local record values and constants. Two separate structure declarations remain distinct types even when each has the same spelling and members. A renamed import still denotes the original type.

### Files and order

- A name identifies an explicit block. Use a relative `from` path for automatic file discovery. With bare imports, supply dependencies first using `--with` or place the blocks in one file. One block per module name. Imports cannot form a cycle and blocks cannot nest. A compilation accepts up to 256 named blocks.
- A bare import selects declarations from supplied sources. The file CLI also accepts `import Market from "market.vey" { cost }`. It resolves each path relative to its importer, loads the dependency once and rejects cycles. Use a local .vey file under the importing directory. Parent traversals, symbolic links, URLs and absolute paths are rejected. Imports never fetch packages or run initialization code. A WebAssembly host sends the same source bytes in dependency order. Separate units with a newline, a semicolon and another newline. The compiler retains original token offsets. Use the existing `traceUnit` registrations for per-file test metadata and debugging.
- Existing files without named blocks still form one application scope. Put each independent library in its own block for privacy. This is a source visibility rule. Anyone with the source, debugger access or direct memory access can inspect implementation details.
- `--with` supplies source files in both 0.2.1 and 0.3.0. With 0.3.0, place a library inside a named module to give its private helpers their own scope. Supplying two old files with top-level declarations still puts them in the same scope.
- Use `as` to resolve conflicting names. Place imports before the declarations that use them. If two modules need each other, move their common rules into an earlier module.

### Small, checkable changes

From the same directory, ask the native editing tools for a self-contained copy of the repair calculation and its nearest application test.

```sh
../../build/veyra focus repair.vey repair --with market.vey --with forge.vey --module
```

The focused copy keeps each required module intact except for its own tests. The full patch check runs the library tests as well. Focus and patch target application functions. They do not select a private helper in a named block by its unqualified name.

## Data and memory

```veyra
buffer height = [1, 5, 1, 2, 0, 3, 7, 6, 2, 4, 0, 2, 5, 1, 2, 0]
buffer level: int[height.len]
buffer lights = [false; 32]
buffer alpha: byte[] = [255; 1024]

pub fn main() -> int {
    lights.fill(true, 2, 5)
    level.fill(height[6])
    return int(lights[4]) + level[0]
}

test "the end is exclusive" {
    assert main() == 8
    assert !lights[1] && !lights[5]
    assert alpha[1023] == 255
}
```

A constant list gives a buffer its type and size. `[value; count]` repeats one value. Omit the initializer for zeroed memory. A full buffer can be refilled in place. Optional start and end positions select a half-open range. The arguments are evaluated once, left to right. Invalid constant ranges fail compilation. Dynamic bounds and any work budget are checked before the first write.

Fixed buffers and fields have known storage costs. A `field` stores records in parallel columns. `each` walks rows. A counted list or text with a capacity has a fixed limit. A growable collection reserves space on demand up to a declared ceiling. Use `tryPush` or `tryAppend` to handle a full collection explicitly. [Run both kinds of storage](../examples/grow.vey).

A [big integer](../examples/factorial.vey) has a decimal digit budget. Use a suffix `n` to keep a large integer literal exact, including digits beyond machine precision. `./build/veyra run examples/factorial.vey 25 --show product` prints the full number.

### Change a buffer through a helper

Use `mut` on a private buffer parameter to change selected elements. The caller chooses the interval. The helper uses ordinary indices relative to that interval.

```veyra
buffer signs: real[] = [1.0, 0.75, 0.25, 0.5]
buffer lamps: real[] = [0.5, 0.25]

fn dim(lights: mut real[], gain: real) {
    for i, current in lights {
        lights[i] = sat(current * gain)
    }
}

pub fn main() -> real {
    dim(signs[1..3], 0.5)
    dim(lamps, 0.25)
    return signs[1] + lamps[0]
}
```

[Run the light strip example](../examples/dim.vey). It returns `0.5`. The two outside lights of `signs` keep their earlier values. A read-only helper can accept this same interval without gaining permission to change it.

- Write individual elements with `=` or a compound update such as `+=`. A parameter's identity and length stay fixed. A read-only argument cannot supply a writer. A writable view can supply a writer or a reader.
- A writer's range must be separate from every other buffer argument in the same call. Two named buffers, non-overlapping constant ranges and opposite sides of one immutable cut are supported. For example, `swap(a[0..cut], a[cut..a.len])` is valid for an immutable integer `cut`. The two lengths can differ. The helper must decide how many elements to use.
- The check is conservative. Two unrelated runtime indices do not establish separation. Nor does a new read of a mutable variable, even if it happens to contain the same value. A module-level name may refer to an incoming argument. Pass both buffers into the outer function to establish their separation there.
- The compiler checks the destination index before running the expression on the right. A compound operation also reads the original element before the right side runs. Earlier effects and stores remain visible if a later operation traps.
- These permissions describe the arguments of a synchronous call. The owner of a global buffer can still access that buffer by name. Keep a single writer per program instance. No lock, cross-thread exclusion or rollback is provided.

## One layout for several fields

A spark and an ember both have a position and a velocity. Define their common shape once. Give each pool its own row count.

```veyra
struct Particle {
    x: real, y: real,
    vx: real, vy: real,
}

field sparks: Particle[4096]
field embers: Particle[64]

kernel fn drift(dt: real) {
    each p in sparks {
        p.x += p.vx * dt
        p.y += p.vy * dt
    }
}

pub fn main() -> real {
    sparks[3].x = 10.0
    sparks[3].vx = 8.0
    drift(0.25)
    embers[0].x = sparks[3].x
    embers[0].vx = -1.0
    return embers[0].x
}
```

[Run the particle example](../examples/particles.vey). It returns `12.0`. The two pools share a layout. Changing an ember's velocity leaves the corresponding spark untouched.

- Declare `struct` before its first field. A type definition alone uses no program memory. Each field still allocates one contiguous column per member, in declaration order. The ordinary `row.x` and `sparks[i].x` accesses keep the same checks.
- Members use `int`, `bool`, `real` or `double`. Use a separate byte buffer for packed data. The name `index` belongs to the current row in an `each` loop.
- Give every field a positive compile-time count. You can use a constant expression such as `Particle[2 * N]`. Use the original inline form for a one-off layout.
- A host receives columns such as `sparks.x` and `embers.x` with their original offsets. A named layout adds no host argument, pointer, type tag or runtime lookup.

### Keep an earlier position

Take a local snapshot before moving a particle. Change a second copy, then save the earlier position for the trail.

```veyra
struct Particle { x: real, y: real, vx: real, vy: real }

field sparks: Particle[4096]
field trail: Particle[32]

pub fn main() -> real {
    sparks[3] = Particle(x: 10.0, y: 1.0, vx: 8.0, vy: 2.0)
    let before = sparks[3]
    var next = before
    next.x += next.vx * 0.25
    next.y += next.vy * 0.25
    sparks[3] = next
    trail[0] = before
    return next.x
}
```

[Run the trail and its test](../examples/particle-trail.vey). The spark ends at `(12, 1.5)`. The trail keeps `(10, 1)`.

- The constructor takes each member exactly once by name. Expressions run in the order you write them. A second struct with the same members is a different type.
- A row, an `each` binding or a local record can supply a value. A `let` snapshot is fixed. With `var`, write individual members or replace the value. The optional annotation in `let origin: Particle = sparks[i]` checks the type.
- A whole-row assignment checks its destination once, then computes every member before replacing the row. A failed expression leaves the replacement unfinished without committing any of its member stores. Earlier effects, such as a function incrementing a counter, still apply. The operation has no cross-thread atomicity guarantee.
- The compiler uses one scalar slot per member. For one coordinate, read `sparks[i].x` directly. Whole records are local values in serial code. Use direct column access in a kernel. Constructors follow the 128-argument limit.

### Pass a record and return the next one

A step function can take the current ball and return the next one. The caller decides which of them to keep.

```veyra
struct Ball { height: real, speed: real, bounces: int }

fn fall(ball: Ball, dt: real) -> Ball {
    let speed = ball.speed - 10.0 * dt
    let height = ball.height + speed * dt
    if height < 0.0 {
        return Ball(height: 0.0, speed: -speed * 0.5, bounces: ball.bounces + 1)
    }
    return Ball(height: height, speed: speed, bounces: ball.bounces)
}

pub fn main() -> real {
    let ball = Ball(height: 1.0, speed: 0.0, bounces: 0)
    let later = ball |> fall(0.125) |> fall(0.125)
    return ball.height - later.height
}
```

This prints `0.46875`. The original ball stays at height `1.0`. [Run a longer fall with its tests](../examples/bounce.vey). It records every step and prints `0.15625`, the height of the second arc.

- **By value.** A parameter is a read-only copy. To change it, start with `var next = ball` and return `next`. The function cannot reach the caller's variable or row.
- **Where it fits.** Use a constructor, a local record, a field row, a call or a choice such as `a.height > b.height ? a : b` as an argument or after `return`. `match` can choose a record too. Read one member of a result with `fall(ball, 0.1).height`.
- **Equality.** `==` and `!=` compare two records of the same type member by member. A NaN member makes them unequal, as it does for a single number.
- **Cost.** A record travels as separate scalars. A call allocates no memory for it, and recursion is safe. Private signatures allow up to 1,000 input and 1,000 result values. Host functions accept up to 128 input slots after expanding any records.
- **Host functions.** An exported function can take or return a struct made of int, bool, real and double leaves. Declare the type before its first use. A record parameter has no default. A scalar after it can have one. Kernels and flows continue to use real parameters.
- **Field order.** In [the Ball example](../tests/host/ball.vey), `step(b: Ball, dx: real = 0.5, hits: int = 1)` accepts `b.pos.x`, `b.pos.y`, `b.active`, `b.hp`, then `dx` and `hits`. Run `build/veyra run tests/host/ball.vey step 1 2 true 9` to get `[1.5,2,true,8]`. The [host interface](../compiler/README.md#embed-a-native-library) documents the Wasm and C representations.

### Store and update a value

~~~veyra
struct Point { x: real, y: real }
struct Actor { pos: Point, hp: int }
const HOME = Point(x: 2.0, y: 0.0)
state player = Actor(pos: HOME, hp: 5)
buffer actors: Actor[2] = [Actor(pos: HOME, hp: 3); 2]
pub fn advance(k: real) -> real {
    let delta = Point(x: 2.0, y: 1.0)
    player.pos = player.pos + delta * k
    actors[0] = Actor(..player, hp: 7)
    return dot(actors[0].pos, delta)
}
~~~

A nested type must be complete before its parent. Members are stored in declaration order. Hosts see `player.pos.x` as a global and `actors.pos.x` as a column. A fixed buffer of records uses the column layout of a named field. Scalar views and slices still require a single column. Assignment evaluates the entire new value before writing. A copy starts with the expression following `..`, then evaluates the named replacements in source order.

A flat struct with all `real` or all `double` members supports unary signs, addition and subtraction with the same declared type, multiplication by a scalar on either side, and division by a scalar. Use `dot(a, b)`, `length(v)` and, for three members, `cross(a, b)`. Operands run once from left to right. Multiplication and addition round separately. See the [vector tests](../tests/vectors.vey) and the [storage tests](../tests/aggregate-storage.vey).

## One of several cases

A slime sleeps, wanders or leaps. Only a sleeping slime needs a countdown, and only a leaping one needs an upward speed. An `enum` lists the cases and gives each its own payload. `match` reads the payload of the case that is there.

```veyra
enum Mood { Asleep(left: int), Wander(dir: real), Leap(rise: real, dir: real), Splat }

field slimes: Mood[4]

fn next(mood: Mood) -> Mood = match mood {
    Mood.Asleep(left) => left > 0 ? Mood.Asleep(left - 1) : Mood.Wander(dir: 1.0),
    Mood.Wander(dir) => Mood.Leap(rise: 2.0, dir: dir),
    Mood.Leap(rise, dir) => rise > -2.0 ? Mood.Leap(rise - 1.0, dir) : Mood.Splat,
    Mood.Splat => Mood.Asleep(left: 2),
}

pub fn main(ticks: int = 4) -> real {
    var height = 0.0
    repeat ticks {
        slimes[0] = next(slimes[0])
        match slimes[0] {
            Mood.Leap(rise, _) => { height += rise }
            else => {}
        }
    }
    return height
}
```

This prints `3`. The slime wakes on the first tick, then rises by 2, 1 and 0. [Run four slimes that react to a hero](../examples/slime.vey). That program prints `8`.

Delete the `Mood.Splat` arm and check the file again. The compiler names what is missing.

```text
slime.vey:5:31  V8010  This match leaves out Mood.Splat. Handle each case or end with else.
```

### Read a value with match

- **As a value.** Write `pattern => expression` and separate the arms with commas. All arms give the same type. They can also give a record or an enum.
- **As a statement.** Write a block after each `=>`. Arms can use `return`, `break` and `continue`. If every arm returns, nothing needs to follow the match.
- **Payload names.** `Mood.Leap(rise, dir)` names the payloads in declared order. Write `_` to skip one or `Mood.Leap` to skip all. The names are read-only and keep their values, even if the arm changes the matched variable.
- **Every case.** A match on an enum handles each case or ends with `else`. `_` means the same as `else`. A repeated case and an `else` with nothing left to cover are errors, so adding a case later points at each match that needs a decision.
- **Constants.** `match key { 0 => 1, 1 => 10, else => 1000 }` chooses by a scalar. Use `else` for values the earlier arms do not cover. One match takes up to 96 arms.

A range `0..5` includes 0 through 4. Use `0..=5` to include 5. Integer ranges cannot overlap. A complete partition of `int`, `u32`, `i64` or `u64` needs no default. Endpoints use the matched type. This remains exact above 2⁵³. The range `0..18446744073709551615` leaves the last `u64` out. Both boolean cases also cover a boolean without a default. Group enum cases as `.Up | .Down => true`. Patterns that bind a payload need separate arms. A guard such as `.Done(n) if n > 2 => .Done(n + 1)` runs only after the case matches. It leaves the case open for a later arm. [Example with both kinds of match](../tests/patterns.vey).

### Return nothing from a lookup

A private helper may return `int?`. Return an ordinary int on success or `none` on failure. You can use both in a single expression such as `fn first(n: int) -> int? = n > 0 ? 0 : none`. A return type, parameter, annotated binding or `guard let` gives `none` its type inside `if`, `?:` and `match`. A local name already bound to `none` keeps its original meaning. Use `guard let slot = find(item) else { return false }` before indexing or `let slot = find(item) else 0` for a lazy default. The two-slot representation keeps every int including -1 and the signed minimum. An explicit enum also works when more cases or payloads are useful. [Lookup tests](../tests/option.vey).

A search can come back empty. A special number such as `-1` is easy to use as an index by mistake. An enum with two cases makes the caller handle both.

```veyra
enum Found { Nothing, At(slot: int) }

buffer keys: int[4] = [12, 7, 30, 0]

fn find(key: int) -> Found {
    for i in 0..4 {
        if keys[i] == key {
            return Found.At(i)
        }
    }
    return Found.Nothing
}

pub fn score(key: int) -> int = match find(key) {
    Found.At(slot) => slot * 10,
    Found.Nothing => -1,
}

pub fn main() -> int = score(30) * 100 + score(5)
```

This prints `1999`. Key 30 sits in slot 2 and gives 20 points. Key 5 is missing and gives -1. For a plain yes or no, compare with `find(key) != Found.Nothing`. Use `int?` for this two-way choice when the only payload is a slot. An enum can also distinguish several reasons why a lookup failed.

### Store and compare cases

- A payload can be `int`, `bool`, `real`, `double` or a previously declared struct or enum. Give it by position or by name, as in a call. Two cases can use the same payload name. An enum cannot contain itself by value. For a tree, store the index of a child in a buffer.
- An enum value works like a record. Keep it in a local variable or a field row, pass it to a private function and return it. `==` compares the case and the payloads of that case.
- A zeroed row is the first case with zero payloads. Choose the first case with that in mind. Use `state phase: Phase = .Menu` to specify the starting case explicitly.
- `field slimes: Mood[4]` stores a column for the case number and one for each payload name. The host reads `slimes.tag`, `slimes.left`, `slimes.dir` and `slimes.rise`. The manifest lists the cases in order under `enums`. A payload that the current case does not use is written as zero. If two payloads share a name with different types, the later column adds its type, such as `value_real`.
- A host can edit a case number. An unknown active case stops the program with V3001 when the row is read. For a nested payload the manifest has one column per leaf, such as `items.event.item.where.x`. A nested tag is checked only when all enclosing cases use that payload. Equality ignores inactive columns even if the host left stale data there. [Try a delivery with nested items](../tests/nested.vey).
- State, constants, fixed buffers and struct members accept enum values. An enum or a struct that contains an enum stays inside Veyra. Use a function that checks host input before constructing the case. In a named module, `pub enum` makes the type and its cases available to an import. The 0.3.0 downloads do not have enums. Build from source to use them.

## One function for several buffers

To sort and search a numeric buffer, include [Numeric](../library/numeric.vey) and import `sort`, `lowerBound` or `findFirst`. A private function can declare one numeric type parameter, as in `fn largest<T: number>(items: T[]) -> T`. The compiler checks and emits three concrete functions for int, real and double. Arguments choose the matching function. Mixed element types, byte views, boolean inputs and generic host exports are rejected. The three copies have a code size cost even if a program calls only one.

~~~sh
build/veyra test tests/host/numeric.vey --with library/numeric.vey
~~~

A sound meter reads samples from two tracks. The tracks have different lengths. Give the helper a parameter of type `real[]` and it can read either one. Pass `lead[1..4]` to meter just the middle three samples. The first element inside the helper is then `lead[1]`.

```veyra
buffer lead: real[] = [0.0, 0.5, -0.25, 0.75, 0.0]
buffer bass: real[] = [0.25, -0.5]

fn energy(samples: real[]) -> real {
    var total = 0.0
    for value in samples {
        total += sqr(value)
    }
    return total
}

pub fn main() -> real {
    buffer pulse: real[] = [0.5, 0.0, -0.5]
    return energy(lead[1..4]) + energy(bass) + energy(pulse)
}
```

[Run the example with its assertions](../examples/buffer-parameters.vey). It prints `1.6875`. Change `1..4` to `1..3` and run the program again. The result falls by `0.5625`, the square of the sample you left out.

Buffer parameters are available from the 0.3.0 source line. On 0.2.1, `byte` is a storage type and all function parameters are scalars. That compiler reports V8007 for `fn first(b: byte[])`. Run `veyra --version` to check which command your shell selected. A 0.2.1 project can keep a module buffer and pass an index and length to its helper.

```veyra
buffer labels: byte[] = [1, 2]

fn first(b: byte[]) -> int = int(b[0])

pub fn main() -> int = first(labels)
```

This returns `1`. The top-level entry takes no arguments. The helper borrows a range only for the duration of a call. Export a scalar entry that accepts a checked offset and length if another language needs to select the range.

- Pass a fixed module buffer, a local buffer, or an earlier buffer parameter. The call carries its position and length. It allocates no new element storage.
- Use `int[]`, `real[]`, `double[]`, `bool[]`, `byte[]`, `u32[]`, `i64[]` or `u64[]`. Match the declared storage. A byte reads as an integer from 0 to 255, yet a `byte[]` cannot be passed to an `int[]` parameter.
- Use `for value in a` to read each element. Write `for i, value in a` when you also need its zero-based position. Both forms work on a named buffer or a buffer parameter. For a window, position zero is its first element. Both bindings are immutable. Each iteration reads its element once on entry, so changing the owner can change future elements while the current value stays put.
- Use `a.len` and `a[i]` inside the helper. Forwarding `a[start..end]` to another helper is allowed, including an empty range. Both endpoints are required. They run once in source order. The bounds are `0 <= start <= end <= a.len`. Invalid constants fail compilation when the length is known. A dynamic error traps before the next argument runs.
- By default, the parameter is read-only and live. Two read-only arguments can refer to overlapping elements. If a function updates the original module buffer by name, later reads see those writes. Keep the owner unchanged if a calculation needs stable input.
- A buffer parameter can only be used during a call. It cannot be returned, assigned to another variable, or stored in program state. The helper is private. A public wrapper can accept scalar indices and select a range inside the program. Kernels, flows and growable collections keep their own interfaces.

For example, `energy(lead[2..2])` returns zero. Reading element zero of that empty interval would trap. In a traced WebAssembly build the debugger shows the parameter's length and the invalid index.

## Local arrays and persistent arrays

Use `buffer` for either array. **Where you declare it controls how long its values last.**

- Outside a function, the values belong to the program instance and survive the next call.
- Inside a function, the array is local. Each call starts from the given values, or from zero if no values were supplied.

Suppose a game gives you one point for each different target you hit in a round. You hit target 2 three times. It earns one point.

```veyra
// Score each target once.
buffer shots = [2, 0, 2, 1, 2, 0]

pub fn main() -> int {
    buffer hit: bool[4]
    var score = 0
    for i in 0..shots.len {
        let target = shots[i]
        if !hit[target] {
            hit[target] = true
            score += 1
        }
    }
    return score
}
```

Read `hit[2]` as “Have I already hit target 2 in this round?” A check mark means yes.

| Shot | Target 0 | Target 1 | Target 2 | Target 3 | Score |
| --- | :---: | :---: | :---: | :---: | ---: |
| Start | · | · | · | · | 0 |
| 2 | · | · | ✓ | · | 1 |
| 0 | ✓ | · | ✓ | · | 2 |
| 2 again | ✓ | · | ✓ | · | 2 |
| 1 | ✓ | ✓ | ✓ | · | 3 |
| 2 again | ✓ | ✓ | ✓ | · | 3 |
| 0 again | ✓ | ✓ | ✓ | · | 3 |

The function returns **3**. Run it again with the same shots and you get **3** again. Move the line `buffer hit: bool[4]` above `main` and leave the marks in place. The second round now scores **0**.

| What the game needs | What to use |
| --- | --- |
| The list of shots, available after the function returns | `buffer shots` |
| One number that changes as you score | `var score` |
| A private checklist for just this round | `buffer hit` inside `main` |

Try [the full example](../examples/targets.vey). Change the last `0` to `3`. All four targets now score. Restore the original list before running the tests.

```sh
./build/veyra run examples/targets.vey
./build/veyra test examples/targets.vey
```

### When does this save memory?

Two functions that run one after the other can share temporary storage. If one calls the other while still using its own array, both arrays need separate space. The compiler calculates the reservation before the program runs. There is no heap allocation on entry. Clearing the elements still takes time. Keep a large map in a regular buffer if you only change a few tiles per frame.

The [larger arena example](../examples/scratch.vey) has two tasks. First count the occupied cells in a wave. Then count repeated projectile hits. Each task uses 4,096 integers. A third array in the calling function keeps the results.

| Array | Time in use | Bytes for elements |
| --- | --- | ---: |
| `heat` | First task only | 16,384 |
| `hits` | Second task only | 16,384 |
| `frame` | Across both tasks | 64 |

The first two arrays share a slot. The temporary reservation is **16,384 + 64 = 16,448 bytes**. Giving each array its own permanent space would take 32,832 bytes before any alignment. The four public display counters use another 16 bytes either way.

```sh
./build/veyra inspect examples/scratch.vey
./build/veyra run examples/scratch.vey main 17
./build/veyra test examples/scratch.vey
```

The run counts 906 occupied cells and 11 repeated hits. It combines the two counts as `906 * 1000 + 11`, returning `906011`. Inspection gives `footprint.payload = 16` bytes and `footprint.scratch = 16448` bytes. The report calls this reusable space `scratch`. It omits the field if a build uses no temporary arrays. Alignment and unused page tails are counted separately.

### Lifetime rules

- Declare local arrays at the start of a function or test, before executable statements. Give each a positive constant length. A call always starts with the declared initial state, even after an earlier call returned early or trapped.
- A temporary name belongs only to its function or test. Read and write indexed elements, use `.len`, or fill a range. Return an element or pass the buffer to a private helper. The buffer itself cannot outlive this call.
- Local buffers accept `byte`, `int`, `bool`, `real`, `double`, `u32`, `i64` and `u64`. For example, `buffer hit = [false; 4]` works in either position. Lists of literal values, explicit element types and repeated constants follow the same rules in both scopes. Runtime lengths are rejected. Use a list for growable data or a module-level buffer for persistent values.
- The compiler builds a conservative call graph, including helpers and pipelines. A direct or indirect cycle that can re-enter an owner is rejected. Recursion without an owned temporary is permitted. A helper called through that recursion still reserves its own space alongside its active callers.
- The compiler keeps separate temporary storage by element representation. For each family it reserves the longest simultaneously active chain, including the owner’s local buffers. The temporary figure sums these family peaks. It can exceed the largest sum along one mixed-type path. This preserves typed native access without unsafe pointer casts.
- Each slab begins at a 16-byte boundary. Alignment, permanent storage, scratch and the declared upper bounds of growing data must fit `--max-bytes`. The program performs no heap allocation to enter a scratch scope.
- With metering enabled, entry still costs one unit. Initializing a temporary costs one extra unit per element. An insufficient budget stops the call before that array is written. Prior user writes elsewhere are not rolled back.
- Ordinary test builds validate scratch scopes and initialize them per generated sample. Unpublished test bodies add no storage to a release module. Kernel and flow bodies cannot declare local arrays. Give parallel workers disjoint rows of a fixed column.
- The same compiled Wasm module may be instantiated multiple times. Give each concurrent native caller its own library state. Serialize access to any one instance, including host callbacks. The standalone C module has a single state.

A local name can shadow an ordinary module buffer. The original module value is still visible outside the function. Duplicate declarations in the same scope are rejected. Local slots do not appear in the public buffer list. A host with raw access to Wasm linear memory can still inspect or corrupt the bytes. A local buffer guarantees initialization for language-level use. It does not cryptographically erase memory on exit or provide a security boundary against a hostile host.

### Diagnostics

| Code | What to change |
| --- | --- |
| `V2610` | Move the declaration before the function’s first executable statement. |
| `V2611` | Move the temporary owner outside the recursive cycle. |
| `V2612` | Use fixed, disjoint rows for a kernel, or own the temporary in an ordinary serial function. |
| `V2613` | Supply a positive compile-time count that fits the supported address range. |
| `V2614` | Use a named call whose lifetime the compiler can establish. |
| `V2616` | Replace the older `scratch` spelling with `buffer` to use an initializer. |
| `V8013` | Reduce the simultaneous footprint or increase the declared storage budget. |

## Data-parallel code

The [lamp simulation](../examples/flow.vey) has two passes. The first updates a position on each row. The second reads the resulting position to set a light level. The compiler checks the row accesses of a `kernel` before it can dispatch in parallel. A `flow` preserves the order of its kernel calls. A CPU host can choose the number of threads. The WebGPU interface includes source for the shader, uniform values and the columns each pass reads or writes. A graphics application still needs a device and a host to submit work.

A plain `fn` can also update a row using the results of a previous row. Use that form for a running total or other loop-carried dependency. [Catch rain between ridges](../examples/tour/basin.vey) uses the tallest ridge seen so far.

## Machine learning

```veyra
net Dial[1] { 1 linear }

pub fn main() -> real {
    Dial.seed(42)
    repeat 200 {
        for i in 0..3 {
            let x = real(i - 1)
            Dial.input[0] = x
            Dial.target[0] = 2.0 * x + 1.0
            Dial.train(rate: 0.05, momentum: 0.3)
        }
    }
    Dial.input[0] = 0.25
    Dial.predict()
    return Dial.output[0]
}

test "interpolate" {
    assert abs(main() - 1.5) < 0.001
}
```

The network learns from three points. It then predicts a fourth point that never appeared in the loop. The [flight controller](../examples/ten/flight.vey) compares a learned controller with a recording in a different wind.

For explicit math, `tensor` holds a vector or matrix. `causal` restricts how far a row can look ahead during attention. `dotI8` multiplies packed signed bytes with a 32-bit sum. The [decoder](../examples/ledger/transformer.vey) combines signed dot products with rotary positions, normalization and a cache. Its weights are separate from the source.

## Reviewing test snapshots

A test can compare one int or bool with a literal. For example, `expect cost(3) == 9` checks both the kind of the result and its value. To record the first value, write `expect cost(3)` and preview the changes.

```sh
./build/veyra test prices.vey --update
./build/veyra test prices.vey --update -o prices.review.vey
```

The preview shows the file, line, old literal and proposed value. Add `--json` for original UTF-8 byte offsets. A new file is created only after every test and a second run of the changed source succeed. Review that file against the original before accepting it. Put the copy beside the original to keep relative imports working. An existing file is never overwritten.

Only the last source unit can receive edits. Every snapshot must run once during an update. Use `assert` for properties, loops, computed expectations, and floating-point comparisons with a tolerance. The updater leaves assertions and comments alone. See [the regression tests](../tests/host/snapshots.py).

## Running, tracing and shipping

| Goal | Command |
| --- | --- |
| Check a file with structured diagnostics | `./build/veyra check sum.vey --json` |
| Inspect exports, memory and views | `./build/veyra inspect examples/current.vey` |
| Produce WebAssembly with trace callbacks | `./build/veyra build examples/current.vey --trace -o build/current.wasm` |
| Run a parallel program locally | `./build/veyra run examples/flow.vey --threads 4` |
| Link an executable | `./build/veyra build sum.vey --native -o build/sum` |
| Generate a static library and its C header | `./build/veyra build sum.vey --lib --prefix totals -o build/totals.a` |
| Prepare a small task for an assistant | `./build/veyra focus sum.vey main` |

A `view` describes a chart of real program storage. [Particle motion](../examples/current.vey) exposes a path and a plot of one coordinate. The compiler records their definitions in metadata. A host can show them live or use the debugger callbacks to render a timeline. [Read the host interface](../compiler/README.md#debugging-and-replay).

Read the [examples directory](../examples/README.md), [agent workflow](agents.md) and [compiler limits](../compiler/README.md#unicode-and-workspace-limits) for more detail.
