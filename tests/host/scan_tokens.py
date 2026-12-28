"""Check scanner records through an observer appended to a private compiler copy.

Run after make verify. Requires the same Wasmtime package as tests/host/debug.py.
The observer reads token fields. It never replaces the scanner or changes a timed binary.
"""
import argparse
from pathlib import Path
import struct
import subprocess
import tempfile

from optimizer import Compiler, ensure

HERE = Path(__file__).resolve().parents[2]

OBSERVER = """
fn sampleWord(v: int) {
    output[used] = v
    output[used + 1] = v >>> 8
    output[used + 2] = v >>> 16
    output[used + 3] = v >>> 24
    used += 4
}

pub fn sampleTokens(length: int) -> int {
    sourceSize = length
    originalSize = length
    failure = 0
    location = 0
    used = 0
    total = 0
    longText = false
    chartSyntax = false
    scanFrom(0)
    if failure != 0 {
        return -failure
    }
    for i in 1..=total {
        sampleWord(tok[i].kind)
        sampleWord(tok[i].start)
        sampleWord(__END__)
        sampleWord(tok[i].kind == 0 ? 0 : tok[i].hash)
        sampleWord(__BREAK__)
    }
    return total
}

pub fn sampleText() -> int {
    used = 0
    for i in 1..=total {
        if tok[i].kind == STRING {
            for j in 0..tok[i].hash {
                output[used] = characters[tok[i].start + j]
                used += 1
            }
        }
    }
    return used
}

pub fn sampleKeyword(t: int) -> int {
    return match t {
__CASES__
        _ => WORD
    }
}
"""

# The expected spelling is independent of the implementation's lookup table.
WORDS = {
    "fn": "FN", "if": "IF", "in": "IN", "rng": "STREAM", "let": "LET",
    "var": "VAR", "for": "FOR", "pub": "PUB", "big": "BIG", "net": "NETWORK",
    "true": "TRUE", "else": "ELSE", "each": "EACH", "test": "TEST", "mask": "MASK",
    "const": "CONST", "state": "STATE", "false": "FALSE", "field": "FIELD",
    "while": "WHILE", "break": "BREAK", "guard": "GUARD", "match": "MATCH",
    "world": "WORLD", "buffer": "BUFFER", "return": "RETURN", "repeat": "REPEAT",
    "unless": "UNLESS", "assert": "ASSERT", "kernel": "KERNEL", "volume": "VOLUME",
    "packet": "PACKET", "tensor": "TENSOR", "continue": "CONTINUE",
}


def spelling_hash(blob):
    h = 0x811C9DC5
    for b in blob:
        h = ((h ^ b) * 16777619) & 0xFFFFFFFF
    return h


