"""Check nested masks, counted writes, guarded shifts and widened local values."""
from argparse import ArgumentParser
import json
from pathlib import Path
import random
import struct
import wasmtime
from optimizer import Compiler, ensure

LOW, HIGH = -(1 << 31), (1 << 31) - 1

MASKS = """buffer a: int[68]
buffer b: int[68]
buffer marks: int[68]
buffer x: real[68]
buffer out: real[68]
pub fn reflect() -> int {
    var n = 0
    for i in 0..67 {
        var v = x[i]
        if v < 0.0 {
            v = -v
            n += 1
        } else if v > 8.0 {
            v = 16.0 - v
            n += 1
        }
        out[i] = v
    }
    return n
}
pub fn nested() -> int {
    var n = 0
    for i in 1..66 {
        var v = x[i]
        if a[i] < 0 {
            if v < 2.0 {
                n += 1
                v = v * 2.0
            } else {
                n -= 1
                v = v - 1.0
            }
        } else {
            if v > 8.0 {
                v = 10.0 - v
                n += 1
            } else if b[i] >= 0 {
                if v != 0.0 {
                    v = 1.0
                    n += 1
                }
            }
        }
        out[i] = v
    }
    return n
}
pub fn counted() -> int {
    var n = 0
    for i in 0..67 {
        let d = x[i] * x[i] + x[i]
        out[i] = d
        var hit = 0
        if d >= 2.0 && d <= 8.0 { hit = 1 }
        marks[i] = hit
        n += hit
    }
    return n
}
pub fn observed() -> int {
    var n = 7
    for i in 0..68 {
        if a[i] < 0 { n += 1 }
        marks[i] = n
        if a[i] > 0 { n -= 1 }
    }
    return n
}
pub fn twoWrites() -> int {
    var n = 2147483640
    for i in 0..68 {
        if a[i] < 0 { n += 1 }
        marks[i] = i
        if b[i] >= 0 { n += 1 }
    }
    return n
}
pub fn otherLoop() -> int {
    var n = 2147483600
    for i in 0..68 {
        for j in 0..68 {
            if i == 0 { n += 1 }
            if j == 0 { n += 1 }
        }
    }
    return n
}
pub fn innerUpdates() -> int {
    for i in 0..2 {
        var x = 2147483643
        for j in 0..4 { x += 1 }
        if i == 0 { x += 1 }
        return x
    }
    return 0
}
pub fn badFlag() -> int {
    var n = 2147483540
    for i in 0..68 {
        var hit = 0
        if x[i] > 0.0 { hit = 1 }
        if i == 11 { hit = 1 + 1000 }
        marks[i] = hit
        n += hit
    }
    return n
}
pub fn duplicate() -> int {
    var n = 0
    for i in 0..68 {
        if a[i] > 0 { n += 1 }
        if b[i] < 0 { n += 1 }
        marks[i] = a[i] ^ b[i]
    }
    return n
}
pub fn slide() -> int {
    for group in 0..4 {
        let base = group * 17
        for j in 0..17 {
            let key = a[base + j]
            var p = base + j
            while p > base && marks[p - 1] > key {
                marks[p] = marks[p - 1]
                p -= 1
            }
            marks[p] = key
        }
    }
    return marks[0] +% marks[67]
}
pub fn stopEarly() -> int {
    var p = 64
    let floor = a[0] & 31
    let threshold = b[0]
    while p > floor && threshold < marks[p - 1] {
        marks[p] = marks[p - 1]
        p -= 1
    }
    return p
}
"""
WIDE = """buffer a: int[68]
buffer b: int[68]
buffer sums: i64[2]
state calls = 0
fn take(i: int) -> int { calls += 1 return a[i] }
pub fn squares() {
    var n = sums[0]
    for i in 1..66 {
        let d = a[i] - b[i]
        n += i64(d) * i64(d)
    }
    sums[1] = n
}
pub fn weighted() {
    var n = sums[0]
    for i in 0..68 {
        let d = a[i] + b[i]
        n += i64(d) * i64(b[i])
    }
    sums[1] = n
}
pub fn modulo() {
    var n = sums[0]
    for i in 0..68 {
        let d = a[i] -% b[i]
        n +%= i64(d) * i64(d)
    }
    sums[1] = n
}
pub fn unused() {
    var n = sums[0]
    for i in 0..68 {
        let d = a[i] - b[i]
        n += i64(a[i])
    }
    sums[1] = n
}
pub fn sideEffects() -> int {
    var n = sums[0]
    for i in 0..68 {
        let d = take(i)
        n += i64(d)
    }
    sums[1] = n
    return calls
}
pub fn invalid() {
    var n = sums[0]
    for i in 0..68 {
        let d = a[i + 1]
        n += i64(d)
    }
    sums[1] = n
}
"""


