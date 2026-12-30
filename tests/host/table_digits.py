'Verify integer digit tables, out-of-range keys, observable slots and exact traps.'
from pathlib import Path
import argparse
import collections
import hashlib
import json
import random
import re
import struct
import subprocess as sp
import tempfile

SOURCE = Path(__file__).with_name('table-digits.vey')
NAMES = re.findall('^pub fn (\\w+)\\(', SOURCE.read_text(), re.M)
CASES = {
    'weights': (1, 1287, 4, 0, lambda x, y: x),
    'pairEnergy': (0, 1281, 4, 1, lambda x, y: x ^ y),
    'interleaved': (7, 1272, 3, 0, lambda x, y: x + y),
    'bands': (3, 1044, 2, 1, lambda x, y: x | y),
    'codes': (4, 1092, 1, 0, lambda x, y: x & y),
    'contrast': (1, 1233, 4, 1, lambda x, y: x - y),
    'twoBits': (5, 1277, 1, 0, lambda x, y: y),
    'legalPrefix': (31, 1068, 4, 1, lambda x, y: x),
    'summedOffset': (37, 1206, 4, 0, lambda x, y: x + y),
    'preserveWord': (0, 1279, 4, 1, lambda x, y: x ^ y),
}
TRIALS = 136
WIDTH = 1287 * 2 + 65 + 27
DRIVER = r'''
int main(void){
    if(vy_columns()!=4 || vy_globals()!=NG) return 2;
    I data[SIZE];
    I seed;
    while(fread(&seed,4,1,stdin)==1) {
        if(fread(data,4,SIZE,stdin)!=SIZE) return 3;
        for(size_t fn=0;fn<sizeof(cases)/sizeof(*cases);fn++) {
            size_t offset=0;
            for(size_t k=0;k<4;k++){
                memcpy(vy_column(k),data+offset,4*lengths[k]);
                offset+=lengths[k];
            }
            memcpy(vy_global(0),&seed,4);
            RESET
            volatile I answer=0;
            trapped=0;
            if(setjmp(escaped)==0) answer=cases[fn](seed);
            I observed=answer;
            fwrite(&trapped,4,1,stdout);
            fwrite(&observed,4,1,stdout);
            for(size_t k=0;k<vy_globals();k++)fwrite(vy_global(k),4,1,stdout);
            for(size_t k=0;k<4;k++)fwrite(vy_column(k),4,lengths[k],stdout);
        }
    }
    return ferror(stdin)||ferror(stdout);
}
'''


def wrap(x):
    return (x + 2**31) % 2**32 - 2**31


def digest(b):
    return hashlib.sha256(b).hexdigest()


def ensure(ok, why):
    if not ok:
        raise AssertionError(why)


def samples():
    rng = random.Random(85741)
    edge = [-2 ** 31, -1, 0, 1, 2147483647, 2147483646, 127, 128]
    for trial in range(TRIALS):
        low = trial % 8
        mask = [3, 15, 63, 255, 255, 255, 255, 255][low]
        seed = edge[low] if trial < 32 else wrap(rng.getrandbits(32))
        a = [rng.randrange(mask + 1) for i in range(1287)]
        b = [rng.randrange(mask + 1) for i in range(1287)]
        palette = [rng.randrange(128) for i in range(65)]
        aux = [wrap(rng.getrandbits(32)) for i in range(27)]
        if trial < 8:
            if trial == 0:
                palette = [127] * 65
            if trial == 1:
                palette = [0] * 65
            if trial == 2:
                palette = [rng.randrange(128) for i in range(65)]
            if trial == 3:
                a = b = [255] * 1287
            if trial == 4:
                a = b = [0] * 1287
            if trial == 5:
                a = list(range(256)) * 5 + list(range(7))
            if trial == 6:
                a = [-2147483648] * 1287
                b = [-2147483648] * 1287
            if trial == 7:
                a = [2147483647] * 1287
                b = [-2147483647] * 1287
        elif trial < 24:
            palette[(trial - 8) % 16] = 128 if trial % 3 == 0 else -1
        elif trial < 40:
            palette = [wrap(rng.getrandbits(32)) for i in range(65)]
        elif trial < 72:
            # Fail the group guard at every lane with valid and invalid full-width keys.
            a[64 + (trial & 15)] = 1040 if trial < 56 else 256
        elif trial < 104:
            a[1286 - (trial & 15)] = -1 if trial < 88 else 1039
        elif trial < 120:
            a = [rng.randrange(128) for i in range(1287)]
            b = [rng.randrange(128) for i in range(1287)]
            if trial % 2 == 0:
                b = [min(x, y) for x, y in zip(a, b)]
            if trial % 3 == 0:
                a = [2147483647 - i for i in a]
                b = [-2147483648 + i for i in b]
        else:
            a[trial % 3] = [2147483647, -2147483648, 1040, -1][trial % 4]
            palette[32] = 2147483647
        raw = struct.pack('=' + str(WIDTH + 1) + 'i', seed, *a, *b, *palette, *aux)
        yield (seed, a, b, palette, raw)


def oracle(name, seed, a, b, weights):
    first, end, bits, unsigned, combine = CASES[name]
    total = seed
    for i in range(first, end):
        word = wrap(combine(a[i], b[i]))
        high = (word & 4294967295 if unsigned else word) >> bits
        if not 0 <= high < len(weights):
            return (1, 0, seed)
        total = wrap(total + weights[word & (1 << bits) - 1] + weights[high])
    return (0, total, word)


