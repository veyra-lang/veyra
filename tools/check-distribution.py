"""Audit only publishable paths in the Veyra repository, not user configuration."""
import base64
import hashlib
import io
import json
from pathlib import Path, PurePosixPath
import re
import sys
import tarfile
import zipfile

root = Path(__file__).resolve().parents[1]
roots = "bench brand compiler docs editor examples gallery game manual packages results src tests tools web".split()
top = ".gitignore .gitattributes package.json package-lock.json README.md SECURITY.md LICENSE THIRD_PARTY.md CONTRIBUTING.md".split()
paths = [root / name for name in top] + [path for folder in roots for path in (root / folder).rglob("*")
                                         if not set(path.parts) & {"__pycache__", "node_modules", ".tmp"}]
errors, inspected = [], 0
secret = re.compile(rb"(?i)(?:_authToken\s*=|BEGIN (?:OPENSSH |RSA |EC |DSA )?PRIVATE KEY|npm_[a-z0-9]{34,}|gh[pousr]_[a-z0-9]{30,}|github_pat_[a-zA-Z0-9_]{40,}|(?-i:\b(?:AKIA|ASIA)[A-Z0-9]{16}\b)|sk-(?:proj-)?[a-z0-9_\-]{36,}|xox[baprs]-[a-z0-9\-]{18,})")
personal = re.compile(rb"(?i)(?:/(?:Users|home)/(?!runner/)[a-z0-9._\-]+/|/(?:private/)?(?:tmp|var/folders)/[a-z0-9._\-]+/|\.(?:corp|intranet)\b)")
def issue(name, reason):
    errors.append((name, reason))

def inspect(name, data, depth=0):
    global inspected
    inspected += 1
    if len(data) > 40 * 1024 * 1024 or depth > 3:
        return issue(name, "Size or nesting requires review")
    if secret.search(data):
        issue(name, "Review suspected credential")
    if personal.search(data):
        issue(name, "Review private path or internal hostname")
    if name.endswith((".zip", ".vsix")):
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            seen = set()
            for item in archive.infolist():
                key = item.filename
                if key in seen or PurePosixPath(key).is_absolute() or ".." in PurePosixPath(key).parts:
                    issue(name, "Unexpected archive member")
                seen.add(key)
                if (item.external_attr >> 16) & 0o170000 == 0o120000:
                    issue(name, "Symlink in archive")
                if not item.is_dir():
                    inspect(name + "!" + key, archive.read(item), depth + 1)
    if name.endswith(".tgz"):
        with tarfile.open(fileobj=io.BytesIO(data), mode="r:gz") as archive:
            for item in archive:
                if not item.isfile() or not item.name.startswith("package/") or ".." in PurePosixPath(item.name).parts:
                    issue(name, "Unexpected tar member")
                    continue
                inspect(name + "!" + item.name, archive.extractfile(item).read(), depth + 1)
    if name.startswith("docs/") and name.endswith(".html"):
        meta = re.search(rb'<meta http-equiv="Content-Security-Policy" content="([^"]+)">', data)
        if not meta or b"'unsafe-eval'" in meta[1] or b"script-src-attr 'none'" not in meta[1]:
            return issue(name, "Missing script restrictions")
        for found in re.finditer(rb"<script\b([^>]*)>(.*?)</script\s*>", data, re.I | re.S):
            attrs, text = found.groups()
            if found.start() < meta.start():
                issue(name, "Program placed before the policy")
            if b'src=' in attrs or b'type="text/plain"' in attrs:
                continue
            digest = base64.b64encode(hashlib.sha256(text.replace(b"\r\n", b"\n").replace(b"\r", b"\n")).digest())
            if b"'sha256-"+digest+b"'" not in meta[1]:
                issue(name, "Inline script digest does not match the policy")

for file in paths:
    if file.is_dir() and not file.is_symlink():
        continue
    short = file.relative_to(root).as_posix()
    if not file.is_file() or file.is_symlink():
        issue(short, "Missing or nonregular path")
        continue
    if any(v.startswith(".") and v not in (".gitignore", ".gitattributes", ".nojekyll") for v in PurePosixPath(short).parts) or file.suffix in {".pem", ".key", ".pfx", ".log", ".p12"}:
        issue(short, "Unexpected resource name")
        continue
    inspect(short, file.read_bytes())
kit = root / "docs" / "downloads"
version = json.loads((root / "package.json").read_text())["version"]
release = json.loads((root / "tools" / "npm" / "release.json").read_text())
current = kit / ("veyra-" + release["kit"] + "-manifest.json")
if not current.is_file():
    issue(current.name, "Missing current distribution manifest")
listed = set()
for path in sorted(kit.glob("veyra-*-manifest.json")):
    edition = path.name.removesuffix("-manifest.json")
    manifest = json.loads(path.read_text())
    names = {p["name"] for p in manifest}
    if names != {"@veyra-lang/" + p for p in ["veyra", "typescript", "vite", "tools", "net", "react"]} or len(manifest) != 6:
        issue(path.name, "Incorrect package list")
    bundle = kit / (edition + "-packages.zip")
    digest = (kit / (edition + "-SHA256SUMS.txt")).read_text()
    expected = []
    with zipfile.ZipFile(bundle) as archive:
        if archive.read("manifest.json") != path.read_bytes():
            issue(bundle.name, "Embedded manifest differs from public manifest")
        for item in manifest:
            name = item["name"].split("/")[-1]
            filename = item["archive"]
            if filename != "veyra-lang-" + name + "-" + item["version"] + ".tgz" or Path(filename).name != filename:
                issue(path.name, "Unexpected package archive path")
                continue
            listed.add(filename)
            raw = (kit / filename).read_bytes()
            expected.append(hashlib.sha256(raw).hexdigest() + "  " + filename)
            if raw != archive.read(filename):
                issue(filename, "Bundled and individual packages do not match")
            if item["integrity"] != "sha512-" + base64.b64encode(hashlib.sha512(raw).digest()).decode():
                issue(filename, "Distribution digest mismatch")
            if current == path and item["version"] != release["packages"].get(name, version):
                issue(filename, "Wrong package version for this kit")
            with tarfile.open(fileobj=io.BytesIO(raw)) as package:
                meta = json.loads(package.extractfile("package/package.json").read())
                if (meta["name"], meta["version"]) != (item["name"], item["version"]):
                    issue(filename, "Incorrect embedded package identity")
                source = root if name == "veyra" else root / "packages" / name
                if sorted("package/" + f for f in item["files"]) != sorted(package.getnames()):
                    issue(filename, "Published file list differs from manifest")
                if current != path:
                    continue
                for part in package:
                    key = part.name.removeprefix("package/")
                    if key == "package.json":
                        continue
                    target = root / "LICENSE" if key == "LICENSE" else source / key
                    if target.is_file() and target.read_bytes() != package.extractfile(part).read():
                        issue(item["name"] + "/" + key, "Published bytes differ from source")
                    elif not target.is_file() and not (name == "tools" and key.endswith(".d.mts")):
                        issue(item["name"] + "/" + key, "Missing source file")
        expected.append(hashlib.sha256(bundle.read_bytes()).hexdigest() + "  " + bundle.name)
        if expected != digest.splitlines():
            issue(path.name, "Release checksums differ from the public files")
for package in kit.glob("*.tgz"):
    if package.name not in listed:
        issue(package.name, "Unlisted npm package")
print(f"{inspected} files and archive entries inspected, {len(errors)} findings")
for file, reason in errors:
    print(file, reason)
if errors:
    sys.exit(1)