PRODUCTS = """buffer left: int[68]
buffer right: int[68]
buffer dest: int[68]
pub fn products() {
    for i in 0..67 { dest[i] = left[i] * right[i] }
}
pub fn twice() {
    for i in 0..67 { dest[i] = 2 * left[i] + right[i] * 2 }
}
pub fn changed() {
    for i in 0..67 { dest[i] *= left[i] }
}
pub fn distance() {
    for i in 1..67 {
        let delta = left[i] - right[i]
        let bias = right[i + 1] + left[i - 1]
        dest[i] = abs(delta * 2 + bias) + abs(2 * bias - delta)
    }
}
pub fn maskOff() {
    for i in 0..67 { dest[i] = left[i] == 0 ? 7 : right[i] * left[i] }
}
pub fn wrapped() {
    for i in 0..67 { dest[i] = left[i] *% right[i] + left[i] }
}
"""


def profiles(c, source, checked):
    ensure(c.vm['integerChecks'](c.store, int(checked)) == 0, 'mode')
    return [(c.instance(c.build(source, level, target=3)),
             json.loads(c.build(source, level, target=4))) for level in range(3)]


def compare(c, builds, name, data, *args):
    answers = []
    s = c.store
    for vm, meta in builds:
        vm['memory'].write(s, data)
        if '$integerFault' in vm:
            vm['$integerFault'].set_value(s, 0)
        try:
            result = vm[name](s, *args)
        except wasmtime.Trap as trap:
            ensure(trap.trap_code == wasmtime.TrapCode.UNREACHABLE, (name, trap))
            site = vm['$integerFault'].value(s) if '$integerFault' in vm else 0
            if site:
                info = dict(meta['integerFaults'][site-1])
                info.pop('site')
                result = (info, vm['$faultLeft'].value(s), vm['$faultRight'].value(s))
            else:
                result = ('bounds',)
        answers.append((result, vm['memory'].read(s)))
    ensure(answers[0] == answers[1] == answers[2], (name, [v[0] for v in answers]))
    return answers[0]