def run(name, source, work, args, inputs, budget):
    # Intercept just the terminal process exit to inspect completed writes on a fault.
    terminal = 'fprintf(stderr,"Veyra trap %d\\n",n);exit(1);'
    ensure(source.count(terminal) == 1, 'Terminal trap handler changed')
    head = '#include <stdint.h>\n#include <setjmp.h>\nstatic jmp_buf escaped;static int32_t trapped;\n'
    focus = source.replace(terminal, terminal.replace('exit(1);', 'trapped=n;longjmp(escaped,1);'))
    calls = '\nstatic I (*const cases[])(I)={' + ','.join(('vx_' + f for f in NAMES)) + '};\n'
    calls += 'enum{SIZE=' + str(WIDTH) + ',NG=' + str(2 if budget else 1) + '};\n'
    calls += 'static size_t const lengths[4]={1287,1287,65,27};\n'
    host = DRIVER.replace('RESET', f'vy_depth=0;vy_fuel={budget};' if budget else '')
    p = work / (name + '.c')
    p.write_text(head + focus + calls + host)
    exe = work / name
    sp.run([args.cc, '-std=c11', '-O3', '-ffp-contract=off', '-fno-math-errno', *args.cflag, p, '-lm', '-o', exe], check=True)
    job = sp.run([exe], input=b''.join((x[4] for x in inputs)), capture_output=True, timeout=120, check=True)
    ensure(b'runtime error' not in job.stderr and b'AddressSanitizer' not in job.stderr, 'sanitizer finding')
    return (job.stdout, job.stderr)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cc', default='cc')
    parser.add_argument('--cflag', action='append', default=[])
    parser.add_argument('--json', action='store_true')
    parser.add_argument('--build-dir', type=Path, default=Path('build'))
    parser.add_argument('--reference', type=Path)
    args = parser.parse_args()
    args.compiler = (args.build_dir / 'veyra').resolve()
    ensure(len(set(NAMES)) == len(NAMES) > len(CASES), 'Missing negative controls')
    inputs = list(samples())
    results = {}
    fixture = b''.join((x[4] for x in inputs))
    with tempfile.TemporaryDirectory(prefix='digit-fold-check-') as name:
        work = Path(name)
        for budget in (0, 19):
            checks = [('scalar', args.compiler, ['--no-opt']), ('tested', args.compiler, [])]
            if args.reference:
                checks.append(('prior', args.reference.resolve(), []))
            if not budget:
                checks.append(('sequential', args.compiler, ['--scalar']))
            width = (3 + WIDTH + int(budget != 0)) * 4
            for tag, compiler, flags in checks:
                options = flags + (['--budget', str(budget)] if budget else [])
                p = work / 'main.c'
                sp.run([compiler, 'build', SOURCE, '--module-c', *options, '-o', p], check=True)
                source = p.read_text()
                if tag in ('tested', 'scalar', 'sequential'):
                    info = json.loads(sp.check_output([compiler, 'inspect', SOURCE, '--native', *options]))
                    marks = {x['fn'] for x in info['optimizations'] if x['kind'] == 'native-table-digits'}
                    ensure(marks == (set() if budget or tag != 'tested' else set(CASES)), marks)
                raw, log = run(tag, source, work, args, inputs, budget)
                ensure(len(raw) == width * len(NAMES) * TRIALS, (tag, len(raw)))
                if tag == 'scalar':
                    ref, old = (raw, log)
                    counters = {v: collections.Counter() for v in NAMES}
                    for n, (seed, a, b, table, block) in enumerate(inputs):
                        for j, f in enumerate(NAMES):
                            offset = (n * len(NAMES) + j) * width
                            trap, value, stamp = struct.unpack_from('=iii', raw, offset)
                            counters[f][trap] += 1
                            if not budget and f in CASES:
                                check = oracle(f, seed, a, b, table)
                                ensure((trap, value, stamp) == check, (f, n, trap, value, stamp, check))
                                ensure(raw[offset + 12:offset + width] == block[4:], (f, n, 'input mutation'))
                    if not budget:
                        for f in ('weights', 'pairEnergy', 'interleaved', 'bands', 'contrast', 'preserveWord'):
                            ensure(counters[f][1] and counters[f][0], (f, counters[f]))
                        ensure(counters['inputLimit'][1] == TRIALS, counters['inputLimit'])
                    else:
                        ensure(counters['weights'][3] > 0, 'No metered failure')
                if raw != ref:
                    offset = next((i for i, (a, b) in enumerate(zip(raw, ref)) if a != b))
                    n, j = divmod(offset // width, len(NAMES))
                    raise AssertionError((tag, budget, NAMES[j], n, offset % width))
                ensure(log == old, (tag, budget, 'trap messages'))
                row = {'sha256': digest(raw), 'bytes': len(raw), 'traps': len(log.splitlines()), 'messages': digest(log), 'counts': counters}
                results[tag + '/' + str(budget)] = row
                if tag == 'tested' and (not args.json):
                    print(f"Budget {budget}, {len(NAMES) * TRIALS} digit fold calls, {len(raw)} bytes and {row['traps']} traps matched")
    out = {'programs': len(NAMES), 'marked': len(CASES), 'inputs': TRIALS, 'callsPerProfile': TRIALS * len(NAMES), 'fixtures': digest(fixture), 'profiles': results}
    if args.json:
        print(json.dumps(out, sort_keys=True))


if __name__ == '__main__':
    main()
