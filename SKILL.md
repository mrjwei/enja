---
name: design-system-benchmarks
description: >-
  Selects, synthesizes, and calibrates design system benchmarks across 92 vetted global and Japanese
  references using orthogonal taxonomy filters and empirical EN<->JA CSS token priors. Use when asked
  to kick off a new design system or UI architecture, choose reference design systems by industry or
  UI archetype (fintech, healthcare, B2B SaaS, public sector, commerce, media, AI consoles), adapt
  Western/Latin tokens for Japanese (CJK-JA) or bilingual interfaces, or audit typography, forms, and
  WCAG/Section 508 accessibility baselines.
---

# Design System Benchmarks & EN↔JA Token Calibration Skill

This knowledge base gives AI coding and design agents structured access to **92 design system benchmarks**, **6 external ecosystem directories**, **5 synthesized domain/localization playbooks**, and **empirically calibrated EN↔JA CSS token priors** (`n = 758` matched snapshots).

---

## 1. Progressive Disclosure Protocol (Context Budget Discipline)

**Never load all 92 `BENCHMARK.md` files into context.** Traverse the repository in four progressive tiers, stopping as soon as you have the exact evidence needed:

1. **Tier 0 — Routing & Protocol (This File):** Classify the user's product across the 6 orthogonal axes below and follow the Kickoff Workflow.
2. **Tier 1 — Machine Indices & Dictionaries (Query Selectively):**
   - [`registry.json`](./registry.json): Master index of all 92 benchmarks + 6 external resources (`id`, `name`, `name_ja`, `status`, `provenance`, `industry`, `sub_sector`, `ui_archetypes`, `layers_covered`, `scripts`, `a11y_bar`, `summary_en`, `summary_ja`, `keywords_ja`, `has_ja_full`, and optional `measured_web_tokens`). Filter programmatically with `node` or `jq` rather than reading the entire file raw when possible.
   - [`locales/ja.json`](./locales/ja.json): Canonical English-slug ↔ Japanese label dictionary covering 100% of schema enums, empirical sectors, cluster roles, and UI copy.
   - [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json): Compact (<15 KB) empirical EN↔JA CSS token shifts (`tier1_invariant_shifts`, `tier2_corpus_tendencies`, `sector_medians` across 9 sectors, `visual_clusters` `0–8`, `brand_pairs`, and `methodological_caveats`). **Always read this file when `cjk-ja` or bilingual EN↔JA UI is in scope.**
3. **Tier 2 — Synthesized Playbooks (Read the Matching 1–2 Files):**
   - [`playbooks/fintech-banking.md`](./playbooks/fintech-banking.md): Institutional trading (`High` density), cloud accounting/ERP, mobile wallets, wealth research, insurance claims.
   - [`playbooks/healthcare-welfare.md`](./playbooks/healthcare-welfare.md): Patient triage & telehealth (`wcag-aaa`), welfare/Medicare eligibility (`section-508`), practitioner EHR consoles.
   - [`playbooks/data-intensive-saas.md`](./playbooks/data-intensive-saas.md): Cloud control planes, observability/analytics workbenches, B2B admin SaaS, AI agent workspaces.
   - [`playbooks/public-sector-civic.md`](./playbooks/public-sector-civic.md): National/municipal civic portals, progressive citizen forms, contrast-grade math, multilingual/RTL parity.
   - [`playbooks/cjk-jp-localization.md`](./playbooks/cjk-jp-localization.md): **Mandatory overlay** whenever Japanese (`cjk-ja`) or cross-script EN↔JA adaptation is involved.
4. **Tier 3 — Individual Benchmark Cards & Ecosystem Pairing (Read Top 2–5 Shortlisted Only):**
   - `benchmarks/<id>/BENCHMARK.md` (canonical analysis: *Why Benchmark This*, *Watch-Outs & Boundaries*, *Standout Patterns & Components*, *AI Agent Pairing Notes*). If `has_ja_full: true` in `registry.json` and responding in Japanese, also check `benchmarks/<id>/BENCHMARK.ja.md`.
   - [`data/external-resources.json`](./data/external-resources.json): Upstream `DESIGN.md` token preset sources (`awesome-design-md`, `awesome-design-md-jp`, `DesignMD Library`) and component block catalogs (`shadcnblocks`, `awesome-design-system-components`).

