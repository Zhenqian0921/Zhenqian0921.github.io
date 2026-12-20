"""Run after npm run build. Standard library only."""
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
from xml.etree import ElementTree

root = Path(__file__).resolve().parents[1] / "dist"
pages = {}
links = []
issues = []


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.nav = []
        self.order = []
        self.path = path

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "data-aliases" in a:
            for target in json.loads(a["data-aliases"]).values():
                links.append((self.path, "#" + target))
        if "id" in a:
            if a["id"] in self.ids:
                issues.append((self.path, "duplicate id", a["id"]))
            self.ids.add(a["id"])
        for key in ("href", "src"):
            if a.get(key):
                links.append((self.path, a[key]))
        if "series-nav-link" in a.get("class", "") and a["href"].startswith("/posts/"):
            self.nav.append(a["href"])
        if tag == "a" and a.get("href", "").startswith("/posts/") and self.path.startswith("/series/") and "#" not in a["href"]:
            if a["href"] not in self.order:
                self.order.append(a["href"])
        if "katex-error" in a.get("class", ""):
            issues.append((self.path, "invalid math"))


for file in root.rglob("index.html"):
    path = "/" + file.relative_to(root).as_posix().removesuffix("index.html")
    pages[path] = Page(path)
    pages[path].feed(file.read_text(encoding="utf8"))

index = json.loads((root / "search-index.json").read_text(encoding="utf8"))
links.extend(("/", row["url"]) for row in index)
for origin, href in links:
    u = urlsplit(urljoin(origin, href))
    if u.scheme or u.netloc:
        if u.scheme in ("http", "https") and any(ch in unquote(href) for ch in "）。，；、》」】"):
            issues.append((origin, "malformed external url", href))
        continue
    dest = unquote(u.path)
    if dest not in pages and not (root / dest.lstrip("/")).is_file():
        issues.append((origin, "missing file", href))
    elif u.fragment and dest in pages and unquote(u.fragment) not in pages[dest].ids:
        issues.append((origin, "missing anchor", href))

for page in pages.values():
    for i, path in enumerate(page.order):
        expected = page.order[max(0, i-1):i] + page.order[i+1:i+2]
        if pages[path].nav != expected:
            issues.append((path, "wrong neighbors", pages[path].nav, expected))

feed = ElementTree.parse(root / "rss.xml")
posts = {url for url in pages if url.startswith("/posts/")}
if {urlsplit(item.text).path for item in feed.findall(".//item/link")} != posts:
    issues.append("RSS mismatch")
if not posts or not any("#" in row["url"] for row in index):
    issues.append("Missing posts or section links")
if not (root / "404.html").is_file():
    issues.append("Missing 404.html")
print(len(pages), "pages,", len(links), "references,", len(index), "search entries")
for issue in issues:
    print(issue)
raise SystemExit(bool(issues))
