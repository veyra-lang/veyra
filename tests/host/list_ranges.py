"""Exercise native list range guards against scalar C, Wasm and full storage."""
from argparse import ArgumentParser
import json
from pathlib import Path
import random
import struct
import subprocess
import tempfile

import wasmtime
from optimizer import Compiler, ensure


LOW, HIGH = -(1 << 31), (1 << 31) - 1
SPAN = 1 << 24
WIDTH = 128
BODIES = {
    'plain': '''
        for i in lo..hi { q.push(base) q.push(i) q.push(77) q.push((i *% -3) & 15) }
    ''',
    'emitGroup': '''
        for i in lo..hi {
            let n = base + i
            q.push(n)
            q.push(((n *% 10007 +% 9191) & 2047) - 999)
            q.push((n *% -517 -% 4321) & 127)
            q.push(-1)
            q.push((n & 65535) + 12345)
            q.push(hi)
            q.push(n *% 131071)
            q.push((n +% -7) & -2)
        }
    ''',
    'wrapped': '''
        for i in lo..hi {
            let n = i +% base
            q.push(n) q.push(n) q.push(n +% 23) q.push((n *% 7) & 63)
        }
    ''',
    'unsafeMultiply': '''
        for i in lo..hi {
            let n = base + i
            q.push(n) q.push(n*2) q.push(n) q.push(n)
        }
    ''',
    'unsafeMask': '''
        for i in lo..hi {
            q.push(i) q.push((i & 15) + 2147483646) q.push(8) q.push(23)
        }
    ''',
    'partial': '''
        for i in lo..hi {
            q.push(i)
            if i == base { continue }
            q.push(777 / (i - 5))
            if i == 4 { break }
        }
    ''',
    'change': '''
        for i in lo..hi {
            q.push(i)
            let v = erase(i)
            q.push(v)
        }
    ''',
    'changingLength': '''
        for i in lo..hi { q.push(q.len) q.push(q.len) q.push(q.len) q.push(q.len) }
    ''',
    'holes': '''
        for i in lo..hi {
            if (i & 1) == 0 { q.push(i) } else { continue }
            q.push(2)
            if i == 8 { break }
            q.push(3) q.push(4)
        }
    ''',
    'trim': '''
        while q.len > base { q.pop() }
    ''',
    'keep': '''
        while q.len > base { q.pop() if q.len < 12 { break } }
    ''',
    'consume': '''
        var total = 0
        while q.len > base { total +%= q.pop() }
        return total
    ''',
    'correct': '''
        for i in lo..hi {
            var t = q[i] + base
            if t < -7 { t = -t * 3 }
            if t > 19 { t = 38 - t }
            q[i] = t + 1
        }
    ''',
    'sides': '''
        for i in lo..hi {
            var t = q[i] + base
            if t < -7 { t = -t } else { t += 5 }
            if t > 19 { t = 38 - t }
            q[i] = t + 1
        }
    ''',
    'distant': '''
        for i in lo..hi {
            var t = q[i] + base
            if t < -7 { t = -t }
            t = t + 27
            if t > 19 { t = 38 - t }
            q[i] = t + 1
        }
    ''',
    'otherSlot': '''
        for i in lo..hi {
            var t = q[i] + base
            if t < -7 { t = -t }
            if base > 19 { t = 38 - t }
            q[i] = t + 1
        }
    ''',
    'compact': '''
        var out = 0
        for i in lo..hi {
            let p = 4*i
            let left = q[p+3] - 1
            if left <= 0 { continue }
            let a = q[p]
            let b = (a +% base) & 2047
            var t = q[p+1] + base
            var u = q[p+2] - b
            if t < 0 { t = -t u = (-u * 3) / 4 }
            if t > 4000 { t = 8000-t u = -(u * 3 / 4) }
            q[out] = a
            q[out+1] = t
            q[out+2] = u
            q[out+3] = left
            out += 4
        }
        while q.len > out { q.pop() }
    ''',
    'lead': '''
        var out = base
        for i in lo..hi {
            let v = q[i] + 1
            q[out] = v * 2 + 1
            out += 1
        }
    ''',
    'alternating': '''
        var out = base
        for i in lo..hi {
            let x = q[2*i] - 2
            if x < 0 { out += 1 }
            q[out] = x
            out += 1
            q[out] = 2*x
            if x > 0 { out += 1 }
        }
    ''',
    'mixedStride': '''
        for i in lo..hi {
            let t = q[i] + 1
            q[2*i] = t * 2 + 1
        }
    ''',
    'reread': '''
        for i in lo..hi {
            q[i] = 2000000000
            q[i] = (q[i]+1)*2 + base
        }
    ''',
    'badSquare': '''
        for i in lo..hi {
            let h = q[i] + 3
            q[i] = h*h+1
        }
    ''',
    'tricky': '''
        for i in lo..hi {
            var a = q[i] + 9
            if i == 5 { a = 2147483647 }
            if i > 7 { a = 7 }
            q[i] = a + 9
        }
    ''',
    'wrappedData': '''
        for i in lo..hi {
            let h = q[i] *% 1234567
            q[i] = (h + base) + 1
        }
    ''',
    'mutable': '''
        var out = 0
        for i in lo..hi {
            let x = q[i] + 2
            q[out] = x
            out = base
        }
    ''',
    'nested': '''
        var out = 0
        for i in lo..hi {
            for j in 0..2 { q[out] = i+j out += 1 }
        }
    ''',
    'shadow': '''
        for i in lo..hi {
            let t = i*4
            if (i & 3) == 0 { let t = base q[t] = i }
            q[t+1] = i + 1
        }
    ''',
    'inclusive': '''
        for i in lo..=hi { q.push(i) q.push(base) q.push(i+2) q.push(i+3) }
    ''',
    'division': '''
        for i in lo..hi {
            let v = q[i] + 2
            q[i] = (v + base) / (i - 5)
        }
    ''',
    'drain': '''
        for i in lo..hi {
            if i == base { q.clear() }
            q[i] = i
        }
    ''',
}