def observe(build, folder):
    text = (build / "compiler.vey").read_text(encoding="utf-8")
    packed = "fn tokenEnd(" in text
    extra = OBSERVER.replace("__END__", "tokenEnd(i)" if packed else "tok[i].end")
    extra = extra.replace("__BREAK__", "extent[i] >>> 7" if packed else "lineBreak[i]")
    extra = extra.replace("__CASES__", "\n".join(
        f"        {i} => {name}," for i, name in enumerate(WORDS.values())))
    src, output = folder / "observed.vey", folder / "observed.wasm"
    src.write_text(text + extra, encoding="utf-8")
    subprocess.run([build / "veyra", "build", src, "--strip", "-o", output], check=True)
    return Compiler(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--build-dir", type=Path, default=HERE / "build")
    opts = parser.parse_args()
    with tempfile.TemporaryDirectory(prefix="veyra-token-test-") as tmp:
        engine = observe(opts.build_dir.resolve(), Path(tmp))
    vm, store = engine.vm, engine.store
    capacity = vm["inputCapacity"](store)
    max_tokens = vm["tokenCapacity"](store)
    memory = vm["memory"]
    count = 0

    def scan(raw):
        nonlocal count
        count += 1
        ensure(len(raw) <= capacity, "oversized fixture")
        memory.write(store, raw)
        result = vm["sampleTokens"](store, len(raw))
        ensure(bytes(memory.read(store, 0, len(raw))) == raw, "scanner mutated input")
        return result

    def rows(raw):
        n = scan(raw)
        ensure(n > 0, (n, vm["errorOffset"](store)))
        return list(struct.iter_unpack("<5I", memory.read(store, capacity, capacity + 20 * n)))

    def check_names(names, padding=0):
        raw = bytearray(b" " * padding)
        expected = []
        for i, name in enumerate(names):
            if i:
                raw.extend(b"\r\n" if i % 2 else b" ")
            data = name.encode()
            tag = vm["sampleKeyword"](store, list(WORDS).index(name) if name in WORDS else -1)
            expected.append((tag, len(raw), len(raw) + len(data), spelling_hash(data), i % 2))
            raw.extend(data)
        expected.append((0, len(raw), len(raw), 0, 0))
        ensure(rows(bytes(raw)) == expected, "identifier spelling or boundary changed")

    check_names([item for word in WORDS for item in (word, word.upper(), word + "1",
                                                      "_" + word, word + "\u0301")])
    check_names(["scratch", "flow", "view", "list", "curve", "ring", "text", "worlds"])
    check_names(["label" + str(i) for i in range(5000)])
    punctuation = b"(),:;?[]{}~"
    for first in punctuation:
        for second in b"=><.()[]{}":
            pair = bytes([first, second])
            records = rows(pair)
            ensure([r[:3] for r in records] == [(first, 0, 1), (second, 1, 2), (0, 2, 2)],
                   "single punctuation consumed a following operator")
    for operator, kind in [(b"==", 259), (b"!=", 260), (b"<=", 261), (b">=", 262),
                           (b"<<", 263), (b">>", 264), (b">>>", 265), (b"&&", 266),
                           (b"||", 267), (b"->", 268), (b"..", 269), (b"..=", 270),
                           (b"|>", 271), (b"=>", 272), (b">>>=", 512 + 265)]:
        records = rows(operator)
        ensure(len(records) == 2 and records[0][:3] == (kind, 0, len(operator)), operator)
    for prefix in (b"", b"// ", b"/* ", b'"', b"name"):
        for bad in (b"\xc0\x80", b"\x80", b"\xed\xa0\x80", b"\xf5", b"\xe2\x80"):
            ensure(scan(prefix + bad) == -8003, "missing UTF-8 diagnostic")
            ensure(vm["errorOffset"](store) == len(prefix), "wrong UTF-8 position")
    for line in (b"\n", b"\r", b"\r\n", b"/*\n*/", b"// ignored\r", b"# ignored\n"):
        ensure(rows(b"return" + line + b"name")[1][4] == 1, "line break after return")
    check_names(["\u0394\u0301",
                 "\U00010400" + "2"])
    for width in (1, 2, 126, 127, 128, 129, 254, 255, 256, 257, 1024, 65537):
        for start in (0, 1, 124, 125, 126, 127, 128, 129, 255):
            check_names(["x" * width, "y" * width, "z" * width, "end"], start)
            raw = b" " * start + b'"' + b"m" * width + b'"'
            records = rows(raw)
            ensure(records[0] == (258, start, len(raw), width, 0), records[0])
            length = vm["sampleText"](store)
            ensure(bytes(memory.read(store, capacity, capacity + length)) == b"m" * width,
                   "decoded literal changed")
    for start in (0, 127, 128, 255, 256):
        raw = b" " * start + b'"\\uD83C\\uDF31"'
        ensure(rows(raw)[0] == (258, start, len(raw), 4, 0), "surrogate pair span")
        ensure(vm["sampleText"](store) == 4, "surrogate pair length")
        ensure(bytes(memory.read(store, capacity, capacity + 4)) == b"\xf0\x9f\x8c\xb1", "UTF-8")
    check_names(["one", "two", "three"])
    check_names(["x" * capacity])
    check_names(["y" * 128], capacity - 128)
    ensure(scan(b";" * (max_tokens - 3)) == max_tokens - 2, "token boundary")
    ensure(scan(b";" * (max_tokens - 2)) == -8002, "missing token limit")
    ensure(vm["errorOffset"](store) == max_tokens - 3, "token-limit error position")
    check_names(["fn", "short", "return", "end"])
    print(f"{count} scanner controls passed, including every reserved spelling and full capacity.")


if __name__ == "__main__":
    main()
