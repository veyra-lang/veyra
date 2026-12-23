"""Build Pages from a Git commit in a disposable, isolated checkout.

Without --prepare this only verifies a build. With --prepare it also creates
a local commit descending from origin/gh-pages. Nothing here has network
write permissions or performs a push. Never stage the developer's docs folder.
"""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]


def git(*args):
    return subprocess.check_output(["git", "-C", str(root), *args]).decode().strip()


def require(condition, message):
    if not condition:
        raise SystemExit(message)


def checkout(source, folder, index):
    os.environ["GIT_INDEX_FILE"] = str(index)
    try:
        git("read-tree", source)
        git("checkout-index", "--all", "--prefix=" + folder.as_posix() + "/")
    finally:
        del os.environ["GIT_INDEX_FILE"]


def stage(site, index):
    os.environ["GIT_INDEX_FILE"] = str(index)
    try:
        git("read-tree", "--empty")
        git("--work-tree=" + str(site), "add", "--force", "--all", "--", ".")
        return git("write-tree")
    finally:
        del os.environ["GIT_INDEX_FILE"]


def inventory(site):
    required = {".nojekyll", "index.html", "lab/index.html", "guide/index.html",
                "benchmarks/index.html", "LICENSE.txt", "llms.txt", "sitemap.xml"}
    files = {}
    for path in site.rglob("*"):
        name = path.relative_to(site).as_posix()
        require(not path.is_symlink(), "Symbolic link in build: " + name)
        if path.is_dir():
            continue
        require(path.is_file() and (name == ".nojekyll" or all(
            not segment.startswith(".") for segment in name.split("/"))), "Invalid output: " + name)
        files[name] = hashlib.sha256(path.read_bytes()).hexdigest()
    require(not required.difference(files), "Incomplete Pages build")
    return files


def verify_downloads(old, new):
    # The unversioned extension and corpus follow main. The old versioned
    # downloads have permanent URLs and immutable checksums.
    before = git("ls-tree", "-r", "--name-only", old, "downloads").splitlines()
    for path in before:
        if path.startswith("downloads/veyra-"):
            require(git("rev-parse", old + ":" + path) == git("rev-parse", new + ":" + path),
                    "Published download changed: " + path)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="use only the npm cache")
    parser.add_argument("--prepare", action="store_true", help="create a local Pages commit")
    options = parser.parse_args()
    require(not os.environ.get("GIT_INDEX_FILE"), "Run outside a Git hook.")
    source = git("rev-parse", "HEAD")
    require(not git("ls-tree", "-r", "--name-only", source, "docs"),
            "The main branch must not track site output.")
    with tempfile.TemporaryDirectory(prefix="veyra-pages-") as tmp:
        folder = Path(tmp) / "source"
        folder.mkdir()
        checkout(source, folder, Path(tmp) / "source-index")

        def run(*cmd):
            subprocess.run(cmd, check=True, cwd=folder)

        npm = "npm.cmd" if os.name == "nt" else "npm"
        ci = [npm, "ci", "--ignore-scripts", "--no-audit", "--no-fund"]
        if options.offline:
            ci.append("--offline")
        run(*ci)
        run("node", "tools/layout.mjs")
        run(npm, "run", "build")
        run(sys.executable, "tools/check-links.py")
        run(sys.executable, "tools/check-distribution.py")
        site = folder / "docs"
        files = inventory(site)
        print(f"Checked {len(files)} site files from {source}.")
        if not options.prepare:
            return

        parent = git("rev-parse", "--verify", "refs/remotes/origin/gh-pages")
        tree = stage(site, Path(tmp) / "pages-index")
        staged = git("ls-tree", "-r", "--name-only", tree).splitlines()
        require(set(staged) == set(files), "Git did not stage precisely the generated site.")
        verify_downloads(parent, tree)
        if tree == git("rev-parse", parent + "^{tree}"):
            print("The checked site already matches origin/gh-pages.")
            return
        revision = git("commit-tree", tree, "-p", parent, "-m", "Build Veyra Pages from " + source)
        print("Prepared local commit", revision, "based on", parent)
        print("Review with git diff --stat", parent, revision)
        print("Publish with git push origin", revision + ":refs/heads/gh-pages")


if __name__ == "__main__":
    main()