def program(flex):
    result = 'list q:int' + ('[] limit 128' if flex else '[128]')
    result += """
pub fn ready() { assert q.reserve(128) }
fn erase(i:int)->int { if i == 3 { q.clear() } return i }
"""
    for name, body in BODIES.items():
        result += f'pub fn {name}(lo:int, hi:int, base:int)->int {{\n'
        result += body
        if 'return' not in body:
            result += '    return q.len\n'
        result += '}\n'
    return result


# Reset the entire region, including inactive words. A successful call
# after a trap must see a clean error status but exactly the recorded bytes.
CLIENT = r"""
typedef int (*operation)(vy_state *, int32_t, int32_t, int32_t, int32_t *);
int main(void) {
    vy_state *s=vy_new();
    if(!s || vy_call_ready(s))return 10;
    int32_t *length=vy_global(s,"_seq_q_length"), args[4], src[128];
    size_t bytes=0;
    void *data=vy_buffer(s,"_seq_q_data",&bytes);
    if(!length || !data || bytes!=sizeof src)return 11;
    operation tasks[]={CALLS};
    while(fread(args,sizeof args,1,stdin)==1){
        if(fread(src,sizeof src,1,stdin)!=1)return 12;
        for(size_t j=0;j<sizeof tasks/sizeof tasks[0];++j){
            *length=args[0];
            memcpy(data,src,bytes);
            int32_t value=-999;
            int e=tasks[j](s,args[1],args[2],args[3],&value);
            int32_t header[5]={e,value,*length,vy_error_line(s),vy_error_column(s)};
            if(fwrite(header,sizeof header,1,stdout)!=1 || fwrite(data,bytes,1,stdout)!=1)
                return 13;
        }
    }
    vy_free(s);
    return 0;
}
"""


def samples():
    rng = random.Random(911582)
    edges = [LOW, LOW+1, -SPAN-1, -SPAN, -SPAN+1, -65536, -1, 0, 1,
             15, 31, 32, 127, 128, SPAN-1, SPAN, SPAN+1, HIGH-1, HIGH]
    for i in range(412):
        words = [rng.randrange(-15000, 15000) for _ in range(WIDTH)]
        if i < WIDTH:
            words[i] = HIGH if i % 2 else LOW
            args = (128, 0, 128, 1)
        elif i < WIDTH*2:
            j = i-WIDTH
            args = (j, 0, 12, HIGH-(j % 12))
        elif i < WIDTH*2+64:
            j = i-WIDTH*2
            args = (j & 1, j % 6, 14, edges[j % len(edges)])
        else:
            args = (rng.randrange(129), rng.randrange(-4, 18), rng.randrange(36), rng.choice(edges))
            words[rng.randrange(128)] = rng.choice(edges)
        yield args, struct.pack('<128i', *words)
    for args in [(128, 0, 32, 0), (128, 0, 32, 1), (128, 4, 24, -7),
                 (128, 0, 32, SPAN-1), (128, 0, 32, -SPAN), (128, 1, 32, SPAN),
                 (128, 1, 27, -SPAN-1), (0, 3, 12, 6), (0, 0, 30, 1),
                 (0, 0, 16, LOW), (0, 0, 16, HIGH-14), (127, 0, 5, 12),
                 (128, 0, 32, 4), (128, 0, 32, 16), (128, 0, 32, -1)]:
        for row in [[1, 7, -9, 2], [SPAN-1, 1, -SPAN, 8], [SPAN, 0, 4, 8], [-3, 22, 5, 1]]:
            yield args, struct.pack('<128i', *(row*32))


