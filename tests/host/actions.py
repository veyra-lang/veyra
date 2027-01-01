"""Check small calls and cached Wasm state across changes, branches and traps."""
import argparse
import json
from pathlib import Path
import random
import struct

import wasmtime
from optimizer import Compiler, ensure


SOURCE = """struct Point { x: real, y: real }
struct Stamp { p: Point, id: int, active: bool }
state px = 1.0
state py = 2.0
state seen = 0
state pick = 0
field data[4] { x: real, y: real, dx: real, dy: real }
buffer out: int[16]

fn bump(n: int) -> int {
    seen = seen *% 17 +% n
    return seen & 3
}
fn vector(a: real, b: real) -> Point {
    let x = a * a + b * b
    return x > 1.0 ? Point(x: a / x, y: b / x) : Point(x: a, y: b)
}
fn early(n: int) -> Stamp {
    if n < 0 { return Stamp(p: Point(x: 1.0, y: 2.0), id: bump(n), active: false) }
    return Stamp(p: Point(x: px, y: py), id: bump(n), active: true)
}
fn mark(n: int) -> Stamp {
    let p = vector(real(bump(n)), py)
    if n == 5 { py = -py }
    return Stamp(p: p, id: bump(n +% 1), active: n > 0)
}
pub fn consume(n: int) -> int {
    let item = mark(n)
    let spare = early(n)
    out[0] = floatBits(item.p.x)
    out[1] = floatBits(item.p.y)
    out[2] = floatBits(spare.p.x)
    out[3] = floatBits(spare.p.y)
    return item.id + spare.id + int(item.active) + seen
}
pub fn expose(n: int) -> Point {
    return vector(real(n), px)
}
fn perturb(i: int) {
    data[pick].x = data[i].y + 3.0
    data[pick].dy = data[pick].x - 1.0
    px = data[i].dx
    py = px + py
}
fn integrate(i: int) {
    var x = px - data[i].x
    var y = py - data[i].y
    let r = max(1.0, sqrt(x*x+y*y))
    x, y = x / r, y / r
    for j in 0..3 {
        let u = data[i].x - data[j].x
        let v = data[i].y - data[j].y
        let d = u*u + v*v
        if j != i && d > 0.1 && d < 27.0 {
            x += u/d * 3.0
            y += v/d * 3.0
        }
    }
    data[i].dx = mix(data[i].dx, x, 0.2)
    data[i].dy = mix(data[i].dy, y, 0.2)
    data[i].x += data[i].dx
    data[i].y += data[i].dy
    if i != pick {
        perturb(i)
    }
}
pub fn chain(n: int) -> int {
    pick = n
    px = data[0].y
    py = data[2].dx
    for i in 0..3 { integrate(i) }
    out[4] = floatBits(px)
    out[5] = floatBits(py)
    return floatBits(px - py)
}
pub fn another(n: int) -> int {
    pick = n & 3
    integrate(pick)
    return floatBits(data[pick].x)
}
pub fn loopStateTest(n: int) -> int {
    px = data[1].x
    py = data[2].y
    for i in 0..11 {
        if (i & 1) == 0 {
            px += py
            if n == i { break }
        } else if n != 0 {
            py = px + 0.125
            if n == i { continue }
        }
        out[i] = floatBits(px)
        if i == n { out[i+17] = floatBits(py) }
    }
    return floatBits(px + py)
}
pub fn remap(n: int) -> int {
    pick = n & 3
    px = data[pick].x
    py = data[pick].dx
    for i in 0..10 {
        out[i] = floatBits(px - py)
        if i == pick { perturb(pick) }
        py += px
    }
    return floatBits(px + py)
}
pub fn guarded(n: int) -> int {
    px = data[1].dx
    py = data[2].dy
    for i in 0..3 {
        for j in 0..3 {
            if i == j { continue }
            if i == 2 && j == 0 { break }
            var t = n
            if i != 1 { t += 3 } else { t -= 5 }
            px = mix(px, py, 0.1)
            py = mix(py, px, 0.7)
            out[3*i+j] = t
        }
    }
    return floatBits(px + py)
}
pub fn repeated(n: int) -> int {
    var value = 13
    for k in 0..=3 {
        if k == 0 { value = n } else if k <= 2 { value +%= k }
        if (k == 1 && n < 9) || (k > 2 && n == 9) { continue }
        out[k] = value
        if k == 2 && n > 10 { return value }
    }
    return value
}
pub fn nested(n: int) -> int {
    var a = n
    for k in 0..3 {
        if k == 1 { a +%= 3 }
        if k == 2 { a -%= 1 }
        if (a & 1) == 1 { out[k] = a }
        else if k > 0 { out[k] = -1 }
        else { out[k] = n }
    }
    return a
}
"""

