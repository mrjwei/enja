---
id: "sap-fiori"
name: "SAP Design System (Fiori)"
name_ja: "SAP Fiori デザインシステム"
organization: "SAP"
organization_ja: "SAP"
url: "https://experience.sap.com/fiori-design-web/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
sub_sector: "erp-enterprise-suite"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "SAP's ERP-scale design system famed for explicit enterprise floorplans—Analytical List Page, Object Page, and Flexible Column Layouts—underpinning WCAG AA business suites."
summary_ja: "ERP大手のSAPによるデザインシステム。分析リスト、オブジェクト詳細、柔軟なマルチカラムなど大規模業務アプリ向けの「フロアプラン」設計思想が最大の強みです。"
keywords_ja:
  - "SAP Fiori"
  - "ERPシステム"
  - "フロアプラン"
  - "高密度業務UI"
  - "デザインシステム"
---

## Why Benchmark This

SAP Fiori is the gold-standard benchmark for architectural "floorplans" in large-scale ERP, supply-chain, procurement, and financial-operations software. Rather than stopping at atomic buttons and inputs, Fiori documents complete page-level blueprints—showing how filters, KPI charts, master-detail columns, and approval footers fit together predictably across thousands of enterprise screens.

- **Canonical Enterprise Floorplans:** Codifies battle-tested page templates including the `Analytical List Page`, `Object Page`, `List Report`, and `Worklist`.
- **Flexible Column Layout:** Smoothly transitions between single-column list, two-column master-detail, and three-column drill-down views within one viewport.
- **Role-Based Task Simplification:** Translates sprawling legacy ERP transaction codes into focused role-tailored web tasks with clear draft/save-state indicators.
- **Cross-Theme Token Maturity:** Modern Horizon theme family combines WCAG AA contrast, light/dark parity, and open-source UI5/Fundamental Library components with Figma kits.

## Watch-Outs & Boundaries

Fiori's structural floorplans are brilliant, yet its SAP-specific UI5 runtime and Horizon visual styling can feel overly corporate for modern developer tools or consumer apps. In `data/measured-web-tokens.json` (`scope: "public-web-css"`), SAP's public web snapshot falls into Cluster 0 (`en-dominant-display`, `scale_ratio: 3.17`, `btn_radius: 8`); keep marketing-site display scales separate from Fiori's compact ERP floorplan spacing. Avoid importing full ERP header bars or legacy UI5 XML templates into lean SaaS codebases—extract the page floorplan logic cleanly instead.

## Standout Patterns & Components

- **Flexible Column Layout (1/2/3-Pane):** Responsive master-detail-subdetail navigation letting operators inspect line items without losing list filter context.
- **Object Page & Header Facets:** Anchor-linked multi-section detail pages pairing sticky KPI headers with structured sub-tables and edit footers.
- **Analytical List Page (ALP):** Combines visual micro-chart filter bars with synchronized operational tables for rapid anomaly drill-downs.
- **Draft Handling & Footer Message Popovers:** Explicit "Draft Saved" indicators paired with bottom-bar validation error popovers on long ERP documents.

## AI Agent Pairing Notes

Use SAP Fiori's floorplan taxonomy whenever an AI agent designs ERP modules, procurement/inventory suites, complex approval workbenches, or multi-pane SaaS workspaces. Build the UI cleanly in React/Tailwind using `shadcnblocks`, Radix, and TanStack Table—adopting Fiori's Flexible Column Layout and Object Page structure—styled with a modern `DESIGN.md` from `awesome-design-md`. When localizing ERP floorplans for Japanese enterprises, apply `locales/en-ja-token-priors.json` (`tech`/`industry` medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.50` in dense tables, zero negative tracking) and `playbooks/cjk-jp-localization.md` with `和暦/西暦` fiscal-year support.
