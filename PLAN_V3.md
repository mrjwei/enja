# Project Plan v3: the Japanese locale layer and checker for any design system

> **Active roadmap (v3).** v1 ([`PLAN.md`](./PLAN.md)) built the catalog, priors and gallery. v2 ([`PLAN_V2.md`](./PLAN_V2.md)) added guardrails, the exporter and templates. v3 comes from the 6 Dec 2026 audit (Google Drive: Design / Design System Benchmarks / "Design System Benchmarks: Usefulness Audit (Dec 2026)"). It moves the product from "a knowledge base plus a generic starter" to **"bring your own design system, get a calibrated Japanese (and EN↔JA) layer plus a rendered-page checker"**.

## Why v3 (summary of the audit)

- The catalog (92 cards) and the generic UX guardrails overlap with larger free projects: aidesign.guide (185 systems, AI-readiness tracked weekly), designsystems.one, VoltAgent/awesome-design-md, kzhrknt/awesome-design-md-jp (378 Japanese sites), pbakaus/impeccable (`npx impeccable detect`), and Google's `@google/design.md` (`lint`, `diff`, `export`).
- Nobody else has (a) **measured** EN↔JA typography shifts or (b) a **check of Japanese typography on rendered pages**. v3 builds the product around those two things.
- Problems in the current code, found by running `npm run export:starter` on the template manifest:
  1. The manifest has no brand input. Every export gets the same Tailwind slate + `blue-700` palette and Inter, so every project looks the same.
  2. The exporter calls its output a "Google Stitch 9-section DESIGN.md". It actually follows VoltAgent's 9-section prose layout. Google's spec keeps tokens in YAML front matter and has 10 sections in a fixed order (Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Motion & Micro-interaction, Voice & Content Strategy, Components, Do's and Don'ts). So Google's `lint`, `diff` and `export` cannot read our tokens.
  3. Shape tokens are split by locale (`radius.control.en` 8px vs `radius.control.ja` 4px). In a bilingual product, buttons would change shape when the user switches language. The research shows colour and radius barely separate the languages (AUC 0.70) while type does (0.88). Only tokens that depend on the script should vary.
  4. The locale is written into token names (`font.size.headingEn`, `font.lineHeight.ja.*`, `typography.ja.*`), not set as a mode. Components would have to branch on language, and the names can't map to Figma variable modes.
  5. `templates/stylelint-cjk-guardrails.json` bans negative `letter-spacing` and `italic` in every file except `*.en.css`. That flags correct English headings, and no real codebase uses that file naming. A stylesheet linter can't know which language an element renders in. Check computed styles in the browser instead.
  6. Using it takes too many steps. `npx skills add` copies the whole repo, and querying or exporting needs `npm install` plus `tsx` inside it. There is no `npx` CLI, and designers have no entry point except the gallery.
  7. The priors come from public marketing CSS (`scope: "public-web-css"`), but the target users build product UI. The web-app numbers in `computeCalibratedMetrics()` (`1.75` ratio, `28px` display, `4px` radius) are hard-coded, not measured. Nothing tests whether the harness makes AI output better.

## Non-negotiables (carried over from v2, still binding)

- Follow [`AGENTS.md`](./AGENTS.md). Clean-room only: never read, ingest or paraphrase proprietary books or paid kits. This includes the "Practical UI" and "Form Design Patterns" folders in the owner's Google Drive. Never copy third-party `DESIGN.md` prose.
- Keep the English canonical core and the bilingual surface. Every new enum slug goes into `locales/ja.json`.
- Never hand-edit generated artifacts. Keep the `scope` separation (`public-web-css` vs the new `app-ui`).
- Run `npm run ci` before every commit.

## Multi-session protocol

Same as v2: one phase per session. At the start, read `AGENTS.md`, this file (including earlier handoffs), `schemas/`, `locales/` and the scripts you will touch. At the end, tick the boxes, append a `## Phase N Handoff`, and commit with explicit file paths. Phases 1–4.5 are the core and must be done in order. Phases 5–8 can be reordered.

## Target architecture

```
core/                      # pure TS, isomorphic (Node + browser), no fs access
  model/                   # LocaleLayer types, token classification
  importers/               # dtcg.ts, tailwind-v4.ts, css-vars.ts, design-md.ts
  calibrate/               # en->ja and ja->en from priors (+ app-ui priors later)
  emitters/                # design-md-google.ts, css-lang.ts, dtcg-modes.ts, tailwind-v4.ts, figma-variables.ts
  check/                   # rules over a computed-style snapshot (no Playwright here)
cli/                       # `enja` binary: init | layer | check | explain (Node only)
scripts/                   # existing build/extract scripts, slimmed to call core/
data/ locales/ guardrails/ benchmarks/ playbooks/   # evidence library (unchanged role: inputs)
web/                       # gallery + new /try playground using core/ in the browser
evals/                     # with/without-harness evaluation
```

