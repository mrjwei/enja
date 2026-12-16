# enja agent reference

Full protocol behind [`SKILL.md`](../SKILL.md): progressive-disclosure tiers, taxonomy slugs, calibration rules and the audit gate. Paths are relative to the repository root.

This knowledge base gives AI coding and design agents structured access to **92 design system benchmarks**, **26 clean-room atomic guardrail cards** (`guardrails/`), **6 external ecosystem directories**, **5 domain playbooks**, **empirically calibrated EN↔JA CSS token priors** (`n = 758` matched snapshots), and **deterministic starter exporters** (`DESIGN.md` + W3C DTCG 2025.10 `tokens.dtcg.json`).

---

## 1. Progressive Disclosure Protocol (Context Budget Discipline)

**Never load all 92 `BENCHMARK.md` or all 26 guardrail files into context.** Traverse four progressive tiers and stop once you have the exact evidence required:

1. **Tier 0 — Routing & Protocol (This File):** Classify the product across the orthogonal axes below and follow the 6-Step Workflow.
2. **Tier 1 — Machine Indices, Guardrail Query CLI & Dictionaries:**
   - [`registry.json`](../registry.json): Master index of 92 benchmarks + 6 external resources (`id`, `name`, `name_ja`, `status`, `provenance`, `industry`, `sub_sector`, `ui_archetypes`, `layers_covered`, `scripts`, `a11y_bar`, `ai_readiness`, `summary_en`, `summary_ja`, `keywords_ja`, `has_ja_full`, optional `measured_web_tokens`). Query programmatically rather than loading raw.
   - [`guardrails.json`](../guardrails.json) + `npm run query:guardrails`: Deterministic index and filter CLI (`--archetype`, `--script`, `--surface`, `--severity`, `--category`, `--cjk-only`, `--json`) across all 26 executable guardrails.
   - [`locales/ja.json`](../locales/ja.json): Canonical English-slug ↔ Japanese dictionary covering every schema slug (benchmarks, guardrails, sectors, `ai_readiness`).
   - [`locales/en-ja-token-priors.json`](../locales/en-ja-token-priors.json): Compact (<15 KB) empirical EN↔JA CSS token shifts (`tier1_invariant_shifts`, `tier2_corpus_tendencies`, `sector_medians`, `visual_clusters`, `brand_pairs`, `methodological_caveats`). **Always read when `cjk-ja` or bilingual UI is in scope.**
3. **Tier 2 — Synthesized Playbooks (Read Matching 1–2 Files):**
   - [`playbooks/fintech-banking.md`](../playbooks/fintech-banking.md), [`playbooks/healthcare-welfare.md`](../playbooks/healthcare-welfare.md), [`playbooks/data-intensive-saas.md`](../playbooks/data-intensive-saas.md), [`playbooks/public-sector-civic.md`](../playbooks/public-sector-civic.md)
   - [`playbooks/cjk-jp-localization.md`](../playbooks/cjk-jp-localization.md): **Mandatory overlay** for Japanese (`cjk-ja`) or cross-script EN↔JA interfaces.
4. **Tier 3 — Shortlisted Cards Only (Read Top 2–5 Benchmarks & Matched Guardrails):**
   - `benchmarks/<id>/BENCHMARK.md` (and `benchmarks/<id>/BENCHMARK.ja.md` when `has_ja_full: true` and responding in Japanese).
   - `guardrails/<category>/<id>.md` for rules flagged by `npm run query:guardrails` (`## Rule`, `## Do / Don't`, `## Exceptions & CJK Notes`, `## Verification Check`).
   - [`data/external-resources.json`](../data/external-resources.json): Upstream `DESIGN.md` token presets and composable component catalogs.

---

## 2. Canonical Taxonomy Slugs

Filter `registry.json` and `guardrails.json` using these exact English slugs (translate display labels via `locales/ja.json` in Japanese output):

