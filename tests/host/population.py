"""Exercise nested cursors, surviving locals and vector tails in release code."""
from pathlib import Path
import argparse
import os
import subprocess
import tempfile

from optimizer import Compiler, ensure

SIZES = (1, 31, 32, 127, 128, 129, 159, 160, 197, 256, 513)
ACTIONS = (
    ("while w != 0 { w &= w - 1 count += 1 }", 0),
    ("while w != 0 { count += 1 w -= w & -w }", 0),
    ("count += popcnt(w) w = 11", 11),
)


def programs():
    lines = ["buffer words: int[520]"]
    expected = {}
    for start in (0, 7):
        for size in SIZES:
            for body, remaining in ACTIONS:
                for outer in (False, True):
                    name = f"scan{len(expected)}"
                    before = "var w = 17" if outer else ""
                    decl = "" if outer else "var "
                    after = " + w" if outer else ""
                    lines.append(f"""
pub fn {name}() -> int {{
    var count = 0
    {before}
    for i in {start}..{start+size} {{
        {decl}w = words[i]
        {body}
    }}
    return count{after}
}}""")
                    expected[name] = (start, size, remaining if outer else 0)
    return "\n".join(lines), expected


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    parser.add_argument("--cc", default=os.environ.get("CC", "cc"))
    args = parser.parse_args()
    compiler = Compiler(args.build_dir / "veyra.wasm")
    s = compiler.store
    source, expected = programs()
    optimized, scalar = [compiler.instance(compiler.build(source, level)) for level in (2, 0)]
    samples = [
        [0] * 520,
        [-1] * 520,
        [(-2147483648, 3, 0, 15, 127)[i % 5] for i in range(520)],
        [((i * 197 + 53) * 65537 & 0xFFFFFFFF) - 2147483648 for i in range(520)],
    ]
    native = compiler.build(source, 2, target=2).decode()
    ensure("udot " in native, "Expected the wide ARM reduction to remain available")
    calls = ", ".join("vx_" + name for name in expected)
    probe = f"""
int main(void) {{
    I (*const scans[])(void) = {{ {calls} }};
    I *data = vx_words();
    while (fread(data, sizeof(*data), 520, stdin) == 520) {{
        for (size_t j=0; j<sizeof(scans)/sizeof(*scans); ++j)
            printf("%d\\n", scans[j]());
    }}
    return ferror(stdin);
}}
"""
    buffers = []
    answers = []
    for sample in samples:
        raw = b"".join(v.to_bytes(4, "little", signed=True) for v in sample)
        buffers.append(raw)
        for instance in (optimized, scalar):
            instance["memory"].write(s, raw, 0)
        for name, (start, size, extra) in expected.items():
            value = sum((a & 0xFFFFFFFF).bit_count() for a in sample[start:start+size]) + extra
            answers.append(value)
            for instance in (optimized, scalar):
                ensure(instance[name](s) == value, (name, value))
        for instance in (optimized, scalar):
            ensure(bytes(instance["memory"].read(s, 0, len(raw))) == raw, "Input changed")
    with tempfile.TemporaryDirectory() as work:
        unit = Path(work) / "counter.c"
        exe = Path(work) / "counter"
        unit.write_text(native + probe)
        subprocess.run([args.cc, "-std=c11", "-O2", unit, "-lm", "-o", exe], check=True)
        result = subprocess.check_output([exe], input=b"".join(buffers), timeout=30)
        ensure(list(map(int, result.splitlines())) == answers, "Native results differ")
    print(len(expected), "counter programs,", len(answers), "inputs, native and two Wasm builds agree")


if __name__ == "__main__":
    main()
