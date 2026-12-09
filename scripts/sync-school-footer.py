#!/usr/bin/env python3
"""Refresh the same school footer on all current and future portal pages."""
import argparse
import hashlib
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HEAD = re.compile(r'<!-- school-footer:style -->.*?<!-- /school-footer:style -->', re.S)
BODY = re.compile(r'<!-- school-footer:begin -->.*?<!-- school-footer:end -->', re.S)
LEGACY = re.compile(r'<footer class="footer">ЦифроПоміч · Академія цифрових рішень</footer>')
REDIRECT = re.compile(r'<meta[^>]+http-equiv\s*=\s*["\']?refresh', re.I)
LOGO = ROOT / 'assets/school-56-logo.jpg'
CSS = ROOT / 'shared/school-footer.css'


def asset_url(page, asset):
    version = hashlib.sha256(asset.read_bytes()).hexdigest()[:16]
    return os.path.relpath(asset, page.parent).replace(os.sep, '/') + '?v=' + version


def parts(page):
    style = f'<!-- school-footer:style --><link rel="stylesheet" href="{asset_url(page, CSS)}"><!-- /school-footer:style -->'
    rights = ''
    if page.parent == ROOT and page.name in ('index.html', 'portal.html'):
        rights = """
  <div class="school-footer-rights">
    <p><strong>© 2026 «ЦифроПоміч». Усі права захищено.</strong></p>
    <p>Цей напис стосується авторських матеріалів порталу, для яких не зазначено іншої ліцензії. Матеріали з окремою ліцензією можна використовувати за її умовами. Права на сторонні матеріали належать їхнім правовласникам.</p>
  </div>"""
    body = f"""<!-- school-footer:begin -->
<footer class="school-footer" aria-label="Про гімназію та контакти">
  <div class="school-footer-grid">
    <div class="school-footer-brand">
      <span class="school-footer-emblem"><img src="{asset_url(page, LOGO)}" width="2047" height="1447" decoding="async" loading="lazy" alt="Емблема гімназії №56: Вивчай, відкривай, досліджуй"></span>
      <div>
        <p class="school-footer-kicker">Освітній портал «ЦифроПоміч»</p>
        <p class="school-footer-title">Дніпровська гімназія №56 Дніпровської міської ради</p>
        <p><a href="https://dp.isuo.org/schools/view/id/3471">Профіль гімназії в ІСУО</a></p>
      </div>
    </div>
    <address>
      <p class="school-footer-title">Контакти гімназії</p>
      <ul>
        <li>49021, м. Дніпро, вул. Панаса Феденка, 41</li>
        <li><a href="tel:+380567164741">+380 (56) 716 47 41</a></li>
        <li><a href="mailto:zso56@dhp.dniprorada.gov.ua">zso56@dhp.dniprorada.gov.ua</a></li>
      </ul>
    </address>
  </div>{rights}
</footer>
<!-- school-footer:end -->"""
    return style, body


def pages():
    yield from sorted(ROOT.glob('*.html'))
    for child in sorted(ROOT.iterdir()):
        if child.is_dir() and child.name.isdecimal():
            yield from sorted(child.rglob('*.html'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    changed = []
    for page in pages():
        original = page.read_text()
        # The old addresses redirect to canonical content, including with scripts off.
        if REDIRECT.search(original):
            continue
        style, body = parts(page)
        new = LEGACY.sub('', original)
        if HEAD.search(new):
            new = HEAD.sub(lambda _: style, new, count=1)
        else:
            # Two Grade 5 task documents omit explicit <head> tags.
            tag = '</head>' if '</head>' in new.lower() else '<body'
            new, count = re.subn(re.escape(tag), lambda m: style + m[0], new, count=1, flags=re.I)
            if not count:
                raise ValueError(f'No head/body boundary: {page}')
        if BODY.search(new):
            new = BODY.sub(lambda _: body, new, count=1)
        else:
            new, count = re.subn(r'</body\s*>', lambda m: body + '\n' + m[0], new, count=1, flags=re.I)
            if not count:
                raise ValueError(f'No body ending: {page}')
        if original != new:
            changed.append(str(page.relative_to(ROOT)))
            if not args.check:
                page.write_text(new)
    if changed:
        print(('Footers need sync: ' if args.check else 'Footers synchronized: ') + ', '.join(changed))
    return int(args.check and bool(changed))


if __name__ == '__main__':
    raise SystemExit(main())
