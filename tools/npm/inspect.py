"""Verify the exact distribution archives without extracting or running them."""
from base64 import b64encode
from hashlib import sha512
from pathlib import Path
import json
import re
import tarfile

folder = Path("dist/npm")
reports = json.loads((folder / "manifest.json").read_text())
assert len(reports) == 6
for item in reports:
    path = folder / item["archive"]
    assert item["integrity"] == "sha512-" + b64encode(sha512(path.read_bytes()).digest()).decode()
    with tarfile.open(path) as tar:
        seen = set()
        for member in tar:
            name = member.name
            assert member.isfile() and name.startswith("package/")
            assert name[8:] in item["files"] and name not in seen
            assert all(not part.startswith(".") for part in Path(name).parts)
            seen.add(name)
            content = tar.extractfile(member).read()
            if name.endswith("/package.json"):
                pkg = json.loads(content)
                assert pkg["name"] == item["name"] and pkg["name"].startswith("@veyra-lang/")
                assert pkg["version"] == item["version"] and pkg["publishConfig"]["access"] == "public"
                assert pkg["publishConfig"]["registry"] == "https://registry.npmjs.org/"
                assert not pkg.get("scripts") and not pkg.get("devDependencies")
                assert not pkg.get("private")
                assert all(not re.search(r"[/:]", v) for v in pkg.get("dependencies", {}).values())
            pattern = rb"(?i)(?:_authToken\s*=|BEGIN (?:OPENSSH |RSA |EC )?PRIVATE KEY|npm_[a-z0-9]{34,}|gh[pousr]_[a-z0-9]{30,}|/Users/|/private/tmp/|/home/[\w.]+/|\.(?:corp|intranet)\b)"
            assert not re.search(pattern, content), name + " requires review"
        assert len(seen) == len(item["files"])
        assert "package/LICENSE" in seen
    print(item["name"], len(seen), "files verified")