---

## 2. Canonical Taxonomy Slugs (For Filtering `registry.json`)

Always filter `registry.json` with these exact English canonical slugs (and map display labels via `locales/ja.json` when outputting Japanese):

- **`industry`:** `commerce-retail` | `cross-industry` | `devtools-ai` | `education` | `enterprise-it` | `fintech-banking` | `healthcare-welfare` | `industrial-hardware` | `insurance` | `media-publishing` | `mobility-automotive` | `public-sector` | `travel-hospitality`
- **`ui_archetypes`:** `ai-native-workspace` | `complex-form-workflow` | `consumer-mobile-first` | `data-intensive-console` | `editorial-content` | `marketing-brand-system` | `omnichannel-physical`
- **`layers_covered`:** `brand-philosophy` | `content-guidelines` | `figma-kit` | `open-source-components` | `ux-patterns` | `visual-tokens`
- **`scripts`:** `cjk-ja` | `cjk-zh` | `latin` | `multilingual-rtl`
- **`a11y_bar`:** `wcag-aa` | `wcag-aaa` | `section-508` | `unspecified`
- **`status`:** `active` (72 — live public docs/code; prioritize first) | `figma-only` (5 — Figma Community kits; do not curl as HTML docs) | `restricted` (4 — login/partner-gated; reference taxonomy/priors only) | `archived` (11 — sunset/redirected; historical reference only)
- **Empirical Sectors (`locales/en-ja-token-priors.json`):** `tech` | `finance` | `health` | `retail` | `media` | `industry` | `food` | `culture` | `creative`

Quick filter example:
```bash
node -e '
const r = require("./registry.json");
const hits = r.benchmarks.filter(b =>
  b.status === "active" &&
  b.industry.includes("fintech-banking") &&
  b.ui_archetypes.includes("data-intensive-console")
);
console.log(hits.map(b => ({ id: b.id, name: b.name, scripts: b.scripts, layers: b.layers_covered })));
'
```

---

## 3. Language & Cross-Script Adaptation Protocol

### A. Bilingual Retrieval & Response Routing
- **English Canonical Core:** Keep CSS custom property names, JSON keys, and controlled taxonomy slugs in English (`--lh-heading`, `data-intensive-console`).
- **Respond in the User's Language:**
  - When prompted in **Japanese (`日本語`)**, search `registry.json` across both English slugs and Japanese metadata (`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`), translate taxonomy badges via `locales/ja.json`, and preserve native Japanese UX/typography terms inline (`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`).
  - When prompted in **English** for a **Japanese or bilingual EN+JA product**, surface both `name` and `name_ja` and include the exact Japanese engineering and form rules alongside English explanations.

### B. Empirical EN → JA Token Calibration Rules
Whenever `cjk-ja` is in scope, **never port Latin CSS tokens 1:1**. Load [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json) and [`playbooks/cjk-jp-localization.md`](./playbooks/cjk-jp-localization.md) to apply:
1. **Tier-1 Invariant Overrides (`:lang(ja)`):**
   - **Heading `line-height`:** Raise from `~1.20` (EN) to **`1.35–1.45`** (`1.40` median; `1.50` in `culture`/civic) to prevent vertical kanji collisions.
   - **Heading `letter-spacing`:** **Strip all negative tracking** (`44.2%` of EN systems use `-0.01em` to `-0.04em`; `73.8%` in `tech`). Set `0em` in functional consoles or `+0.02em–0.05em` in editorial/civic headers.
   - **Scale Ratio & Max Display Size:** Compress display-to-body ratio from `3.0x–4.0x` (EN) to **`2.0x–2.5x`** on web (`1.43x–2.0x` inside B2B consoles), capping Japanese hero `H1` around `32px–38px` (`20px–26px` in-app).
   - **Body `line-height`:** Raise prose/help/editorial leading to **`1.65–1.80`** (`health` `1.80`, `media` `1.71`, `tech`/`culture` `1.70`). Keep **`1.45–1.50`** *only* for dense numeric tables (`finance` `1.50`) and single-line controls.
   - **Font Weights & Delivery:** Constrain CJK fonts to **2 weights (`Regular 400` + `Bold 700`)**, never italicize CJK text, and pair a crisp Latin UI/monospace font with system Japanese gothic (`Hiragino Kaku Gothic ProN`, `BIZ UDPGothic`, `Yu Gothic UI`) or subsetted `Noto Sans JP`.
   - **Button Radius & Surface Chroma:** Lower saturated surface fills (`chromatic_share: 0.388 -> 0.298`); use `4px–8px` button radius for functional/civic software (Cluster 1) or `24px+` pill strictly for consumer/media CTAs (Cluster 4).
