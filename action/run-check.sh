#!/usr/bin/env bash
# Runs `enja check` for action.yml. All inputs arrive as environment variables (never interpolated into the script).
# Writes exit-code / report paths to $GITHUB_OUTPUT and always exits 0 so the report can be uploaded first;
# the action's final step re-raises the exit code.
set -u

enja="${ENJA_BIN:?ENJA_BIN is required}"
report_dir="${REPORT_DIR:-enja-report}"
mkdir -p "$report_dir"

args=("${INPUT_URL:?url is required}" --out "$report_dir/enja-report.json")
[ -n "${INPUT_JA_URL:-}" ] && args+=(--ja-url "$INPUT_JA_URL")
[ -n "${INPUT_LANG_PARAM:-}" ] && args+=(--lang-param "$INPUT_LANG_PARAM")
[ "${INPUT_SET_LANG:-false}" = "true" ] && args+=(--set-lang)
[ "${INPUT_A11Y:-false}" = "true" ] && args+=(--a11y)
[ "${INPUT_SCREENSHOTS:-true}" = "false" ] && args+=(--no-screenshots)
[ -n "${INPUT_PAGES:-}" ] && args+=(--pages "$INPUT_PAGES")
[ -n "${INPUT_JA_PATTERN:-}" ] && args+=(--ja-pattern "$INPUT_JA_PATTERN")
if [ -n "${INPUT_VIEWPORTS:-}" ]; then
  # comma- or newline-separated
  while IFS= read -r vp || [ -n "$vp" ]; do
    vp="$(printf '%s' "$vp" | tr -d '[:space:]')"
    [ -n "$vp" ] && args+=(--viewport "$vp")
  done < <(printf '%s' "$INPUT_VIEWPORTS" | tr ',' '\n')
fi
[ -n "${INPUT_MANIFEST:-}" ] && args+=(--manifest "$INPUT_MANIFEST")
if [ -n "${INPUT_RULE_PACKS:-}" ]; then
  # comma- or newline-separated
  while IFS= read -r pack || [ -n "$pack" ]; do
    pack="$(printf '%s' "$pack" | tr -d '[:space:]')"
    [ -n "$pack" ] && args+=(--rule-pack "$pack")
  done < <(printf '%s' "$INPUT_RULE_PACKS" | tr ',' '\n')
fi

"$enja" check "${args[@]}"
code=$?

{
  echo "exit-code=$code"
  echo "report-json=$report_dir/enja-report.json"
  echo "report-html=$report_dir/enja-report.html"
} >> "${GITHUB_OUTPUT:-/dev/null}"
exit 0
