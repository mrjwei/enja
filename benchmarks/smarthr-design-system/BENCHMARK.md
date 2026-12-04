---
id: "smarthr-design-system"
name: "SmartHR Design System"
name_ja: "SmartHR デザインシステム"
organization: "SmartHR"
organization_ja: "株式会社SmartHR"
url: "https://smarthr.design/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
sub_sector: "hr-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "wcag-aa"
summary_en: "Japan's flagship open-source B2B HR SaaS design system uniting shared principles, WCAG AA React components, Japanese plain-language UX writing, and governance rigor."
summary_ja: "日本のB2B SaaSデザインシステムを代表するSmartHRの公開基盤。共有原則、WCAG AA準拠のOSS Reactコンポーネント、分かりやすい日本語ライティング指針を網羅。"
keywords_ja:
  - "SmartHR"
  - "HR SaaS"
  - "日本語UXライティング"
  - "業務システム"
  - "アクセシビリティ"
ai_readiness:
  has_agent_skill: true
  ai_docs_url: "https://github.com/kufu/smarthr-design-system/tree/main/plugins/smarthr-design-system"
---

## Why Benchmark This
SmartHR Design System is widely regarded as the premier private-sector Japanese B2B SaaS benchmark—playing a role in enterprise Japan analogous to Shopify Polaris or Atlassian globally. Born inside complex cloud HR, payroll, and labor-procedure workflows, it pairs accessible open-source React components (`smarthr-ui`) with unusually deep Japanese content design and governance documentation.

- **Japanese UX Writing & Glossary Mastery:** Provides concrete rules for plain Japanese, consistent terminology, and empathetic error explanations across intimidating statutory labor forms.
- **Governance & Shared Principles:** Openly documents design principles, review workflows, and product-wide component consistency across multi-squad HR modules.
- **Battle-Tested Japanese SaaS Forms & Tables:** Solves dense employee rosters, multi-step onboarding wizards, bulk CSV imports, and WCAG AA keyboard navigation cleanly.
- **Cluster 1 Empirical Convergence:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), SmartHR lands in Cluster 1 (`convergent-functional`, `body_lh: 1.5`, `body_ls: 0`, `head_ls: 0`, `scale_ratio: 2`, `btn_radius: 6`, `palt: false`), confirming disciplined functional typography.

## Watch-Outs & Boundaries
SmartHR's teal primary (`#00c4cc`), warm off-white surfaces (`#f2f1f0`), and friendly HR voice carry strong SmartHR brand identity.

- Do not copy SmartHR's teal palette or HR-specific terminology directly into consumer entertainment, trading terminals, or non-HR brands.
- Its React package (`smarthr-ui`) uses bespoke styled-components/Tailwind internals tied to SmartHR's conventions—prefer extracting its UX, content, and token architecture unless adopting the full ecosystem.
- Remember that `measured_web_tokens` reflects `scope: "public-web-css"`; pair with in-app table/form specs for dense admin consoles.

## Standout Patterns & Components
- **Japanese HR Form Patterns:** Thoughtful defaults for `ふりがな`, `郵便番号自動入力`, `全角/半角変換` normalization on phone/bank/MyNumber fields, and `和暦/西暦` date clarity.
- **Anti-Jargon Japanese Content Rules:** Explicit `です・ます調` copy guidelines, kanji-to-hiragana balance (`開く` conventions), and strict `表記ゆれ` glossaries.
- **CJK Readability & Line Wrapping:** Safe `禁則処理` (`line-break: strict`), zero negative tracking, and skipping `palt` in UI body copy so dense employee lists stay crisp.
- **Accessible SaaS Layout & Action Patterns:** Predictable `AppHeader`, bulk-action tables, non-blocking notification bars, and safe destructive confirmations.

## AI Agent Pairing Notes
Make SmartHR Design System your primary reference alongside `digital-agency-jp` and `freee-vibes` whenever an AI agent builds Japanese B2B SaaS, HR/admin consoles, or complex Japanese forms. Implement UI sections in React/Tailwind using `shadcnblocks` and Radix primitives paired with a custom `DESIGN.md` from `awesome-design-md-jp`. Calibrate final tokens via `locales/en-ja-token-priors.json` (Cluster 1 `convergent-functional` medians: `btn_radius: 4–6px`, `body_lh: 1.50` in dense tables / `1.60+` in prose) and `playbooks/cjk-jp-localization.md`.