def scans(c):
    """Shifts across overlapping groups and loops with control transfers."""
    text = """buffer d: int[512]
buffer chars: byte[512]
pub fn forward(w: int) {
    for i in w..255 { d[i] = max(d[i], d[i - w] +% 13) }
}
pub fn boundedForward(seed: int) {
    let w = (seed & 63) + 1
    for i in w..255 { d[i] = max(d[i], d[i - w] +% 13) }
}
pub fn mixed(w: int) {
    for i in 64..319 {
        d[i] = (d[i - w] ^ d[i - w + 1]) +% d[i]
        d[i + 5] = d[i] -% 7
    }
}
pub fn backward(w: int) {
    for i in 64..319 { d[i + w] = d[i] +% d[i + 1] }
}
pub fn hold(w: int) {
    for i in 64..319 { d[i] = d[w] -% d[i] }
}
pub fn rare(w: int) -> int {
    var count = 0
    for i in 2..511 {
        let key = chars[i] & 15
        if key != w {
            if key == 0 { continue }
            if key == 3 { break }
            chars[i + 1] = 1
            count += 1
        }
    }
    return count
}
pub fn finalIndex(w: int) -> int {
    var k = w
    for i in 0..=511 {
        let v = chars[i]
        if v != 0 {
            d[k] = v
            k += 1
        }
    }
    return k
}
pub fn firstHit(w: int) -> int {
    for i in 1..=511 {
        let v = chars[i] >>> 2
        if v != w { return i }
    }
    return -1
}
"""
    for offset in range(8):
        text += f"""pub fn pack{offset}(w: int) -> int {{
    var k = 0
    var last = w
    for i in {offset}..512 {{
        let v = chars[i] >> {offset}
        if v != last {{
            d[k] = v
            k += 1
            last = v
        }}
    }}
    return k
}}
"""
    calls = errors = 0
    rng = random.Random(30951)
    for checked in (False, True):
        builds = profiles(c, text, checked)
        plans = {(e['fn'], e['kind']) for e in builds[2][1]['optimizations']}
        if not checked:
            for name in ('forward', 'boundedForward', 'mixed', 'backward'):
                ensure((name, 'mixed-lanes') in plans, sorted(plans))
        for i in range(8):
            ensure(('pack'+str(i), 'unroll') in plans, plans)
        for w in list(range(-40, 66)) + [LOW, HIGH, 128, 257, 511, 512]:
            integers = [rng.randrange(LOW, HIGH+1) for _ in range(512)]
            for mode in range(3):
                chars = (rng.randbytes(512), bytes([w & 255])*512,
                         bytes((i//(1+abs(w)%29))*37 & 255 for i in range(512)))[mode]
                data = struct.pack('<512i', *integers)+chars
                for name in ('boundedForward', 'forward', 'mixed', 'backward', 'hold', 'rare', 'finalIndex', 'firstHit',
                             *(f'pack{i}' for i in range(8))):
                    value, mem = compare(c, builds, name, data, w)
                    errors += isinstance(value, tuple)
                    calls += 1
                    if name.startswith('pack'):
                        shift = int(name[4:])
                        values, last = [], w
                        for v in chars[shift:]:
                            key = v >> shift
                            if key != last:
                                values.append(key)
                                last = key
                        ensure(value == len(values), (name, w, value))
                        ensure(mem[:4*value] == struct.pack('<'+'i'*value, *values), name)
    c.vm['integerChecks'](c.store, 0)
    print(f'{calls} byte transitions, scalar tails and overlapping strides per profile, {errors} traps.')


def products(c):
    cases = [(0, LOW), (1, LOW), (-1, LOW), (LOW, LOW), (HIGH, HIGH), (HIGH, 2), (1, 1),
             (LOW//2, 2), (HIGH//2, 2), (46340, 46340), (46341, 46341), (-46341, 46341),
             (-1073741825, 2), (1073741824, 2), (-65536, 32768), (65536, 32768)]
    trials = errors = 0
    for checked in (False, True):
        builds = profiles(c, PRODUCTS, checked)
        plans = {(a['fn'], a['kind']) for a in builds[2][1]['optimizations']}
        for name in ('products', 'twice', 'distance'):
            ensure((name, 'i32x4-rows') in plans, (name, checked, plans))
        for x, y in cases:
            for i in range(68):
                a, b, out = [3]*68, [-7]*68, [5]*68
                a[i], b[i] = x, y
                data = struct.pack('<204i', *(a+b+out))
                for name in ('products', 'twice', 'changed', 'distance', 'wrapped', 'maskOff'):
                    result, mem = compare(c, builds, name, data)
                    fault = isinstance(result, tuple)
                    errors += fault
                    trials += 1
                    if name == 'products':
                        failed = checked and i < 67 and not LOW <= x*y <= HIGH
                        ensure(fault == failed, (i, x, y, result))
                        n = i if failed else 67
                        values = [(a[k]*b[k]-LOW) % (1<<32)+LOW for k in range(n)] + out[n:]
                        ensure(mem[544:816] == struct.pack('<68i', *values), (i, x, y, 'atomic prefix'))
    c.vm['integerChecks'](c.store, 0)
    print(f'{trials} packed multiplication calls per profile, {errors} traps.')


def transforms(c):
    rng = random.Random(912248)
    runs = traps = 0
    for checked in (False, True):
        masks = profiles(c, MASKS, checked)
        words = profiles(c, WIDE, checked)
        plans = {(e['fn'], e['kind']) for e in masks[2][1]['optimizations']}
        for name in ('reflect', 'counted'):
            ensure((name, 'mixed-lanes') in plans, (name, checked, plans))
        if not checked:
            ensure(('slide', 'guarded-store') in plans, plans)
        optimized = {e['fn'] for e in words[2][1]['optimizations'] if e['kind'] == 'i64x2-reduction'}
        ensure(optimized == {'squares', 'weighted', 'modulo'}, optimized)
        for case in range(170):
            a = [rng.randrange(-10000, 10001) for _ in range(68)]
            b = [rng.randrange(-10000, 10001) for _ in range(68)]
            if case < 136:
                a[case % 68], b[case % 68] = (LOW, 1) if case < 68 else (HIGH, 1)
            if case == 136:
                a, b = [-1]*68, [1]*68
            if case == 137:
                a, b = list(reversed(range(68))), [0]*68
            if case == 138:
                a, b = [7]*68, [-1]*68
            if case > 145:
                a = [rng.randrange(LOW, HIGH+1) for _ in range(68)]
                b = [rng.randrange(LOW, HIGH+1) for _ in range(68)]
            marks = [rng.randrange(-777, 778) for _ in range(68)]
            x = [rng.choice([-0., 0., -5., 2., 3., 8., 10., float('inf'), float('-inf'),
                             rng.uniform(-100, 100)]) for _ in range(68)]
            data = struct.pack('<68i68i68i68f68f', *a, *b, *marks, *x, *([-1.0]*68))
            for name in ('reflect', 'nested', 'counted', 'otherLoop', 'twoWrites', 'duplicate',
                         'observed', 'badFlag', 'innerUpdates', 'slide', 'stopEarly'):
                answer, mem = compare(c, masks, name, data)
                runs += 1
                traps += isinstance(answer, tuple)
                if name == 'slide':
                    expected = [v for i in range(0, 68, 17) for v in sorted(a[i:i+17])]
                    ensure(mem[544:816] == struct.pack('<68i', *expected), ('block limits', case))
                if name in ('badFlag', 'otherLoop', 'innerUpdates') or name == 'twoWrites' and case == 136:
                    ensure(isinstance(answer, tuple) == checked, (case, name, answer))
            initial = [0, (1 << 63)-1, -(1 << 63), -5][case % 4] if case >= 139 else 0
            data = struct.pack('<68i68iqq', *a, *b, initial, -123)
            for name in ('squares', 'weighted', 'modulo', 'unused', 'sideEffects', 'invalid'):
                payload = data[:-16] + struct.pack('<qq', 0, -123) if name in ('sideEffects', 'invalid') else data
                answer, mem = compare(c, words, name, payload)
                runs += 1
                traps += isinstance(answer, tuple)
                if name == 'invalid':
                    ensure(answer == ('bounds',), answer)
                if name == 'sideEffects':
                    ensure(answer == (case+1)*68, ('dropped effect', case, answer))
                if name in ('squares', 'modulo') and not isinstance(answer, tuple):
                    indices = range(1, 66) if name == 'squares' else range(68)
                    expected = initial + sum(((a[i]-b[i]-LOW) % (1<<32)+LOW)**2 for i in indices)
                    ensure(mem[552:560] == struct.pack('<Q', expected % (1<<64)), (case, name))
    c.vm['integerChecks'](c.store, 0)
    print(f'{runs} nested conditions, bounded shifts and widened local calls per profile, {traps} traps.')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--build-dir', type=Path, default=Path('build'))
    args = parser.parse_args()
    compiler = Compiler(args.build_dir/'veyra.wasm')
    transforms(compiler)
    products(compiler)
    scans(compiler)
