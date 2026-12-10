# P4 stack: open decisions from the review fixes

Written 2026-12-07, after the code-review fixes were applied to the P4 stack (PRs #76–#84) and force-pushed.
Nothing below blocks the stack as it stands: CI, `test:check` and `test:cli-check` pass on `p4-9`, `p4-11` and `p4-12`.
Each decision is a possible follow-up commit.

## Context: what changed

| Branch | Commit(s) | Fix |
|---|---|---|
| `p4-4-rules-b` | `0264a72`, `e884189` | `line-height: normal` is measured with a hidden probe; new `ja-negative-tracking` rule for body, control and table text; `"palt" 0` / `"tnum" 0` count as off; JA font-family regex anchored to known names |
| `p4-5-paired-rules` | `452d65c` | Own `data-testid` only; role taken from the closest heading, control or cell; unique, escaped full-path selectors; pairs with the same key matched in document order |
| `p4-5-paired-rules` | `9684397` | `locale-parity-drift` uses `parityTolerance` (5% relative, 0.5px floor, or equal after dividing by font-size); colours still compared exactly |
| `p4-6-page-fixtures` | `7736d4b` | `bad.html` gets negative tracking on JA prose; page snapshots recaptured with the new collector |
| `p4-8-html-report` | `869588e` tip | Single-locale mode loads the page once (`take("auto", url)`); `p4-11-axe` was rebased to run axe on that single load |
| `p4-9-ci-smoke` | `d4b120e` tip | Job timeout 15 min; the two test steps each have 5 min |

---

## Decision 1: how selectors are used to pair EN and JA elements

> **Settled in P7-10 (#157): option B.** `pairElements` now keys unlabelled elements on `role` plus the last four segments of the selector path, and pairs elements that share a key by document order. The snapshot keeps the full unique selector for reports; no schema change was needed. An extra wrapper `div` in one template no longer breaks pairing. Option C (a warning for unpaired elements) is not done and can follow. Record kept here so the open decision is closed; the text below is the original analysis.

**Where:** `core/check/collect.ts` (`selectorOf`), `core/check/rules/index.ts` (`pairElements`, `keyOf`).

**What happens now:** An element without its own `data-testid` is paired on `role + selector`. The selector is now a full path from `body`, for example `body > main > table > tbody > tr:nth-of-type(2) > td:nth-of-type(2)`. It stops early only at an id that is unique on the page. Before the fix it stopped after 4 levels.

**Problem:** In `--ja-url` mode the EN and JA pages are two different URLs and may differ slightly in structure. If the JA template adds one wrapper `div`, or the header has one more item, every selector below that point differs. Those elements then never pair. The paired rules (`locale-parity-drift`, `text-expansion-overflow`) skip them silently, so real drift is not reported, and nothing tells you it was skipped.
`--lang-param` and the forced-`lang` mode load the same page twice, so they are not affected.

The full path was added to stop header and footer links from colliding. Pairing in document order already fixes that collision on its own: the 1st EN element with a key pairs with the 1st JA element with that key.

**Options:**
- **A. Keep the full path (current).** Pairing is exact when the structures match and misses pairs when they don't. You add `data-testid` to the components you care about for `--ja-url`.
- **B. Two selectors (recommended).** Keep the full unique selector in the snapshot for the report, so readers can locate the element. Add a second, shorter pairing key, for example the last 3–4 path segments, used by `keyOf`, plus document order. Robust to wrapper differences; collisions stay ordered.
  - Cost: a new snapshot field, or computing the key from the selector in `keyOf`, which needs no schema change. One test, recapture page snapshots.
- **C. B, plus a warning.** Also count unpaired elements and add a `note`-severity finding when, for example, more than 20% of JA elements found no EN partner. That makes silent gaps visible.

**Recommendation:** B, or C if `--ja-url` is a main use case.

---

## Decision 2: which guardrail `ja-negative-tracking` reports against

**Where:** `core/check/rules/ja-typography-a.ts` (`jaNegativeTracking`).

**What happens now:** The new rule flags negative `letter-spacing` on JA body, control and table text. No guardrail card covers body-text tracking, so it uses `cjk-heading-leading-and-zero-negative-tracking`. Reports and the HTML report therefore show the heading guardrail's title and summary for body-text findings, which is slightly misleading.

**Options:**
- **A. Keep it (current).** Nothing to do; only the wording mismatches.
- **B. Add a guardrail card (recommended).** For example `guardrails/<category>/cjk-zero-negative-tracking-body.md`, written as a clean-room card per AGENTS.md §3, with `title_ja`, `summary_ja` and `keywords_ja` and native terms such as 字間 / トラッキング. Then:
  - point the rule at it;
  - run `npm run build:index`;
  - check that any new enum slugs are in `locales/ja.json`;
  - run `npm run ci`.
- **C. Broaden the existing card.** Rewrite `cjk-heading-leading-and-zero-negative-tracking` so it covers all JA text, then rebuild the index. Less work, but it mixes two concerns in one card.

**Recommendation:** B. It keeps cards atomic, as the guardrail system intends.

---

## Decision 3: the Japanese font-family allowlist

**Where:** `core/check/rules/ja-typography-b.ts` (`JA_FAMILY`), used by `ja-latin-only-font-stack`.

**What happens now:** Each family in the resolved stack is checked against a list of known JA family names, anchored at the start of the name. `Century Gothic` and `Gothic A1` no longer count as Japanese. The trade-off is that any JA font not on the list is now flagged as "Latin-only".

**Fonts the list misses** (spotted on review, not exhaustive):
- `UD Digi Kyokasho` / `UD デジタル 教科書体` (ships with Windows; common in education and public-sector sites)
- `Toppan Bunkyu` / `筑紫` (Tsukushi) families (macOS)
- `Noto Sans Mono CJK JP`
- Commercial and web-font names such as Morisawa / TypeSquare (`A1ゴシック`, `新ゴ`, `UD新ゴ`), FONTPLUS and Adobe Fonts aliases (`a-otf-...`, `fot-...`)
- Self-hosted fonts given custom names (`"BrandSans JP"`, `"MyFont"`)

**Also note:** `^noto (sans|serif) cjk` also matches `Noto Sans CJK KR/SC/TC`. Those fonts contain Japanese glyphs but use other regional glyph forms by default. That is arguably fine; a stricter check would require `JP`.

**Options:**
- **A. Keep the list and extend it** with the names above. Simple, but custom web-font names will still be flagged.
- **B. Allowlist plus a project override (recommended).** Read extra JA family names from `project-guardrails.yaml`, for example `ja_font_families: [...]`, and merge them into the regex. A schema change in `schemas/project-guardrails.schema.json` is needed.
- **C. Detect from the rendered page instead of names.** In the collector, check whether the first family in the stack can render a kana glyph, for example with `document.fonts.check('16px "X"', 'あ')`. More accurate, but more code, and it depends on font loading.
- **D. Lower the severity** of `ja-latin-only-font-stack` to `should`, so a false positive can't make the CLI exit 1.

**Recommendation:** A now (cheap), and B when the manifest schema next changes. Consider D if false positives show up on real sites first.

---

## Not decisions, just things to know
- **Normal line-height depends on the machine.** The measured `normal` line-height depends on the fonts installed. The test only asserts a ratio between 0.8 and 2 and that the body rule fires. It measured 1.5 locally. On CI Linux with Noto CJK it should be about 1.45, still below the 1.6 floor.
- **Parity tolerance applies to border-radius too.** The font-size normalisation in `locale-parity-drift` also covers `borderRadiusPx`, so a radius that scales with font-size between locales is not flagged.
- **Old snapshots won't pair.** Snapshots saved by the old collector (inherited testids, 4-level selectors) don't pair cleanly with new ones. The page fixtures in `tests/fixtures/snapshots/pages/` were recaptured, so nothing in the repo is affected.
