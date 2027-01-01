"""Differential checks for shared range proofs, replay, shifts and bit walks."""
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
PROGRAM = """buffer a: int[512]
buffer b: int[512]
buffer out: int[512]
buffer codes: byte[512]
buffer large: u64[2]
pub fn unused() -> int = int(large[0])
pub fn combine(seed: int) -> int {
    for i in 0..509 {
        let weight = codes[i]
        out[i] = (a[i] * (256 - weight) + weight * b[i]) >> 8
    }
    return out[seed & 511]
}
pub fn diagonal(seed: int) -> int {
    for r in 1..15 {
        for j in 1..31 {
            let i = r * 32 + j
            let dx = a[i - 1] - a[i + 1]
            let dy = a[i - 32] - a[i + 32]
            out[i] = abs(dx + dy * 2) + abs(dx * 2 - dy)
        }
    }
    return out[seed & 511]
}
pub fn beforeMap(seed: int) -> int {
    for r in 1..15 {
        a[r*32] = r == 4 ? 2147483647 : seed
        for j in 1..31 {
            let i = r*32+j
            out[i] = (a[i-1] + 7) + a[i] + a[i+1]
        }
    }
    return out[seed & 511]
}
pub fn afterMap(seed: int) -> int {
    for r in 1..15 {
        for j in 1..31 {
            let i = r*32+j
            out[i] = (a[i-1] + 7) + a[i] + a[i+1]
        }
        a[r*32+32] = r == 3 ? 2147483647 : seed
    }
    return out[seed & 511]
}
pub fn moveUp(seed: int) -> int {
    for r in 1..15 {
        for j in 1..31 {
            let i = r*32+j
            a[i] = a[i-32] * 9 + a[i] + a[i+1]
        }
    }
    return a[seed & 511]
}
pub fn mixedInput(seed: int) -> int {
    for r in 1..15 {
        for j in 1..31 {
            let i = r*32+j
            out[i] = b[i] + 1 + a[i-1] + a[i] + a[i+1]
        }
    }
    return out[seed & 511]
}
pub fn twoStages(seed: int) -> int {
    for r in 1..15 {
        for j in 1..31 {
            let i = r*32+j
            out[i] = a[i-1] - 2*a[i] + a[i+1]
        }
    }
    out[32] = seed
    for r in 1..15 {
        for j in 1..31 {
            let i = r*32+j
            b[i] = out[i-1] + 2 + out[i] + out[i+1]
        }
    }
    return b[seed & 511]
}
pub fn mixed(seed: int) -> int {
    for i in 1..508 {
        let u = a[i] - b[i+1]
        let v = a[i+1] + b[i]
        out[i] = u*v + u
    }
    return out[seed & 511]
}
pub fn unsafeOverlap(seed: int) -> int {
    for i in 1..511 {
        let d = out[i - 1] - a[i]
        out[i] = d * 2 + b[i]
    }
    return out[seed & 511]
}
pub fn discarded(seed: int) -> int {
    for i in 0..512 {
        let unusedValue = a[i] * b[i]
        out[i] = a[i] + b[i] + 1
    }
    return out[seed & 511]
}
pub fn add(seed: int) -> int {
    var p = (seed & 511) + 1
    while p <= 256 {
        out[p] += a[0]
        p += p & -p
    }
    return p
}
pub fn addUneven(seed: int) -> int {
    var p = (seed & 511) + 1
    while p <= 361 {
        out[p] ^= seed
        p += p & -p
    }
    return p
}
pub fn read(seed: int) -> int {
    var p = seed & 511
    var n = seed
    while p > 0 {
        n += out[p]
        p -= p & -p
    }
    return n ^ p
}
pub fn positive(seed: int) -> int {
    var p = (seed & 511) + 1
    while p <= 256 {
        out[p] += 1
        p += p & (-p)
    }
    return p
}
pub fn bumped(seed: int) -> int {
    var p = (seed & 127) + 1
    while p <= 361 {
        out[p] += -1000000000
        p = p + (p & (-p))
    }
    return p
}
pub fn veryLarge(seed: int) -> int {
    var p = (seed & 15) + 1
    while p <= 127 {
        out[p] += -2147483648
        p += p & (-p)
    }
    return p
}
pub fn customStart(seed: int) -> int {
    var p = seed == 0 ? -1 : seed
    while p <= 75 {
        out[p] += 2147483647
        p += p & (-p)
    }
    return p
}
pub fn accumulate(seed: int) -> int {
    var p = seed
    var total = a[0]
    while p > 0 {
        total += out[p]
        p &= p - 1
    }
    return total ^ p
}
pub fn sumBack(seed: int) -> int {
    var p = 7
    var total = seed
    out[7] = 1
    out[6] = -1
    out[4] = 0
    while p > 0 {
        total += out[p]
        p -= p & -p
    }
    return total ^ p
}
pub fn fillBack(seed: int) -> int {
    var p = 1
    out[1] = seed
    out[2] = 1
    out[4] = 2147483647
    out[8] = 0
    while p <= 16 {
        out[p] += 1
        p += p & -p
    }
    return p
}
pub fn skipChange(seed: int) -> int {
    var p = seed & 511
    var n = 0
    while p > 0 {
        n += out[p]
        if p == 5 { n += 1 }
        p &= p - 1
    }
    return n ^ p
}
pub fn otherStep(seed: int) -> int {
    var p = seed & 511
    var n = seed
    while p > 0 {
        n += out[p]
        p -= 7
    }
    return n ^ p
}
pub fn changingCursor(seed: int) -> int {
    var p = seed & 511
    while p > 0 {
        p += out[p]
        p &= p - 1
        break
    }
    return p
}
pub fn unmarkedNeighbor(seed: int) -> int {
    var p = (seed & 511) + 1
    while p <= 23 {
        out[p] += a[1] * seed
        p += p & (-p)
    }
    return p
}
pub fn modulo(seed: int) -> int {
    var p = seed & 511
    var n = seed
    while p > 0 {
        n +%= out[p]
        p &= p - 1
    }
    return n ^ p
}
pub fn ranged(seed: int) -> int {
    var p = seed & 511
    var n = 1
    while p > 0 {
        n *= out[p]
        p &= p - 1
    }
    return n ^ p
}
pub fn randomRead(seed: int) -> int {
    var p = seed
    var n = 1
    while p > 0 {
        n &= out[p]
        p -= p & -p
    }
    return n ^ p
}
pub fn drag(seed: int) -> int {
    var p = seed & 511
    let floor = (seed >>> 5) & 63
    let key = b[0]
    while p > floor && out[p - 1] > key {
        out[p] = out[p - 1]
        p -= 1
    }
    return p
}
pub fn innerUpdates(seed: int) -> int {
    for i in 0..2 {
        var x = 2147483643
        for j in 0..4 { x += 1 }
        if i == 0 { x += 1 }
        return x
    }
    return 0
}
pub fn counts(seed: int) -> int {
    var n = 0
    for i in 0..512 {
        if a[i] > 0 { n += 1 } else if b[i] > 0 { n += 1 }
    }
    return n +% seed
}
"""
NAMES = ['combine', 'diagonal', 'mixed', 'unsafeOverlap', 'discarded', 'add',
         'addUneven', 'read', 'ranged', 'randomRead', 'drag', 'innerUpdates', 'counts',
         'beforeMap', 'afterMap', 'moveUp', 'mixedInput', 'twoStages',
         'positive', 'bumped', 'veryLarge', 'customStart', 'accumulate', 'sumBack',
         'fillBack', 'skipChange', 'otherStep', 'changingCursor', 'unmarkedNeighbor', 'modulo']