The CLI, npm package and GitHub repo are all named `enja` (decided 2026-12-08; `dsb` is taken on npm). **Still ask before running `npm publish` (Phase 5).**

---

## Phase 0: Reposition the docs and fix naming (small)

- [ ] Rewrite `README.md` and `README.ja.md` around the new promise: "Make your design system read right in Japanese, and keep it one system in both languages." Open with a before/after image from the gallery's specimen and a 3-command quickstart (placeholder commands until Phase 5). Move the catalog, guardrail and prior numbers into an "Evidence library" section lower down. Drop jargon from the top half (Tier 0–3, Cluster 8, AUC).
- [ ] Wherever the current exporter output is described, replace "Google Stitch 9-section DESIGN.md" with "9-section DESIGN.md (awesome-design-md layout)". That covers README, SKILL.md, AGENTS.md, the script header comments and the `test-schema.ts` assertion messages. Phase 3 adds the Google-spec emitter.
- [ ] Add a "When not to use this" section that points catalog and inspiration seekers to aidesign.guide and awesome-design-md-jp, and generic anti-slop checks to impeccable.
- [ ] Stop expanding the benchmark catalog. Add a note to `CONTRIBUTING.md` that new cards are accepted only if they add a `cjk-ja` system or measured tokens.
- **Accept:** `npm run ci` passes, and no doc says "Google Stitch 9-section" except a migration note.

## Phase 1: Locale-mode token model (core refactor)

Goal: one set of semantic token names, plus a `ja` (or `en`) **mode** that overrides only tokens that depend on the script.

- [ ] Create `core/model/token-classes.ts` and the data file `locales/script-dependence.json`, which classifies token paths:
  - `script-dependent`: font family, font weight set, heading/body line-height, letter-spacing, display size and type scale ratio, `font-feature-settings` (`palt`), `line-break`/`word-break`/`overflow-wrap`, text measure, emphasis style (italic vs bold or 「」).
  - `invariant`: colour, radius, spacing, elevation, motion, sizes (targets), component anatomy.
  - `review` (allowed to differ, but flagged): component min-widths and label truncation, where text expansion can change layout.
- [ ] Create `schemas/locale-layer.schema.json` (Draft 2020-12, `additionalProperties: false`), describing `{ base_locale, target_locale, surface_scope, sector, overrides: [{ path, base_value, target_value, class, evidence: { source: "priors"|"app-ui-priors"|"guardrail", key, n?, ci? } }] }`.
- [ ] Refactor `scripts/export-design-md.ts` into `core/calibrate/en-to-ja.ts`, which returns a `LocaleLayer`. Keep the current numbers for now. Remove the radius split: control radius stays whatever the base system says.
- [ ] Rename tokens: `font.size.headingEn/headingJa` becomes `font.size.heading` with a mode override, and `font.lineHeight.en.* / ja.*` and `typography.en.* / ja.*` collapse the same way. Write `docs/MIGRATION-v3.md` with an old→new path table.
- [ ] Add a **parity test** to `scripts/test-schema.ts`: for any generated layer, every override path must be `script-dependent` or `review`. An `invariant` override fails the test.
- [ ] Add `core/calibrate/ja-to-en.ts`, the reverse direction (the rules already exist in SKILL.md §3 "Reverse Adaptation").
- **Accept:** `npm run ci` passes. The parity test fails on a fixture that overrides `radius.control`. The template export no longer has `radius.control.ja`.

## Phase 2: Brand inputs and importers

Goal: start from the user's own system, not a stock palette.

- [ ] Extend `schemas/project-guardrails.schema.json`, and `normalizeProjectManifest()` in `scripts/build-index.ts`, with an optional `brand` object: `{ tokens_path?, tokens_format?: "dtcg"|"tailwind-v4"|"css-vars"|"design-md", colors?: { primary, ... }, fonts?: { latin: string[], ja: string[] } }`. Make `pinned_benchmarks` optional (`minItems: 0`). Update `templates/project-guardrails.yaml` with a commented `brand` example.
- [ ] Add importers in `core/importers/` that each return a normalized `TokenSet` (DTCG-shaped):
  - `dtcg.ts`: DTCG 2025.10 JSON, including `$extensions` and aliases. Also accept a Figma variables export, which is "DTCG-aligned" with one file per mode.
  - `tailwind-v4.ts`: parse the `@theme { --color-*: …; --font-*: …; --leading-*: …; --tracking-*: … }` block.
  - `css-vars.ts`: `:root { --*: … }`, with heuristic grouping by name (`color|font|leading|tracking|radius|space`).
  - `design-md.ts`: Google-spec YAML front matter (`colors`, `typography`, `rounded`, `spacing`, …).
