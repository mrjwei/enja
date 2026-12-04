---
id: "ibm-carbon"
name: "Carbon Design System"
name_ja: "Carbon デザインシステム（IBM）"
organization: "IBM"
organization_ja: "IBM"
url: "https://www.carbondesignsystem.com/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
sub_sector: "enterprise-cloud-ai"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
  - "figma-kit"
  - "brand-philosophy"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "IBM's open-source enterprise benchmark featuring component-level WCAG AA accessibility verification, deep data tables and charts, 2x Grid architecture, and transparent governance."
summary_ja: "IBMが公開するエンタープライズ向けデザインシステム。コンポーネント単位のWCAG AAテスト記録、高機能なデータテーブルとチャート群、透明性の高いガバナンスが特長。"
keywords_ja:
  - "IBM Carbon"
  - "エンタープライズUI"
  - "データテーブル"
  - "アクセシビリティ"
  - "デザインシステム"
ai_readiness:
  has_mcp: true
  has_agent_skill: true
  has_llms_txt: true
  ai_docs_url: "https://github.com/carbon-design-system/carbon-mcp"
---

## Why Benchmark This
IBM's Carbon Design System is one of the longest-running, most methodically governed enterprise systems in the world. Spanning all six documentation layers, it excels at operationalizing WCAG AA accessibility testing, multi-tier theme tokens, and complex data-visualization patterns across massive B2B cloud and AI software portfolios.

- **Component-Level Accessibility Verification:** Documents exact keyboard maps, screen-reader announcements, and automated/manual WCAG AA audit coverage per component.
- **Deep Data Tables & Carbon Charts:** Handles expandable rows, batch action toolbars, inline editing, pagination, and enterprise chart suites seamlessly.
- **2x Grid & Architectural Themes:** Four harmonized light/dark neutral themes (`White`, `Gray 10`, `Gray 90`, `Gray 100`) engineered for clean layering without shadows.
- **Transparent Open Governance:** Exemplary contribution model, deprecation lifecycle, and framework parity (React, Web Components, Angular, Figma).

## Watch-Outs & Boundaries
Carbon's sharp `0px` corners, IBM Blue (`#0f62fe`), and IBM Plex geometric rhythm carry an unmistakable IBM corporate footprint.

- Do not lift its sharp rectangular corners (`0px` button radius) and IBM Plex typography verbatim if your brand demands approachable warmth or consumer softness.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), IBM's public web snapshot falls into Cluster 0 (`en-dominant-display`, `scale_ratio: 4.75`, `btn_radius: 0`, `body_ls: 0.01`, `body_lh: 1.5`); keep in mind that marketing hero scales (`4.75x`) differ sharply from Carbon's dense in-app UI grid.
- Primary specs target `latin` enterprise copy; Japanese enterprise portals need wider heading line-height and adjusted cell wrapping in dense Carbon tables.

## Standout Patterns & Components
- **Batch-Action Data Table:** Contextual dark/accent action bar sliding cleanly over table headers when rows are selected.
- **Layered Token Surface Model:** Deterministic `$layer-01` through `$layer-03` nesting tokens replacing arbitrary drop shadows inside nested panels.
- **Carbon Data Visualization:** Accessible categorical palettes, hover tooltips, and zoomable time-series charts engineered for B2B telemetry.
- **Structured Enterprise Forms:** Multi-column fluid and standard form layouts with explicit validation states and helper text placement.

## AI Agent Pairing Notes
Use Carbon as an authoritative accessibility, data-table, and token-layering reference when building enterprise B2B SaaS, AI governance consoles, or cloud admin dashboards. Scaffold components cleanly via `shadcnblocks` and TanStack Table (or `@carbon/react` directly), swapping IBM's `0px` sharp aesthetic for a bespoke `DESIGN.md` from `awesome-design-md` if desired. For Japanese enterprise systems, calibrate typography using `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md` (`head_lh: 1.40`, `body_lh >= 1.50` in tables, avoiding oversized `4.75x` marketing scale ratios).