2. **Cluster 8 Trap vs. Cluster 1 Target:**
   - **Avoid Cluster 8 (`en-dominant-trap`, `8.8%` JP share):** Public-web CSS of `apple-hig`, `atlassian-design-system`, `aws-cloudscape`, `microsoft-fluent-2`, `twilio-paste`, `vercel-geist`, and `figma-ui2` combine tight `~1.12` heading leading, negative tracking, and `38–40px` marketing pills. Strip these traits before shipping consoles or Japanese UI.
   - **Target Cluster 1 (`convergent-functional`, `54.0%` JP share):** `smarthr-design-system`, `freee-vibes`, `palantir-blueprint`, `gitlab-pajamas`, and `raksul-kamii` converge on `head_lh ~1.38`, `body_lh ~1.57`, zero tracking, and `4–6px` control radius—the ideal bilingual baseline.
3. **Mandatory `public-web-css` Scope Separation:**
   - Every `measured_web_tokens` entry in `registry.json` carries `scope: "public-web-css"`. Always distinguish marketing/docs CSS snapshots (e.g., `ubie-vitals` `5.14x` hero scale or `paypay-style-guide` `1.4` web body leading) from authenticated product-app UX patterns.
4. **Japanese Form, IME & Microcopy Checklist:**
   - Guard `Enter` submissions with `!event.isComposing` (`IME変換確定` safety); auto-normalize `全角/半角変換` on blur; support `ふりがな` (for `五十音順` sorting & `全銀` transfers), 7-digit `郵便番号自動入力`, and `和暦/西暦` date helpers; set `line-break: strict` (`禁則処理`); restrict `palt` to headings/tabs only; enforce `です・ます調` and a project glossary to prevent `表記ゆれ`.

### C. Reverse Adaptation (`JA -> EN` Global Expansion)
When expanding a Japanese-origin system (`smarthr-design-system`, `freee-vibes`, `digital-agency-jp`, `ubie-vitals`) to English/global users:
- Restore optical hierarchy for Latin lowercase text by re-introducing a medium weight (`500`/`600` between `400` and `700`), tightening large display `line-height` to `1.15–1.25`, and setting prose `line-height` to `1.50–1.60`.
- Relax Japanese-specific input assumptions: support single full-name or flexible given/family name fields without mandatory `ふりがな`, alphanumeric international postal codes, Gregorian ISO/localized dates without `和暦`, and CSS logical properties (`inline-start`/`inline-end`) if `multilingual-rtl` (`wikimedia-codex`) is targeted.

---

## 4. Five-Step Design System Kickoff & Audit Workflow

Execute these five steps whenever asked to design, kick off, or audit a UI system:

### Step 1: Classify Product Posture & Orthogonal Axes
Identify (or briefly clarify if genuinely ambiguous):
- **Domain & Sub-Sector:** e.g., `fintech-banking` (`institutional-banking` vs. `accounting-hr-saas` vs. `mobile-payments`).
- **User Posture & Archetype:** Expert 8-hour operator (`data-intensive-console`), anxious/infrequent citizen or patient (`complex-form-workflow`), mobile commuter (`consumer-mobile-first`), reader (`editorial-content`), or AI operator (`ai-native-workspace`).
- **Target Scripts & Accessibility Floor:** `latin`, `cjk-ja`, `cjk-zh`, `multilingual-rtl`; `wcag-aa` (default floor), `wcag-aaa` (patient/elderly clinical prose), or `section-508` (government/welfare).

