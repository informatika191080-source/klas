#!/usr/bin/env python3
"""Rebuild Grade 9 CSS and refresh content hashes in all its HTML pages."""
import argparse
import subprocess
import sys
from pathlib import Path


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--check", action="store_true", help="fail if release files need building; never write")
    args = p.parse_args()
    scripts = Path(__file__).resolve().parent
    opts = ["--check"] if args.check else []
    for task in ("build-grade9-css.py", "build-grade9-game-entry.py", "stamp-grade9-assets.py"):
        result = subprocess.run([sys.executable, str(scripts / task), *opts], check=False)
        if result.returncode:
            return result.returncode
    return 0


if __name__ == "__main__":
    sys.exit(main())
