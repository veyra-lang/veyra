"""Copy the audited release tarballs, never the staging directory, to Pages."""
import json
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from subprocess import run
from sys import executable

run([executable, "tools/npm/inspect.py"], check=True)
src = Path("dist/npm")
dst = Path("web/static/downloads")
destinations = (dst, Path("docs/downloads"))
for folder in destinations:
    folder.mkdir(parents=True, exist_ok=True)
manifest = json.loads((src / "manifest.json").read_text())
version = json.loads(Path("package.json").read_text())["version"]
release_info = json.loads(Path("tools/npm/release.json").read_text())
kit = release_info["kit"]
names = [item["archive"] for item in manifest]
for item in manifest:
    assert item["version"] == release_info["packages"].get(item["name"].split("/")[-1], version)
instruction = f"""Veyra package kit {kit}
Compiler version {version}

Use Node.js 22.18 or later. Extract this folder. From your project, pass npm the
local paths to all needed archives in the same npm install command.

Compiler, with no external runtime dependencies:

    npm install ./veyra-lang-veyra-{version}.tgz
    npx veyra --version
    npx veyra guide

All six packages, from the extracted directory:

    npm install {" ".join("./" + item for item in names)} typescript react react-dom vite

Only the Veyra packages are in this archive. External dependencies, peer
libraries and build tools need registry access or a pre-populated cache.
The root package is required by the other packages. Vite integration also
depends on the TypeScript tools.

The manifest lists the exact file names and npm integrity digests.
Review LICENSE before use. Source and documentation are available at
https://github.com/veyra-lang/veyra and https://veyra-lang.github.io/veyra/guide/.
"""
all_files = {name: (src / name).read_bytes() for name in names}
all_files["manifest.json"] = (src / "manifest.json").read_bytes()
all_files["LICENSE"] = Path("LICENSE").read_bytes()
all_files["INSTALL.txt"] = instruction.encode("utf-8")
def checksums(files):
    return "".join(sha256(data).hexdigest() + "  " + name + "\n" for name, data in files.items()).encode("ascii")
all_files["SHA256SUMS"] = checksums(all_files)
zip_name = f"veyra-{kit}-packages.zip"
buffer = BytesIO()
with ZipFile(buffer, "w") as archive:
    for name, data in all_files.items():
        entry = ZipInfo(name)
        entry.compress_type = ZIP_DEFLATED
        entry.external_attr = 0o100644 << 16
        archive.writestr(entry, data)
with ZipFile(buffer) as archive:
    assert archive.testzip() is None
release = {name: all_files[name] for name in names}
release[zip_name] = buffer.getvalue()
release[f"veyra-{kit}-SHA256SUMS.txt"] = checksums(release)
release[f"veyra-{kit}-manifest.json"] = all_files["manifest.json"]
for folder in destinations:
    for name, data in release.items():
        path = folder / name
        if path.exists() and path.read_bytes() != data:
            raise ValueError(f"{path} already exists with different bytes. Bump the relevant release version.")
for folder in destinations:
    for name, data in release.items():
        if not (folder / name).exists():
            (folder / name).write_bytes(data)
print(zip_name, (dst / zip_name).stat().st_size, "bytes")