### Step 2: Separate Architecture Spine, Visual Skin & Code Primitives
Never treat one benchmark as a monolith to clone. Assemble a **3-part stack**:
1. **UX & Accessibility Spine (2–3 `active` Registry Benchmarks):** Pick benchmarks whose *user posture* matches yours (e.g., `jpmorgan-salt` for density tokens + `govuk-design-system` for two-step confirmation; or `nhs-service-manual` + `ubie-vitals` for Japanese patient triage).
2. **Visual Skin (`DESIGN.md` / Brand Tokens):** Reference `awesome-design-md` (EN), `awesome-design-md-jp` (JA), or `DesignMD Library` from [`data/external-resources.json`](./data/external-resources.json) for color/surface mood—then **recalibrate** marketing tokens through Step 4.
3. **Implementation Primitives:** Map components to clean headless/composable code (`shadcnblocks`, Radix UI, TanStack Table, or vetted OSS repos via `awesome-design-system-components`) rather than copying proprietary CSS internals or sovereign government branding.

### Step 3: Inspect Shortlisted `BENCHMARK.md` Cards & Playbooks
Read the matching playbook(s) in `playbooks/*.md` and the 2–5 shortlisted `benchmarks/<id>/BENCHMARK.md` files. Explicitly extract:
- **Standout Patterns to Adopt** (e.g., `aws-cloudscape` property filter + split panel, `ibm-carbon` `$layer-01..03` surface tokens, `uswds` 50+-grade contrast math).
- **Watch-Outs to Reject** (e.g., sovereign `.gov` / NHS crests, wrong-posture density, deprecated framework internals, or `unspecified` public contrast claims).

### Step 4: Calibrate Tokens & Cross-Script Overrides
Generate concrete CSS variables / JSON design tokens covering:
- **Color & Surface Elevation:** Light/dark surface layers, semantic status tokens (`info`, `success`, `warning`, `danger` with non-color polarity indicators), and verified WCAG AA/AAA contrast ratios.
- **Typography & Script Overrides:** Base size, scale ratio, `head_lh`, `body_lh` (prose vs. dense UI), tracking, `tabular-nums` on numeric UI, and `:lang(ja)` overrides derived from `locales/en-ja-token-priors.json` (`tier1_invariant_shifts` + `sector_medians`).
- **Spatial Grid, Density & Radius:** `4px` base grid, explicit density tiers where applicable (`High` / `Medium` / `Low` / `Touch`), touch target minimums (`>= 44px` mobile/civic), and Cluster 1 (`4–6px`) vs. Cluster 4 (`pill`) control radii.

### Step 5: Deliver Structured Kickoff Spec & Uphold Guardrails
Structure your output clearly with:
1. **Benchmark Shortlist & Role Assignment** (`id`, `name` / `name_ja`, layer borrowed, watch-out avoided).
2. **Calibrated Design Token Specification** (ready-to-use CSS custom properties / Tailwind theme config, including `:lang(ja)` rules when bilingual/JA).
3. **Core Layout, Component & Form Checklist** (shell topology, table/filter or step-form pattern, error recovery, accessibility focus/contrast rules, and CJK input/microcopy rules).

### Repository Contribution & IP Guardrails
- **Anti-Mirroring:** Write 100% original analysis and token specs. Never copy third-party documentation prose verbatim, never impersonate government/brand trademarks, and never mirror paid `shadcnblocks` code or upstream `DESIGN.md` files into this repository.
- **Verification Gate:** Whenever modifying files inside this repository (`benchmarks/`, `locales/`, `schemas/`, `scripts/`), follow [`AGENTS.md`](./AGENTS.md) and run `npm run ci` (`typecheck` + `test:schema` + `validate:index`) before committing.
