---
id: "morningstar-design-system"
name: "Morningstar Design System"
name_ja: "Morningstar デザインシステム"
organization: "Morningstar"
organization_ja: "Morningstar（モーニングスター）"
url: "https://designsystem.morningstar.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "fintech-banking"
  - "media-publishing"
sub_sector: "investment-research"
ui_archetypes:
  - "data-intensive-console"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Morningstar's investment research design system uniting authoritative financial editorial readability, fund-rating visualizations, and WCAG AA analytical UI components."
summary_ja: "投資調査大手Morningstarの公式デザインシステム。金融リサーチ記事の可読性、ファンド格付けの視覚表現、WCAG AA準拠の分析UIコンポーネントを高次元で融合。"
keywords_ja:
  - "Morningstar"
  - "投資リサーチ"
  - "金融メディア"
  - "データ可視化"
  - "デザインシステム"
---

## Why Benchmark This
Morningstar Design System (MDS) occupies a valuable hybrid niche between institutional fintech (`jpmorgan-salt`) and financial journalism (`ft-origami`). Designed for equity research, fund ratings, and portfolio advisory tools, it excels at combining long-form investment commentary with scannable financial charts and rating badges.

- **Editorial + Analytical Hybrid:** Seamlessly balances long-form analyst reports with interactive screening tables, star/medalist rating glyphs, and performance charts.
- **Authoritative Financial Typography:** Uses crisp typographic hierarchy and disciplined whitespace so dense prospectus disclosures and fund metrics remain readable without fatigue.
- **Dedicated Charting & Rating Standards:** Codifies consistent color scales, axis formatting, and tooltip conventions for time-series fund comparisons.
- **Content & Accessibility Rigor:** Pairs clear financial editorial guidelines with WCAG AA accessible component specs and modular web components.

## Watch-Outs & Boundaries
MDS is built for wealth research, advisor workbenches, and retail investor education rather than ultra-dense high-frequency trading desks.

- For millisecond order-entry terminals or multi-monitor institutional trading grids, pair MDS with `jpmorgan-salt` rather than relying on MDS's calmer editorial spacing.
- Its proprietary Morningstar star/medalist rating metaphors and brand-red accents belong specifically to Morningstar's research identity—swap brand tokens before shipping.
- Documentation covers `latin` financial English; Japanese wealth-management or NISA/fund-screening apps must adjust vertical rhythm and Japanese numerical units (`億円`, `%`).

## Standout Patterns & Components
- **Fund & Portfolio Screening Tables:** Clean sortable columns pairing fund names, category tags, inline sparklines, and risk-rating badges.
- **Research Editorial & Summary Cards:** Structured prose containers interleaving analyst takeaways, key metric callouts, and methodology footnotes.
- **Financial Chart Legends & Disclosures:** Standardized chart headers, date-range toggles, and legal disclaimer placement beneath visualizations.
- **Accessible Form & Filter Drawers:** Clean multi-facet fund filtering controls adhering to WCAG AA keyboard and screen-reader expectations.

## AI Agent Pairing Notes
Choose Morningstar Design System whenever an AI agent designs wealth-advisory portals, robo-advisor explainers, ESG/fund-rating directories, or financial research newsletters. Implement analytical tables and editorial cards with `shadcnblocks`, TanStack Table, and Recharts, styled via a crisp financial `DESIGN.md` from `awesome-design-md`. When building Japanese investment-research or retail wealth platforms, consult `locales/en-ja-token-priors.json` (`finance` sector medians: `jp_body_lh: 1.50` in dense tables, `jp_head_lh: 1.29–1.40`; `media` medians `1.71` for long-form reports) and `playbooks/cjk-jp-localization.md`.
