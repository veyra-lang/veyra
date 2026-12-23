# Expressions and functions

A file declares functions, constants, storage and optional tests. The compiler resolves functions across all input files. Declarations used to size storage must already be known. An identifier can contain Unicode letters, digits, combining marks and underscores. Start it with a letter or underscore.

## Values and bindings

```veyra
const BASE = 12
state visits = 0

fn discount(cost: int, percent: int = 20) -> int {
    let reduction = cost * percent / 100
    return cost - reduction
}

pub fn main() -> int {
    var price = BASE * 10
    price = discount(price, percent: 25)
    visits += 1
    return price
}

test "an invoice" { assert main() == 90 }
```

`const` is a compile-time scalar. `state` is a mutable scalar stored per instance. Both appear at file scope. `let` is a local binding that cannot be reassigned, and `var` is mutable. An inferred type comes from the initializer. To choose another type, write `let price: double = 5.2`.

| Spelling | Width | Behaviour |
| --- | --- | --- |
| `int`, `i32` | 32 bits | Signed two's complement. Addition, subtraction and multiplication wrap. |
| `real`, `f32` | 32 bits | Single-precision floating point. |
| `double`, `f64` | 64 bits | Double-precision floating point. |
| `bool` | 32 bits in a regular buffer | `true` and `false`. A mask uses one bit per flag. |
| `byte` | 8 bits in storage | Available in byte buffers and packet fields. A buffer read is an `int`. |
| `void` | No result | The default result of a function without an arrow. |

Decimal fractions default to `real`. Write `1.0f64` for an explicit double. Numeric context can give an unsuffixed literal the expected type. Convert an existing binding explicitly with `int(x)`, `real(x)`, `double(x)` or `bool(x)`. Integer conversion of a floating value truncates toward zero and saturates at the signed limits. NaN converts to integer zero. Numeric conversion to bool tests for nonzero.

```veyra
const FRAME = 16ms
const TURN = 90deg
const BLUE = 0x00_00_ff
const FLAGS = 0b1100_1010

pub fn main() -> real = sin(TURN) * FRAME

test "units are scale factors" {
    assert abs(main() - 0.016) < 0.00001
    assert 500ms + 0.5s == 1.0
}
```

Milliseconds become seconds. Degrees become radians. Suffixes do not create dimension types. A metre and a second stored as `real` can still be added.

## Function calls

Use `pub` for a function to call from the host. A function can have a block or an expression body. Put parameters with defaults last. Positional arguments precede named arguments. A parameter supplied twice is an error.

```veyra
fn scale(x: real, from: real = 0.0, by: real = 1.0) -> real =
    (x - from) * by

pub fn main() -> real =
    12.0 |> scale(by: 0.25, from: 4.0) |> clamp(0.0, 1.0)

test "a pipeline feeds the first parameter" { assert main() == 1.0 }
```

The pipe passes the expression on its left as the first argument of the next call. Arguments with side effects are evaluated in source order. The compiler can rearrange their already computed values into parameter order.

## Branches and loops

```veyra
fn label(n: int) -> int = match n {
    0 => 10,
    1 => 20,
    _ => 99
}

pub fn main(limit: int = 6) -> int {
    guard limit > 0 else { return 0 }
    var score = 0
    for i in 0..limit {
        unless i % 2 == 0 { continue }
        score += label(i)
    }
    return score
}

test "exclusive end" { assert main() == 208 }
```

An `if` condition is boolean. `unless` negates it. A `guard` failure block must leave its path with `return`, `break` or `continue`. A `match` is an expression with constant cases and a required final `_` alternative. All arms must agree on their type. Use `condition ? first : second` for a two-way expression.

`0..n` excludes n. `0..=n` includes it. Ranges advance by one and evaluate their endpoints once. `repeat n` omits the counter. Use `while` for a descending or data-dependent loop. The index of a range is immutable.

```veyra
pub fn main(n: int = 10) -> int {
    var a = 0
    var b = 1
    repeat n { a, b = b, a + b }
    return a
}

test "simultaneous update" { assert main() == 55 }
```

Both right-hand expressions finish before the paired assignment changes either destination. Destinations must be distinct mutable scalar bindings.

## Operator order

From tightest to loosest, with parentheses available at every level.

| Group | Operators |
| --- | --- |
| Postfix | Function call, indexing and member access |
| Unary | `!`, `~`, unary `+` and `-` |
| Product | `*`, `/`, `%` |
| Sum | `+`, `-` |
| Shift | `<<`, `>>`, `>>>` |
| Order | `<`, `<=`, `>`, `>=` |
| Equality | `==`, `!=` |
| Bit sets | `&` then `^` then `\|` |
| Boolean | `&&` then `\|\|` |
| Pipe | `\|>` |
| Choice | `?` and `:` |

Integer division truncates toward zero. A zero divisor traps for integer division and remainder. Dividing the smallest signed integer by −1 also traps. The remainder in that case is zero. Shifts use the low five bits of the shift count. `>>` copies the sign bit. `>>>` fills from the left with zeros.

Boolean conjunction and disjunction short-circuit. A conditional expression evaluates only its selected branch. A compiler transformation may evaluate both sides when doing so cannot introduce a side effect or a trap.

## Source conventions

Use `//` or `#` for a line comment. Block comments between `/*` and `*/` can nest. Semicolons between statements are optional. Place a returned expression on the same line as `return`. Braces delimit blocks. The editor uses one-based diagnostic lines, with column offsets counted in UTF-16 code units.
