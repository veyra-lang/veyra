# Numerical reference

Numeric built-ins are functions. Calls to ordinary functions can use named arguments. Built-ins take positional arguments.

## Scalar operations

| Operation | Domain | Result |
| --- | --- | --- |
| `abs(x)` | Number | Magnitude. The smallest int wraps to itself |
| `min(a,b)`, `max(a,b)` | Same numeric type | Smaller or larger value |
| `clamp(x,lo,hi)` | Same numeric type | `min(max(x,lo),hi)` |
| `sqr(x)` | Number | Square, evaluating x once |
| `sqrt(x)` | Float | Square root |
| `floor(x)`, `ceil(x)` | Float | Round down or up |
| `trunc(x)` | Float | Round toward zero with a float result |
| `round(x)` | Float | Nearest integer, ties to even |
| `fract(x)` | Float | `x - floor(x)` |
| `sat(x)` | Float | Clamp to [0,1] |
| `mix(a,b,t)` | Float | `a + (b-a)*t`, including extrapolation |
| `smooth(x)` | Float | Cubic smoothstep on a saturated input |
| `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `tanh` | Float | Trigonometric or hyperbolic functions |
| `atan2(y,x)`, `pow(x,y)` | Float | Angle or power |
| `exp`, `log`, `log2`, `log10` | Float | Exponential and logarithms |
| `popcnt(x)`, `clz(x)`, `ctz(x)` | int | Set bits, leading zeros or trailing zeros |
| `floatBits(x)`, `fromBits(x)` | real or int | Reinterpret a 32-bit pattern |

A float here is either `real` or `double`. Unsuffixed decimal literals usually select `real`. Most transcendental functions use the host math implementation. Check the manifest for the actual imports.

```veyra
pub fn main() -> real {
    let a = -1.25
    let f = fract(a)
    return mix(4.0, 8.0, f)
}

test "round to the even neighbour" {
    assert round(2.5) == 2.0
    assert round(3.5) == 4.0
    assert main() == 7.0
}

test "bit positions" {
    assert popcnt(0b1101) == 3
    assert ctz(0) == 32
    assert clz(1) == 31
    assert fromBits(floatBits(1.25)) == 1.25
}
```

## Reproducibility

A dot product with at least four values uses four partial sums and a fixed horizontal reduction. A manually written left-to-right float sum may round differently. For numerical tests, specify a tolerance before looking at a result.

```veyra
fn close(a: double, b: double, tol: double = 1e-8f64) -> bool =
    abs(a - b) <= tol * max(1.0, abs(b))

test "mixed absolute and relative tolerance" {
    assert close(1.0, 1.0 + 1e-10f64)
    assert !close(1.0, 1.01)
}
```

Use integers for counters, IDs and deterministic game decisions. Keep time steps explicit. A frame tick based on wall time can change a trajectory even when arithmetic is identical.
