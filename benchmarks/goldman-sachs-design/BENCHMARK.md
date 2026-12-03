---
id: "goldman-sachs-design"
name: "Design at Goldman Sachs"
name_ja: "Goldman Sachs デザインシステム"
organization: "Goldman Sachs"
organization_ja: "ゴールドマン・サックス"
url: "https://design.gs.com/home"
status: "archived"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "fintech-banking"
sub_sector: "institutional-banking"
ui_archetypes:
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Goldman Sachs' institutional finance design system providing precision numerical typography, high-density analytics grids, and WCAG AA open-source component specs."
summary_ja: "ゴールドマン・サックスが公開する機関投資・金融プロフェッショナル向けデザインシステム。高精度な数値表現、高密度分析テーブル、抑制された書体設計が特徴です。"
keywords_ja:
  - "ゴールドマン・サックス"
  - "機関投資家UI"
  - "金融データ"
  - "高密度テーブル"
  - "デザインシステム"
---

## Why Benchmark This
Design at Goldman Sachs offers a rare public look into Wall Street-grade institutional software design. Focused on analytical clarity and high-stakes financial decision-making, it pairs restrained visual minimalism with disciplined numerical presentation and open-source React tooling.

- **Institutional Financial Restraint:** Strips away decorative consumer flair so complex portfolios, risk tables, and market curves hold undivided user attention.
- **Numerical & Tabular Precision:** Emphasizes aligned figures, unambiguous units, and clean hierarchical contrast between primary KPIs and supporting metadata.
- **Enterprise Theme Architecture:** Supports crisp light and dark analytics surfaces meeting WCAG AA readability requirements for long trading and research sessions.
- **Open-Source Engineering Roots:** Exposes practical component patterns and design tokens built for multi-team institutional web apps.

## Watch-Outs & Boundaries
As verified on `2026-12-03`, `design.gs.com/home` redirects to the generic corporate homepage (`goldmansachs.com`), so this entry is marked `archived` and paired with `jpmorgan-salt` for live institutional specs. Goldman Sachs' system is calibrated for institutional analysts, wealth advisors, and financial engineers—not everyday retail banking customers.

- Do not copy its cool institutional minimalism or analytical density directly into consumer savings apps, youth fintech onboarding, or casual payment wallets.
- Compared with `jpmorgan-salt`, its public documentation is narrower in multi-tier density token specs and narrative UX pattern playbooks—pair both systems when architecting deep financial consoles.
- Typography assumptions center on `latin` numerals and English labels; Japanese institutional finance interfaces require careful font weight pairing and taller kanji heading line-heights.

## Standout Patterns & Components
- **Analytical Data Grids & Numeric Alignment:** Right-aligned tabular figures, muted grid hairlines, and high-contrast status highlights for rapid financial scanning.
- **Restrained Monochromatic Chrome:** Subtle cool-slate neutral ladders separating panel containers from live chart series without heavy shadows.
- **Accessible Financial Controls:** Keyboard-navigable tabs, segmented toggles, date-range selectors, and clear focus states across dense toolbars.
- **Data-Visualization Discipline:** Cohesive categorical and sequential chart palettes designed to preserve distinction across multi-series overlays.

## AI Agent Pairing Notes
Pair Design at Goldman Sachs with `jpmorgan-salt` whenever an AI agent designs institutional wealth dashboards, treasury consoles, or quantitative research terminals. Use `jpmorgan-salt` for the 4-tier density token architecture, scaffold React/Tailwind data grids with `shadcnblocks` and TanStack Table, and apply a restrained financial `DESIGN.md` from `awesome-design-md`. When localizing institutional finance UIs into Japanese, apply `locales/en-ja-token-priors.json` (`finance` sector medians: `jp_body_lh: 1.50` for dense tables, `jp_head_lh: 1.29–1.40`) and `playbooks/cjk-jp-localization.md` for `全角/半角変換` on numeric inputs.