- [ ] If no brand is given, fall back to the current neutral palette and print a visible warning: "No brand tokens supplied; using neutral placeholder palette."
- [ ] If `brand.fonts.ja` is missing, propose a JA fallback stack (keep the existing stack in `export-design-md.ts`) and record it as a `script-dependent` override with a `guardrail` evidence key.
- [ ] Check contrast on imported colours (re-use the WCAG ratio logic from the guardrail cards; write a small pure function, no new dependency) and report failures as warnings. Never change a brand colour.
- [ ] Fixtures: `tests/fixtures/brands/{dtcg,tailwind-v4,css-vars,design-md}/` with one small synthetic brand each, original values only.
- **Accept:** each fixture imports to the same normalized `TokenSet` shape (snapshot tests), and the export from a brand fixture contains that brand's primary colour and none of the stock blue.

## Phase 3: Emitters (meet users where their tokens live)

- [ ] `core/emitters/design-md-google.ts`: Google-spec DESIGN.md with YAML front matter and the canonical section order. Before coding, read the current spec and rules from the `google-labs-code/design.md` README (or `npx @google/design.md spec --rules` if available). Then decide where the JA layer goes:
  - If unknown top-level keys pass `lint`, add an `x-locales: { ja: { typography: … } }` block.
  - Otherwise, write the JA overrides into the Typography section prose and a fenced `css` block, and emit them as a separate `DESIGN.ja.md`.
  - Record the decision in the handoff. Add a CI step that runs `npx @google/design.md lint` on the output (pin the version).
- [ ] Keep the existing 9-section emitter behind `--format design-md-legacy` for awesome-design-md users.
- [ ] `core/emitters/css-lang.ts`: `tokens.css` with `:root` (base) plus a `:lang(ja) { … }` block that overrides **only** custom properties from the layer, plus the kinsoku/emphasis/`palt` utility rules that already exist in the exporter.
- [ ] `core/emitters/tailwind-v4.ts`: an `@theme` block plus a `:lang(ja)` override block.
- [ ] `core/emitters/dtcg-modes.ts`: `tokens.base.json` and `tokens.ja.json` with the same paths and different values, so they import into Figma as two modes of one collection.
- [ ] `core/emitters/figma-variables.ts`: Figma can't take unitless line-heights in variables. For each type size and locale, emit **pixel** line-heights (`round(size * lh)`), plus a short `FIGMA.md` explaining how to import them and use the EN/JA modes.
- **Accept:** golden-file tests for every emitter on the Phase 2 fixtures. The Google-spec output passes the pinned `@google/design.md lint` in CI with no errors. A diff of the base and `ja` DTCG files shows only `script-dependent` paths.

## Phase 4: Rendered-page checker (the strongest differentiator)

Goal: `enja check <url>` finds Japanese typography problems and EN/JA drift on real pages.

- [ ] `core/check/snapshot.ts` defines a `StyleSnapshot` type: for each visible text-bearing element, record its `lang` (closest `[lang]`), role (heading/body/control/table cell), font-size, line-height, letter-spacing, font-family (resolved first-available, if obtainable), font-weight, font-style, font-feature-settings, line-break, word-break, overflow-wrap, inline-size in `ch`/`em`, and a bounding box.
- [ ] `core/check/rules/*.ts`: pure functions over a snapshot. Each rule id maps to an existing guardrail id:
  - `ja-heading-negative-tracking` (`cjk-heading-leading-and-zero-negative-tracking`)
  - `ja-heading-leading-too-tight` (below 1.3 for `ja` headings; the threshold comes from priors)
  - `ja-body-leading-too-tight` (below 1.6 for prose, not tables)
  - `ja-faux-italic` (`cjk-two-weight-ceiling-and-no-faux-italic`)
  - `ja-break-all` and `ja-missing-strict-line-break` (`cjk-kinsoku-line-breaking-and-scoped-palt`)
  - `ja-palt-on-prose`
  - `ja-too-many-weights` (more than 2 distinct weights on `ja` text)
  - `ja-latin-only-font-stack` (no JA family in the resolved stack)
  - `ja-measure-too-long` (more than about 45 full-width characters per line)
  - `tabular-nums-missing` (only for numeric table cells)
  - `locale-parity-drift`: with two snapshots (EN and JA), compare non-type computed values (colour, radius, padding) of matched components (match by `data-testid`, role and DOM path). Differences are errors when the property is `invariant`.
  - `text-expansion-overflow`: an element whose scrollWidth is larger than its clientWidth in one locale but not the other.
