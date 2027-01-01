"""Compare C and Wasm integer results with exact Python arithmetic, including traps."""
import argparse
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


def run(c, driver, folder, ty, checked, cc):
    bits = int(ty[1:])
    signed = ty.startswith('i')
    mask = (1 << bits) - 1
    fmt = '<' + ('I' if bits == 32 else 'Q')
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
    inputs = [(j,a,b) for j in range(len(OPS)) for a,b in pairs]
    rows = ''.join(f'{j} {a} {b}\n' for j,a,b in inputs)
    native = subprocess.run([folder/'client'], input=rows, text=True, capture_output=True, check=True)
    lines = native.stdout.splitlines()
    assert len(lines) == len(inputs)
    traps = 0
    for line,(j,a,b) in zip(lines,inputs):
        x,y = [n-mask-1 if signed and n>mask//2 else n for n in (a,b)]
        expected = oracle(OPS[j], x, y, bits, signed, checked)
        status, result = map(int, line.split())
        detail = ty, checked, OPS[j], x, y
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--build-dir', type=Path, default=Path('build'))
    ap.add_argument('--cc', default='cc')
    args = ap.parse_args()
    root = args.build_dir.resolve()
    c = Compiler(root/'veyra.wasm')
    count = failures = 0
    for ty, checked in itertools.product(['u32','i64','u64'], [False,True]):
        with tempfile.TemporaryDirectory() as temp:
            n, rejected = run(c, root/'veyra', Path(temp), ty, checked, args.cc)
            count += n
            failures += rejected
    print(f'{count} typed integer calls, {failures} traps agreed across C, Wasm and Python.')


if __name__ == '__main__':
    main()
