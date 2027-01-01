"""Check pure loop motion with nested control, late writes and trapping consumers."""
import argparse
import json
import math
from pathlib import Path

import wasmtime

from optimizer import Compiler, ensure

PROGRAM = """
buffer out: real[64]
buffer mark: int[64]
pub fn run(a: real, b: real, n: int, change: int, stop: int) -> int {
    var visits = 0
    for row in 0..3 {
        var x = a
        let y = b * real(row + 1)
        for i in 0..n {
            if i == 1 { continue }
            let j = row * 20 + i
            let fixed = (a - y) * (a + y) + (a * b) / (b + a)
            let step = real(row) + 0.5
            let moving = (x - y) + (x * a)
            out[j] = (fixed - step) * moving
            visits += 1
            if i == change {
                x = x - 0.25
                continue
            }
            if i == stop { break }
            mark[j] = 128 / (i - stop + 2)
        }
    }
    return visits
}
"""

MUTABLE = """
pub fn move(a: real, b: real, n: int) -> real {
    var x = a
    var total = 0.0
    for i in 0..n {
        total += (x - b) * (x + b)
        if i == 2 { x = x + 1.0 }
    }
    return total
}
"""


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--build-dir', type=Path, default=Path('build'))
    options = parser.parse_args()
    c = Compiler(options.build_dir / 'veyra.wasm', deterministic=True)
    s = c.store
    scenes = [(0.0, -0.0), (0.5, 0.5), (1e-44, -1.0), (12.25, -3.25),
              (-2.25, 7.125), (float('inf'), 3.0), (3.0, float('-inf')), (math.nan, 0.0)]
    count = traps = lifted = 0
    for ty in ('real', 'double'):
        src = PROGRAM.replace('real', ty)
        for checked in (0, 1):
            def build(level, target=0):
                ensure(c.vm['integerChecks'](s, checked) == 0, "integer mode")
                return c.build(src, level, target=target)

            def moved(level):
                return any(x['kind'] == 'loop-invariant-float'
                           for x in json.loads(build(level, 4))['optimizations'])
            ensure(moved(2) and not moved(1) and not moved(0), (ty, checked))
            lifted += 1
            a, b = [c.instance(build(level)) for level in (0, 2)]
            for x, y in scenes:
                for n in (-1, 0, 1, 2, 4, 7, 15, 22, 45):
                    for change in (-1, 0, 3, 9):
                        for stop in (-5, 0, 4, 14, 66):
                            def run(vm):
                                try:
                                    answer = vm['run'](s, x, y, n, change, stop)
                                except wasmtime.Trap:
                                    answer = None
                                return answer, vm['memory'].read(s, 0, 1024)
                            left, right = run(a), run(b)
                            ensure(left == right, (ty, checked, x, y, n, change, stop))
                            count += 1
                            traps += left[0] is None
    src = MUTABLE
    ensure(not moved(2), "A conditional write cannot be ignored")
    ensure(c.instance(build(2))['move'](s, 2.0, 1.0, 5) == 25, "late update")
    print(lifted, "invariant loops,", count, "calls,", traps, "traps and all partial writes matched.")


if __name__ == '__main__':
    main()
