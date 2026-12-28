"""Build the same module under two prefixes. No Node or Wasm runtime needed.

    make verify
    python3 -B tests/host/library.py --build-dir build

The host toolchain must have C11 and C++17 with thread support.
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = """state hits=1
state ok=true
buffer raw:int[7]
field data[7]{x:real,y:double}
buffer notes:byte[15]
list stack:int[] limit 128
text words[] limit 5
rng light = 42
big amount[28]=1234567890123456789012345n
view "Example ✓ ??/ $" = bars(raw)
pub fn grow(n:int)->bool=stack.reserve(n)
pub fn push(n:int)->int {
    stack.push(n)
    hits+=n
    var acc=0
    for v in stack {acc+=v}
    return acc
}
pub fn counta()->int=stack.len
pub fn pop()->int=stack.pop()
pub fn randoma(n:int)->int=light.roll(n)
pub fn rawAt(n:int)->int=raw[n]
pub fn dividea(n:int)->int=97/n
pub fn check(v:bool){assert v}
pub fn spinout(n:int){repeat n {hits+=1}}
pub fn depth(n:int)->int=if n>0 {depth(n-1)+1} else {n}
pub fn add() {amount+=5n}
pub fn good()->bool=amount==1234567890123456789012345n
pub fn overflow(){amount*=100000n}
pub fn append(){words.append("abc")}
pub fn main()->int{add() return 7}
pub fn αβγ(v:int)->int=v+3
kernel fn step(dt:real){each p in data{p.x+=dt}}
pub fn negative(){amount=-123456n}
pub fn zero(){amount=0n}
pub fn flip(){amount+=1n amount+=1n}
pub fn cost(gain:int, armour:int)->int=max(0, gain-armour)
pub fn relay(gain:int, armour:int)->int=cost(gain,armour)
"""


def ensure(ok, data):
    if not ok:
        raise AssertionError(data)


def check_manifest(data):
    lines = data.decode("utf-8").splitlines()
    expected = {"pop": "stack.pop()", "random": "light.roll(n)", "overflow": "amount*=",
                "recursion": "depth(n:int)", "append": 'words.append("abc")'}
    for line in lines[:-1]:
        tag, row, col = line.split()
        loc = SOURCE.splitlines()[int(row) - 1]
        ensure(loc[int(col) - 1:].startswith(expected.pop(tag)), (line, loc))
    ensure(not expected, expected)
    meta = json.loads(lines[-1])
    library = meta["library"]
    ensure(library["prefix"] == "vy" and library["abi"] == 1, library)
    names = {item["name"]: item["cName"] for item in library["functions"]}
    ensure(names["αβγ"] == "vy_call_u__3b1_3b2_3b3", names)
    fast = {v["fn"] for v in meta["optimizations"] if v["kind"] == "native-scalar-entry"}
    ensure(fast == {"αβγ", "cost"}, ("Unexpected scalar entries", fast))
    ensure(meta["views"][0]["title"] == "Example ✓ ??/ $", meta["views"])
    span = meta["compute"][0]["range"]
    ensure(span["rows"] == 7 and span["cName"].startswith("vy_call_"), span)
    return len(names)


def programs(cc, cxx):
    if Path(cc).stem.lower() == "zig":
        return [cc, "cc"], [cc, "c++"]
    return [cc], [cxx]


def check(options, directory):
    driver = (options.build_dir / ("veyra.exe" if os.name == "nt" else "veyra")).resolve()
    tools = ["--cc", options.cc] if os.name == "nt" else []
    src = directory / "module_Δ 1.vey"
    src.write_bytes(SOURCE.replace("\n", "\r\n").encode())
    archive, header = directory / "embed.a", directory / "embed.h"

    def run(*args, fail=False):
        result = subprocess.run([driver, *args, *tools], cwd=directory, capture_output=True)
        ensure((result.returncode != 0) == fail, (args, result.stderr, result.stdout[:100]))
        return result

    def build(name, *args, fail=False):
        return run("build", src, "--lib", "--budget", "3000", "-o", name, *args, fail=fail)

    build(archive)
    build("other.a", "--prefix", "other_2", "--size")
    ensure(archive.read_bytes().startswith(b"!<arch>\n"), "Expected a static archive")
    ensure("typedef struct vy_state vy_state;" in header.read_text(), "Missing default type")
    ensure("typedef struct other_2_state other_2_state;" in (directory / "other.h").read_text(),
           "Missing custom state type")
    first = archive.read_bytes(), header.read_bytes()
    for prefix in ("", "9bad", "_bad", "ab_", "a__b", "c;d", "a\nb", "nameλ", "x" * 129):
        build(archive, "--prefix", prefix, fail=True)
    for args in (("--show", "amount"), ("--entry", "add"), ("--tests",), ("--threads", "4")):
        build(archive, *args, fail=True)
    run("build", src, "--lib", "-o", src, fail=True)
    extra = directory / "pair.h"
    extra.write_bytes(b"const PRESERVE = 7\n")
    run("build", src, "--lib", "-o", "pair.a", "--with", "pair.h", fail=True)
    ensure(extra.read_bytes() == b"const PRESERVE = 7\n" and not (directory / "pair.a").exists(),
           "A header replaced a preceding unit")
    original = src.read_bytes()
    src.write_text("pub fn broken(){x=0}", encoding="utf-8")
    build(archive, fail=True)
    src.write_bytes(original)
    if os.name != "nt":
        for style in ("symbolic", "hard"):
            alias = directory / (style + ".h")
            if style == "symbolic":
                alias.symlink_to(src)
            else:
                os.link(src, alias)
            build(style + ".a", fail=True)
            ensure(src.read_bytes() == original and not (directory / (style + ".a")).exists(),
                   "Replacing an input header")
    ensure((archive.read_bytes(), header.read_bytes()) == first, "A failed build damaged a good pair")
    build(archive, "--prefix", "vy")
    ensure(header.read_bytes() == first[1], "Explicit vy altered the interface")
    ensure(not list(directory.glob(".veyrac.*")), "Staging paths leaked")
    cc, cxx = programs(options.cc, options.cxx)
    observations = []
    for compiler, suffix, std in ((cc, ".c", "c11"), (cxx, ".cpp", "c++17")):
        host = directory / ("client" + suffix)
        host.write_bytes((HERE / "library.c").read_bytes())
        exe = directory / "customer.exe"
        subprocess.run([*compiler, "-std=" + std, "-pthread", host.name, "embed.a", "other.a",
                        "-lm", "-o", exe.name], cwd=directory, check=True)
        observations.append(subprocess.check_output([exe], cwd=directory))
    ensure(observations[0] == observations[1], "The C and C++ hosts disagree")
    for entry, expected in (("main", "1234567890123456789012350"), ("flip", "1234567890123456789012347"),
                            ("negative", "-123456"), ("zero", "0")):
        actual = run("run", src, "--entry", entry, "--show", "amount").stdout.decode().strip()
        ensure(actual == expected, (entry, actual))
    ensure(b"V8018" in run("run", src, "--show", "missing", fail=True).stderr, "Missing V8018")
    count = check_manifest(observations[0])
    return {"functions": count, "hosts": ["C11", "C++17"], "failureStatuses": 9,
            "decimalOutputs": 4, "threads": 2}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--cc", default="cc")
    parser.add_argument("--cxx", default="c++")
    options = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="Veyra total_Δ ") as temporary:
        print(json.dumps(check(options, Path(temporary))))


if __name__ == "__main__":
    main()
