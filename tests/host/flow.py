"""Verify flow ordering, full native worker partitions and cleanup. Requires wasmtime."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
import struct

from optimizer import Compiler, ROOT, ensure

SCENE = """
field lamp[65539] { x: real, speed: real, brightness: real }
buffer tail:real[65543]
state drag = 0.96875
kernel fn slide(dt: real, wind: real = 0.25) {
    each p in lamp {
        p.speed = p.speed * drag + wind
        p.x += p.speed * dt
    }
}
kernel fn glow(gain: real, bias: real) {
    each p in lamp {
        p.brightness = sat(p.x * gain + bias)
        tail[p.index] = p.brightness
    }
}
flow frame(dt: real = 0.015625, glowGain: real = 0.375) {
    slide(dt)
    glow(bias: 0.5, gain: glowGain)
}
pub fn main() {
    each p in lamp {
        p.x = real(p.index % 42 - 20) * 0.0625
        p.speed = real(p.index % 37 - 18) * 0.125
    }
    tail[65542] = 123.5
    repeat 128 { frame() }
}
"""
MATRIX = """
tensor a[137,3]
tensor b[3,5]
tensor c[137,5]
tensor d[5,7]
tensor e[137,7]
kernel fn product() {matmul(a,b,c)}
kernel fn finish() {matmul(c,d,e)}
flow predict() { product() finish() }
pub fn main() {
    for i in 0..137 {
        for j in 0..3 {
            a[i,j] = real(i - j) * 0.5
        }
    }
    for i in 0..3 {
        for j in 0..5 { b[i,j] = real(i + j) * 0.25 }
    }
    for i in 0..5 {
        for j in 0..7 { d[i,j] = real(i * j) * 0.5 }
    }
    repeat 128 { predict() }
}
"""


ROWS = """
field sand{0}[{0}] {{ x: real, y: real, speed: real }}
buffer trail{0}: real[{1}]
kernel fn fall{0}(dt: real, drag: real) {{
    let pull = lift * dt
    each g in sand{0} {{
        let d = g.x - lift
        g.speed = (g.speed - d * pull) * drag
        g.x += g.speed
        trail{0}[g.index] = g.y / (d * d + 0.004)
    }}
}}
kernel fn settle{0}(top: real) {{
    each g in sand{0} {{ g.y = clamp(mix(g.y, trail{0}[g.index], 0.25), -top, top) + abs(g.x) }}
}}
flow frame{0}(dt: real) {{ fall{0}(dt, 0.875) settle{0}(8.0) }}
"""


def compile_and_run(build, source, lanes, columns, folder, options, probe=''):
    c = folder / 'program.c'
    cmd = [build / 'veyra', 'build', '-', '--c', '--threads', str(lanes), '-o', c]
    subprocess.run(cmd, input=source.encode(), check=True)
    emitting = c.read_text()
    ensure(('vy_submit(' in emitting) == (lanes > 1), 'unexpected threading code')
    parts = ['#define main guest_main', '#include "program.c"', '#undef main',
             'int main(int argc,char **argv){if(guest_main(argc,argv))return 1;']
    if lanes > 1:
        parts.append(f'if(vy_lanes!={lanes})return 2;')
        # The pool runs the companion, so its rows need lanes and no checks.
        jobs = re.findall(r'\*p\)\{(f\d+)\(lo,hi.*\n.*\{vy_submit\((\d+),', emitting)
        ensure(len(jobs) == emitting.count('{vy_submit('), 'missing range')
        for fn, rows in jobs:
            body = emitting.split(f'\nstatic void {fn}(I v0,I v1')[-1].split('\n}\nstatic ')[0]
            ensure('indexOf(v' not in body, 'a worker checks its rows')
            ensure(int(rows) < 4 or 'enum{L=4' in body, 'a worker runs one row at a time')
    for i in range(columns):
        parts.append(f'if(!fwrite(a{i},sizeof(a{i}),1,stdout))return 3;')
    parts.append(probe + 'return 0;}')
    runner = folder / 'runner.c'
    runner.write_text('\n'.join(parts))
    binary = folder / 'runner'
    flags = ['-std=c11', '-O2', '-pthread', '-ffp-contract=off', '-fno-math-errno']
    if options.sanitize:
        flags += ['-fsanitize=address,undefined', '-fno-sanitize-recover=all']
    if options.races:
        flags += ['-fsanitize=thread', '-fno-sanitize-recover=all']
    subprocess.run([options.cc,*flags,runner,'-lm','-o',binary],check=True)
    return subprocess.check_output([binary],timeout=30)


def verify(compiler, source, options):
    report = json.loads(compiler.build(source, 2, target=4))
    ensure(len(report['flows']) == 1, report.get('flows'))
    plan = report['flows'][0]['stages']
    ensure([p['kernel'] for p in plan] == [k['name'] for k in report['compute']], plan)
    if source == SCENE:
        ensure(plan[0]['args'] == [{'index':0}, {'value':0.25}], plan)
        ensure(plan[1]['args'] == [{'index':1}, {'value':0.5}], plan)
    arrays = report['arrays']
    vm = compiler.instance(compiler.build(source,0))
    vm['main'](compiler.store)
    wanted = b''.join(vm['memory'].read(compiler.store,a['offset'],a['offset']+a['bytes']) for a in arrays)
    with tempfile.TemporaryDirectory(prefix='veyra-flow-') as name:
        for n in (1,2,3,7):
            observed = compile_and_run(options.build_dir, source, n, len(arrays),Path(name),options)
            ensure(observed == wanted, ('different worker results',n,len(wanted),len(observed)))
    return 4*len(wanted)


def every_partition(compiler, options):
    """All columns equal the serial program for short, odd and even row counts."""
    rows = (1, 2, 3, 4, 5, 7, 8, 13, 16, 31, 64, 131, 1027)
    source = 'state lift = 0.375\n' + ''.join(ROWS.format(n, n + 3) for n in rows)
    source += 'pub fn main() {\n' + ''.join(f"""
    each g in sand{n} {{
        g.x = real(g.index * 37 % 101 - 50) * 0.0625
        g.y = real(g.index % 7) * 0.5
        g.speed = real(g.index % 13 - 6)
    }}
    repeat 50 {{ frame{n}(0.03125) }}""" for n in rows) + '\n}\n'
    arrays = json.loads(compiler.build(source, 2, target=4))['arrays']
    vm = compiler.instance(compiler.build(source, 0))
    vm['main'](compiler.store)
    wanted = b''.join(vm['memory'].read(compiler.store, a['offset'], a['offset'] + a['bytes']) for a in arrays)
    # An idle program parks its threads after they have watched for a moment.
    idle = 'clock_t used=clock();sleep(1);if(clock()-used>CLOCKS_PER_SEC/20)return 4;'
    with tempfile.TemporaryDirectory(prefix='veyra-rows-') as name:
        for lanes in (1, 2, 3, 4, 5, 8):
            observed = compile_and_run(options.build_dir, source, lanes, len(arrays), Path(name), options,
                                       idle if lanes == 4 else '')
            ensure(observed == wanted, ('different worker rows', lanes))
    return len(rows) * 6


def invalid(compiler):
    fixtures = [('flow bad(n:int) { slide(1.0) }', 2510),
                ('flow bad() { main() }', 2511),
                ('flow bad() { let x = 1 }', 2511),
                ('flow bad() { slide(drag) }', 2512),
                ('flow bad(x:real) { slide(x+1.0) }', 2512),
                ('flow bad() {}', 2513)]
    before = compiler.build(SCENE,2,target=3)
    for extra, code in fixtures:
        for target in range(6):
            try:
                compiler.build(SCENE + extra,2,target=target)
            except ValueError as exc:
                ensure(exc.args[0]==code,(extra,exc))
            else:
                raise AssertionError(extra)
            ensure(compiler.build(SCENE,2,target=3)==before,'state leaked after diagnostic')
    wide = 'big price[32] = 300000000000000000000n\n' + SCENE
    ensure(len(json.loads(compiler.build(wide,2,target=4))['flows'][0]['stages'])==2, 'extra stages')
    return len(fixtures)*6


def vector_and_shader_agree(compiler):
    """The CPU lane plan may change without rewriting the WebGPU resource graph."""
    example = (ROOT / 'examples/flow.vey').read_text()
    checks = 0
    for n in (1, 3, 4, 5, 7, 8, 15, 16, 17, 127, 259, 1031, 65539):
        source = example.replace('65_539', str(n)).replace('65_538', str(n-1))
        scalar, packed = (json.loads(compiler.build(source, level, target=4))
                          for level in (0, 2))
        ensure(scalar['compute'] == packed['compute'], ('changed shader', n))
        ensure(scalar['flows'] == packed['flows'], ('changed flow', n))
        ensure(scalar['arrays'] == packed['arrays'], ('changed storage', n))
        for target in [4, 5]:
            plan = json.loads(compiler.build(source, 2, target=target))
            labels = {p["fn"] for p in plan['optimizations'] if p['kind'] == "f32x4"}
            if n >= 4:
                ensure({'slide', 'light'} <= labels, ('missing lane plan', target, n, labels))
        arrays = scalar['arrays']
        for values in ([.25, 1, -.25], [-0., 0., 4.], [1e-30, -1e-30, .625]):
            results = []
            for level in (0, 2):
                vm = compiler.instance(compiler.build(source, level))
                for i, a in enumerate(arrays):
                    floats = (values[(j+i) % 3] for j in range(n))
                    vm['memory'].write(compiler.store, struct.pack(f'<{n}f', *floats), a['offset'])
                for dt, gain in ((.1, 1.), (.03125, 1.5), (.25, -.25), (0., -0.)):
                    vm['frame'](compiler.store, dt, gain)
                results.append(bytes(vm['memory'].read(compiler.store)))
            ensure(results[0] == results[1], ('scalar and packed lanes', n, values))
            checks += 1
    print(f'{checks} frame comparisons across 13 field sizes passed.')


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('--build-dir',type=Path,default=ROOT / 'build')
    args.add_argument('--cc',default='cc')
    group=args.add_mutually_exclusive_group()
    group.add_argument('--sanitize',action='store_true')
    group.add_argument('--races',action='store_true')
    options=args.parse_args()
    compiler=Compiler(options.build_dir/'veyra.wasm')
    vector_and_shader_agree(compiler)
    size=sum(verify(compiler,s,options) for s in (SCENE,MATRIX))
    print(json.dumps({'comparedBytes':size,'partitions':every_partition(compiler,options),'diagnostics':invalid(compiler),'threads':[1,2,3,7]}))
