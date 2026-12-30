"""Cross-build a private Windows verification kit. No JS or network needed.

    make verify
    python3 -B tests/host/windows.py --zig /path/to/zig --cpu aarch64

Copy the kit to a matching Wine guest. In that directory run
    sh verify.sh /path/to/wine
To exercise native linking inside the guest, also pass a Windows path
    sh toolchain.sh /path/to/wine 'Z:\\tools\\zig.exe'
For LLVM-MinGW on Windows use its compiler and archiver instead
    sh clang.sh /path/to/wine 'Z:\\llvm\\bin\\clang.exe' 'Z:\\llvm\\bin\\llvm-ar.exe'

Uses wasmtime, the local Veyra build, cc and Zig. No timings are recorded.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path
import re
from shlex import quote
import shutil
import struct
import subprocess
import tempfile

from library import SOURCE, check_manifest
from optimizer import Compiler, ROOT, HERE, ensure

ARGUMENTS = "pub fn main(n:int,ok:bool=true,scale:double=0.25f64)->int=ok?n+int(scale*4.0f64):-n"
PLAIN = """const W=3
field P[6]{x:real,y:real}
buffer h:int[6]
net N[2]{3 tanh 1 sigmoid}
pub fn main()->int{h[2]=42 return h[2]}
"""
CHARTS = r"""view "  Height \u2605 \ud83c\udfc1  " = heatmap(h,W,h.len/W)
view "Path" = path(P.x,P.y)
view "Cloud" = scatter(P.y,P.x)
view "Trace" = plot(h)
view "Weights" = bars(N.weights)
"""
BAD_VIEWS = [
    "view bad = plot(h)",
    'view "Height" = graph(h)',
    "\n".join(f'view "Line {i}" = plot(h)' for i in range(33)),
    r'view "Bad\u202eorder" = plot(h)',
    'view "Height" = plot(h) view " Height " = bars(h)',
    'view "Private" = bars(N_weights)',
    'buffer a:int[5] view "Pair" = path(a,h)',
    'view "Shape" = heatmap(h,2147483647,2147483642)',
]
NAMES = "state Δ = 1\npub fn δTotal(π:int=10)->int=Δ+π\n"
TESTS = """state x=0
test "check ✓" {x=42 assert x==42}
test "reset" {assert x==0}
test "samples" for a,b in samples(16,seed:42) {assert a+b==b+a}
"""
PARALLEL = """field p[129]{x:real}
kernel fn add(d:real){each i in p{i.x+=d}}
flow update(d:real){add(d) add(2.0)}
pub fn main()->int{update(5.0) return int(p[0].x+p[128].x)}
"""


def inspect_pe(path, cpu):
    data = path.read_bytes()

    def u16(p):
        return struct.unpack_from("<H", data, p)[0]

    def u32(p):
        return struct.unpack_from("<I", data, p)[0]

    header = u32(60)
    ensure(data.startswith(b"MZ") and data[header:header + 4] == b"PE\0\0", path)
    ensure(u16(header + 4) == {"aarch64": 0xaa64, "x86_64": 0x8664}[cpu], path)
    optional = header + 24
    ensure(u16(optional) == 0x20b and u16(optional + 68) == 3, "Expected a PE32+ console app")
    ensure(u32(optional + 108) >= 14 and not u32(optional + 112 + 13 * 8), "Delay imports")
    table = optional + u16(header + 20)

    def locate(rva, entry=False):
        for i in range(u16(header + 6)):
            section = table + 40 * i
            start = u32(section + 12)
            if start <= rva < start + u32(section + 16):
                offset = rva - start + u32(section + 20)
                ensure(offset < len(data), path)
                ensure(not entry or u32(section + 36) & 0x20000000, "Non-executable entry")
                return offset
        raise AssertionError((path, rva))

    locate(u32(optional + 16), True)
    p = locate(u32(optional + 120))
    imports = []
    while u32(p + 12):
        start = locate(u32(p + 12))
        name = data[start:data.index(0, start)].decode("ascii").lower()
        ensure(re.fullmatch(r"(?:kernel32|msvcrt|ucrtbase|api-ms-win-crt-[a-z]+-l[0-9-]+)\.dll", name), name)
        imports.append(name)
        p += 20
    ensure("kernel32.dll" in imports, path)
    return {"size": len(data), "sha256": hashlib.sha256(data).hexdigest(), "imports": imports}


class Runner:
    """Use only the POSIX shell and standard utilities in the guest."""
    def __init__(self, toolchain=False):
        self.toolchain = toolchain
        self.count = 0
        self.lines = [
            "#!/bin/sh", "set -eu", 'wine=${1:-wine}', 'root=$(pwd)',
            'work=$(mktemp -d)', 'trap \'rm -rf "$work"\' EXIT',
            'cp "$root"/*.vey "$root"/library.c "$work"/',
            'cp "$root"/invoice.wasm "$work"/saved.wasm', 'cd "$work"',
            "probe() {",
            "  status=0; expected=$1; shift",
            '  "$wine" "$@" >stdout.txt 2>stderr.txt || status=$?',
            '  if [ "$status" != "$expected" ]; then cat stderr.txt; cat stdout.txt; exit 1; fi',
            '  tr -d "\\r" <stdout.txt >normalized.txt',
            "}",
        ]
        if toolchain:
            self.lines.append('cc=${2:?Supply the Windows compiler path}')
        if toolchain == "clang":
            self.lines.append('ar=${3:?Supply the Windows archiver path}')

    def probe(self, title, args, *, status=0, exe="veyra.exe", file=None, ref=None, stdout=None,
              stderr=None, stdin=None, transcript=None):
        self.count += 1
        self.lines.append("echo " + quote(f"{self.count}. {title}"))
        command = f'probe {status} '
        command += '"$cc"' if exe == "zig" else ('"./client.exe"' if exe == "client" else f'"$root/{exe}"')
        if self.toolchain and exe == "veyra.exe":
            command += " " + quote(args[0]) + ' --cc "$cc"'
            args = args[1:]
            if self.toolchain == "clang" and "--lib" in args and "--ar" not in args:
                command += ' --ar "$ar"'
        if args:
            command += " " + " ".join(quote(str(s)) for s in args)
        if stdin:
            command += " < " + quote(stdin)
        self.lines.append(command)
        if stdout is not None:
            self.lines.append('test "$(cat normalized.txt)" = ' + quote(str(stdout)))
        if stderr:
            self.lines.append("grep -F -q -- " + quote(stderr) +
                              " stderr.txt || { cat stderr.txt; exit 1; }")
        if file:
            self.lines.append("cmp " + quote(file) + ' "$root"/' + quote(ref))
        if transcript:
            self.lines.append('cmp normalized.txt "$root"/' + quote(transcript))

    def write(self, path):
        self.lines.append(f'echo "{self.count} Windows checks passed"')
        path.write_text("\n".join(self.lines) + "\n", encoding="utf-8")
        subprocess.run(["sh", "-n", str(path)], check=True)


def build(options, folder):
    build_dir = options.build_dir.resolve()
    driver = folder / "reference"
    compiler = Compiler(build_dir / "veyra.wasm")
    clang = [options.zig, "cc", "-target", options.cpu + "-windows-gnu", "-static", "-s",
             "-std=c11", "-O2", "-ffp-contract=off", "-fno-math-errno"]
    windows = ROOT / "compiler" / "win32.c"
    subprocess.run([*clang, "-Wall", "-Wextra", "-Werror", "-c", str(windows), "-o",
                    str(folder / "driver.o")], check=True)

    def cross(name, *files):
        subprocess.run([*clang, *map(str, files), "-lm", "-o", str(folder / name)], check=True)

    def put(name, data):
        path = folder / name
        path.write_bytes(data.encode() if isinstance(data, str) else data)
        return path

    def local(*args, expected=0):
        result = subprocess.run([driver, *args], cwd=folder, capture_output=True)
        ensure(result.returncode == expected, (args, result.stderr, result.stdout[:120]))
        return result.stdout

    for suffix in ("c", "vey"):
        shutil.copyfile(build_dir / ("veyra.c" if suffix == "c" else "compiler.vey"),
                        folder / ("compiler." + suffix))
    shutil.copyfile(build_dir / "veyra.wasm", folder / "compiler.wasm")
    # Recompile both hosts with this checkout's shared diagnostics and
    # identical compiler core. A previous local executable may be stale.
    subprocess.run(["cc", "-std=c11", "-O2", "-ffp-contract=off", "-fno-math-errno",
                    ROOT / "compiler" / "driver.c", folder / "compiler.c", "-lm", "-o", driver],
                   check=True)
    cross("veyra.exe", "-municode", folder / "driver.o", folder / "compiler.c")
    raw = Runner()
    raw.probe("version", ["--version"], stdout=local("--version").decode().strip())
    raw.probe("C fixed point", ["build", "compiler.vey", "--module-c", "-o", "self.c"],
              file="self.c", ref="compiler.c")
    raw.probe("Wasm fixed point", ["build", "compiler.vey", "-o", "self.wasm"],
              file="self.wasm", ref="compiler.wasm")
    raw.probe("check compiler", ["check", "compiler.vey"])
    invoice = "pub fn main(units:int=4)->int=14*units\r\n"
    sources = {
        "invoice": invoice, "π 42": "\ufeff" + invoice, "rates": "const RATE=14\r\n",
        "order": "pub fn main()->int=RATE*3\r\n", "names": NAMES, "test": TESTS,
        "bad": "const K=2\r\npub fn broken()->int = missing\r\n",
        "layout": "buffer x:int[1]", "arguments": ARGUMENTS,
        "views": CHARTS + PLAIN, "plain": PLAIN, "parallel": PARALLEL,
        "embed": SOURCE.replace("\n", "\r\n"),
        "race": "field a[16]{x:real} kernel fn f(){each p in a{p.x=a[0].x}}",
    }
    for key, text in sources.items():
        put(key + ".vey", text)
    for name in ("compute", "arch", "factorial"):
        shutil.copyfile(ROOT / "examples" / (name + ".vey"), folder / (name + ".vey"))
    local("build", "invoice.vey", "-o", "invoice.wasm")
    raw.probe("stdin", ["build", "-", "-o", "stdin.wasm"], stdin="invoice.vey",
              file="stdin.wasm", ref="invoice.wasm")
    raw.probe("UTF-16 paths and UTF-8 BOM", ["build", "π 42.vey", "-o", "Σ 42.wasm"],
              file="Σ 42.wasm", ref="invoice.wasm")
    for title, args in (
        ("multiple units", ["build", "order.vey", "--with", "rates.vey"]),
        ("debug C names", ["build", "π 42.vey", "--with", "names.vey", "--debug", "--c"]),
        ("debug C module", ["build", "π 42.vey", "--with", "names.vey", "--debug", "--module-c"]),
        ("chart metadata", ["build", "views.vey", "--metadata"]),
        ("stripped charts", ["build", "plain.vey", "--strip"]),
        ("multilingual names", ["build", "names.vey", "--metadata"]),
        ("test runner", ["build", "test.vey", "--tests", "--c"]),
        ("metered", ["build", "test.vey", "--tests", "--metadata", "--budget", "50"]),
        ("test Wasm", ["test", "test.vey", "--wasm"]),
        ("inspect tests", ["inspect", "test.vey", "--tests"]),
        ("inspect native", ["inspect", "parallel.vey", "--native"]),
        ("inspect kernel", ["inspect", "compute.vey"]),
        ("trace two files", ["build", "order.vey", "--with", "rates.vey", "--trace"]),
        ("trace tests", ["test", "test.vey", "--trace", "--wasm"]),
        ("trace metadata", ["build", "compute.vey", "--trace", "--metadata"]),
        ("trace sources", ["inspect", "parallel.vey", "--trace"]),
        ("alternate entry", ["build", "names.vey", "--entry", "δTotal", "--c"]),
        ("big output", ["build", "factorial.vey", "--show", "product", "--c"]),
        ("thread pool", ["build", "parallel.vey", "--threads", "4", "--c"]),
        ("debug", ["build", "compute.vey", "--debug", "--metadata"]),
        ("size", ["build", "compute.vey", "--size"]),
        ("release", ["build", "compute.vey", "--release"]),
        ("scalar", ["build", "compute.vey", "--scalar"]),
        ("no optimization", ["build", "compute.vey", "--no-opt"]),
    ):
        ref = title + ".bin"
        local(*args, "-o", ref)
        if title == "stripped charts":
            args[1] = "views.vey"
        raw.probe(title, [*args, "-o", "out.bin"], file="out.bin", ref=ref)
    for args in (["check", "names.vey", "--json"], ["inspect", "views.vey"],
                 ["check", "bad.vey", "--json"], ["check", "race.vey", "--json"]):
        code = int(args[1] in {"bad.vey", "race.vey"})
        ref = args[1] + ".txt"
        put(ref, local(*args, expected=code))
        raw.probe("stdout " + args[1], args, transcript=ref, status=code)
    for i, body in enumerate(BAD_VIEWS):
        code = "V" + str(2401 + i)
        put(code + ".vey", PLAIN + body + "\n")
        raw.probe("reject " + code, ["build", code + ".vey", "--metadata", "-o", "saved.wasm"],
                  status=1, stderr=code, file="saved.wasm", ref="invoice.wasm")
    for title, args, status, message in (
        ("bad number", ["check", "layout.vey", "--max-bytes", "4KiB"], 2, "decimal number"),
        ("too little memory", ["check", "layout.vey", "--max-bytes", "3"], 1, "V8013"),
        ("missing entry", ["build", "names.vey", "--c", "-o", "saved.wasm"], 1, "V8014"),
        ("bad unit", ["check", "invoice.vey", "--with", "bad.vey"], 1, "bad.vey:2:24  V8006"),
        ("bad source", ["build", "bad.vey", "-o", "saved.wasm"], 1, "V8006"),
        ("conflict", ["build", "invoice.vey", "--strip", "--metadata", "-o", "out.wasm"], 2, ""),
        ("tool required", ["build", "invoice.vey", "--native", "-o", "x.exe"], 2, "--cc"),
        ("bad threads", ["build", "invoice.vey", "--threads", "0", "--c", "-o", "out.c"], 2, ""),
        ("metered pool", ["build", "invoice.vey", "--threads", "2", "--budget", "7", "--c", "-o", "out.c"], 2, ""),
        ("bad show", ["build", "invoice.vey", "--show", "absent", "--c", "-o", "out.c"], 1, "V8018"),
        ("strip trace", ["build", "invoice.vey", "--trace", "--strip", "-o", "saved.wasm"], 1, "V8020"),
        ("C trace", ["build", "invoice.vey", "--trace", "--c", "-o", "saved.wasm"], 1, "V8020"),
        ("bad symbol", ["build", "invoice.vey", "--lib", "--prefix", "bad_", "--cc",
                        "missing.exe", "-o", "mod.a"], 1, "V8017"),
        ("bad link", ["build", "invoice.vey", "--native", "--cc", "missing compiler.exe",
                      "-o", "saved.wasm"], 1, "Cannot run"),
    ):
        raw.probe(title, args, status=status, stderr=message,
                  file="saved.wasm" if "saved.wasm" in args else None, ref="invoice.wasm")
    raw.probe("protect input", ["build", "invoice.vey", "-o", "invoice.vey"], status=1,
              stderr="replace an input", file="invoice.vey", ref="invoice.vey")

    for name, options_, argv in (("compute", [], []), ("arch", [], []), ("factorial", ["--show", "product"], ["25"]),
                                 ("parallel", ["--threads", "4"], []), ("arguments", [], ["5"]),
                                 ("test", ["--tests"], ["--json"])):
        source = name + ".c"
        local("build", name + ".vey", "--c", "-o", source, *options_)
        cross(name + ".exe", folder / source)
        local("build", name + ".vey", "--native", "-o", "probe", *options_)
        output = subprocess.check_output([folder / "probe", *argv])
        (folder / "probe").unlink()
        put(name + ".txt", output)
        raw.probe(name, argv, exe=name + ".exe", transcript=name + ".txt")
    for args, result in ((["-5", "false"], "5"), (["-7", "2", "0.75"], "-4"),
                         (["2147483647"], "-2147483648"), (["-2147483648", "false"], "-2147483648"),
                         (["1", "true", "1e-1"], "1")):
        raw.probe("arguments " + " ".join(args), args, exe="arguments.exe", stdout=result)
    for args in ([], ["2147483648"], ["1.5"], ["3", "true", "NaN"],
                 ["3", "true", "1e9999"], ["1", "true", "0.25", "1"]):
        raw.probe("bad arguments " + " ".join(args), args, exe="arguments.exe", status=2,
                  stderr="Invalid arguments")

    for name, prefix in (("embed", b""), ("other", b"other_2")):
        compiler.vm["memory"].write(compiler.store, prefix)
        ensure(not compiler.vm["choosePrefix"](compiler.store, len(prefix)), name)
        joined = compiler.build(sources["embed"], 2, 3000, 6)
        cut = compiler.vm["headerOffset"](compiler.store)
        ensure(0 < cut < len(joined), name)
        put(name + ".c", joined[:cut])
        put(name + ".h", joined[cut:])
    shutil.copyfile(HERE / "library.c", folder / "library.c")
    host = [folder / x for x in ("library.c", "embed.c", "other.c")]
    cross("library.exe", *host)
    subprocess.run(["cc", "-std=c11", "-ffp-contract=off", "-O2", *host, "-lm", "-o", folder / "probe"],
                   check=True)
    observed = subprocess.check_output([folder / "probe"])
    (folder / "probe").unlink()
    check_manifest(observed)
    put("library.txt", observed)
    raw.probe("isolated library states", [], exe="library.exe", transcript="library.txt")
    raw.write(folder / "verify.sh")

    driver.unlink()
    zig, llvm = Runner("zig"), Runner("clang")
    for native in (zig, llvm):
        native.probe("run default", ["run", "invoice.vey"], stdout="56")
        native.probe("source debug", ["run", "π 42.vey", "--with", "names.vey", "--debug"],
                     stdout="56")
        native.probe("run inputs", ["run", "invoice.vey", "5"], stdout="70")
        native.probe("run negative", ["run", "invoice.vey", "-3"], stdout="-42")
        native.probe("run Unicode entry", ["run", "names.vey", "δTotal"], stdout="11")
        native.probe("decimal", ["run", "factorial.vey", "25", "--show", "product"], transcript="factorial.txt")
        native.probe("pool", ["run", "parallel.vey", "--threads", "4"], stdout="14")
        native.probe("tests", ["test", "test.vey", "--json"], transcript="test.txt")
        for i in range(2):
            native.probe("cache " + str(i), ["run", "invoice.vey", "--incremental", "cache"],
                         stdout="56", stderr="reused object" if i else "rebuilt object")
        native.lines.append('printf bad > cache/veyrac-object.cache')
        native.probe("corrupt cache", ["run", "invoice.vey", "--incremental", "cache"],
                     stdout="56", stderr="rebuilt object")
        native.probe("cache conflict", ["build", "invoice.vey", "--native", "--incremental", "cache",
                                        "-o", "cache/veyrac-object.cache"], status=1, stderr="separate")
        for label, extra in (("embed", []), ("other", ["--prefix", "other_2"])):
            native.probe("archive " + label, ["build", "embed.vey", "--lib", "--budget", "3000",
                                             *extra, "-o", label + ".a"], file=label + ".h", ref=label + ".h")
        frontend = ["cc"] if native is zig else []
        native.probe("link archives", [*frontend, "-std=c11", "-O2", "-static", "library.c",
                                      "embed.a", "other.a", "-lm", "-o", "client.exe"], exe="zig")
        native.probe("run linked library", [], exe="client", transcript="library.txt")
    llvm.probe("--ar requires --lib", ["build", "invoice.vey", "--native", "--ar",
               "unused.exe", "-o", "invoice.exe"], status=2)
    llvm.probe("--ar requires a path", ["build", "embed.vey", "--lib", "-o", "embed.a", "--ar"], status=2)
    llvm.lines.append("cp embed.a previous.a")
    llvm.probe("failed archiver preserves the previous pair",
               ["build", "embed.vey", "--lib", "--ar", "missing.exe", "-o", "embed.a",
                "--prefix", "changed"], status=1, stderr="Cannot run", file="embed.h", ref="embed.h")
    llvm.lines.append("cmp embed.a previous.a")
    zig.write(folder / "toolchain.sh")
    llvm.write(folder / "clang.sh")
    receipt = {"cpu": options.cpu, "standalone": raw.count, "toolchain": zig.count, "clang": llvm.count,
               "images": {p.name: inspect_pe(p, options.cpu) for p in sorted(folder.glob("*.exe"))}}
    put("images.json", json.dumps(receipt, indent=2) + "\n")
    return receipt


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--zig", required=True)
    parser.add_argument("--cpu", choices=("aarch64", "x86_64"), default="aarch64")
    parser.add_argument("--out", type=Path)
    options = parser.parse_args()
    if options.out:
        folder = options.out.resolve()
        folder.mkdir(parents=True, exist_ok=False)
    else:
        (ROOT / ".tmp").mkdir(exist_ok=True)
        folder = Path(tempfile.mkdtemp(prefix="compile-win-", dir=ROOT / ".tmp"))
    print(folder, flush=True)
    result = build(options, folder)
    print(f"Prepared {len(result['images'])} PE files, {result['standalone']} host and "
          f"{result['toolchain']} Zig or {result['clang']} Clang checks. Execution is separate.")


if __name__ == "__main__":
    main()
