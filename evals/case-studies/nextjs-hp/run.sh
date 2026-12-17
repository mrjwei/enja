#!/usr/bin/env bash
# Usage: run.sh <condition: B0|A1|A2|A3|AE1|AE2|AE3|B1|B2|B3> <base-url> <run: 1|2|3> [ja-pattern]
# Runs enja over pages.txt at 1280x800 and 390x844 with --a11y; identical flags for every condition.
# ENJA_VERSION is the single enja version for the whole rerun (layer and check): the release that includes the fixes for
# #191, #193, #194 and #195. It has no default, so a forgotten export cannot run the rerun on an older release; it is written
# to results/<condition>-<run>.enja-version, and summarise.ts refuses results from more than one version.
set -euo pipefail
ENJA_VERSION="${ENJA_VERSION:?set ENJA_VERSION to the enja release for the whole rerun (with #191, #193, #194 and #195 fixed)}"
case "$ENJA_VERSION" in 0.1.*|0.2.0|0.2.1|0.2.2) echo "ENJA_VERSION=$ENJA_VERSION predates the fixes the rerun protocol requires" >&2; exit 2;; esac
cond="${1:?condition B0|A1|A2|A3|AE1|AE2|AE3|B1|B2|B3}"; base="${2:?base url}"; run="${3:?run number}"; ja="${4:-/ja{path}}"
case "$cond" in B0|A1|A2|A3|AE1|AE2|AE3|B1|B2|B3) ;; *) echo "condition must be B0, A1-A3, AE1-AE3 or B1-B3" >&2; exit 2;; esac
case "$run" in [1-9]) ;; *) echo "run must be a number from 1 to 9" >&2; exit 2;; esac
here="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$here/results"
# npx runs outside this repo, whose own package is also @jessewei/enja and would shadow the published bin.
cd "${TMPDIR:-/tmp}"
# exit code 1 only means must-findings exist; the JSON is still written.
# Playwright and axe are optional peers of enja; install pinned copies next to it.
npx --yes -p @jessewei/enja@$ENJA_VERSION -p playwright@1.65.2 -p @axe-core/playwright@4.14.1 enja check "$base" \
  --pages "$here/pages.txt" --ja-pattern "$ja" \
  --viewport 1280x800 --viewport 390x844 --a11y \
  --out "$here/results/$cond-$run.json" || [ $? -eq 1 ]
printf '%s\n' "$ENJA_VERSION" > "$here/results/$cond-$run.enja-version"
