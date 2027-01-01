"""Every metered exit must expose the same memory, globals and error location."""
import argparse
import json
from pathlib import Path
import random
import struct

import wasmtime

import actions
from optimizer import Compiler, ensure

EXTRAS = """
fn positive(n: int) -> bool {
    seen +%= n
    return (seen & 7) > 1
}
fn route(n: int) -> int {
    if n < 0 { return bump(n) }
    if positive(n) { return n + 1 }
    return bump(-n)
}
fn decide(n: int) -> int? {
    if positive(n) { return n & 7 }
    return none
}
pub fn options(n: int) -> int {
    for k in 0..3 {
        let x = decide(n +% k) else bump(n)
        out[k] = x
    }
    return seen
}
pub fn mixed(n: int) -> int {
    for j in 0..3 {
        let id = route(n +% j)
        if (id > 0 && positive(j)) || (j == 2 && positive(id)) {
            out[j] = route(id)
        } else {
            if j == 1 && n > 0 { break }
            seen +%= n
            continue
        }
        if (n & 3) == j { return route(id) }
    }
    return route(n)
}
pub fn condition(n: int) -> int {
    var i = 0
    while i < 6 && positive(n +% i) {
        let p = vector(real(i), py)
        py += p.x
        out[i] = floatBits(p.y)
        i += 1
        if i == 3 { continue }
        if i == n { break }
        seen +%= i
    }
    return route(i) +% route(n)
}
pub fn fillRange(n: int) -> int {
    let at = bump(n)
    out.fill(route(n), at, n & 15)
    return route(out[at])
}
pub fn traverse(n: int) -> int {
    var t = n
    for j in 0..=3 {
        for k in 0..4 {
            t = route(t) +% k
            if j == k { continue }
            if k > j && positive(n) { break }
            out[4*j+k] = t
        }
        if j == n { break }
    }
    return t
}
pub fn divide(n: int) -> int {
    let v = bump(n)
    out[v] = 13 / (n -% 2)
    return route(n)
}
pub fn earlyExit(n: int) -> int {
    let row = early(n)
    for k in 0..3 {
        let maskId = route(k)
        out[maskId] = row.id
        if positive(k) { return row.id }
    }
    return route(n)
}
"""
SCRATCH = """
buffer data: int[8]
pub fn build(n: int) -> int {
    scratch hist: int[8]
    for k in 0..4 {
        hist[k] = n + k
        data[k] = hist[k]
    }
    return data[n & 7]
}
"""
ARGS = [-2147483648, -1, 0, 1, 2, 3, 5, 7, 11, 2147483647]


def evaluate(store, vm, keys, raw, initial, name, n, fuel):
    vm['memory'].write(store, raw)
    for key, value in zip(keys, initial):
        vm[key].set_value(store, value)
    if fuel is not None:
        vm['$fuel'].set_value(store, fuel)
    try:
        out = 'ok', actions.bits(vm[name](store, n))
    except wasmtime.Trap as exc:
        ensure(exc.trap_code == wasmtime.TrapCode.UNREACHABLE or
               name == 'divide' and n == 2 and
               exc.trap_code == wasmtime.TrapCode.INTEGER_DIVISION_BY_ZERO, exc)
        out = 'stop', exc.trap_code
    values = tuple(actions.bits(vm[key].value(store)) for key in keys)
    return out, values, vm['memory'].read(store)


def with_sites(row, keys, sites):
    out, values, mem = row
    named = list(values)
    for j, key in enumerate(keys):
        if key in ('$integerFault', '$runtimeFault') and values[j]:
            site = sites[key[1:] + 's'][values[j] - 1]
            named[j] = {k: v for k, v in site.items() if k != 'site'}
    return out, named, mem


def run(c, source, names, budgets):
    store = c.store
    rng = random.Random(56293)
    calls = traps = 0
    for checked in (False, True):
        c.vm['integerChecks'](store, int(checked))
        for level, budget in [(3, 37), (2, 0)]:
            programs, layouts = [], []
            for profile in (0, level):
                binary = c.build(source, profile, budget, 3)
                programs.append(c.instance(binary))
                info = json.loads(c.build(source, profile, budget, 4))
                transforms = info.pop('optimizations')
                if profile == 3 and 'chain' in names and not checked:
                    ensure(any(k['kind'] == 'inlined-call' for k in transforms), transforms)
                layouts.append(info)
                ensure(binary == c.build(source, profile, budget, 3), 'reused compiler changed bytes')
            # With no budget a checked proof may remove an impossible
            # fault and renumber later sites. Compare the actual site.
            tables = [{k: row.pop(k, []) for k in ('integerFaults', 'runtimeFaults')}
                      for row in layouts]
            ensure(layouts[0] == layouts[1], 'different layout')
            if budget:
                ensure(tables[0] == tables[1], 'different metered fault tables')
            a, b = programs
            keys = [key for key in a if isinstance(a[key], wasmtime.Global)]
            ensure(keys == [key for key in b if isinstance(b[key], wasmtime.Global)], keys)
            initial = tuple(a[k].value(store) for k in keys)
            ensure(initial == tuple(b[k].value(store) for k in keys), 'initial state')
            for name in names:
                for n in ARGS:
                    raw = struct.pack('<32I', *(rng.getrandbits(32) for _ in range(32)))
                    for fuel in budgets if budget else [None]:
                        expected = evaluate(store, a, keys, raw, initial, name, n, fuel)
                        actual = evaluate(store, b, keys, raw, initial, name, n, fuel)
                        if not budget:
                            expected = with_sites(expected, keys, tables[0])
                            actual = with_sites(actual, keys, tables[1])
                        ensure(expected == actual,
                               (name, n, checked, fuel, expected[:2], actual[:2]))
                        calls += 1
                        traps += int(actual[0][0] == 'stop')
    c.vm['integerChecks'](store, 0)
    return calls, traps


def verify(c):
    s = c.store
    fn = c.vm['configure']
    ensure(fn(s, 3, 0, 0) != 0 and fn(s, 3, 9, 1) != 0, 'missing profile validation')
    cases = actions.CASES + ['options', 'mixed', 'condition', 'fillRange', 'traverse',
                             'divide', 'earlyExit']
    budgets = [-2147483648, -1, *range(49), 2147483647]
    samples = [
        run(c, actions.SOURCE + EXTRAS, cases, budgets),
        run(c, SCRATCH, ['build'], budgets),
    ]
    return tuple(map(sum, zip(*samples)))


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--build-dir', type=Path, default=Path('build'))
    root = cli.parse_args().build_dir
    print('Metered and ordinary calls / traps', verify(Compiler(root/'veyra.wasm', deterministic=True)))
