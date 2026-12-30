"""Verify native Veyra line maps. Optional --lldb also stops a real process."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile


def ensure(ok, detail):
    if not ok:
        raise AssertionError(detail)


def check(args, folder):
    windows = os.name == "nt"
    apple = sys.platform == "darwin"
    program = "sample.exe" if windows else "sample"
    driver = args.build_dir.resolve() / ("veyra.exe" if windows else "veyra")
    tool = ["--cc", str(Path(args.cc).resolve())] if windows else []
    root = folder / "inputs"
    root.mkdir()
    temp = folder / "temp"
    temp.mkdir()
    os.environ["TMPDIR"] = str(temp)
    if windows:
        os.environ["TEMP"] = os.environ["TMP"] = str(temp)
    helper = 'gain "glass" é.vey' if not windows else "gain glass é.vey"
    source = str(Path("first unit") / helper)
    entry = "main scene.vey"
    units = ["--with", source, entry]
    flags = ["build", *units, "--debug"]
    original = "// Source A 🌊\r\n\r\nfn gain(x: int) -> int {\r\n    let t = x * 2\r\n    return t + 3\r\n}\r"
    main = "// Source B\npub fn main(x: int = 5) -> int {\n    let y = gain(x)\n    return y + 1\n}\n"

    def write(name, text):
        (root / name).write_bytes(text.encode())

    def run(*cmd, expect=0):
        proc = subprocess.run(cmd, cwd=root, capture_output=True, timeout=120)
        out = proc.stdout.decode("utf-8", "replace")
        err = proc.stderr.decode("utf-8", "replace")
        ensure(proc.returncode == expect, (cmd, proc.returncode, out, err))
        ensure("Directory not empty" not in err, err)
        return out, err

    def clean():
        for path in (root, temp):
            for pattern in (".veyrac.*", "veyra-run.*"):
                ensure(not list(path.rglob(pattern)), (path, pattern))

    (root / "first unit").mkdir()
    write(source, original)
    write(entry, main)
    for mode in ("--c", "--module-c"):
        run(driver, *flags, mode, "-o", "debug.c")
        generated = (root / "debug.c").read_text(encoding="utf-8")
        escaped = source.replace("\\", "\\\\").replace('"', '\\"')
        for directive in ('#line 3 "' + escaped + '"', "#line 4", '#line 2 "' + entry + '"',
                          "#line 3", '#line 1 "<generated>"'):
            ensure("\n" + directive + "\n" in generated, (mode, directive))
        run(driver, "build", *units, mode, "--no-opt", "-o", "normal.c")
        ensure(b"#line " not in (root / "normal.c").read_bytes(), "Unexpected locations")
    run(driver, *flags, "--trace", "--c", "-o", "invalid.c", expect=1)
    ensure(not (root / "invalid.c").exists(), "WebAssembly mode accepted by C")
    if not windows:
        special = 'odd"\\??=\n#error escaped\nend.vey'
        write(special, main)
        run(driver, "build", "--with", source, special, "--debug", "--c", "-o", "safe.c")
        generated = (root / "safe.c").read_bytes()
        ensure(b"\\012#error escaped\\012" in generated and b"??=" not in generated, "Unsafe name")
        run(args.cc, "-std=c11", "-fsyntax-only", "safe.c")

    out, _ = run(driver, "run", *units, "--debug", *tool)
    ensure(out.strip() == "14", out)
    clean()
    write("checks.vey", '// Suite\n\ntest "score" {\n    assert main() == 14\n}\n')
    out, _ = run(driver, "test", "--with", source, "--with", entry, "checks.vey", "--debug",
                 "--json", *tool)
    trial = json.loads(out)["tests"][0]
    ensure((trial["file"], trial["line"], trial["lastAssertion"]) == ("checks.vey", 3, 4), trial)
    clean()

    exe = root / program
    native = [driver, *flags, "--native", *tool, "-o", program]
    cache = ["--incremental", str(folder / "cache")]
    run(*native)
    ensure(run(exe)[0].strip() == "14", "Wrong native result")
    symbol = root / (program + ".dSYM") if apple else exe
    ensure(symbol.exists(), "Missing debug output")
    if apple:
        unrelated = root / "unrelated"
        unrelated.mkdir()
        (root / "link.dSYM").symlink_to(unrelated, target_is_directory=True)
        run(driver, *flags, "--native", "-o", "link", expect=1)
        ensure(not any(unrelated.iterdir()) and not (root / "link").exists(),
               "Followed a symlink while installing symbols")
        payload = symbol / "Contents" / "Resources" / "DWARF" / program
        saved = payload.read_bytes()
        payload.write_bytes(b"Unrelated document")
        old = exe.read_bytes()
        run(*native, expect=1)
        ensure(exe.read_bytes() == old and payload.read_bytes() == b"Unrelated document",
               "Unexpected replacement after a symbol conflict")
        payload.write_bytes(saved)
    for stage in ("rebuilt", "reused"):
        ensure(stage + " object." in run(*native, *cache)[1], stage)
    clean()

    def lines(number):
        if args.dwarf:
            opts = ["--debug-dump=decodedline"] if "readelf" in args.dwarf else ["--debug-line"]
            output, _ = run(args.dwarf, *opts, symbol)
            ensure(entry in output and "gain" in output, "Debug line table lost a source unit")
        if args.lldb:
            cmd = ["lldb", "-b", "-x",
                   "-o", "breakpoint set --file " + json.dumps(entry) + " --line 3",
                   "-o", "breakpoint set --file " + json.dumps(helper, ensure_ascii=False)
                         + " --line " + str(number),
                   "-o", "run", "-o", "bt", "-o", "continue", "-o", "bt", "-o", "continue", exe]
            output, _ = run(*cmd)
            ensure(output.count("stop reason = breakpoint") >= 2 and
                   re.search(r"frame #0:.*" + re.escape(entry) + ":3:", output) and
                   re.search(r"frame #0:.*" + re.escape(helper) + ":" + str(number) + ":", output) and
                   "exited with status = 0" in output, output)

    lines(4)
    write(source, "\r\n" + original)
    ensure("rebuilt object." in run(*native, *cache)[1], "Stale cache after line shift")
    lines(5)
    clean()
    # A relative #line name in a different project cannot reuse the
    # original DWARF compilation directory.
    root = folder / "second"
    (root / "first unit").mkdir(parents=True)
    write(source, "\r\n" + original)
    write(entry, main)
    ensure("rebuilt object." in run(*native, *cache)[1], "Stale cache in another directory")
    clean()
    if args.lldb:
        write("counter.vey", "pub fn main()->int {\n    var s=0\n    for i in 1..=4 {\n"
                             "        s+=i\n    }\n    return s\n}\n")
        run(driver, "build", "counter.vey", "--native", "--debug", *tool, "-o", program)
        output, _ = run("lldb", "-b", "-x", "-o", "breakpoint set --file counter.vey --line 4",
                        "-o", "breakpoint list", root / program)
        ensure("locations = 1" in output and "counter.vey:4:" in output,
               "A generated loop condition was attributed to the first body line")
    print("C, module C, native run, tests, cache invalidation and cleanup passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=Path("build"))
    parser.add_argument("--cc", default="cc", help="Use a full compiler path on Windows.")
    parser.add_argument("--lldb", action="store_true")
    parser.add_argument("--dwarf", help="Path or name of a dwarfdump or readelf tool.")
    with tempfile.TemporaryDirectory(prefix="veyra-lines-") as work:
        check(parser.parse_args(), Path(work))