- **`industry`:** `commerce-retail` | `cross-industry` | `devtools-ai` | `education` | `enterprise-it` | `fintech-banking` | `healthcare-welfare` | `industrial-hardware` | `insurance` | `media-publishing` | `mobility-automotive` | `public-sector` | `travel-hospitality`
- **`ui_archetypes`:** `ai-native-workspace` | `complex-form-workflow` | `consumer-mobile-first` | `data-intensive-console` | `editorial-content` | `marketing-brand-system` | `omnichannel-physical`
- **`layers_covered`:** `brand-philosophy` | `content-guidelines` | `figma-kit` | `open-source-components` | `ux-patterns` | `visual-tokens`
- **`scripts`:** `cjk-ja` | `cjk-zh` | `latin` | `multilingual-rtl`
- **`a11y_bar`:** `wcag-aa` | `wcag-aaa` | `section-508` | `unspecified`
- **`status`:** `active` (76) | `figma-only` (6) | `restricted` (4) | `archived` (6)
- **`guardrail_category`:** `hierarchy-and-layout` | `typography-and-cjk` | `color-and-contrast` | `forms-and-validation` | `accessibility-and-aria` | `usability-and-feedback`
- **`surface_scope`:** `web-app` | `marketing` | `both`
- **`empirical_sector`:** `tech` | `finance` | `health` | `retail` | `media` | `industry` | `food` | `culture` | `creative`

Quick filter examples:
```bash
npm run query:guardrails -- --archetype data-intensive-console --script cjk-ja --surface web-app --json
node -e 'const r=require("./registry.json");console.log(r.benchmarks.filter(b=>b.status==="active"&&b.industry.includes("fintech-banking")&&b.scripts.includes("cjk-ja")).map(b=>b.id))'
```

---

## 3. Cross-Script EN↔JA Calibration Rules

- **Respond in the User's Language:** In Japanese (`日本語`), search across both English slugs and Japanese retrieval fields (`name_ja`, `title_ja`, `summary_ja`, `keywords_ja`) and preserve native UX/typography terms inline (`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`).
- **Empirical `:lang(ja)` Overrides (`scope: "public-web-css"`):**
  - **Heading `line-height`:** Raise from `~1.20` (EN) to **`1.35–1.50`** (`1.40` median).
  - **Heading `letter-spacing`:** **Strip negative tracking** (`44.2%` of EN). Set `0em` (functional) or `+0.02em–0.05em` (editorial/pure kanji).
  - **Scale Ratio & Display Cap:** Compress `3.0x–4.0x` (EN) to **`2.0x–2.5x`** web (`1.43x–2.0x` in-app; `<= 38px` web hero, `<= 28px` in-app).
  - **Body `line-height`:** **`1.65–1.80`** for prose (`1.45–1.50` *only* for dense numeric tables).
  - **Weights, Wrapping & `palt`:** Cap CJK webfonts at **2 weights (`400` + `700`)**; ban `font-style: italic`; use `line-break: strict; overflow-wrap: break-word;` (never `word-break: break-all`); restrict `palt` to headings/buttons/tabs.
  - **Cluster 1 vs. Cluster 8:** Target **Cluster 1 (`convergent-functional`)** (`4–6px` control radius, neutral surfaces) and reject **Cluster 8 (`en-dominant-trap`)** marketing pills/tight leading in consoles.
  - **Scope Separation:** `measured_web_tokens` reflects `public-web-css` marketing/docs snapshots—never conflate with authenticated `web-app` console patterns.
- **Reverse Adaptation (`JA -> EN`):** Re-introduce medium weight (`500`/`600`), tighten EN display `line-height` to `1.15–1.25` and prose to `1.50–1.60`, and relax `ふりがな`/7-digit postal/`和暦` requirements.

---

## 3b. Three Journeys (pick by the locale state of the site)

All of `init`, `layer`, `doctor` and `check --pages` work on an existing site; enja does not have to be part of the build.

| # | Journey | Start with | Exit criteria |
|---|---------|------------|---------------|
| 1 | **Build with enja from the start** (new or redesigned site, EN and JA together) | `init`, read `enja-layer/` and guardrails before writing CSS, `check` in the loop | no `must` findings (exit 0); waivers only in `exceptions[]` |
| 2 | **Existing EN site, adding JA** | `init` on the EN tokens, `layer`, write JA routes and content, `check` in the loop | no `must` findings on the new JA pages; English unchanged |
| 3 | **EN and JA both exist; tune the JA on its own** | `doctor`, `init`/`layer`, import the layer, `check --pages <file> --a11y` | no `must` findings, and English unchanged apart from the listed check-driven fixes |

- **Journey 2:** until JA pages exist, `check` and `doctor` S4-S6 have nothing to check. Run `doctor` first, add the first JA page, then run `check`.
- **Journey 3** must work for an agent that did not build the site: do not rebuild; fix only `:lang(ja)` values and JA content. Log each English change that a `check` finding asks for (selector, property, before, after, finding).
- **Layer order:** import the layer **after the project's own tokens**. It must not change English: only `:lang(ja)` overrides, never a re-declared base token (see #191, #194, #195).

---

## 4. Six-Step Kickoff, Export & Guardrail Audit Workflow