CLIENT = r"""
typedef int (*op)(vy_state *,int32_t,int32_t *);
int main(void) {
    vy_state *s=vy_new();
    if(!s) return 10;
    const char *names[]={"a","b","out","codes","large"};
    op tasks[]={CALLS};
    size_t bytes[5];
    void *plane[5];
    for(int i=0;i<5;++i) {
        plane[i]=vy_buffer(s,names[i],&bytes[i]);
        if(!plane[i]) return 11;
    }
    int32_t seed;
    while(fread(&seed,sizeof seed,1,stdin)==1) {
        unsigned char original[6672], *from=original;
        if(fread(original,1,sizeof original,stdin)!=sizeof original) return 12;
        for(size_t k=0;k<sizeof tasks/sizeof tasks[0];k++) {
            from=original;
            for(int j=0;j<5;j++){memcpy(plane[j],from,bytes[j]);from+=bytes[j];}
            if(from!=original+sizeof original)return 13;
            int32_t value=0;
            int e=tasks[k](s,seed,&value);
            int32_t reply[4]={e, e?0:value, e==10?vy_error_line(s):0, e==10?vy_error_column(s):0};
            if(fwrite(reply,sizeof reply,1,stdout)!=1)return 14;
            for(int j=0;j<5;j++)if(fwrite(plane[j],1,bytes[j],stdout)!=bytes[j])return 15;
        }
    }
    vy_free(s);
    return 0;
}
"""


def samples():
    rng = random.Random(668791)
    edges = (LOW, -1048576, -1048575, -65536, -32768, -32767, -1,
             0, 1, 32767, 32768, 65535, 1048575, 1048576, HIGH)
    for case in range(620):
        a = [rng.randrange(-1500, 1501) for _ in range(512)]
        b = [rng.randrange(-1500, 1501) for _ in range(512)]
        out = [rng.randrange(-5, 6) for _ in range(512)]
        codes = rng.randbytes(512)
        seed = case
        if case < 512:
            a[case] = LOW if case & 1 else HIGH
            b[case] = 2
        else:
            seed = rng.choice(edges)
            idx = rng.randrange(1, 490)
            a[idx] = rng.choice(edges)
            b[idx+1] = rng.choice(edges)
            out[0] = rng.choice(edges)
            if case >= 575:
                out = [rng.choice(edges) for _ in range(512)]
        yield seed, struct.pack('<1536i512sQQ', *(a+b+out), codes, 0, 0)


