"""Check the static release under the actual project Pages prefix."""
import re
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

web = 'https://veyra-lang.github.io/veyra/'
repo = 'https://github.com/veyra-lang/veyra/'
root = Path('docs').resolve()
links = defaultdict(set)
issues = set()
ids = {}


class Scan(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
        ids[path] = set()

    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key == 'id' and value:
                if value in ids[self.path]:
                    issues.add(f'{self.path} contains duplicate ID {value}')
                ids[self.path].add(value)
            if key in ['href', 'src', 'poster'] and value and not value.startswith(('data:', 'blob:')):
                links[self.path].add(urljoin(web + self.path, value))


for f in root.rglob('*.html'):
    parser = Scan(f.relative_to(root).as_posix())
    parser.feed(f.read_text())
    parser.close()
for f in [Path('README.md'), Path('SECURITY.md'), *Path('manual').glob('*.md'), *Path('packages').glob('*/README.md')]:
    for href in re.findall(r'\]\(([^\s()]+)\)', f.read_text()):
        links[str(f)].add(urljoin(repo + 'blob/main/' + str(f), href))
for f in root.glob('llms*.txt'):
    for href in re.findall(r'\]\(([^\s()]+)\)', f.read_text()):
        links[f.name].add(urljoin(web, href))
count = 0
for source, targets in sorted(links.items()):
    for target in sorted(targets):
        uri = urlsplit(target)
        path = unquote(uri.path)
        if uri.hostname == 'veyra-lang.github.io':
            if not path.startswith('/veyra/'):
                issues.add(f'{source} escapes project path: {path}')
                continue
            path = path[7:]
            full = root / path
            if full.is_dir():
                full = full / 'index.html'
            if not full.is_file() or root not in full.resolve().parents:
                issues.add(f'{source} missing {path}')
                continue
            key = full.relative_to(root).as_posix()
            fragment = unquote(uri.fragment)
            dynamic = {'lab/index.html', 'benchmarks/index.html', 'mark/index.html'}
            if key in ids and fragment and key not in dynamic and fragment not in ids[key]:
                issues.add(f'{source} missing {key}#{fragment}')
            count += 1
        elif target.startswith(repo + 'blob/main/') or target.startswith(repo + 'tree/main/'):
            file = Path(path.split('/main/', 1)[1])
            if not file.exists() or '..' in file.parts or file.is_absolute():
                issues.add(f'{source} missing repository resource {path}')
            count += 1
        elif uri.scheme != 'https':
            issues.add(f'{source} unexpected link protocol {uri.scheme}')
print(f'{len(ids)} HTML pages, {count} internal references, {len(issues)} issues')
for error in sorted(issues):
    print(error)
if issues:
    raise SystemExit(1)
