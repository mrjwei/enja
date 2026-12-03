---
id: "nsw-design-system"
name: "NSW Design System"
name_ja: "ニューサウスウェールズ州デザインシステム（NSW）"
organization: "NSW Government (Australia)"
organization_ja: "ニューサウスウェールズ州政府（オーストラリア）"
url: "https://designsystem.nsw.gov.au/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "public-sector"
  - "healthcare-welfare"
sub_sector: "state-government"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "The New South Wales Government's multi-agency Australian civic design system co-designed across 15 departments including health and transport, supporting WCAG AA public portals."
summary_ja: "保健・交通など15の州機関の協働で構築された豪州NSW州政府の公式デザインシステム。多様な公共ポータルと申請フォームを支えるWCAG AA準拠の実用的な設計基盤。"
keywords_ja:
  - "NSW州政府"
  - "行政UI"
  - "オーストラリア公共"
  - "申請フォーム"
  - "アクセシビリティ"
---

## Why Benchmark This
The NSW Design System is one of Australia's most mature public-sector benchmarks, uniquely co-designed across 15 distinct state agencies spanning healthcare, public transport, education, and licensing. It demonstrates how a shared civic core can remain flexible enough for varied public services while upholding strict WCAG AA accessibility and predictable citizen ergonomics.

- **Multi-Agency Federation Model:** Provides clean base tokens and swappable brand accent slots (`brand-dark`, `brand-light`, `brand-accent`) allowing health, transport, and emergency agencies to maintain clear sub-identities without rebuilding components.
- **Accessible Citizen Service Patterns:** Thoroughly documents multi-step license/permit forms, emergency alert banners, service-finder filters, and plain-English confirmation summaries.
- **Practical Open-Source & Figma Kits:** Delivers maintained HTML/CSS/JS templates (`nsw-design-system`) alongside well-structured Figma component libraries.
- **Balanced Civic Polish:** More visually approachable and layout-flexible than ultra-stark sovereign systems while preserving high-trust government legibility.

## Watch-Outs & Boundaries
NSW's institutional mastheads, waratah branding, and Australian civic palette carry explicit New South Wales government authority.

- Do not copy its official NSW state header, crest, or signature navy-and-red civic theme directly into commercial SaaS products or non-NSW websites.
- While strong for citizen portals, service directories, and step-by-step applications, it is not engineered for ultra-dense B2B analytics tables or real-time telemetry consoles.
- Specifications target `latin` Australian English; Japanese regional or municipal portals should combine NSW's multi-agency theming approach with `digital-agency-jp` form and typography conventions.

## Standout Patterns & Components
- **Agency-Themed Semantic Tokens:** Swappable primary/accent CSS variables preserving contrast minimums across 15 government verticals automatically.
- **Global Alert & Crisis Banners:** High-visibility top-of-page strips distinguishing bushfire/emergency warnings from routine service updates.
- **Citizen Filter & Directory Cards:** Accessible search-and-filter grids helping residents locate clinics, schools, or grant programs cleanly on mobile.
- **Step Indicator & Summary Tables:** Clear vertical/horizontal progress bars paired with editable pre-submission review rows.

## AI Agent Pairing Notes
Reference the NSW Design System when designing multi-department civic portals, state/regional healthcare directories, transit advisories, or public grant applications—especially when multiple sub-brands share one codebase. Scaffold responsive React/Tailwind layouts with `shadcnblocks` and Radix primitives, swapping NSW's civic tokens for a neutral or local `DESIGN.md` from `awesome-design-md`. For Japanese municipal or prefectural multi-portal platforms, pair NSW's brand-slot theming with `digital-agency-jp` (`ふりがな`, `郵便番号自動入力`, `和暦/西暦`) and calibrate via `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`.
