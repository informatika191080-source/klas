#!/usr/bin/env bash
# Run with node, Playwright and axe-core installed. With no BASE_URL, exercise an isolated local
# checkout served under /klas, matching the public GitHub Pages path.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$root"
if [[ -z "${BASE_URL:-}" ]]; then
  work="$(mktemp -d)"
  ln -s "$root" "$work/klas"
  port="${PORT:-8790}"
  python3 -m http.server "$port" --directory "$work" --bind 127.0.0.1 >"$work/http.log" 2>&1 &
  server=$!
  trap 'kill "$server" 2>/dev/null || true; rm -rf -- "$work"' EXIT
  export BASE_URL="http://127.0.0.1:$port/klas"
  for i in {1..30}; do curl -fsS "$BASE_URL/" >/dev/null 2>&1 && break; sleep .2; done
  curl -fsS "$BASE_URL/" >/dev/null
fi
python3 scripts/prepare-grade9-assets.py --check
python3 scripts/sync-school-footer.py --check
for test in \
  portal-audit-p1-practice portal-audit-p1-contrast audit-quiz-order grade9-theory-routing \
  grade9-entry-assets portal-button-contract design-audit-interactions design-audit-surfaces design-audit-os-practice visual-steps \
  audit-p2-access audit-stage-shell grade5-tab-links portal-audit-p2-progress portal-audit-grade5-score portal-audit-p3-editorial \
  grade5-journey-recovery information-systems grade9-adventure grade9-lesson02 grade9-lesson03 \
  grade9-lesson03-replay grade9-lesson04 grade9-lesson06 grade9-lesson07 grade9-lesson08 grade9-lesson10 grade9-word-equation-input answer-feedback-unit answer-feedback-browser grade9-theory-body grade9-lesson20 grade9-lesson21 grade9-quiz-recovery \
  portal-accessibility portal-design-standard portal-desktop-wide portal-wide-workspaces catalog-layout portal-school-footer student-result portal-lesson-layout grade9-lesson04-diagrams information-systems-spacing \
  pupil-score-breakdown grade5-reset-results grade9-reset-results grade9-mobile-progress grade9-practice01 grade9-practice04-progress grade9-practice04; do
  printf '\n== %s ==\n' "$test"
  node "tests/$test.cjs"
done