- [ ] `cli/check.ts` (Playwright, Chromium): `enja check <url> [--ja-url <url> | --lang-param lang | --set-lang]`. It loads the page in both locales, collects snapshots via `page.evaluate`, runs the rules, and writes `enja-report.json` plus `enja-report.html` (paired screenshots and a table of findings with guardrail links in EN/JA). Exit 1 on any `must` violation.
- [ ] Fixtures: `tests/fixtures/pages/good.html` and `bad.html` (bilingual, each rule triggered at least once in `bad`). Test the rules on stored JSON snapshots, so CI doesn't need a browser for unit tests. Add one Playwright smoke job in CI.
- [ ] Trim `templates/stylelint-cjk-guardrails.json` to the checks a stylesheet can make reliably: `color-no-hex` outside token files and `word-break: break-all`. Delete the global negative-tracking and italic bans, and point to `enja check` in the README.
- [ ] Keep `templates/playwright-a11y.spec.ts` as an optional add-on, and have `enja check --a11y` run axe-core rules in the same browser session.
- **Accept:** `bad.html` produces every rule id and `good.html` produces none. The report renders. CI runs the smoke job in under 3 minutes.

## Phase 4.5: Rule packs and a compliance report (principles, local and domain rules)

Goal: from one manifest, check both locales against the 26 guardrails plus Japanese and domain rules, and report pass / fail / waived / needs-review for each rule. Today, 16 of the 26 guardrails have an automated tool (5 Playwright, 5 Stylelint, 4 axe-core, 2 grep) and 10 are `manual`. Domain rules exist only as prose in `playbooks/`.

- [ ] Add `schemas/rule-pack.schema.json`. A pack is a list of rules: `{ id, title, title_ja, severity, locales: ["en"|"ja"|"both"], surface_scope, guardrail_id?, check: { kind: "snapshot"|"axe"|"interaction"|"dom"|"text"|"manual", params }, sources[] }`.
- [ ] Add a `rule_packs` list to the manifest schema (built-in ids or local paths), e.g. `[core, ja-forms, ja-microcopy, fintech, ./rules/acme.yaml]`. Add a translation to `locales/ja.json` for every new slug.
- [ ] Built-in packs, all clean-room (written from the existing guardrail cards and playbooks, WCAG 2.2, JLREQ and Digital Agency materials with attribution):
  - `core`: maps the 26 guardrails to their check kinds. The 10 `manual` ones go into the report as a review checklist and are never shown as passed.
  - `ja-forms`: (DOM) a name field in a `ja` form has a paired furigana field; (DOM) a postal-code field has `autocomplete="postal-code"` and a 7-digit pattern that accepts both full-width and half-width digits; (interaction) pressing Enter during IME composition does not submit (dispatch `compositionstart`, then Enter, and assert no submit or navigation); (DOM) date-of-birth fields state 和暦/西暦 or offer both; (interaction) phone and bank fields normalise full-width input.
  - `ja-microcopy`: (text) です・ます consistency, plus 表記ゆれ against a project glossary. Before writing custom rules, check whether textlint and its Japanese presets cover this, and prefer integrating them as an optional peer dependency.
  - Domain packs taken from `playbooks/` (`fintech`, `healthcare`, `public-sector`, `data-saas`): only rules a machine can check, e.g. tabular numerals and correct yen formatting on amounts, negative values never shown by colour alone, and required-field marking. Each rule points back to the playbook section it comes from.
- [ ] Team-local packs: `./rules/*.yaml` use the same schema, so a company can add its own glossary, banned words or component rules without forking.
- [ ] `enja check` runs every selected rule for each locale. Snapshot rules come from Phase 4. Axe and interaction rules run in the same Playwright session. Text rules run on text extracted per `lang`.
- [ ] The report becomes a **compliance report**: a matrix of rule × locale with pass / fail / waived (from `exceptions[]`, with owner and expiry) / needs-review (manual rules). The EN↔JA parity results from Phase 4 go in their own section. Output is JSON plus HTML, with an exit code driven by `must` failures.
- [ ] Layer-side enforcement: when `enja layer` generates the `ja` mode, it re-checks the output against the `must` rules that apply to tokens (e.g. JA heading leading, a JA font stack being present, contrast of brand pairs). It fixes script-dependent tokens automatically and only **warns** about brand colours, never changing them.
- [ ] Optional, advisory only: an LLM-judge mode for `visual-review` rules (hierarchy, single primary action, nested cards) that judges paired screenshots. Report its agreement with human labels from the Phase 7 eval set. It can never block CI.
- **Accept:** fixtures `tests/fixtures/pages/ja-form-bad.html` and `ja-form-good.html` trigger and clear every `ja-forms` rule. A local pack in `tests/fixtures/rules/` loads and runs. Manual rules show as needs-review, never as passed.

