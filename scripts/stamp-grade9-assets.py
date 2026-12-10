#!/usr/bin/env python3
"""Give each local Grade 9 stylesheet and script a cache key from its bytes."""
from __future__ import annotations

import argparse
import hashlib
import html
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, unquote_plus, urljoin, urlsplit, urlunsplit

PAGES = ('index.html', 'game.html', 'progress.html', 'guide.html', 'python-list-step.html', 'practice04.html', 'practice01.html')
MOUNT = '/klas/'
# Parse complete attribute tokens so text in quoted attribute values is never mistaken for another attribute.
ATTR = re.compile(r'''\s+([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]*)))?''')


def stamp_url(raw: str, document: Path, root: Path) -> str | None:
    url = html.unescape(raw).strip()
    parts = urlsplit(url)
    if parts.scheme or parts.netloc or not parts.path:
        return None
    mounted_document = MOUNT + document.relative_to(root).as_posix()
    mounted_path = unquote(urlsplit(urljoin(mounted_document, parts.path)).path)
    if not mounted_path.startswith(MOUNT):
        raise ValueError(f'{document.relative_to(root)}: local asset outside {MOUNT}: {url}')
    asset = (root / mounted_path.removeprefix(MOUNT)).resolve()
    if not asset.is_relative_to(root) or not asset.is_file():
        raise ValueError(f'{document.relative_to(root)}: missing local asset: {url}')
    version = hashlib.sha256(asset.read_bytes()).hexdigest()[:16]
    query = [
        field for field in parts.query.split('&')
        if field and unquote_plus(field.partition('=')[0]) not in ('v', 'release')
    ]
    query.append(f'v={version}')
    return html.escape(urlunsplit(parts._replace(query='&'.join(query))), quote=True)


class Assets(HTMLParser):
    def __init__(self, source: str, document: Path, root: Path) -> None:
        super().__init__(convert_charrefs=False)
        self.document = document
        self.root = root
        self.offsets = [0, *(m.end() for m in re.finditer('\n', source))]
        self.patches: list[tuple[int, int, str]] = []

    def handle_starttag(self, tag, attrs):
        keys = {'script': {'src'}, 'link': {'href'}, 'body': {'data-python-engine', 'data-python-runner'}}.get(tag)
        if not keys:
            return
        if tag == 'link' and 'stylesheet' not in (next((v for k, v in attrs if k == 'rel'), '') or '').lower().split():
            return
        original = self.get_starttag_text()
        for attr in ATTR.finditer(original, len(tag) + 1):
            if attr.group(1).lower() not in keys:
                continue
            value_group = next((i for i in (2, 3, 4) if attr.group(i) is not None), None)
            if value_group is None:
                return
            updated = stamp_url(attr.group(value_group), self.document, self.root)
            if updated is not None and updated != attr.group(value_group):
                row, col = self.getpos()
                offset = self.offsets[row - 1] + col
                left, right = attr.span(value_group)
                self.patches.append((offset + left, offset + right, updated))
            return


def stamp_html(source: str, document: Path, root: Path) -> str:
    parser = Assets(source, document, root)
    parser.feed(source)
    parser.close()
    for left, right, updated in reversed(parser.patches):
        source = source[:left] + updated + source[right:]
    return source


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='fail without writing if any page requires regeneration')
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    changes = []
    try:
        for name in PAGES:
            document = root / '9' / name
            source = document.read_bytes().decode('utf-8')
            updated = stamp_html(source, document, root)
            if updated != source:
                changes.append((document, updated))
    except (OSError, ValueError) as error:
        print(error, file=sys.stderr)
        return 1
    for document, updated in changes:
        relative = document.relative_to(root)
        if args.check:
            print(f'Stale asset versions: {relative}', file=sys.stderr)
        else:
            document.write_bytes(updated.encode('utf-8'))
            print(f'Stamped {relative}')
    if args.check and changes:
        print('Run python3 scripts/stamp-grade9-assets.py and commit the updated HTML.', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
