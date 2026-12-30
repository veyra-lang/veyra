"""Reproduce the ReplayMath constants with Python's decimal arithmetic only."""
from decimal import Decimal as D, localcontext
from math import factorial
from pathlib import Path
import sys


def odd(t, alternating):
    """atan(sqrt(t))/sqrt(t), or atanh(sqrt(t))/sqrt(t)."""
    total, power = D(0), D(1)
    for k in range(300):
        value = total + power / (2 * k + 1)
        if value == total:
            return total
        total = value
        power *= -t if alternating else t
    raise ArithmeticError("series did not converge")


def circular(t, offset):
    """Evaluate sin(sqrt(t))/sqrt(t) or cos(sqrt(t))."""
    total, power = D(0), D(1)
    for k in range(120):
        value = total + power / factorial(2 * k + offset)
        if value == total:
            return total
        total = value
        power *= -t
    raise ArithmeticError("series did not converge")


def interpolate(pi, size, a, b, f):
    # First-kind Chebyshev roots, Newton differences, then power coefficients.
    nodes = [(a + b + (b - a) * circular((pi * (2 * i + 1) / (2 * size)) ** 2, 0)) / 2
             for i in range(size)]
    weights = [f(t) for t in nodes]
    for k in range(1, size):
        for j in range(size - 1, k - 1, -1):
            weights[j] = (weights[j] - weights[j - 1]) / (nodes[j] - nodes[j - k])
    result = [weights[-1]]
    for i in range(size - 2, -1, -1):
        next_row = [weights[i]] + result
        for j, v in enumerate(result):
            next_row[j] -= nodes[i] * v
        result = next_row
    return result


def produce(precision):
    with localcontext() as ctx:
        ctx.prec = precision
        pi = 16 * odd(D(1)/25, True) / 5 - 4 * odd(D(1)/239**2, True) / 239
        half = pi / 2
        head = D(int(half * 2**26)) / 2**26
        ln2 = D(2).ln()
        switch = D(2).sqrt() - 1
        values = {
            'HALF_PI': half, 'TWO_OVER_PI': 1/half, 'PIO2_HEAD': head,
            'PIO2_TAIL': half-head, 'TAN_EIGHTH': switch, 'LN2': ln2,
            'LOG2_E': 1/ln2, 'SQRT_TWO': D(2).sqrt(),
        }
        digits = int((2/pi) * D(2)**216)
        kernels = {
            'polySin': (7, D(0), (pi/4)**2, lambda x: circular(x, 1)),
            'polyCos': (7, D(0), (pi/4)**2, lambda x: circular(x, 0)),
            'polyAtan': (11, D(0), switch**2, lambda x: odd(x, True)),
            'polyExp': (12, -ln2/2, ln2/2, lambda x: x.exp()),
            'polyLog': (8, D(0), switch**4, lambda x: odd(x, False)),
        }
        lines = ['    const ' + name + ' = ' + repr(float(value)) + 'f64'
                 for name, value in values.items()]
        lines += ['', '    fn limb(i: int) -> int = match i {']
        for index in range(9):
            digit = (digits >> (24 * (8-index))) & 0xffffff
            lines.append(f'        {index} => 0x{digit:06x},')
        lines += ['        _ => 0,', '    }']
        for name, spec in kernels.items():
            terms = [repr(float(value))+'f64' for value in interpolate(pi,*spec)]
            lines += ['', f'    fn {name}(t: double) -> double {{', '        var p = ' + terms[-1]]
            for term in reversed(terms[:-1]):
                lines.append('        p = p * t ' + ('- ' + term[1:] if term[0]=='-' else '+ ' + term))
            lines += ['        return p', '    }']
        return '\n'.join(lines)


if __name__ == '__main__':
    text = produce(100)
    if text != produce(140):
        raise SystemExit('Coefficients unstable at higher precision')
    if sys.argv[1:] == ['--check']:
        source = (Path(__file__).resolve().parents[1] / 'library/replay.vey').read_text()
        if text not in source:
            raise SystemExit('ReplayMath constants differ')
        print('ReplayMath constants verified at 100 and 140 decimal digits')
    else:
        print(text)
