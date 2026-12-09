**English** | [日本語](./README.ja.md)

# enja

> Formerly "Design System Benchmarks". The npm package, CLI command and GitHub repo are all named `enja`.

**Make your design system read right in Japanese, and keep it one system in both languages.**

`enja` takes the tokens you already have (Tailwind v4 `@theme`, DTCG JSON, CSS variables or `DESIGN.md`) and adds a Japanese layer. The layer changes only what depends on the script: type, line height, tracking, line breaking. Colour, radius and spacing stay yours. Then it checks the rendered page in English and Japanese and tells you what drifted.

### Before / after

Same brand, same tokens. The Japanese layer is a `:lang(ja)` block that overrides a handful of properties (values from the exporter's golden output):

![Before and after applying the enja :lang(ja) layer in the /try specimen: heading line-height 1.16 to 1.4, body line-height 1.5 to 1.7, heading letter-spacing -0.02rem to 0, line-break strict, while brand colour, radius and spacing stay unchanged](./docs/images/specimen-before-after.png)

| Property | Base (EN) | `:lang(ja)` layer | Why |
| :--- | :--- | :--- | :--- |
| Heading `line-height` | `1.16` | `1.4` | Kanji need vertical room; tight Latin leading makes strokes collide |
| Body `line-height` | `1.5` | `1.7` | Dense kanji prose reads better with more leading |
| Heading `letter-spacing` | `-0.02rem` | `0` | Negative tracking squeezes full-width glyphs |
| `line-break` | (default) | `strict` | Keeps 禁則処理 rules for small kana and punctuation |
| Colour, radius, spacing | yours | unchanged | One system, two scripts |

Every override carries its evidence; run `npx @jessewei/enja explain <token-path>` to see it.

### Try it in the browser

Open [`/try`](./web/src/app/try/page.tsx) in the local gallery (`cd web && npm install && npm run dev`, then open `http://localhost:3000/try/` or `http://localhost:3000/try/?sample`):

- Paste or upload your tokens (DTCG JSON / Figma per-mode files, Tailwind v4 `@theme`, CSS `:root` vars, or `DESIGN.md`), or load the sample tokens in one click.
- Preview the live EN and JA specimen side by side with a Before / After toggle for the `:lang(ja)` layer.
- Inspect every override with its one-line reason, empirical evidence, and guardrail link.
- Download a zip of `tokens.css`, `tokens.base.json`, `tokens.ja.json`, `figma.base.json`, `figma.ja.json`, `FIGMA.md`, `DESIGN.md`, and `project-guardrails.yaml`.

**Nothing leaves your browser.** Everything runs client-side through `core/`, with no server.

### Quick start

```bash
npx @jessewei/enja init                                   # detect your tokens, answer 3 questions, write the layer
npx @jessewei/enja check http://localhost:3000            # audit the rendered page in EN and JA (needs `npm i -D playwright`)
npx @jessewei/enja explain ja-heading-leading-too-tight   # see the evidence behind a rule
```

More commands, flags and CI usage are under [Start a Project](#start-a-project-init--layer--check--explain) below. For AI coding agents, install the skill with `npx skills add mrjwei/enja`.

### When not to use this

- You want a **catalogue of design systems or visual inspiration**. Try aidesign.guide or awesome-design-md-jp instead.
- You want **generic "anti-slop" checks** for AI-generated UI that aren't about Japanese. Try impeccable.
- Your product is **English-only** and will stay that way. The layer and the JA rules won't do anything for you.
- You want **brand or visual design decisions**. `enja` never changes your colours or components; it only adapts script-dependent typography and checks the result.

---

## Evidence Library (Snapshot at a Glance)

- **92 Design System Benchmarks** (`76` `active`, `6` `figma-only`, `4` `restricted`, `6` `archived`; **8** with live-verified `ai_readiness` metadata for MCP, Agent Skills, `llms.txt`, DTCG tokens, and `DESIGN.md`)
- **26 Clean-Room Executable Guardrails** ([`guardrails/`](./guardrails/) + [`guardrails.json`](./guardrails.json)) across 6 categories (`hierarchy-and-layout`, `typography-and-cjk`, `color-and-contrast`, `forms-and-validation`, `accessibility-and-aria`, `usability-and-feedback`), queryable via `npm run query:guardrails`
- **24 Japanese / Bilingual (`cjk-ja`) Systems** including Digital Agency (`digital-agency-jp`), SmartHR (`smarthr-design-system`), freee (`freee-vibes`), Ubie (`ubie-vitals`), PayPay (`paypay-style-guide`), CyberAgent (`cyberagent-spindle`), LINE, and GMO Pepabo
- **Empirically Calibrated EN↔JA Token Priors** ([`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)) distilled from **758 matched public-web CSS snapshots** (`379` EN + `379` JA; `0.881` typography ROC-AUC, `0.904` combined ROC-AUC) and attached to **35 verified registry overlaps** (`measured_web_tokens`, `scope: "public-web-css"`)
- **Executable Starter Harness & Exporter** ([`templates/`](./templates/) + `npm run export:starter`) generating 9-section `DESIGN.md` (awesome-design-md layout) and W3C DTCG 2025.10 `tokens.dtcg.json`, paired with Stylelint CJK rules and Playwright/`@axe-core/playwright` WCAG 2.2 AA audit templates
- **5 Synthesized Playbooks** ([`playbooks/`](./playbooks/)) with ready-to-copy EN & JA AI kickoff prompts
- **6 External Ecosystem Directories** ([`data/external-resources.json`](./data/external-resources.json)) covering `DESIGN.md` token presets and component block catalogs
- **Bilingual Static Gallery** (`web/`) with EN/日本語 toggle, cross-lingual search, 6-axis facet filtering, `ai_readiness` badges (`MCP`, `Skills`, `llms.txt`, `DTCG`, `DESIGN.md`), filterable [`/guardrails/`](./web/src/app/guardrails/page.tsx) view, client-side [`/try/`](./web/src/app/try/page.tsx) playground, Before vs. After `:lang(ja)` live specimen toggle, and static export (`web/out/`)

---

## Architecture: English Canonical Core + Bilingual Surface

1. **English Canonical Core:** All YAML frontmatter keys, controlled taxonomy slugs (`schemas/benchmark.schema.json`, `schemas/guardrail.schema.json`, `schemas/project-guardrails.schema.json`), CI/export scripts (`scripts/*.ts`), base `benchmarks/<id>/BENCHMARK.md`, and `guardrails/<category>/<id>.md` files use English as the single source of truth.
2. **Bilingual Retrieval & UI Surface:** Every benchmark includes Japanese retrieval fields (`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`) and every guardrail includes `title_ja`, `summary_ja`, and `keywords_ja`. [`locales/ja.json`](./locales/ja.json) provides 100% Japanese dictionary coverage for all **99** controlled schema slugs (`status`, `provenance`, `industry`, `ui_archetypes`, `layers_covered`, `scripts`, `a11y_bar`, `sectors`, `ai_readiness`, `tokens_format`, `brand_role`, `locale_route_kind`, and 6 guardrail enum groups). Optional full Japanese overrides (`benchmarks/<id>/BENCHMARK.ja.md`) are automatically flagged as `has_ja_full: true` in [`registry.json`](./registry.json).
3. **4-Tier Progressive Disclosure for AI Agents ([`SKILL.md`](./SKILL.md)):**
   - **Tier 0:** [`SKILL.md`](./SKILL.md) (classification, EN↔JA protocol, 6-step kickoff, export & audit workflow)
   - **Tier 1:** [`registry.json`](./registry.json) + [`guardrails.json`](./guardrails.json) (`npm run query:guardrails`) + [`locales/ja.json`](./locales/ja.json) + [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)
   - **Tier 2:** Relevant domain playbook(s) in [`playbooks/`](./playbooks/)
   - **Tier 3:** Top 2–5 shortlisted `benchmarks/<id>/BENCHMARK.md` cards + matched `guardrails/<category>/<id>.md` cards + [`data/external-resources.json`](./data/external-resources.json)

---

## Quick Start

### Install as an Agent Skill

```bash
npx skills add mrjwei/enja
```

### Query Benchmarks & Guardrails Programmatically

```bash
# Filter executable UX & CJK guardrails
npm run query:guardrails -- --archetype data-intensive-console --script cjk-ja --surface web-app --json

# Filter active benchmarks in registry.json
node -e '
const r = require("./registry.json");
const hits = r.benchmarks.filter(b =>
  b.status === "active" &&
  b.industry.includes("fintech-banking") &&
  b.scripts.includes("cjk-ja")
);
console.log(hits.map(b => ({ id: b.id, name: b.name, name_ja: b.name_ja, ai_readiness: b.ai_readiness })));
'
```

### Start a Project: `init` → `layer` → `check` → `doctor` → `explain`

```bash
# 1. Detect your tokens (Tailwind v4 @theme, DTCG tokens*.json, DESIGN.md, :root vars), answer 3 questions
#    (locales, surface, sector), write project-guardrails.yaml and export DESIGN.md + tokens to ./enja-layer
npx @jessewei/enja init                       # add --yes --locales bilingual --surface web-app --sector tech for CI/agents

# 2. Re-export after editing the manifest (DESIGN.md, tokens.dtcg.json, tokens.css, theme.css, figma.*.json, ...)
npx @jessewei/enja layer --manifest project-guardrails.yaml --out enja-layer

# 3. Audit a rendered page in EN and JA (needs `npm i -D playwright`; add @axe-core/playwright for --a11y)
npx @jessewei/enja check http://localhost:3000 --lang-param lang --manifest project-guardrails.yaml

# 4. Check the project against the enja-ready contract (add --url <page> for the lang, URL-rule and state checks)
npx @jessewei/enja doctor

# 5. See the evidence behind a token or rule
npx @jessewei/enja explain font.lineHeight.heading --lang ja
npx @jessewei/enja explain ja-heading-leading-too-tight
```

Your project works best with enja when it meets the six standards in [`docs/CONTRACT.md`](./docs/CONTRACT.md): one token source, resolvable brand roles, tokenised script-dependent type values, declared `lang`, a URL rule for EN/JA pairs, and marked locale-dependent state.

`check` writes `enja-report.json` and `enja-report.html` and exits 1 when any `must` finding is reported; use the [`action.yml`](./action.yml) GitHub Action to run it in CI (it builds the CLI from the action's own checkout, so the `uses:` ref pins the version). The package is not on npm yet: in a clone of this repo run the same commands as `npm run enja -- <command> ...` (for example `npm run enja -- init --dir ../my-app`), or `npm pack` and install the tarball.

Also in [`templates/`](./templates/): [`stylelint-cjk-guardrails.json`](./templates/stylelint-cjk-guardrails.json) (raw hex outside token files and `word-break: break-all` only) and [`playwright-a11y.spec.ts`](./templates/playwright-a11y.spec.ts) (`@axe-core/playwright` WCAG 2.2 AA; pair with manual keyboard, IME and screen-reader testing). The agent workflow is in [`SKILL.md`](./SKILL.md) and [`docs/agent-reference.md`](./docs/agent-reference.md).

### For Human Designers (Obsidian & Local Static Gallery)

- **Obsidian Vault:** Open the repository folder in Obsidian to browse `benchmarks/*/BENCHMARK.md`, `guardrails/*/*.md`, and `playbooks/*.md` directly via YAML frontmatter properties.
- **Static Web Gallery (`web/`):**

```bash
cd web
npm install
npm run dev       # Local dev server
npm run build     # Static export to web/out/
```

### Local Accessibility Audit (`@axe-core/playwright` against `web/out/`)

Run the drop-in WCAG 2.2 AA audit template ([`templates/playwright-a11y.spec.ts`](./templates/playwright-a11y.spec.ts)) locally against the static build:

```bash
# 1. Build the static gallery
cd web && npm run build && cd ..

# 2. Serve web/out/ on a local port
python3 -m http.server 4173 --directory web/out

# 3. In another terminal, run @axe-core/playwright against / and /guardrails/
npm install -D @playwright/test @axe-core/playwright
npx playwright install chromium
A11Y_BASE_URL=http://127.0.0.1:4173 npx playwright test templates/playwright-a11y.spec.ts
A11Y_BASE_URL=http://127.0.0.1:4173/guardrails/ npx playwright test templates/playwright-a11y.spec.ts
```

> Automated `axe-core` scans detect only a subset of accessibility defects (~57% by volume in a Deque Systems study); always pair with manual keyboard traversal, Japanese IME (`!event.isComposing`), and screen-reader checks (VoiceOver, NVDA, or JAWS).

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

## Validation, Query & Export Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run ci` | Run TypeScript check (`typecheck`), Ajv Draft 2020-12 schema + locale + priors + exporter tests (`test:schema`), and deterministic `registry.json` + `guardrails.json` drift check (`validate:index`) |
| `npm run build:index` | Validate cards/manifest and recompile `registry.json` and `guardrails.json` |
| `npm run query:guardrails` | Filter `guardrails.json` by `--archetype`, `--script`, `--surface`, `--severity`, `--category`, `--cjk-only`, `--json` |
| `npm run enja -- <init\|layer\|check\|explain>` | Run the `enja` CLI from a clone (same commands as `npx @jessewei/enja`); `npm run build` bundles it to `dist/` |
| `npm run export:starter` | Deterministically export 9-section `DESIGN.md` (awesome-design-md layout) and W3C DTCG 2025.10 `tokens.dtcg.json` from a `project-guardrails.yaml` manifest. Add repeatable `--format` (`design-md-legacy`, `design-md-google`, `dtcg`, `dtcg-modes`, `css-lang`, `tailwind-v4`, `figma-variables`) to pick emitters; default is `design-md-legacy` + `dtcg` |
| `npm run check:links` | Check HTTP reachability of benchmark URLs, external resources, and deduplicated guardrail `sources[].url` links |
| `cd web && npm run typecheck && npm run build` | Typecheck and build the static Next.js gallery to `web/out/` |

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) before submitting PRs—never hand-edit generated artifacts (`registry.json`, `guardrails.json`, `locales/en-ja-token-priors.json`, `data/measured-web-tokens.json`, `data/external-resources.json`).

---

## Attribution

Created and maintained by [Jesse Wei](https://github.com/mrjwei). The initial benchmark seed list was adapted from an earlier curated reference list before bilingual enrichment, empirical EN↔JA CSS calibration, clean-room guardrail authoring, and link verification.

---

## Licensing & Disclaimers

- **Split License:** Code, scripts (`scripts/`), JSON Schemas (`schemas/`), harness templates (`templates/`), generated starter outputs (`DESIGN.md`, `tokens.dtcg.json`), and the `web/` gallery are licensed under the [**MIT License**](./LICENSE). Original editorial benchmark cards, clean-room guardrail cards, domain playbooks, distilled priors, Japanese dictionaries, and compiled indices are licensed under [**CC BY 4.0**](./LICENSE-DATA).
- **Trademarks & Anti-Mirroring:** All referenced design system names, organization names, and trademarks belong to their respective owners. Digital Agency of Japan (DADS) references are attributed under Public Data License 1.0 (PDL 1.0) without implying endorsement. This repository provides structured metadata, external links, and original analytical commentary only—it never mirrors third-party documentation verbatim or redistributes paid UI kits.
