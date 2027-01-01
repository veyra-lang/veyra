"""Compare C and Wasm integer results with exact Python arithmetic, including traps."""
import argparse
from bisect import bisect_right
import itertools
import json
from pathlib import Path
import random
import struct
import subprocess
import tempfile

import wasmtime
from optimizer import Compiler, ensure

OPS = ['+', '-', '*', '/', '%', '&', '|', '^', '<<', '>>', '>>>', '+%', '-%', '*%',
       '<', '<=', '>', '>=', '==', '!=', 'max', 'min', 'abs', 'negate', '~']


def source(ty):
    arms = []
    for i, op in enumerate(OPS):
        if op in ['<<', '>>', '>>>']:
            body = f'a {op} int(b)'
        elif op in ['<', '<=', '>', '>=', '==', '!=']:
            body = f'{ty}(int(a {op} b))'
        elif op in ['max', 'min']:
            body = f'{op}(a, b)'
        elif op in ['abs', 'negate', '~']:
            body = {'abs': 'abs(a)', 'negate': '-a', '~': '~a'}[op]
        else:
            body = f'a {op} b'
        arms.append(f'{i} => {body},')
    return f'''buffer data: {ty}[3]
fn operation(a: {ty}, b: {ty}, op: int) -> {ty} = match op {{
    {" ".join(arms)}
    else => a
}}
pub fn calc(op: int) {{ data[2] = operation(data[0], data[1], op) }}
'''


