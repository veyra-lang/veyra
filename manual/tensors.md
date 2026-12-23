# Tensors and attention

A tensor is a fixed-size vector or matrix of `real` values. Matrix storage is row-major. The compiler checks dimensions before generating the arithmetic. Each declaration accepts at most 16,777,216 elements, subject to the total memory limit.

## One dense layer

```veyra
tensor features[1, 3]
tensor weights[2, 3]
tensor bias[2]
tensor scores[1, 2]

pub fn main() -> real {
    features[0, 0] = 2.0
    features[0, 1] = -1.0
    weights[0, 0] = 0.5
    weights[1, 1] = 1.0
    affine(features, weights, bias, scores)
    softmax(scores)
    return scores[0, 0]
}

test "first class wins" {
    let probability = main()
    assert abs(probability - 0.880797) < 0.00001
}
```

`affine` treats each row of the weight matrix as one output unit. The two logits here are 1 and −1. `softmax` normalises each row in place. The first probability is about 0.881.

## Operations

| Call | Inputs and output |
| --- | --- |
| `dot(a,b)` | Equal shapes or equal-length real buffers. Returns a scalar. |
| `dot(a,i,b,j,n)` | Dot product over two contiguous slices of constant length n. |
| `matmul(a,b,c)` | `[m,k]` times `[k,n]` writes `[m,n]`. |
| `affine(x,w,b,y)` | `[batch,in]` times transposed `[out,in]` plus bias `[out]` writes `[batch,out]`. |
| `normalize(v)` | Divide a vector by its Euclidean length unless it has zero length. |
| `cosine(a,b)` | Cosine similarity of equal vectors. Zero if either has zero length. |
| `softmax(x)` | Normalise a vector or each matrix row. |
| `argmax(v)` | First index attaining the maximum of a vector. |
| `attention(q,k,v,out)` | Queries `[m,d]`, keys `[n,d]` and values `[n,c]` write `[m,c]`. |
| `causal(q,k,v,out)` | The same operation with m equal to n and later keys masked. |

A distinct output tensor is required for operations with a separate output parameter. Matrix indexing needs both coordinates. The checker catches a constant index outside either dimension. A dynamic out-of-range index traps at runtime.

## What precision buys

`normalize` and `cosine` square values and accumulate in double precision before returning a real result. For example, 10²⁰ fits in a `real` but its square overflows. At 10⁻²⁵, squaring in single precision would lose the entire signal. A zero vector stays zero.

```veyra
tensor a[2]
tensor b[2]

pub fn main() -> real {
    a[0] = 1.0e20
    b[0] = 1.0e-25
    normalize(a)
    return cosine(a, b)
}

test "same direction" { assert main() == 1.0 }
```

For sufficiently wide `matmul` outputs, inspect the manifest for `f32x4-columns`. The compiler accumulates several adjacent columns at once while preserving the original order of k terms in every sum. It handles leftover columns with a scalar loop. This also applies to eligible hand-written loops over flat buffers, including `f64x2-columns` for doubles. Metering, aliasing or an unproved address can prevent this transformation.

## Look inside one attention head

```veyra
tensor q[3, 2]
tensor k[3, 2]
tensor v[3, 1]
tensor result[3, 1]

pub fn main() -> real {
    v[0, 0] = 3.0
    v[1, 0] = 9.0
    v[2, 0] = 90.0
    causal(q, k, v, result)
    return result[1, 0]
}

test "future values cannot leak into row one" {
    assert abs(main() - 6.0) < 0.0001
    assert abs(result[2, 0] - 34.0) < 0.0001
}
```

All queries and keys are zero, so the permitted weights are equal. Row one sees 3 and 9. Row two sees all three values. Replace `causal` with `attention` to let every query read the final value. The first assertion will fail.

The implementation uses a running maximum and normalisation term to avoid allocating a full matrix of scores. The [Attention Atlas](https://veyra-lang.github.io/veyra/d/attention/) deliberately passes an identity matrix as values to make individual weights visible.

The algorithm follows [scaled dot-product attention](https://arxiv.org/abs/1706.03762) and the [online softmax normaliser](https://arxiv.org/abs/1805.02867). The current operators handle forward computation. Automatic gradients are specific to the [dense network declaration](learning.md).