## Phase 5: Package as a CLI and a GitHub Action

- [ ] Build `core/` and `cli/` to plain JS with `tsup` so that `npx` needs no `tsx`. Bundle `locales/*.json`, `guardrails.json` and the needed slices of `registry.json` into the package.
- [ ] Commands:
  - `enja init`: detects the stack (finds `@theme`, `tokens*.json`, `DESIGN.md`, CSS vars), asks three questions (locales, surface, sector), and writes `project-guardrails.yaml` plus the layer files.
  - `enja layer`: re-runs the export from the manifest.
  - `enja check <url>`
  - `enja explain <token-path|rule-id>`: prints the evidence in plain EN/JA (median, range, n, guardrail link).
- [ ] `action.yml` (composite): run `enja check` against a preview URL and upload the HTML report as an artifact.
- [ ] Rewrite `SKILL.md` as a short task skill (≤ 80 lines): when to use it, then (1) `enja init` or `enja layer` at kickoff, (2) generate the UI using the emitted tokens, (3) `enja check` after every generation, fixing `must` findings before showing work, (4) `enja explain` when a choice is challenged. Move the tier protocol to `docs/agent-reference.md`.
- [ ] **Ask the owner for confirmation before `npm publish`.** Prepare everything up to `npm pack`.
- **Accept:** in a clean temp dir, `npx ./enja-*.tgz init` and `check` work against `tests/fixtures/pages/bad.html` served locally.

## Phase 6: Designer entry point (`/try` in the gallery)

- [ ] Add `web/src/app/try/page.tsx`: paste or upload tokens (DTCG, Tailwind `@theme`, CSS vars, DESIGN.md), pick surface and sector, then see a live EN/JA specimen (headings, body, a form, a table, buttons) in the user's fonts. Toggle Before/After for the JA layer, and see a list of every override with a one-line reason and its evidence.
- [ ] A download button that zips `tokens.css`, `tokens.base.json`, `tokens.ja.json`, Figma variables, `DESIGN.md` and `FIGMA.md`.
- [ ] Everything runs client-side through `core/`, with no server. Keep the static export working.
- [ ] Dogfood: run `enja check` against `web/out/try/index.html` in CI.
- **Accept:** the static build passes, a sample DTCG file round-trips to a download, and `enja check` on the page is clean.

## Phase 7: Evaluation (prove it helps, or stop)

- [ ] Create `evals/prompts/` with 10 product-UI prompts (settings page, sign-up form with ふりがな and postal code, data table, pricing, dashboard, empty and error states, …), each in EN and JA.
- [ ] Create `evals/run.ts`, which scores a folder of generated HTML with `enja check` and outputs per-rule counts. Generation itself can be manual, or use an API key from env if one is present. Never commit keys.
- [ ] Run the same prompts twice, without and with the skill and layer, and write `evals/RESULTS.md` with violation counts and a blind-rating sheet template for 2+ Japanese designers.
- **Accept:** RESULTS.md exists with both conditions. If there is no measurable improvement, write that down plainly and tell the owner before doing Phase 8.

## Phase 8: App-UI calibration data (close the marketing-CSS gap)

- [ ] Extend `scripts/extract-en-ja-priors.ts` with `--scope app-ui`. Inputs are computed-style snapshots (Phase 4 format) collected from public open-source component docs and Storybooks of `cjk-ja` and `latin` systems already in the registry. Use only measured CSS values; copy no prose.
- [ ] Write `locales/en-ja-app-ui-priors.json` with the same shape as the current priors and `scope: "app-ui"`.
- [ ] Replace the hard-coded web-app constants in `core/calibrate/en-to-ja.ts` with app-ui priors, falling back to current constants when n is too small, and record the evidence source on each override.
- [ ] Update the gallery's `TokenCalibrationPanel.tsx` to show both scopes.
- **Accept:** `npm run extract:priors -- --scope app-ui` is deterministic, CI checks for drift, and every web-app override cites `app-ui-priors` or states its fallback.

---

## Handoffs

(Append `### Phase N Handoff (YYYY-MM-DD)` blocks below, following the v2 format.)
