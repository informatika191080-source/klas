#!/usr/bin/env python3
"""Run with python3 tests/test-stamp-grade9-assets.py."""
import hashlib
import importlib.util
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.dont_write_bytecode = True
SCRIPT = Path(__file__).resolve().parents[1] / 'scripts' / 'stamp-grade9-assets.py'
SPEC = importlib.util.spec_from_file_location('stamp_grade9_assets', SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def hash_for(content):
    return hashlib.sha256(content).hexdigest()[:16]


class StampGrade9Assets(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name).resolve()
        self.grade = self.root / '9'
        self.grade.mkdir()
        self.doc = self.grade / 'game.html'
        (self.grade / 'lab.js').write_bytes(b'void 0;')
        (self.root / 'portal style.css').write_bytes(b'html{}')

    def stamp(self, markup):
        return MODULE.stamp_html(markup, self.doc, self.root)

    def test_exact_markup_and_cache_parameters(self):
        old = (
            '<!-- <script src="intentionally-missing.js"></script> -->\r\n'
            '<script>const fake = \'<link href="absent.css" rel="stylesheet">\';</script>\r\n'
            '<LINK HREF=\'/klas/portal%20style.css?v=old&amp;theme=blue&amp;release=old#anchor\' '
            'REL="alternate STYLESHEET" media="print">\r\n'
            '<script data-example="src=\'absent.js\'" defer SRC="lab.js?v=old&locale=uk"></script>\r\n'
            '<script async src="https://example.org/x.js?v=keep"></script>\r\n'
            '<script src="//cdn.example.org/y.js?v=keep"></script>\r\n'
            '<script type="module" src=lab.js></script>\r\n'
            '<a href="game.html?lesson=02#sim">Back</a>\r\n'
            '<link rel="icon" href="/unowned.ico?release=keep">\r\n'
        )
        vcss = hash_for(b'html{}')
        vjs = hash_for(b'void 0;')
        wanted = old.replace(
            '/klas/portal%20style.css?v=old&amp;theme=blue&amp;release=old#anchor',
            f'/klas/portal%20style.css?theme=blue&amp;v={vcss}#anchor',
        ).replace('lab.js?v=old&locale=uk', f'lab.js?locale=uk&amp;v={vjs}').replace(
            'src=lab.js>', f'src=lab.js?v={vjs}>',
        )
        self.assertEqual(self.stamp(old), wanted)
        self.assertEqual(self.stamp(wanted), wanted)

    def test_relative_parent_and_encoded_query(self):
        expected = hash_for(b'html{}')
        self.assertEqual(
            self.stamp('<link rel=stylesheet href="../portal%20style.css?%76=old&amp;q=x+y&amp;q=%26">'),
            f'<link rel=stylesheet href="../portal%20style.css?q=x+y&amp;q=%26&amp;v={expected}">',
        )

    def test_missing_asset_fails_with_page_and_path(self):
        with self.assertRaisesRegex(ValueError, r'9/game\.html: missing local asset: gone\.js'):
            self.stamp('<script src="gone.js"></script>')
        with self.assertRaisesRegex(ValueError, r'local asset outside /klas/'):
            self.stamp('<script src="../../../outside.js"></script>')

    def test_cli_scope_and_only_changed_content_follows_new_hash(self):
        scripts = self.root / 'scripts'
        scripts.mkdir()
        installed = scripts / SCRIPT.name
        shutil.copyfile(SCRIPT, installed)
        grade5 = self.root / '5'
        grade5.mkdir()
        other = grade5 / 'game.html'
        original = '<script src="lab.js?v=old"></script>'
        other.write_text(original, encoding='utf-8')
        for page in MODULE.PAGES:
            (self.grade / page).write_text(original, encoding='utf-8')
        check = [sys.executable, str(installed), '--check']
        self.assertEqual(subprocess.run(check, capture_output=True).returncode, 1)
        self.assertEqual(self.doc.read_text(encoding='utf-8'), original)
        subprocess.run(check[:-1], check=True, capture_output=True)
        self.assertEqual(subprocess.run(check, capture_output=True).returncode, 0)
        self.assertEqual(other.read_text(encoding='utf-8'), original)
        old = self.doc.read_text(encoding='utf-8')
        (self.grade / 'lab.js').write_bytes(b'void 1;')
        self.assertEqual(subprocess.run(check, capture_output=True).returncode, 1)
        self.assertEqual(self.doc.read_text(encoding='utf-8'), old)
        subprocess.run(check[:-1], check=True, capture_output=True)
        self.assertIn(f'?v={hash_for(b"void 1;")}', self.doc.read_text(encoding='utf-8'))
        self.assertEqual(subprocess.run(check, capture_output=True).returncode, 0)

    def test_missing_item_does_not_partially_write(self):
        scripts = self.root / 'scripts'
        scripts.mkdir()
        installed = scripts / SCRIPT.name
        shutil.copyfile(SCRIPT, installed)
        original = '<script src="lab.js?v=old"></script>'
        for page in MODULE.PAGES:
            (self.grade / page).write_text(original, encoding='utf-8')
        (self.grade / 'guide.html').write_text('<script src="lost.js"></script>', encoding='utf-8')
        result = subprocess.run([sys.executable, str(installed)], capture_output=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn(b'lost.js', result.stderr)
        self.assertEqual((self.grade / 'index.html').read_text(encoding='utf-8'), original)


if __name__ == '__main__':
    unittest.main()
