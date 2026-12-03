**English** | [日本語](./README.ja.md)

# Design System Benchmarks

An open-source, Git-backed knowledge base of **92 vetted global and Japanese design system benchmarks**, **5 domain & localization playbooks**, **6 ecosystem directories**, and an **empirically calibrated EN↔JA CSS token adaptation layer**—serving both human designers (Obsidian-compatible Markdown + static web gallery) and AI coding/design agents (`SKILL.md` progressive disclosure).

---

## Snapshot at a Glance

- **92 Design System Benchmarks** (`72` `active`, `5` `figma-only`, `4` `restricted`, `11` `archived`; last verified `2026-12-03`)
- **24 Japanese / Bilingual (`cjk-ja`) Systems** including Digital Agency (`digital-agency-jp`), SmartHR (`smarthr-design-system`), freee (`freee-vibes`), Ubie (`ubie-vitals`), PayPay (`paypay-style-guide`), CyberAgent (`cyberagent-spindle`), LINE, and GMO Pepabo
- **Empirically Calibrated EN↔JA Token Priors** ([`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)) distilled from **758 matched public-web CSS snapshots** (`379` EN + `379` JA; `0.881` typography ROC-AUC, `0.904` combined ROC-AUC) and attached to **35 verified registry overlaps** (`measured_web_tokens`, `scope: "public-web-css"`)
- **5 Synthesized Playbooks** ([`playbooks/`](./playbooks/)) with ready-to-copy EN & JA AI kickoff prompts
- **6 External Ecosystem Directories** ([`data/external-resources.json`](./data/external-resources.json)) covering `DESIGN.md` token presets and component block catalogs
- **Bilingual Static Gallery** (`web/`) with EN/日本語 toggle, cross-lingual search, 6-axis facet filtering, live EN↔JA sector calibration specimen, and static export (`web/out/`)

---

## Architecture: English Canonical Core + Bilingual Surface

1. **English Canonical Core:** All YAML frontmatter keys, controlled taxonomy slugs (`schemas/benchmark.schema.json`), CI scripts (`scripts/*.ts`), and base `benchmarks/<id>/BENCHMARK.md` cards use English as the single source of truth.
2. **Bilingual Retrieval & UI Surface:** Every card includes Japanese retrieval fields (`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`). [`locales/ja.json`](./locales/ja.json) provides 100% Japanese dictionary coverage for all 52 controlled schema slugs and empirical sectors. Optional full Japanese overrides (`benchmarks/<id>/BENCHMARK.ja.md`) are automatically flagged as `has_ja_full: true` in [`registry.json`](./registry.json).
3. **4-Tier Progressive Disclosure for AI Agents ([`SKILL.md`](./SKILL.md)):**
   - **Tier 0:** [`SKILL.md`](./SKILL.md) (classification, EN↔JA protocol, 5-step kickoff workflow)
   - **Tier 1:** [`registry.json`](./registry.json) + [`locales/ja.json`](./locales/ja.json) + [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)
   - **Tier 2:** Relevant domain playbook(s) in [`playbooks/`](./playbooks/)
   - **Tier 3:** Top 2–5 shortlisted `benchmarks/<id>/BENCHMARK.md` cards + [`data/external-resources.json`](./data/external-resources.json)

---

## Quick Start

### For AI Coding & Design Agents

Point your agent to [`SKILL.md`](./SKILL.md) and filter [`registry.json`](./registry.json) programmatically instead of loading all 92 cards into context:

```bash
node -e '
const r = require("./registry.json");
const hits = r.benchmarks.filter(b =>
  b.status === "active" &&
  b.industry.includes("fintech-banking") &&
  b.scripts.includes("cjk-ja")
);
console.log(hits.map(b => ({ id: b.id, name: b.name, name_ja: b.name_ja })));
'
```

### For Human Designers (Obsidian & Local Static Gallery)

- **Obsidian Vault:** Open the repository folder in Obsidian to browse `benchmarks/*/BENCHMARK.md` and `playbooks/*.md` directly via YAML frontmatter properties.
- **Static Web Gallery (`web/`):**

```bash
cd web
npm install
npm run dev       # Local dev server
npm run build     # Static export to web/out/
```

---

## EN↔JA Empirical Token Calibration Highlights (`scope: "public-web-css"`)

Porting Western/Latin tokens directly into Japanese UI degrades legibility because multi-stroke kanji lack Latin ascenders/descenders and word spaces. Key Tier-1 invariant shifts from [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json):

| Token Parameter | EN Baseline | JA Calibrated Target | Same-Pipeline (`EN → JA`) | Adaptation Rule |
| :--- | :--- | :--- | :--- | :--- |
| Heading `line-height` | `1.20` | **`1.40`** (`1.35–1.50`) | `1.20 → 1.40` | Prevent vertical kanji collisions |
| Heading `letter-spacing` | `44.2%` negative | **`0em` or `+0.02–0.05em`** | Pos `0% → 40%` | Strip negative heading tracking on `:lang(ja)` |
| Display/Body `scale_ratio` | `3.0x–4.0x` | **`2.0x–2.5x`** (`1.43–2.0x` in-app) | `2.75x → 2.00x` | Compress hero jump (`32px–38px` max web display) |
| Body `line-height` | `1.50` | **`1.60–1.80`** (`1.50` dense tables) | `≥1.6`: `18% → 37.3%` | Give kanji prose breathing room |
| CJK Font Weights | `3+` weights | **`2` weights (`400` + `700`)** | — | Avoid faux bold/italic; pair subsetted/system gothic |
| Button Radius | `8px` median | **`4px` median** (Cluster 1 functional) | `8px → 4px` | Avoid Cluster 8 marketing pills (`38px+`) in consoles |

> **Scope Guardrail (`scope: "public-web-css"`):** Empirical CSS measurements reflect public marketing and documentation snapshots—never conflate public-web hero scales with authenticated B2B console UX patterns. See [`playbooks/cjk-jp-localization.md`](./playbooks/cjk-jp-localization.md) for sector overrides (`tech`, `finance`, `health`, `retail`, `media`, `industry`, `food`, `culture`, `creative`), Cluster 1 vs. Cluster 8 diagnostics, and Japanese form/IME/microcopy rules (`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`).

---

## Validation & Build Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run ci` | Run TypeScript check (`typecheck`), Ajv Draft 2020-12 schema + locale + priors tests (`test:schema`), and deterministic `registry.json` drift check (`validate:index`) |
| `npm run build:index` | Recompile `registry.json` from `benchmarks/*/BENCHMARK.md`, `data/external-resources.json`, and `data/measured-web-tokens.json` |
| `npm run check:links` | Check HTTP reachability of all 92 benchmark URLs and 6 external resources |
| `cd web && npm run typecheck && npm run build` | Typecheck and build the static Next.js gallery to `web/out/` |

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) before submitting PRs—never hand-edit generated artifacts (`registry.json`, `locales/en-ja-token-priors.json`, `data/measured-web-tokens.json`, `data/external-resources.json`).

---

## Attribution

<!-- TODO: Replace with contributor attribution prior to public release -->
Initial benchmark seed list and foundational curation were bootstrapped from an internal design-system reference registry before bilingual enrichment, empirical EN↔JA CSS calibration, and link verification.

---

## Licensing & Disclaimers

- **Dual License:** Code, scripts, JSON Schema, and the `web/` gallery are licensed under the [**MIT License**](./LICENSE). Original written benchmark analyses, playbooks, and documentation are licensed under [**CC BY 4.0**](https://creativecommons.org/licenses/by/4.0/).
- **Trademarks & Anti-Mirroring:** All referenced design system names, organization names, and trademarks belong to their respective owners. This repository provides structured metadata, external links, and original analytical commentary only—it never mirrors third-party documentation verbatim or redistributes paid UI kits.
