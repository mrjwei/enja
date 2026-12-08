# Contributing to Design System Benchmarks

Thank you for helping keep this bilingual EN/JA design system knowledge base accurate, original, and agent-ready.

---

## 1. Core Principles & Guardrails

1. **English Canonical Core + Bilingual Surface:**
   - Base cards live at `benchmarks/<kebab-case-id>/BENCHMARK.md` with English frontmatter slugs matching `schemas/benchmark.schema.json`.
   - Every card **must** provide Japanese retrieval metadata (`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja` with 3–6 items).
   - Optional full Japanese card overrides live at `benchmarks/<id>/BENCHMARK.ja.md` and are automatically flagged as `has_ja_full: true` in `registry.json`.
2. **Original Writing Only (No Mirroring):**
   - Write original analytical commentary (300–450 words across the four required sections: *Why Benchmark This*, *Watch-Outs & Boundaries*, *Standout Patterns & Components*, *AI Agent Pairing Notes*).
   - Never copy third-party documentation verbatim or mirror upstream `DESIGN.md` files.
3. **Japanese Domain Terminology:**
   - When authoring or updating `cjk-ja` cards or Japanese playbooks, preserve native Japanese UX/typography terms inline (`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`).
4. **Never Hand-Edit Generated Files:**
   - `registry.json` -> regenerated via `npm run build:index`
   - `locales/en-ja-token-priors.json` & `data/measured-web-tokens.json` -> regenerated via `npm run extract:priors`
   - `data/external-resources.json` -> regenerated via `npm run import:master`
5. **No Raw Sources or Internal Columns:**
   - Never commit `sources/*.xlsx`, `sources/data.json`, or internal provenance tags not defined in `schemas/benchmark.schema.json` (`additionalProperties: false` enforces strict schema compliance).

---

## 2. Adding or Updating a Benchmark Card

> **The catalogue is frozen except for two cases.** `enja` is a layer-and-check tool, not a directory of design systems. New benchmark cards are accepted only if they add a `cjk-ja` system, or add measured tokens (CSS values from public docs or Storybooks) that feed `locales/en-ja-token-priors.json`. Cards that only add another Latin-script system will be declined.

1. Create `benchmarks/<id>/BENCHMARK.md` (where `<id>` matches the `id` field in YAML frontmatter).
2. Validate your frontmatter fields against [`schemas/benchmark.schema.json`](./schemas/benchmark.schema.json):
   - Required fields: `id`, `name`, `name_ja`, `organization`, `organization_ja`, `url`, `status`, `last_verified` (`YYYY-MM-DD`), `provenance`, `industry`, `sub_sector`, `ui_archetypes`, `layers_covered`, `scripts`, `a11y_bar`, `summary_en` (20–320 chars), `summary_ja` (10–200 chars), `keywords_ja` (3–6 items).
   - If introducing a new controlled enum slug (rare), update `schemas/benchmark.schema.json` and add its Japanese translation to [`locales/ja.json`](./locales/ja.json).
3. Verify the target `url` is reachable (or set `status` accurately to `figma-only`, `restricted`, or `archived` with a clear explanation in *Watch-Outs & Boundaries*).
4. Rebuild the index and run all checks before committing.

---

## 3. Required Local Verification Before Opening a PR

Run from the repository root:

```bash
npm run build:index
npm run ci
```

If you modified `web/` or added/edited cards or playbooks rendered in the gallery, also verify the static web export:

```bash
cd web
npm ci
npm run typecheck
npm run build
```

All checks in `.github/workflows/validate.yml` (`npm run ci` + `web/` typecheck & static export) must pass cleanly before merge.
