---
id: "jpmorgan-salt"
name: "Salt Design System"
name_ja: "Salt デザインシステム"
organization: "J.P. Morgan"
organization_ja: "J.P.モルガン"
url: "https://www.saltdesignsystem.com/"
status: "active"
last_verified: "2026-12-04"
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
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "J.P. Morgan's open-source institutional finance design system featuring four scalable density modes on a 4px grid, WCAG 2.1 AA compliance, and tabular data patterns."
summary_ja: "J.P.モルガンが公開する機関投資家・法人金融向けデザインシステム。4pxグリッドに基づく4段階の密度モードとWCAG 2.1 AA準拠、高精度な数値テーブル設計が特長です。"
keywords_ja:
  - "法人金融UI"
  - "機関投資家向け"
  - "高密度データ"
  - "デザインシステム"
  - "テーブル設計"
ai_readiness:
  has_llms_txt: true
  ai_docs_url: "https://www.saltdesignsystem.com/llms.txt"
---

## Why Benchmark This

Salt is one of the strongest open-source benchmarks for mission-critical, data-dense financial workstations. Built for trading desks, treasury operations, and institutional banking applications, it solves a problem most consumer systems ignore: how to preserve visual hierarchy, keyboard speed, and WCAG 2.1 AA accessibility when hundreds of live values compete for screen space. Its signature architectural contribution is a systematic four-tier density model—High, Medium, Low, and Touch—anchored on a 4px spatial grid so the same component library scales seamlessly from multi-monitor trading terminals to tablet approvals. Open-source React packages, semantic design tokens, and light/dark theme parity make its engineering model easy to inspect and emulate.

## Watch-Outs & Boundaries

Do not transplant Salt's High-density ergonomics into retail banking, consumer wealth onboarding, or casual personal-finance mobile apps. Institutional analysts trade white space for information throughput and rapid numeric comparison; everyday consumers experience that same compression as anxiety-inducing clutter. In addition, Salt is engineered primarily for Latin scripts and compact English financial labels—its tight cell padding, compact header rows, and tabular alignment will break or clip when localized into Japanese or verbose European languages without explicit typographic recalibration.

## Standout Patterns & Components

- **Four-level density architecture:** Dedicated `High`, `Medium`, `Low`, and `Touch` density tokens that adjust control heights, padding, and typography proportionally on a 4px base grid.
- **Institutional data grid & tabular alignment:** Patterns for right-aligned monospace or tabular-numeral columns, pinned summary rows, inline status indicators, and multi-column sorting/filtering.
- **High-contrast light and dark modes:** Semantic surface, border, and sentiment tokens tuned for long-duration screen fatigue in low-light trading environments.
- **Keyboard-first workflow controls:** Predictable focus traversal, compact toolbars, segmented controls, and accessible status banners built to WCAG 2.1 AA standards.
- **Financial status & validation feedback:** Clear distinction between informational, warning, positive, and negative semantic states without relying on color alone.

## AI Agent Pairing Notes

Select Salt as the structural and density blueprint when designing capital-markets dashboards, back-office reconciliation consoles, or risk-analytics workbenches. Pair its density-token philosophy with visual accents from a curated `DESIGN.md` preset (`awesome-design-md` or `DesignMD Library`) if your product needs a distinct fintech brand identity, and assemble interactive React tables and layouts using `shadcnblocks` or headless primitives (Radix UI / TanStack Table) wired to explicit density CSS variables. When localizing a Salt-inspired console for Japanese financial teams, apply `locales/en-ja-token-priors.json` (finance sector `jp_body_lh: 1.50`, `jp_head_lh: 1.29–1.40`, zero negative tracking) and `playbooks/cjk-jp-localization.md` so dense kanji headers remain legible.
