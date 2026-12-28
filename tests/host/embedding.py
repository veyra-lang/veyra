"""Verify the documented host contract on a native library and Wasm.

With --rust, also compile and run the complete Rust example. The example uses
only the Rust standard library, the local generated archive and the math library.
"""
import argparse
import ctypes
import json
from pathlib import Path
import platform
import subprocess
import tempfile

from optimizer import Compiler, ROOT, ensure

HERE = ROOT / "examples/host"


def run(build, rust):
    compiler = build / "veyra"
    src = HERE / "revision.vey"
    engine = Compiler(build / "veyra.wasm")
    text = src.read_text()
    with tempfile.TemporaryDirectory() as work:
        folder = Path(work)
        def output(*args):
            return subprocess.check_output([compiler, *args])
        output("test", src)
        info = json.loads(output("inspect", src))
        ensure(info["arrays"] == [dict(name="revision", ty="int", storage="byte", size=8,
                                       bytes=8, kind="buffer", offset=0)], info["arrays"])
        output("build", src, "--lib", "--prefix", "rev", "-o", folder / "librevision.a")
        rounding = folder / "rounding"
        subprocess.run(["cc", "-O3", "-std=c11", "-I", folder, ROOT / "tests/host/rounding.c",
                        folder / "librevision.a", "-lm", "-o", rounding], check=True)
        subprocess.run([rounding], check=True)
        library = folder / ("librevision.dylib" if platform.system() == "Darwin" else "librevision.so")
        if platform.system() == "Darwin":
            # Use a standalone C wrapper instead of relying on the linker's
            # treatment of unreferenced symbols in a static archive.
            dyn = "-dynamiclib"
        else:
            dyn = "-shared"
        wrapper = folder / "wrapper.c"
        wrapper.write_text('#include "librevision.h"\n'
                           'const char *manifest(void){return rev_manifest();}\n')
        subprocess.run(["cc", "-std=c11", dyn, "-fPIC", wrapper, folder / "librevision.a",
                        "-lm", "-o", library], check=True)
        native = ctypes.CDLL(str(library))
        P, I = ctypes.c_void_p, ctypes.c_int32
        native.manifest.restype = ctypes.c_char_p
        embedded = json.loads(native.manifest())
        names = {p["name"]: p["cName"] for p in embedded["library"]["functions"]}
        ensure(all(names[k] == "rev_call_" + k for k in ("putRevision", "word", "quantize")), names)
        native.rev_new.restype = P
        native.rev_call_putRevision.argtypes = [P, I, I]
        native.rev_call_word.argtypes = [P, I, ctypes.POINTER(I)]
        native.rev_call_quantize.argtypes = [P, ctypes.c_double, ctypes.POINTER(I)]
        native.rev_free.argtypes = [P]
        native.rev_free.restype = None
        api = engine.instance(engine.build(text, 2))
        store = engine.store
        ctx = native.rev_new()
        ensure(ctx, "cannot create native context")
        try:
            for v in (0, 1, 1 << 31, 1 << 32, (1 << 53) + 1, 1 << 63, (1 << 64) - 1):
                high, low = I(v >> 32).value, I(v).value
                api["putRevision"](store, high, low)
                ensure(native.rev_call_putRevision(ctx, high, low) == 0, v)
                ensure(api["memory"].read(store, 0, 8) == v.to_bytes(8, "little"), v)
                result = I()
                for offset, word in ((0, low), (4, high)):
                    ensure(api["word"](store, offset) == word, (v, offset))
                    ensure(native.rev_call_word(ctx, offset, ctypes.byref(result)) == 0, v)
                    ensure(result.value == word, (result, v))
                result.value = -773
                ensure(native.rev_call_word(ctx, 5, ctypes.byref(result)) == 1, "wrong error")
                ensure(result.value == -773, "a failed call overwrote the result")
            for i in range(-1024, 1024):
                value = i + .5
                result = I()
                ensure(native.rev_call_quantize(ctx, value, ctypes.byref(result)) == 0, value)
                ensure(result.value == api["quantize"](store, value) == round(value), value)
        finally:
            native.rev_free(ctx)
        if rust:
            app = folder / "revision-host"
            subprocess.run(["rustc", "--edition=2024", "-O", HERE / "revision.rs", "-L", folder,
                            "-l", "static=revision", "-l", "m", "-o", app], check=True)
            subprocess.run([app], check=True)
    print("Seven 64-bit revisions, error outputs and 2,048 halfway values passed on both targets.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=ROOT / "build")
    parser.add_argument("--rust", action="store_true")
    args = parser.parse_args()
    run(args.build_dir.resolve(), args.rust)
