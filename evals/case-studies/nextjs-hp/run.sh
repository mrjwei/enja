#!/usr/bin/env bash
# Usage: run.sh <condition: B0|A|B> <base-url> [ja-pattern]
# Runs enja 0.2.0 over pages.txt at 1280x800 and 390x844 with --a11y; identical flags for every condition.
set -euo pipefail
cond="${1:?condition B0|A|B}"; base="${2:?base url}"; ja="${3:-/ja{path}}"
case "$cond" in B0|A|B) ;; *) echo "condition must be B0, A or B" >&2; exit 2;; esac
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/results"
# exit code 1 only means must-findings exist; the JSON is still written.
npx --yes @jessewei/enja@0.2.0 check "$base" \
  --pages "$here/pages.txt" --ja-pattern "$ja" \
  --viewport 1280x800 --viewport 390x844 --a11y \
  --out "$here/results/$cond.json" || [ $? -eq 1 ]