def test(c, cc, flags=None):
    flags = flags or []
    s = c.store
    tape = list(samples())
    data = b''.join(struct.pack('<i', n)+raw for n, raw in tape)
    client = CLIENT.replace('CALLS', ','.join('vy_call_'+name for name in NAMES))
    count = failures = 0
    for checked in (False, True):
        c.vm["integerChecks"](s, int(checked))
        meta = json.loads(c.build(PROGRAM, 0, target=4))
        ensure([x['offset'] for x in meta['arrays']] == [0,2048,4096,6144,6656], meta['arrays'])
        profiles = [(c.instance(c.build(PROGRAM, level, target=3)),
                     json.loads(c.build(PROGRAM, level, target=4))) for level in (0,2)]
        replies = []
        for level in (0,2):
            unit = c.build(PROGRAM, level, target=6)
            if level and checked:
                ensure(unit.count(b'V cap') >= 3, 'missing input proof')
                fields = {obj['fn'] for obj in profiles[1][1]['optimizations']
                          if obj['kind'] == 'checked-plane'}
                ensure(fields == {'diagonal', 'twoStages'}, ('grid proof', fields))
                ensure(unit.count(b'U planeBits') == 3, 'unexpected native plane guard')
                for target in (4, 5):
                    optimized = json.loads(c.build(PROGRAM, 2, target=target))
                    fields = {e['fn'] for e in optimized['optimizations']
                              if e['kind'] == 'checked-bit-step'}
                    ensure(fields == {'read', 'positive', 'bumped', 'veryLarge',
                                      'customStart', 'accumulate', 'sumBack', 'fillBack', 'modulo'},
                           (target, 'checked walks', sorted(fields)))
                # The next addition would restore the starting value but cannot undo
                # an earlier overflow. Keep writes preceding the failure.
                for vm, meta in profiles:
                    for case, arg in [('sumBack', HIGH), ('fillBack', 7)]:
                        vm['$integerFault'].set_value(s, 0)
                        try:
                            vm[case](s, arg)
                            raise AssertionError((case, 'missing overflow'))
                        except wasmtime.Trap:
                            tag = vm['$integerFault'].value(s)
                            ensure(tag > 0 and meta['integerFaults'][tag-1]['fn'] == case, case)
                            ensure(vm['$faultLeft'].value(s) == HIGH, 'first overflow')
                            ensure(vm['$faultRight'].value(s) == 1, 'increment')
                            if case == 'fillBack':
                                view = vm['memory'].read(s, 4096, 4096 + 36)
                                cells = struct.unpack('<9i', view)
                                ensure([cells[i] for i in (1,2,4,8)] == [8,2,HIGH,0], cells)
            with tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp)
                (path/'run.c').write_bytes(unit + b'\n' + client.encode())
                subprocess.run([cc,'-O3','-ffp-contract=off','-std=c11',*flags,'run.c','-lm','-o','run'],
                               check=True, cwd=path)
                replies.append(subprocess.check_output([path/'run'], input=data))
        pos = 0
        for seed, raw in tape:
            for name in NAMES:
                observed = []
                for answer in replies:
                    head = struct.unpack_from('<4i', answer, pos)
                    observed.append((head, answer[pos+16:pos+16+len(raw)]))
                for vm, info in profiles:
                    vm["memory"].write(s, raw)
                    if checked:
                        vm["$integerFault"].set_value(s, 0)
                    try:
                        result = (0, vm[name](s, seed), 0, 0)
                    except wasmtime.Trap as trap:
                        ensure(trap.trap_code == wasmtime.TrapCode.UNREACHABLE, (name,seed,trap))
                        tag = vm["$integerFault"].value(s) if checked else 0
                        if tag:
                            site = info['integerFaults'][tag - 1]
                            result = (10, 0, site['line'], site['column'])
                        else:
                            result = (1, 0, 0, 0)
                    observed.append((result, vm['memory'].read(s,0,len(raw))))
                if any(value != observed[0] for value in observed):
                    offsets = [next((i for i, (a,b) in enumerate(zip(r[1], observed[0][1]))
                                     if a != b), None) for r in observed]
                    raise AssertionError((name, seed, checked, [r[0] for r in observed], offsets))
                count += 1
                failures += observed[0][0][0] != 0
                pos += 16 + len(raw)
        ensure(all(len(b)==pos for b in replies), 'incomplete output')
    c.vm["integerChecks"](s, 0)
    print(f'{count} C and Wasm shifts, maps and bit walks per build, {failures} faults.')


if __name__ == '__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('--build-dir',type=Path,default=Path('build'))
    parser.add_argument('--cc',default='cc')
    parser.add_argument('--sanitize',action='store_true')
    args=parser.parse_args()
    test(Compiler(args.build_dir/'veyra.wasm'),args.cc,
         ['-fsanitize=address,undefined','-fno-sanitize-recover=all'] if args.sanitize else [])
