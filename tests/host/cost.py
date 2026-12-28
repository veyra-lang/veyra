"""Separate compiler, toolchain, startup and simulation costs on a POSIX host.

After make verify, run python3 tests/host/cost.py --out build/cost.json
Add --before /path/to/old/veyra for a paired comparison on identical sources.
The timings are descriptive and carry no pass/fail thresholds.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
import platform
import shutil
import statistics
import subprocess
import tempfile
import time

ROOT = Path(__file__).resolve().parents[2]
FLOW = ROOT / 'examples/flow.vey'
TINY = ROOT / 'examples/targets.vey'
FLAGS = ['-O3', '-std=c11', '-ffp-contract=off', '-fno-math-errno']


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def require(value, message):
    if not value:
        raise ValueError(message)


def timed(*cmd):
    start = time.perf_counter_ns()
    run = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    return time.perf_counter_ns() - start, run.stdout, run.stderr


def prepare(cc, folder, compiler):
    folder.mkdir()
    prefix = [compiler, 'build', FLOW]
    manifest = json.loads(timed(compiler, 'inspect', FLOW, '--native')[1])
    require([a['name'] for a in manifest['arrays']] ==
            ['lamp.position', 'lamp.speed', 'lamp.brightness'], 'Unexpected lamp columns')
    require(all(a['bytes'] == 65539 * 4 for a in manifest['arrays']), 'Lamp count changed')
    unit = folder / 'simulation.c'
    timed(*prefix, '--module-c', '-o', unit)
    require(b'vx_compile(' not in unit.read_bytes(), 'Unexpected compiler entry in game')
    # Separate translation units and no link-time optimization allow the
    # caller to read all three arrays after any frame.
    timed(cc, *FLAGS, ROOT / 'tests/host/flow_cost.c', unit, '-lm', '-o', folder / 'cost')
    _, _, cold = timed(*prefix, '--native', '--incremental', folder/'cache', '-o', folder/'cached')
    require(b'rebuilt object' in cold, 'Missing initial native rebuild')
    result = {'compiler': digest(compiler), 'module': digest(unit),
              'plans': manifest['optimizations'], 'artifacts': {}, 'samples': {}}
    for path in [TINY, FLOW]:
        small = folder / (path.stem + '.wasm')
        executable = folder / path.stem
        call = [compiler, 'build', path]
        timed(*call, '--strip', '-o', small)
        timed(*call, '--native', '-o', executable)
        info = json.loads(timed(compiler, 'inspect', path)[1])
        require(not info['imports'], 'Unexpected runtime imports')
        require(b'vx_compile' not in executable.read_bytes(), 'Compiler entry in executable')
        startup, output, _ = timed(executable)
        assert_answer(path, output)
        result['artifacts'][path.name] = {
            'input': digest(path), 'wasm': digest(small), 'wasmBytes': small.stat().st_size,
            'linearMemory': info['memory'], 'footprint': info['footprint'],
            'nativeBytes': executable.stat().st_size, 'firstLaunchNs': startup,
            'imports': info['imports']}
    return result


def assert_answer(path, out):
    if path == TINY:
        require(out.strip() == b'3', 'Unexpected target count')
    else:
        require(abs(float(out) - .12544) < 1e-6, 'Unexpected brightness')


def collect(folder, compiler, kind, seed, batch, result):
    if kind == 'frame':
        _, out, _ = timed(folder/'cost', str(seed), str(batch))
        return int(out)
    if kind == 'launch':
        elapsed, out, _ = timed(folder / FLOW.stem)
        assert_answer(FLOW, out)
        return elapsed
    target = folder / 'output'
    extras = {'check': [], 'emitWasm': ['--strip'], 'emitC': ['--module-c'],
              'native': ['--native'], 'relink': ['--native', '--incremental', folder/'cache']}
    cmd = [compiler, 'check' if kind == 'check' else 'build', FLOW]
    if kind != 'check':
        cmd += [*extras[kind], '-o', target]
    elapsed, _, err = timed(*cmd)
    if kind == 'emitWasm':
        require(digest(target) == result['artifacts'][FLOW.name]['wasm'], 'Wasm mismatch')
    if kind == 'emitC':
        require(digest(target) == result['module'], 'C output mismatch')
    if kind in ('native', 'relink'):
        if kind == 'relink':
            require(b'reused object' in err, 'Incremental build missed the cache')
        assert_answer(FLOW, timed(target)[1])
    return elapsed


def run(args):
    cc = shutil.which('cc')
    require(cc, 'The Veyra driver requires cc')
    require(1 <= args.rounds <= 1000 and 1 <= args.frames <= 512, 'Invalid sample count')
    report = {'schema': 1, 'host': [platform.system(), platform.release(), platform.machine()],
              'cc': timed(cc, '--version')[1].decode().splitlines()[0], 'flags': FLAGS,
              'rounds': args.rounds, 'batch': args.frames,
              'flowHarness': digest(ROOT/'tests/host/flow_cost.c'), 'variants': {}}
    binaries = {'current': (args.build_dir/'veyra').resolve()}
    if args.before:
        binaries['previous'] = args.before.resolve()
    with tempfile.TemporaryDirectory() as work:
        layouts = {k: Path(work) / k for k in binaries}
        for name, compiler in binaries.items():
            report['variants'][name] = prepare(cc, layouts[name], compiler)
        schedule = ['check', 'emitWasm', 'emitC', 'native', 'relink', 'launch', 'frame']
        for i in range(-1, args.rounds):
            for j in range(len(schedule)):
                kind = schedule[(i + j) % len(schedule)]
                # Alternate the order for each column independently.
                order = list(binaries)[::1 if (i + schedule.index(kind)) % 2 == 0 else -1]
                for name in order:
                    variant = report['variants'][name]
                    value = collect(layouts[name], binaries[name], kind, 4571+i, args.frames, variant)
                    require(value > 0, 'Nonpositive timer sample')
                    if i >= 0:
                        variant['samples'].setdefault(kind, []).append(value)
    for name, variant in report['variants'].items():
        variant['medianNs'] = {
            k: statistics.median(v) / (args.frames if k == 'frame' else 1)
            for k, v in variant['samples'].items()}
        print(name, {k: round(v / 1000, 3) for k, v in variant['medianNs'].items()}, 'us')
    with args.out.open('x') as out:
        json.dump(report, out, indent=2)
        out.write('\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build-dir', type=Path, default=ROOT/'build')
    parser.add_argument('--before', type=Path)
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--rounds', type=int, default=15)
    parser.add_argument('--frames', type=int, default=96)
    run(parser.parse_args())
