"""Reject stale build inputs even when a candidate is already linked."""
from argparse import ArgumentParser
import os
from pathlib import Path
import shutil
import shlex
import subprocess
import tempfile
import textwrap


def check(driver, root):
    cc = shutil.which('cc')
    assert cc, 'A C compiler is required'
    # A real preprocessor, compiler and linker run in the private directory.
    # Force a header dependency that does not change the input Veyra text.
    tool = root / 'cc'
    tool.write_text(textwrap.dedent('''\
        #!/bin/sh
        phase=link
        for arg in "$@"; do
          case "$arg" in
            -E) phase=expand ;;
            -c) phase=compile ;;
          esac
        done
        echo "$phase" >> calls
        if [ "$phase" = link ]; then
          if [ -f parallel ]; then touch started; fi
          if [ -f fail-link ]; then echo "rejected-link" >&2; exit 9; fi
          if [ -f skip-link ] && [ -f compiled ]; then exit 0; fi
          if [ -f stale ] && [ ! -f compiled ]; then echo "discard-me" >&2; fi
          echo "link-warning" >&2
        else
          if [ "$phase" = expand ]; then
            if [ -f parallel ]; then
              i=0
              while [ ! -f started ] && [ "$i" -lt 100 ]; do
                sleep 0.02
                i=$((i+1))
              done
              if [ ! -f started ]; then echo "no overlap" >&2; exit 8; fi
            fi
            if [ -f fail-expand ]; then echo "rejected-header" >&2; exit 7; fi
          else
            touch compiled
          fi
          exec REAL_CC "$@" -include value.h
        fi
        exec REAL_CC "$@"
    ''').replace("REAL_CC", shlex.quote(cc)))
    tool.chmod(0o700)
    source = root / 'small.vey'
    source.write_text('pub fn main() -> int = 73\n')
    header = root / 'value.h'
    exe = root / 'result'
    entry = root / 'private cache' / 'veyrac-object.cache'
    flags = [driver, 'build', source, '--native', '-o', exe, '--incremental', entry.parent]

    def write_value(value):
        header.write_text('#include <stdio.h>\n#define printf(...) puts("' + value + '")\n')

    def invoke(state, expected, stages, *markers):
        (root/'calls').write_text('')
        for item in ('compiled', 'started'):
            (root/item).unlink(missing_ok=True)
        for item in markers:
            (root/item).touch()
        result = subprocess.run(flags, env={'PATH': str(root) + os.pathsep + os.defpath},
                                cwd=root, text=True, capture_output=True, timeout=30)
        for item in markers:
            (root/item).unlink()
        calls = (root/'calls').read_text().splitlines()
        assert sorted(calls) == sorted(stages.split()), (calls, stages, result)
        assert not list(root.glob('.veyrac.*')), list(root.iterdir())
        assert 'discard-me' not in result.stderr
        if state in ('reused', 'rebuilt'):
            assert result.returncode == 0 and state+' object' in result.stderr, result
            assert result.stderr.count('link-warning') == 1, result
        else:
            assert result.returncode != 0 and state in result.stderr, result
        assert subprocess.check_output([exe], text=True, timeout=5).strip() == expected, result

    write_value('A')
    cold = 'compile expand link'
    warm = 'expand link'
    miss = warm + ' compile link'
    invoke('rebuilt', 'A', cold)
    invoke('reused', 'A', warm, 'parallel')
    initial = entry.read_bytes()
    invoke('rejected-header', 'A', warm, 'fail-expand', 'parallel')
    invoke('rejected-link', 'A', warm, 'fail-link')
    assert entry.read_bytes() == initial

    write_value('B')
    invoke('did not produce', 'A', miss, 'skip-link', 'stale')
    assert entry.read_bytes() == initial
    invoke('rebuilt', 'B', miss, 'parallel', 'stale')
    invoke('reused', 'B', warm, 'parallel')
    saved = entry.read_bytes()
    # Damage the object, truncate the record, and corrupt its stored sizes.
    for damaged in (saved[:-1] + bytes([saved[-1] ^ 1]), saved[:39],
                    saved[:8] + b'\xff'*8 + saved[16:], b''):
        entry.write_bytes(damaged)
        invoke('rebuilt', 'B', cold)
    invoke('reused', 'B', warm)
    print('Cached links overlap preprocessing, reject stale headers and preserve the last valid output.')


if __name__ == '__main__':
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--build-dir', type=Path, default=Path('build'))
    args = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix='veyra cache ') as folder:
        check((args.build_dir/'veyra').resolve(), Path(folder))
