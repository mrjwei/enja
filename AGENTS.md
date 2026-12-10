# Repository Contribution & Agent Rules (`AGENTS.md`)

This repository is an open-source, Git-backed knowledge base of design system benchmarks and executable EN↔JA guardrails serving both human designers (EN/JA) and AI coding/design agents.

## 1. Language Architecture (English Canonical Core + Bilingual Surface)
- **Canonical Core (English):** All YAML frontmatter keys, controlled enum slugs, JSON Schemas (`schemas/benchmark.schema.json`, `schemas/guardrail.schema.json`, `schemas/project-guardrails.schema.json`), build/validation/export scripts (`scripts/*.ts`), `AGENTS.md`, base `benchmarks/<id>/BENCHMARK.md` files, and `guardrails/<category>/<id>.md` cards use English as the single source of truth.
- **Bilingual Metadata & Retrieval Layer:** Every `BENCHMARK.md` card MUST include Japanese retrieval fields (`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`), every guardrail card MUST include `title_ja`, `summary_ja`, and `keywords_ja`, and 100% of controlled enum slugs (99 total across benchmarks, guardrails, `ai_readiness`, sectors, and manifest `tokens_format`, `brand.roles` and `locales.routes.kind`) MUST exist in `locales/ja.json`.
- **Native Japanese Domain Terms:** Preserve native Japanese UX and typography terms inline alongside English in relevant cards, guardrails, and playbooks (`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`).
- **Opt-In Full Translations:** Optional `benchmarks/<id>/BENCHMARK.ja.md` overrides are supported and flagged automatically as `has_ja_full: true` in `registry.json`.

## 2. Empirical EN↔JA Priors Discipline
- `locales/en-ja-token-priors.json` is the single distilled source of empirical EN vs. JA CSS token shifts. Never hand-edit it; regenerate via `npm run extract:priors`.
- **Excluded Noise:** Never re-introduce `mood` frequencies (e.g., `m_whitespace`), `trans` nearest-neighbor pairings, or raw `points` arrays into tracked repository files.
- **Scope Separation:** `measured_web_tokens` (from `data/measured-web-tokens.json`) always carries `scope: "public-web-css"` and reflects public marketing/web CSS snapshots—never conflate those measurements with authenticated product-app UX patterns.

## 3. Clean-Room IP, Provenance & Anti-Mirroring Guardrails
- **Original Writing Only:** Write 100% original English and natural Japanese summaries, analysis, and atomic guardrail rules strictly from open standards (W3C WCAG 2.2 / ISO/IEC 40500:2025, ISO 9241-110:2020, W3C DTCG 2025.10, WAI-ARIA APG, W3C JLREQ/`jlreq-d`), Digital Agency of Japan materials (PDL 1.0, attributed accurately without implying endorsement), `locales/en-ja-token-priors.json`, and bibliographic HCI citations. Never copy or paraphrase proprietary commercial books or paid UI kits, and never mirror upstream `DESIGN.md` files.
- **Never Commit Raw Sources:** `sources/*.xlsx` and `sources/data.json` are gitignored and must never be committed.
- **No Internal Columns:** Never expose internal columns (`Colleague XLSX` / `Curated Addition` / `Source`) in `BENCHMARK.md`, `guardrails/`, `registry.json`, `guardrails.json`, starter exports, or `web/`. Schemas enforce `additionalProperties: false`.
- **Split Licensing:** Code, schemas (`schemas/`), scripts (`scripts/`), starter harness templates (`templates/`), generated starter outputs (`DESIGN.md`, `tokens.dtcg.json`), and `web/` are MIT-licensed ([`LICENSE`](./LICENSE)); editorial cards, playbooks, priors, dictionaries, and compiled indices are CC BY 4.0 ([`LICENSE-DATA`](./LICENSE-DATA)).

## 4. Script-Generated Artifacts, Executable Harness & Verification
Never edit generated artifacts by hand:
- `locales/en-ja-token-priors.json` & `data/measured-web-tokens.json` -> `npm run extract:priors`
- `data/external-resources.json` -> `npm run import:master`
- `registry.json` & `guardrails.json` -> `npm run build:index`

Executable harness & template files:
- `guardrails/<category>/<id>.md`: Atomic clean-room guardrail cards indexed into `guardrails.json` and filtered via `npm run query:guardrails`.
- `templates/`: Drop-in `project-guardrails.yaml` manifest starter, `stylelint-cjk-guardrails.json` (only `color-no-hex` outside token files and `word-break: break-all`; locale-aware typography checks live in `enja check`, `cli/check.ts`), and `playwright-a11y.spec.ts` (`@axe-core/playwright`, optional add-on to `enja check --a11y`).
- `npm run export:starter -- --out <dir>`: Deterministically exports 9-section `DESIGN.md` (awesome-design-md layout) and W3C DTCG 2025.10 `tokens.dtcg.json` from a validated manifest.

Before every commit or PR, run:
```bash
npm run ci
```
This runs TypeScript typechecking (`npm run typecheck`), schema + locale + fixture + exporter tests (`npm run test:schema`), and deterministic `registry.json` / `guardrails.json` index drift verification (`npm run validate:index`).