def oracle(op, a, b, bits, signed, checked):
    mod = 1 << bits
    low, high = (-mod//2, mod//2-1) if signed else (0, mod-1)
    if op in ('/', '%'):
        if not b or (op == '/' and signed and a == low and b == -1):
            return 2, 5
        div = abs(a)//abs(b) * (-1 if (a < 0) != (b < 0) else 1)
        v = div if op == '/' else a - div*b
    else:
        index = b & (bits-1)
        v = {'+': a+b, '-': a-b, '*': a*b, '&': a&b, '|': a|b, '^': a^b,
             '<<': a << index, '>>': a >> index, '>>>': (a % mod) >> index,
             '<': a<b, '>': a>b, '<=': a<=b, '>=': a>=b, '==': a==b, '!=': a!=b,
             'abs': abs(a), 'negate': -a, '~': ~a, 'min': min(a,b), 'max': max(a,b)}[op.rstrip('%')]
    if checked and op in ('+', '-', '*', 'negate', 'abs') and not low <= v <= high:
        return 10, 5
    return 0, int(v) % mod


# Use a real library client so the test checks public buffer sizes and reset,
# and can examine a failed write without terminating the host process.
CLIENT = r'''
#include <inttypes.h>
#include <stdio.h>
#include "program.h"
int main(void) {
    vy_state *s = vy_new();
    size_t n;
    WORD *data = vy_buffer(s, "data", &n);
    if (!data || n != sizeof(WORD)*3) return 2;
    uint64_t a,b;
    int op;
    while (scanf("%d %" SCNu64 " %" SCNu64, &op, &a, &b)==3) {
        data[0]=(WORD)a; data[1]=(WORD)b; data[2]=5;
        int status=vy_call_calc(s,op);
        printf("%d %" PRIu64 "\n",status,(uint64_t)data[2]);
    }
    vy_free(s);
}
'''


def partitions(ty, bits, signed):
    """Check both match forms against an independent Python binary search."""
    limit = 1 << bits
    low = -limit // 2 if signed else 0
    stop = low + limit
    rng = random.Random(17011 + bits + int(signed))
    points = [0, 1 << 31, 1 << 32, 1 << 53, 1 << 63]
    points += [-p for p in points] + [low, stop - 1]
    cuts = {n + offset for n in points for offset in (-1, 0, 1) if low <= n + offset < stop}
    cuts.update(rng.randrange(low, stop) for _ in range(24))
    table = sorted(cuts)
    ends = table[1:] + [stop]
    indexed = list(enumerate(zip(table, ends), 1))
    rng.shuffle(indexed)
    expressions, blocks = [], []
    for i, (a, b) in indexed:
        key = str(a) if b == a+1 else (f'{a}..{b}' if b < stop and i % 2 else f'{a}..={b-1}')
        expressions.append(f'{key} => {i},')
        blocks.append(f'{key} => {{ return {i} }}')
    text = f"""buffer data: {ty}[3]
fn value(key: {ty}) -> int = match key {{ {" ".join(expressions)} }}
fn block(key: {ty}) -> int {{ match key {{ {" ".join(blocks)} }} }}
pub fn calc(op: int) {{ data[2] = {ty}(op == 0 ? value(data[0]) : block(data[0])) }}
"""
    values = {v for n in table for v in (n-1, n, n+1) if low <= v < stop}
    values.update(rng.randrange(low, stop) for _ in range(128))
    answers = {v % limit: bisect_right(table, v) for v in sorted(values)}
    return text, answers


def run(c, driver, folder, ty, checked, cc, patterns=False):
    bits = int(ty[1:])
    signed = ty.startswith('i')
    mask = (1 << bits) - 1
    fmt = '<' + ('I' if bits == 32 else 'Q')
    if patterns:
        data, answers = partitions(ty, bits, signed)
    else:
        data = source(ty)
    (folder/'program.vey').write_text(data)
    options = ['--checked'] if checked else []
    subprocess.run([driver, 'build', 'program.vey', '--lib', *options, '-o', 'program.a'],
                   check=True, cwd=folder)
    # Keep the client type identical to the type returned by vy_buffer.
    (folder/'client.c').write_text(CLIENT.replace('WORD', ('int' if signed else 'uint')+str(bits)+'_t'))
    subprocess.run([cc, '-std=c11', '-O2', 'client.c', 'program.a', '-lm', '-o', 'client'],
                   cwd=folder, check=True)
    c.vm['integerChecks'](c.store, int(checked))
    meta = json.loads(c.build(data, 2, target=4))
    vm = c.instance(c.build(data, 2, target=3))
    memory = vm['memory']
    assert (meta['arrays'][0]['ty'], meta['arrays'][0]['bytes']) == (ty, 3 * bits//8)
    values = [0, 1, 2, 3, 31, 32, 63, 64, 2**(bits//2), mask//2-1, mask//2,
              mask//2+1, mask//2+2, mask-1, mask]
    rand = random.Random(2027)
    pairs = list(itertools.product(values, repeat=2)) + [(rand.getrandbits(bits),rand.getrandbits(bits)) for _ in range(40)]
    inputs = ([(j,a,0) for j in (0,1) for a in answers] if patterns else
              [(j,a,b) for j in range(len(OPS)) for a,b in pairs])
    rows = ''.join(f'{j} {a} {b}\n' for j,a,b in inputs)
    native = subprocess.run([folder/'client'], input=rows, text=True, capture_output=True, check=True)
    lines = native.stdout.splitlines()
    assert len(lines) == len(inputs)
    traps = 0
    for line,(j,a,b) in zip(lines,inputs):
        x,y = [n-mask-1 if signed and n>mask//2 else n for n in (a,b)]
        expected = (0, answers[a]) if patterns else oracle(OPS[j], x, y, bits, signed, checked)
        status, result = map(int, line.split())
        detail = ty, checked, (["value", "block"][j] if patterns else OPS[j]), x, y
        ensure((status, result & mask) == expected, ('C',detail,expected,status,result))
        block = b''.join(struct.pack(fmt, v) for v in (a,b,5))
        memory.write(c.store, block, 0)
        try:
            vm['calc'](c.store, j)
            stopped = False
        except wasmtime.Trap:
            traps += 1
            stopped = True
        result = struct.unpack(fmt, memory.read(c.store, 2*bits//8, 3*bits//8))[0]
        ensure((stopped,result) == (bool(expected[0]),expected[1]), ('Wasm',detail,expected,stopped,result))
    return len(lines),traps


MIXED = """module Prices {
    pub const TAX: u64 = 9007199254740993
    pub fn inc(x: u64) -> u64 = x + 1
}
import Prices { TAX as levy, inc }
buffer flags: u32[256]
buffer bigs: u64[256]
buffer x: real[256]
buffer y: real[256]
fn take(a: u64[]) -> int = int(a[0])
pub fn moved() {
    for i in 0..256 { x[i] += y[i]*2.0 }
}
pub fn force() {
    for i in 0..256 { bigs[i] += levy }
}
pub fn bump() {
    for i in 0..256 { flags[i] += 1 }
}
pub fn read(i: int) -> int {
    let x = inc(bigs[i])
    return int(x)
}
pub fn last() -> int = take(bigs)
"""


def separate_kernels(c):
    # Restore SIMD in disjoint ordinary functions, including when the
    # affected helper receives a word through a renamed module import.
    s = c.store
    for checked in (False, True):
        def compile_level(level, target=0):
            ensure(c.vm["integerChecks"](s, int(checked)) == 0, "integer mode")
            return c.build(MIXED, level, target=target)
        report = json.loads(compile_level(2, target=4))
        changes = report["optimizations"]
        # The two bounded induction variables are i32. Proving them
        # never licenses a 32-bit rewrite of the word operations.
        others = {(row["fn"], row["kind"]) for row in changes if row["fn"] != "moved"}
        required = {("force", "proved-bounds"), ("bump", "proved-bounds")} if checked else set()
        ensure(others == required, changes)
        if not checked:
            ensure(any(row["kind"] == "f32x4-rows" for row in changes), changes)
        a, b = (c.instance(compile_level(level)) for level in (0, 2))
        for vm in (a, b):
            m = vm["memory"]
            m.write(s, struct.pack("<I", 0xffffffff), 32)
            m.write(s, struct.pack("<Q", 0xffffffffffffffff), 1024+7*8)
            m.write(s, struct.pack("<256f", *[i * 0.125 for i in range(256)]), 4096)
        for method, args in [("moved", []), ("bump", []), ("force", []),
                             ("last", []), ("read", [7]), ("read", [256])]:
            def call(vm):
                try:
                    return ("ok", vm[method](s, *args))
                except wasmtime.Trap:
                    return ("trap",)
            left, right = call(a), call(b)
            ensure(left == right, (method, left, right))
            ensure(a["memory"].read(s) == b["memory"].read(s), (method, "memory changed"))
            if method in ("bump", "force"):
                ensure((left[0] == "trap") == checked, (method, checked, left))
            if method == "moved":
                ensure(left[0] == "ok" and struct.unpack("<f", a["memory"].read(s, 3076, 3080))[0] == 0.25, left)
            if method == "read" and args[0] == 256:
                ensure(left[0] == "trap", method)


def mixed_calls(c):
    # A word-using implementation can have a narrow interface. It must
    # not enter the 32-bit inliner, even for forward and imported calls.
    program = """module Pool {
    pub fn offset(v: int) -> int = v ^ 7
    pub fn wide(v: int) -> int = int(u64(v) >>> 32)
}
import Pool { offset as move, wide as upper }
buffer src: int[257]
buffer out: int[257]
buffer hidden: u64[1]
fn previous(n: int) -> int = n & 255
pub fn sweep() {
    for i in 0..257 { out[i] = previous(move(src[i])) }
}
pub fn before() {
    for i in 0..257 { out[i] = following(src[i]) }
}
fn following(n: int) -> int = n ^ 31
pub fn callsWide() {
    for i in 0..257 { out[i] = helper(src[i]) + upper(src[i]) }
}
fn helper(n: int) -> int = int(hidden[0] >>> 32) ^ n
"""
    s = c.store
    for checked in (False, True):
        ensure(c.vm['integerChecks'](s, int(checked)) == 0, "integer mode")
        report = json.loads(c.build(program, 2, target=4))
        inlined = {e["fn"] for e in report["optimizations"] if e["kind"] == "inlined-call"}
        ensure(inlined == {"sweep", "before"}, inlined)
        ptr = {r["name"]:r["offset"] for r in report["arrays"]}
        hosts = [c.instance(c.build(program, level)) for level in range(3)]
        values = list(range(-128, 129))
        for vm in hosts:
            vm["memory"].write(s, struct.pack("<257i", *values), ptr["src"])
            vm["memory"].write(s, struct.pack("<Q", 0x13579753abcedf00), ptr["hidden"])
        for name, want in [("sweep", lambda n: (n ^ 7) & 255), ("before", lambda n: n ^ 31),
                           ("callsWide", lambda n: (n ^ 0x13579753) - int(n < 0))]:
            for vm in hosts:
                vm[name](s)
                result = vm["memory"].read(s, ptr["out"], ptr["out"]+257*4)
                ensure(struct.unpack("<257i", result) == tuple(map(want, values)), name)
    c.vm["integerChecks"](s, 0)



def native_reductions(c, text, cc, buffers, requests, cases, checked):
    """Replay the entire reduction tape in a library and compare every plane."""
    client = r'''
int main(void) {
    vy_state *s=vy_new();
    int (*calls[])(vy_state*)={NAMES};
    const char *keys[]={BUFFERS};
    size_t n=sizeof keys/sizeof keys[0], sizes[8];
    void *data[8];
    if(!s || n>8)return 11;
    for(size_t i=0;i<n;i++)if(!(data[i]=vy_buffer(s,keys[i],sizes+i)))return 12;
    int32_t f;
    while(fread(&f,sizeof f,1,stdin)==1){
        for(size_t i=0;i<n;i++)if(fread(data[i],sizes[i],1,stdin)!=1)return 13;
        int code=calls[f](s);
        int32_t h[3]={code,code==10?vy_error_line(s):0,code==10?vy_error_column(s):0};
        if(fwrite(h,sizeof h,1,stdout)!=1)return 14;
        for(size_t i=0;i<n;i++)if(fwrite(data[i],sizes[i],1,stdout)!=1)return 15;
    }
    vy_free(s);
    return 0;
}
'''
    client = client.replace('NAMES', ','.join('vy_call_'+n for n in cases))
    client = client.replace('BUFFERS', ','.join(json.dumps(n) for n in buffers))
    tape = b''.join(struct.pack('<i', cases.index(name)) + data
                    for name, data, *_ in requests)
    heads = []
    for level in (0, 2):
        code = c.build(text, level, target=6)
        ensure((b'partialWide' in code) == bool(level and checked), 'missing native reduction')
        if not level:
            # Exercise the portable multiply implementation alongside the
            # optimized compiler's host overflow intrinsic.
            code = code.replace(b'#if __has_builtin(__builtin_mul_overflow)', b'#if 0')
        if level and checked:
            ensure(b'partialWide' not in c.build(text, level, 64, target=6), 'metered reduction')
        with tempfile.TemporaryDirectory() as d:
            folder = Path(d)
            (folder/'check.c').write_bytes(code + client.encode())
            subprocess.run([cc, '-std=c11', '-ffp-contract=off', '-O3', 'check.c', '-lm', '-o', 'check'],
                           cwd=d, check=True)
            results = subprocess.check_output([folder/'check'], input=tape, timeout=30)
        offset = 0
        errors = []
        for name, raw, fault, expected, location in requests:
            e, line, col = struct.unpack_from('<3i', results, offset)
            ensure(bool(e) == bool(fault), (level, name, fault, e, line, col))
            if location:
                ensure((e, line, col) == (10, *location), (name, e, line, col, location))
            errors.append((e, line, col))
            offset += 12
            ensure(results[offset:offset+len(raw)] == expected, (name, 'memory', offset))
            offset += len(raw)
        ensure(offset == len(results), 'wide output length')
        heads.append(errors)
    ensure(heads[0] == heads[1], 'native fault order and source locations')


def wide_folds(c, cc=None):
    """Prove every bit of widened sums and products and the scalar retries."""
    s = c.store
    rng = random.Random(180712)
    n = 80
    cases = [
        ("sum", "+", "", 0, 64),
        ("dotTotal", "+", "*", 2, 69),
        ("scaled", "+", "*", 3, 76),
        ("masked", "+", "*", 0, 80),
        ("wrapAdd", "+%", "*", 0, 67),
        ("wrapMul", "+", "*%", 0, 67),
        ("wrapBoth", "+%", "*%", 0, 67),
        ("one", "+", "", 4, 77),
    ]
    calls, faults = 0, 0
    for ty in ("u64", "i64"):
        signed = ty == "i64"
        unit = 1 << 64
        low, high = (-unit//2, unit//2-1) if signed else (0, unit-1)
        def convert(v):
            return (v-low) % unit + low
        text = f"""buffer a: int[{n}]
buffer b: int[{n}]
buffer codes: byte[{n}]
buffer sample: {ty}[2]
state called = 0
fn read(i: int) -> int {{ called += 1 return a[i] }}
"""
        for name, add, mul, start, stop in cases:
            rhs = f"{ty}(a[i])"
            if name == "one":
                rhs = f"{ty}(a[i-1])"
            if mul:
                value = {"scaled": "(codes[i] & 15) + 1", "masked": "b[i] >>> 17"}.get(name, "b[i]")
                rhs += f" {mul} {ty}({value})"
            end = f"..{stop}" if start % 2 == 0 else f"..={stop - 1}"
            text += f"""pub fn {name}() {{
    var total = sample[0]
    for i in {start}{end} {{ total {add}= {rhs} }}
    sample[1] = total
}}
"""
        text += f"""pub fn effects() {{
    var total = sample[0]
    for i in 0..64 {{ total += {ty}(read(i)) }}
    sample[1] = total
}}
pub fn writeAfter() {{
    var total = sample[0]
    for i in 0..64 {{ total += {ty}(a[i]) called += 1 }}
    sample[1] = total
}}
pub fn badEnd() {{
    var total = sample[0]
    for i in 0..81 {{ total += {ty}(a[i]) }}
    sample[1] = total
}}
"""
        for checked in (False, True):
            ensure(c.vm["integerChecks"](s, int(checked)) == 0, "integer mode")
            plans = json.loads(c.build(text, 2, target=4))
            found = {e["fn"] for e in plans["optimizations"] if e["kind"] == "i64x2-reduction"}
            ensure(found == {q[0] for q in cases}, (ty, checked, found))
            metered = c.build(text, 2, 64)
            ensure(metered == c.build(text, 0, 64), "metered wide fold")
            hosts = [(c.instance(c.build(text, level, target=3)),
                      json.loads(c.build(text, level, target=4))) for level in range(3)]
            requests = []
            for name, add, mul, first, stop in cases:
                for k in range(100):
                    initial = [0, 13, high, low, 1 << 62, (1 << 62)-1, -1, -(1 << 62),
                               -(1 << 62)-1, (1 << 53)+1][k % 10] if k >= 80 else 0
                    a = [rng.randrange(0, 1 << 18) for _ in range(n)]
                    b = [rng.randrange(1, 1 << 14) for _ in range(n)]
                    codes = [rng.randrange(256) for _ in range(n)]
                    a[k % n] = -(1 << 31) if k % 2 else (1 << 31) - 1
                    b[k % n] = (1 << 31) - 1 if k % 3 else -(1 << 31)
                    if k >= 90:
                        a = [rng.randrange(-2**31, 2**31) for _ in range(n)]
                        b = [rng.randrange(-2**31, 2**31) for _ in range(n)]
                    data = struct.pack(f"<{n}i{n}i{n}BQQ", *a, *b, *codes, initial % unit, 17)
                    total, error = convert(initial), None
                    for i in range(first, stop):
                        v = convert(a[i - int(name == "one")])
                        if mul:
                            w = ((codes[i] & 15) + 1 if name == "scaled" else
                                 (b[i] & 0xffffffff) >> 17 if name == "masked" else convert(b[i]))
                            if checked and mul == "*" and not low <= v*w <= high:
                                error = "mul"
                                break
                            v = convert(v*w)
                        if checked and add == "+" and not low <= total+v <= high:
                            error = "add"
                            break
                        total = convert(total+v)
                    expected = data[:-8] + struct.pack("<Q", 17 if error else total % unit)
                    control = []
                    for vm, meta in hosts:
                        vm["memory"].write(s, data)
                        try:
                            vm[name](s)
                            observed = None
                        except wasmtime.Trap as exc:
                            ensure(exc.trap_code == wasmtime.TrapCode.UNREACHABLE, exc)
                            site = vm["$integerFault"].value(s)
                            ensure(0 < site <= len(meta["integerFaults"]), (ty, name, site))
                            event = meta["integerFaults"][site-1]
                            observed = event["operation"]
                            control.append((event["line"], event["column"], {
                                key: val.value(s) for key, val in vm.items()
                                if isinstance(val, wasmtime.Global) and key.startswith("$fault")}))
                        detail = ty, checked, name, k, error, observed
                        ensure(observed == error, detail)
                        ensure(vm["memory"].read(s, 0, len(data)) == expected, detail)
                    if error:
                        ensure(control[0] == control[1] == control[2], (name, k, control))
                        faults += 1
                    requests.append((name, data, error, expected, control[0][:2] if error else None))
                    calls += 1
            if cc:
                native_reductions(c, text, cc, ['a','b','codes','sample'], requests,
                                  [q[0] for q in cases], checked)
    c.vm["integerChecks"](s, 0)
    print(f"{calls} exact wide reductions per profile, {faults} expected faults.")


def shifted_folds(c, cc=None):
    """An offset must be bounded by an immutable outer induction slot."""
    total = faults = 0
    s = c.store
    for ty in ("i64", "u64"):
        program = f"""buffer a: int[96]
buffer b: int[96]
buffer out: {ty}[8]
pub fn forward() {{
    for k in 0..8 {{
        var sum = {ty}(0)
        for i in 0..89 {{ sum += {ty}(a[i]) * {ty}(b[i+k]) }}
        out[k] = sum
    }}
}}
pub fn reverse() {{
    for k in 0..=7 {{
        var sum = {ty}(0)
        for i in 7..=95 {{ sum += {ty}(a[i-k]) * {ty}(b[i]) }}
        out[k] = sum
    }}
}}
pub fn pastEnd() {{
    for k in 0..8 {{
        var sum = {ty}(0)
        for i in 0..90 {{ sum += {ty}(a[k+i]) }}
        out[k] = sum
    }}
}}
pub fn beforeStart() {{
    for k in 0..8 {{
        var sum = {ty}(0)
        for i in 6..95 {{ sum += {ty}(b[i-k]) }}
        out[k] = sum
    }}
}}
"""
        for checked in (False, True):
            c.vm["integerChecks"](s, int(checked))
            plans = json.loads(c.build(program, 2, target=4))
            found = {p["fn"] for p in plans["optimizations"] if p["kind"] == "i64x2-reduction"}
            ensure(found == {"forward", "reverse"}, (ty, found))
            hosts = [c.instance(c.build(program, l, target=3)) for l in range(3)]
            cases = ["forward", "reverse", "beforeStart", "pastEnd"]
            requests = []
            for case in cases:
                for offset in range(-1, 96):
                    a, b = list(range(1,97)), list(range(57,153))
                    if offset >= 0:
                        a[offset] = -2147483648
                        b[offset] = 2147483647
                    data = struct.pack("<192i8Q", *a, *b, *([17]*8))
                    answers = []
                    for vm in hosts:
                        vm["memory"].write(s, data)
                        try:
                            vm[case](s)
                            result = 0
                        except wasmtime.Trap as exc:
                            ensure(exc.trap_code == wasmtime.TrapCode.UNREACHABLE, exc)
                            result = 1
                        answers.append((result, vm["memory"].read(s)))
                    ensure(answers[0] == answers[1] == answers[2], (ty, checked, case, offset))
                    if case in ("beforeStart", "pastEnd"):
                        ensure(answers[0][0] == 1, "unsafe shift")
                    elif not answers[0][0]:
                        expected = [sum(a[i]*b[i+k] for i in range(89)) if case == "forward"
                                    else sum(a[i-k]*b[i] for i in range(7,96)) for k in range(8)]
                        ensure(answers[0][1][768:832] == struct.pack("<8Q", *(v % 2**64 for v in expected)),
                               (case, offset, "full output"))
                    requests.append((case, data, answers[0][0], answers[0][1][:len(data)], None))
                    total += 1
                    faults += answers[0][0]
            if cc:
                native_reductions(c, program, cc, ['a','b','out'], requests, cases, checked)
    c.vm["integerChecks"](s, 0)
    print(f"{total} shifted reductions per profile, {faults} faults.")



def difference_folds(c, cc):
    """Force a check at every position, including an incomplete vector tail."""
    program = """buffer a: int[99]
buffer b: int[99]
buffer sample: i64[2]
"""
    names = ['distance', 'widen', 'mixed', 'sumProduct']
    for name, expr, rhs in [
        ('distance', 'a[i] - b[i]', 'i64(d) * i64(d)'),
        ('widen', 'a[i] + b[i]', 'i64(d)'),
        ('mixed', 'a[i] -% b[i]', 'i64(d) * i64(a[i])'),
        ('sumProduct', 'a[i] + b[i]', 'i64(d) * i64(b[i])')
    ]:
        program += f"""pub fn {name}() {{
    var n = sample[0]
    for i in 2..98 {{
        let d = {expr}
        n += {rhs}
    }}
    sample[1] = n
}}
"""
    # Use a 95-entry loop in the second half to cover a scalar suffix.
    program = program.replace('for i in 2..98 {', 'for i in 3..98 {', 2)
    s = c.store
    edges = [-(1 << 31), -(1 << 31)+1, -(1 << 20)-1, -(1 << 20),
             -(1 << 20)+1, 0, (1 << 20)-1, 1 << 20, (1 << 31)-1]
    initial = [0, -1, (1 << 62)-1, 1 << 62, -(1 << 62), -(1 << 62)-1,
               -(1 << 63), (1 << 63)-1]
    limit = 1 << 63
    unit = limit*2
    faults = 0
    count = 0
    for checked in (False, True):
        c.vm['integerChecks'](s, int(checked))
        profiles = [(c.instance(c.build(program, level, target=3)),
                     json.loads(c.build(program, level, target=4))) for level in (0, 2)]
        for _, meta in profiles:
            ensure([row['offset'] for row in meta['arrays']] == [0, 400, 800], 'alignment')
        requests = []
        rng = random.Random(771)
        for k in range(310):
            a = [rng.randrange(-80000, 80000) for _ in range(99)]
            b = [rng.randrange(-80000, 80000) for _ in range(99)]
            if k < 198:
                j = k % 99
                a[j], b[j] = edges[0], 1 if k < 99 else -1
            else:
                j = rng.randrange(3, 97)
                a[j], b[j] = edges[k % len(edges)], rng.choice(edges)
                if k >= 260:
                    for j in range(5, 64, 4):
                        a[j], b[j] = rng.choice(edges), rng.choice(edges)
            start = 0 if k < 198 else initial[k % len(initial)]
            raw = struct.pack('<198iQQ', *a, *b, start % unit, 17)
            for name in names:
                total = start
                problem = None
                for i in range(3 if name in ('distance', 'widen') else 2, 98):
                    sub = name in ('distance', 'mixed')
                    x = a[i] - b[i] if sub else a[i] + b[i]
                    if checked and name != 'mixed' and not -(1 << 31) <= x < (1 << 31):
                        problem = 'sub' if sub else 'add'
                        break
                    x = (x+(1 << 31)) % (1 << 32) - (1 << 31)
                    term = x * {'distance': x, 'widen': 1, 'mixed': a[i], 'sumProduct': b[i]}[name]
                    if checked and not -limit <= total+term < limit:
                        problem = 'add'
                        break
                    total = (total+term+limit) % unit - limit
                expected = raw[:-8] + struct.pack('<Q', 17 if problem else total % unit)
                sites = []
                for vm, info in profiles:
                    # Both arrays have a four-byte alignment gap in Wasm.
                    # The native host reads each through a separate pointer.
                    vm['memory'].write(s, struct.pack('<99i4x99i4xQQ', *a, *b, start % unit, 17))
                    actual = None
                    try:
                        vm[name](s)
                    except wasmtime.Trap as trap:
                        ensure(checked and trap.trap_code == wasmtime.TrapCode.UNREACHABLE, trap)
                        site = vm['$integerFault'].value(s)
                        ensure(site > 0, (k, name, site))
                        event = info['integerFaults'][site-1]
                        actual = event['operation']
                        sites.append((event['line'], event['column']))
                    ensure(actual == problem, (name, k, problem, actual))
                    image = struct.pack('<99i4x99i4xQQ', *a, *b, start % unit,
                                        17 if problem else total % unit)
                    ensure(vm['memory'].read(s, 0, len(image)) == image, (name, k, 'data'))
                if problem:
                    ensure(sites[0] == sites[1], (name, k, sites))
                    faults += 1
                count += 1
                requests.append((name, raw, problem, expected, sites[0] if problem else None))
        native_reductions(c, program, cc, ['a','b','sample'], requests, names, checked)
    c.vm['integerChecks'](s, 0)
    print(f'{count} widened differences and sums per profile, {faults} expected faults.')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--build-dir', type=Path, default=Path('build'))
    ap.add_argument('--cc', default='cc')
    args = ap.parse_args()
    root = args.build_dir.resolve()
    c = Compiler(root/'veyra.wasm')
    separate_kernels(c)
    mixed_calls(c)
    wide_folds(c, args.cc)
    shifted_folds(c, args.cc)
    difference_folds(c, args.cc)
    count = failures = ranges = 0
    for ty, checked in itertools.product(['u32','i64','u64'], [False,True]):
        with tempfile.TemporaryDirectory() as temp:
            n, rejected = run(c, root/'veyra', Path(temp), ty, checked, args.cc)
            count += n
            failures += rejected
            n, rejected = run(c, root/'veyra', Path(temp), ty, checked, args.cc, patterns=True)
            ranges += n
            ensure(not rejected, (ty, "unexpected range trap"))
    print(f'{ranges} exact range matches agreed across C, Wasm and Python.')
    print(f'{count} typed integer calls, {failures} traps agreed across C, Wasm and Python.')


if __name__ == '__main__':
    main()