def compile_native(cc, flags, code, data):
    driver = CLIENT.replace('CALLS', ','.join('vy_call_'+name for name in BODIES))
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp)
        (path/'run.c').write_bytes(code + b'\n' + driver.encode())
        subprocess.run([cc, '-std=c11', '-O3', '-ffp-contract=off', *flags,
                        'run.c', '-lm', '-o', 'run'], check=True, cwd=path)
        return subprocess.check_output([path/'run'], input=data)


def observe(vm, s, info, name, args, raw, checked):
    vm['memory'].write(s, raw)
    length = vm['_seq_q_length']
    length.set_value(s, args[0])
    vm['$collectionFault'].set_value(s, 0)
    if checked:
        vm['$runtimeFault'].set_value(s, 0)
        vm['$integerFault'].set_value(s, 0)
    try:
        value = vm[name](s, *args[1:])
        header = (0, value, length.value(s), 0, 0)
    except wasmtime.Trap as trap:
        tag = vm['$integerFault'].value(s) if checked else 0
        if trap.trap_code in (wasmtime.TrapCode.INTEGER_DIVISION_BY_ZERO,
                              wasmtime.TrapCode.INTEGER_OVERFLOW):
            ensure(name in ('partial', 'division') and not tag, (name, args, trap))
            header = (2, -999, length.value(s), 0, 0)
        elif trap.trap_code != wasmtime.TrapCode.UNREACHABLE:
            raise AssertionError((name, args, trap.trap_code)) from trap
        elif tag:
            site = info['integerFaults'][tag-1]
            header = (10, -999, length.value(s), site['line'], site['column'])
        elif checked and vm['$runtimeFault'].value(s):
            site = info['runtimeFaults'][vm['$runtimeFault'].value(s)-1]
            ensure(site['code'] == 'V3002' and name in ('division', 'partial'), site)
            header = (2, -999, length.value(s), 0, 0)
        else:
            at = vm['$collectionFault'].value(s)
            ensure(at > 0, (name, args, trap))
            site = info['collectionFaults'][at-1]
            header = (6, -999, length.value(s), site['line'], site['column'])
    return header, bytes(vm['memory'].read(s, 0, len(raw)))


def test(c, cc, flags):
    cases = list(samples())
    data = b''.join(struct.pack('<4i', *a)+raw for a, raw in cases)
    count = faults = 0
    s = c.store
    for flex in (False, True):
        source = program(flex)
        for checked in (False, True):
            c.vm['integerChecks'](s, int(checked))
            versions = []
            vm_list = []
            for level in (0, 2):
                info = json.loads(c.build(source, level, target=4))
                vm = c.instance(c.build(source, level, target=3))
                vm['ready'](s)
                vm_list.append((vm, info))
                code = c.build(source, level, target=6)
                if level == 0:
                    ensure(b'listNext' not in code and b'ListVec' not in code, 'scalar version')
                else:
                    ensure(b'listNext' in code and b'ListVec' in code, 'missing list loop')
                    ensure((b'listSafe' in code) == checked, 'checked preflight')
                    ensure(b'-(U)(-7)' in code, 'two-sided bound')
                versions.append(compile_native(cc, flags, code, data))
            # Exercise the portable fallback and the normal signal-saving entry.
            condition = b'#if (defined(__clang__) || defined(__GNUC__)) && (defined(__SSE2__) || defined(__ARM_NEON))'
            ensure(condition in code, 'missing native vector guard')
            fallback = code.replace(condition, b'#if 0')
            versions.append(compile_native(cc, [*flags, '-DVY_SAVE_SIGNAL_MASK'], fallback, data))
            pos = 0
            for args, raw in cases:
                for name in BODIES:
                    headers = [struct.unpack_from('<5i', v, pos) for v in versions]
                    ensure(headers[0] == headers[1] == headers[2], (flex, checked, name, args, headers))
                    e, value, n, line, col = headers[0]
                    observed = [((e, value, n, line, col), v[pos+20:pos+20+len(raw)]) for v in versions]
                    observed.extend(observe(vm, s, info, name, args, raw, checked)
                                    for vm, info in vm_list)
                    if any(r != observed[0] for r in observed):
                        offsets = [next((j for j, (a, b) in enumerate(zip(r[1], observed[0][1]))
                                         if a != b), None) for r in observed]
                        raise AssertionError((flex, checked, name, args, [r[0] for r in observed], offsets))
                    pos += 20 + len(raw)
                    count += 1
                    faults += (e != 0)
            ensure(all(pos == len(v) for v in versions), 'truncated list results')
    c.vm['integerChecks'](s, 0)
    print(f'{count} list operations per build, {faults} faults. Three native paths and two Wasm paths agree.')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--build-dir', type=Path, default=Path('build'))
    parser.add_argument('--cc', default='cc')
    parser.add_argument('--sanitize', action='store_true')
    args = parser.parse_args()
    test(Compiler(args.build_dir/'veyra.wasm'), args.cc,
         ['-fsanitize=address,undefined', '-fno-sanitize-recover=all'] if args.sanitize else [])