CASES = ['consume', 'expose', 'chain', 'another', 'loopStateTest', 'remap',
         'guarded', 'repeated', 'nested']


def bits(x):
    if isinstance(x, list):
        return tuple(bits(v) for v in x)
    return struct.pack('<f', x) if isinstance(x, float) else x


def observe(vm, info, store, name, arg, raw):
    vm['memory'].write(store, raw)
    for key, value in [('px', 1.0), ('py', 2.0), ('seen', 0), ('pick', 0)]:
        vm[key].set_value(store, value)
    for key in ('$integerFault', '$runtimeFault'):
        if key in vm:
            vm[key].set_value(store, 0)
    try:
        result = 'ok', bits(vm[name](store, arg))
    except wasmtime.Trap as trap:
        ensure(trap.trap_code == wasmtime.TrapCode.UNREACHABLE, trap)
        result = ('stop',)
        for key in ('integerFault', 'runtimeFault'):
            if '$'+key in vm:
                site = vm['$'+key].value(store)
                if site:
                    record = info[key+'s'][site-1]
                    result = ('stop', key, record['line'], record['column'],
                              vm['$faultLeft'].value(store), vm['$faultRight'].value(store))
    state = tuple(bits(vm[k].value(store)) for k in ('px', 'py', 'seen', 'pick'))
    return result, state, vm['memory'].read(store, 0, len(raw))


def exercise(c, source=SOURCE, count=240, check=False):
    calls = traps = 0
    store = c.store
    for checked in (False, True):
        c.vm['integerChecks'](store, int(checked))
        levels = [(c.instance(c.build(source, k, target=3)), json.loads(c.build(source,k,target=4)))
                  for k in (0, 1, 2)]
        opt = {(o['fn'],o['kind']) for o in levels[2][1]['optimizations']}
        if check and not checked:
            ensure(('chain','retained-cells') in opt, ('cell reuse missing', sorted(opt)))
            ensure(('loopStateTest','loop-state') in opt, 'loop state missing')
            ensure(('consume','inlined-call') in opt or ('mark','inlined-call') in opt,
                   'record return missing')
        ensure(c.build(source,0,31)==c.build(source,2,31), 'changed metering')
        rng = random.Random(132901)
        edges = [-2147483648, -2147483647, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 2147483647]
        for index in range(count):
            words = [rng.getrandbits(32) for _ in range(32)]
            if index % 3 == 0:
                raw = struct.pack('<16f16I', *[rng.randint(-5,5)*0.5 for _ in range(16)],
                                  *words[16:])
            else:
                words[index%16] = [0, 0x80000000, 0x7f800000, 0x7fc12345, 0xff800000,
                                   0x007fffff, 0x00000001][index%7]
                raw = struct.pack('<32I',*words)
            arg = edges[index%len(edges)] if index%5 else rng.randrange(-2**31,2**31)
            for name in CASES:
                snapshots = [observe(vm,meta,store,name,arg,raw) for vm,meta in levels]
                if not snapshots[0]==snapshots[1]==snapshots[2]:
                    raise AssertionError((name, checked, arg, [x[:2] for x in snapshots], index))
                calls += 1
                traps += int(snapshots[0][0][0]=='stop')
    c.vm['integerChecks'](store,0)
    return calls,traps


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build-dir',type=Path,default=Path('build'))
    args=parser.parse_args()
    c=Compiler(args.build_dir/'veyra.wasm', deterministic=True)
    print('Calls and traps across application actions', exercise(c,check=True))
    pragma = b'#pragma clang fp exceptions(maytrap)'
    # Only the two dependent, guarded accumulators are eligible.
    for flag in (0, 1):
        c.vm['integerChecks'](c.store, flag)
        ensure(c.build(SOURCE, 2, target=2).count(pragma) == 1, 'missing guarded divisions')
        for mode, budget in ((0, 0), (1, 0), (2, 500)):
            ensure(pragma not in c.build(SOURCE, mode, budget, 2), 'guard in a reference profile')
        for original, replacement in [
                ('x, y = x / r, y / r', 'x, y = x + r, y + r'),
                ('d > 0.1', 'd >= 0.0'),
                ('j != i && d', 'd'),
                ('y += v/d', 'y += v/r'),
                ('for j in 0..3', 'for j in 0..2'),
                ('for j in 0..3', 'for j in 0..9')]:
            candidate = SOURCE.replace(original, replacement)
            ensure(pragma not in c.build(candidate, 2, target=2), original)
