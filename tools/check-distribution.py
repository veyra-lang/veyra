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
roots = "bench brand docs editor examples gallery game manual packages results src tests tools web".split()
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
manifest = json.loads((kit / f"veyra-{version}-manifest.json").read_text())
for item in manifest:
    raw = (kit / item["archive"]).read_bytes()
    if item["integrity"] != "sha512-" + base64.b64encode(hashlib.sha512(raw).digest()).decode():
        issue(item["archive"], "Distribution digest mismatch")
    with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
        meta = json.loads(archive.extractfile("package/package.json").read())
        source = root / meta["repository"].get("directory","")
        for part in archive:
            key = part.name.removeprefix("package/")
            if key == "package.json":
                continue
            path = root / "LICENSE" if key == "LICENSE" else source / key
            if path.is_file() and path.read_bytes() != archive.extractfile(part).read():
                issue(item["name"] + "/" + key, "Published bytes differ from source")
print(f"{inspected} files and archive entries inspected, {len(errors)} findings")
for file, reason in errors:
    print(file, reason)
if errors:
    sys.exit(1)
