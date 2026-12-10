#!/usr/bin/env bash
# Usage: run.sh <condition: B0|A|B|A2|B2> <base-url> <run: 1|2|3> [ja-pattern]
# Runs enja 0.2.1 over pages.txt at 1280x800 and 390x844 with --a11y; identical flags for every condition.
set -euo pipefail
cond="${1:?condition B0|A|B|A2|B2}"; base="${2:?base url}"; run="${3:?run number}"; ja="${4:-/ja{path}}"
case "$cond" in B0|A|B|A2|B2) ;; *) echo "condition must be B0, A, B, A2 or B2" >&2; exit 2;; esac
case "$run" in [1-9]) ;; *) echo "run must be a number from 1 to 9" >&2; exit 2;; esac
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/results"
# npx runs outside this repo, whose own package is also @jessewei/enja and would shadow the published bin.
cd "${TMPDIR:-/tmp}"
# exit code 1 only means must-findings exist; the JSON is still written.
# Playwright and axe are optional peers of enja; install pinned copies next to it.
npx --yes -p @jessewei/enja@0.2.1 -p playwright@1.65.2 -p @axe-core/playwright@4.14.1 enja check "$base" \
  --pages "$here/pages.txt" --ja-pattern "$ja" \
  --viewport 1280x800 --viewport 390x844 --a11y \
  --out "$here/results/$cond-$run.json" || [ $? -eq 1 ]
