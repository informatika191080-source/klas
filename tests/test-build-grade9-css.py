#!/usr/bin/env python3
"""Check the Grade 9 bundler's import and URL semantics."""
import importlib.util
import tempfile
import unittest
from pathlib import Path

spec = importlib.util.spec_from_file_location(
    "grade9_css", Path(__file__).resolve().parents[1] / "scripts" / "build-grade9-css.py"
)
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class Bundles(unittest.TestCase):
    def setUp(self):
        self.fixture = tempfile.TemporaryDirectory()
        self.addCleanup(self.fixture.cleanup)
        self.before = module.ROOT
        self.addCleanup(setattr, module, "ROOT", self.before)
        module.ROOT = Path(self.fixture.name)
        self.root = module.ROOT

    def file(self, name, text=""):
        path = self.root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8")
        return path

    def test_rebase_and_keep_cascade(self):
        self.file("fonts/icons.css", '@font-face{src:url(face.woff2)}')
        self.file("fonts/face.woff2")
        self.file("assets/thumb.png")
        entry = self.file(
            "theme.css", '@import url("./fonts/icons.css");\n'
            'body{background:url(assets/thumb.png?a=1#b);mask:url(#shape)}',
        )
        result = module.source(entry, self.root / "9" / "bundle.css")
        self.assertIn('url("../fonts/face.woff2")', result)
        self.assertIn('url("../assets/thumb.png?a=1#b")', result)
        self.assertIn('url(#shape)', result)
        self.assertLess(result.index("@font-face"), result.index("body{"))

    def test_quoted_remote_url_with_parenthesis_stays_identical(self):
        css = 'h1{background:url("https://example.org/asset(1).png")}'
        self.assertTrue(module.source(self.file("theme.css", css), self.root / "9" / "bundle.css").endswith(css + "\n"))

    def test_grade_five_dependency_is_rejected(self):
        self.file("5/private.css")
        entry = self.file("theme.css", '@import url("./5/private.css");')
        with self.assertRaisesRegex(ValueError, "invalid dependency"):
            module.source(entry, self.root / "9" / "bundle.css")

    def test_circular_or_conditional_import_cannot_change_order_silently(self):
        a = self.file("a.css", '@import url("./b.css");')
        self.file("b.css", '@import url("./a.css");')
        with self.assertRaisesRegex(ValueError, "Circular CSS"):
            module.source(a, self.root / "9" / "bundle.css")
        a.write_text('@import url("./b.css") print;')
        with self.assertRaisesRegex(ValueError, "Unsupported CSS"):
            module.source(a, self.root / "9" / "bundle.css")


if __name__ == "__main__":
    unittest.main()
