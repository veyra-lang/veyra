"""Write release archives from scratch with stable ordering and timestamps."""
from pathlib import Path
from sys import argv
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

destination = Path(argv[1])
files = []
for item in sorted(argv[2:]):
    path = Path(item)
    if path.is_absolute() or ".." in path.parts or path.is_symlink() or not path.exists():
        raise ValueError(f"Unexpected archive input {item}")
    for file in sorted(path.rglob("*")) if path.is_dir() else [path]:
        if any(part.startswith(".") or part in {"node_modules", "__pycache__"} for part in file.parts):
            continue
        if file.is_symlink():
            raise ValueError("Symlinks cannot enter a release archive")
        if file.is_file() and file.suffix != ".pyc":
            files.append(file)
if not files or len(files) != len(set(files)) or destination in files:
    raise ValueError("Unexpected archive contents")
with ZipFile(destination, "w") as archive:
    for file in sorted(files):
        entry = ZipInfo(file.as_posix())
        entry.compress_type = ZIP_DEFLATED
        entry.external_attr = (0o100755 if file.stat().st_mode & 0o111 else 0o100644) << 16
        archive.writestr(entry, file.read_bytes())
