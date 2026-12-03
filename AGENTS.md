# Repository Contribution & Agent Rules (`AGENTS.md`)

This repository is an open-source, Git-backed knowledge base of design system benchmarks serving both human designers (EN/JA) and AI coding/design agents.

## 1. Language Architecture (English Canonical Core + Bilingual Surface)
- **Canonical Core (English):** All YAML frontmatter keys, controlled enum slugs, JSON Schema (`schemas/benchmark.schema.json`), build/validation scripts (`scripts/*.ts`), `AGENTS.md`, and base `benchmarks/<id>/BENCHMARK.md` files use English as the single source of truth.
- **Bilingual Metadata & Retrieval Layer:** Every `BENCHMARK.md` card MUST include Japanese retrieval fields (`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`), and every controlled enum slug MUST exist in `locales/ja.json`.
- **Native Japanese Domain Terms:** Preserve native Japanese UX and typography terms inline alongside English in relevant cards and playbooks (`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`).
- **Opt-In Full Translations:** Optional `benchmarks/<id>/BENCHMARK.ja.md` overrides are supported and flagged automatically as `has_ja_full: true` in `registry.json`.

## 2. Empirical EN↔JA Priors Discipline
- `locales/en-ja-token-priors.json` is the single distilled source of empirical EN vs. JA CSS token shifts. Never hand-edit it; regenerate via `npm run extract:priors`.
- **Excluded Noise:** Never re-introduce `mood` frequencies (e.g., `m_whitespace`), `trans` nearest-neighbor pairings, or raw `points` arrays into tracked repository files.
- **Scope Separation:** `measured_web_tokens` (from `data/measured-web-tokens.json`) always carries `scope: "public-web-css"` and reflects public marketing/web CSS snapshots—never conflate those measurements with authenticated product-app UX patterns.

## 3. IP, Provenance & Anti-Mirroring Guardrails
- **Original Writing Only:** Write original English and natural Japanese summaries and analysis. Do not copy third-party documentation verbatim or mirror upstream `DESIGN.md` files.
- **Never Commit Raw Sources:** `sources/*.xlsx` and `sources/data.json` are gitignored and must never be committed.
- **No Internal Columns:** Never expose the internal `Source` column (`Colleague XLSX` / `Curated Addition`) in `BENCHMARK.md`, `registry.json`, or `web/`. `schemas/benchmark.schema.json` enforces `additionalProperties: false`.

## 4. Script-Generated Artifacts & Pre-Commit Verification
Never edit generated artifacts by hand:
- `locales/en-ja-token-priors.json` & `data/measured-web-tokens.json` -> `npm run extract:priors`
- `data/external-resources.json` -> `npm run import:master`
- `registry.json` -> `npm run build:index`

Before every commit or PR, run:
```bash
npm run ci
```
This runs TypeScript typechecking (`npm run typecheck`), schema + locale + fixture tests (`npm run test:schema`), and deterministic index drift verification (`npm run validate:index`).