### Step 1: Classify Product Posture & Axes
Determine domain, `ui_archetypes`, `surface_scope` (`web-app` vs. `marketing`), `scripts`, `a11y_bar`, and `empirical_sector`.

### Step 2: Separate Architecture Spine, Visual Skin & Code Primitives
Pick 2–3 `active` benchmarks from `registry.json` matching user posture (`ai_readiness` flags indicate upstream MCP, Agent Skill, `llms.txt`, DTCG, or `DESIGN.md` support), pair optional visual mood from `data/external-resources.json`, and implement on headless/composable primitives rather than copying proprietary CSS.

### Step 3: Inspect Shortlisted Benchmarks, Playbooks & Guardrails
Read the matching `playbooks/*.md` file(s), top 2–5 `benchmarks/<id>/BENCHMARK.md` cards, and filtered `guardrails/<category>/<id>.md` cards returned by `npm run query:guardrails`.

### Step 4: Calibrate Tokens & Generate Starter Artifacts
Create or adapt a project manifest matching `schemas/project-guardrails.schema.json` (starting from `templates/project-guardrails.yaml`) and run:
```bash
npx @jessewei/enja init --yes --locales bilingual --surface web-app --sector tech   # writes project-guardrails.yaml and runs the layer
npx @jessewei/enja layer --manifest project-guardrails.yaml --out ./enja-layer       # re-run after editing the manifest
# in a clone of this repo: npm run enja -- <command>   (or npm run export:starter -- --manifest templates/project-guardrails.yaml --out ./starter-out)
```
This deterministically generates 9-section **`DESIGN.md`** (awesome-design-md layout) and W3C DTCG 2025.10 **`tokens.dtcg.json`** with sector-calibrated `:lang(ja)` overrides.

### Step 5: Deliver Structured Kickoff Spec
Output (1) Benchmark shortlist and borrowed layers, (2) Calibrated CSS/DTCG tokens with `:lang(ja)` rules, and (3) Shell, component, IME/form (`!event.isComposing`), and accessibility checklist.

### Step 6: Executable Guardrail Audit Gate
Before shipping generated UI or completing a review:
1. **CSS Lint & Rendered-Page Check:** Apply [`templates/stylelint-cjk-guardrails.json`](../templates/stylelint-cjk-guardrails.json) to block raw hex literals outside token files and `word-break: break-all`. Check JA heading/body leading, tracking, italic, weights, line breaking, measure, tabular numerals and EN↔JA parity on the rendered page with `npx @jessewei/enja check <url> --lang-param lang` (`--a11y` adds axe-core; `--pages <file> [--viewport WxH]...` checks a whole site, one EN path per line, with JA URLs from `--ja-pattern '/ja{path}'` or `locales.routes`, into one combined report; `--manifest` applies your rule packs and waivers, and an `exceptions[].selector` waives a finding only on matching elements; parity skips pairs whose `aria-current`/`aria-pressed`/`aria-selected`/`hreflang` differ or that sit under `data-enja-ignore`; in a clone: `npm run check -- <url>`); these depend on the computed `lang`, so a stylesheet linter cannot decide them.
2. **Playwright + axe-core WCAG 2.2 AA Audit:** Run [`templates/playwright-a11y.spec.ts`](../templates/playwright-a11y.spec.ts) (`withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])`) across initial render, `:lang(ja)` routes, open dialogs (Escape + focus restore), and form error states.
3. **Mandatory Manual Verification:** Automated scans catch only a subset of accessibility defects (~57% by volume in a Deque Systems study); pair with manual keyboard traversal, Japanese IME testing, 320px/200% zoom reflow, and screen-reader checks.
4. **Explicit Waivers Only:** Any unavoidable rule exception must be recorded in `project-guardrails.yaml` under `exceptions[]` (`guardrail_id` or `rule_id`, `reason`, `owner`, optional `expires`)—never silently ignored.

---

## Repository Contribution & IP Guardrails
- **Clean-Room & Anti-Mirroring:** Write 100% original guidance from open standards (WCAG 2.2, ISO 9241-110, W3C DTCG 2025.10, WAI-ARIA APG, JLREQ/`jlreq-d`), Digital Agency of Japan (PDL 1.0, attribute accurately without implying endorsement), and local priors. Never copy proprietary books, paid UI kits, or third-party `DESIGN.md` prose.
- **Pre-Commit Gate:** Follow [`AGENTS.md`](../AGENTS.md) and run `npm run ci` (`typecheck` + `test:schema` + `validate:index`) before committing changes inside this repository.
