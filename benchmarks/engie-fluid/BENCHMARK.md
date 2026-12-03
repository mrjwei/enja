---
id: "engie-fluid"
name: "Fluid"
name_ja: "Fluid（ENGIE デザインシステム）"
organization: "ENGIE"
organization_ja: "ENGIE（エンジー）"
url: "https://www.engie.design/fluid-design-system/"
status: "archived"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "industrial-hardware"
sub_sector: "energy-utilities"
ui_archetypes:
  - "data-intensive-console"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "ENGIE's European energy and utilities design system covering industrial monitoring dashboards, customer portals, and WCAG AA web components; currently flagged as archived."
summary_ja: "欧州エネルギー大手ENGIEの電力・インフラ向けデザインシステム。産業用ダッシュボードと顧客ポータルを対象としていたが、現在は公開終了または移転のためアーカイブ扱い。"
keywords_ja:
  - "エネルギー・インフラ"
  - "産業ダッシュボード"
  - "アーカイブ済み"
  - "デザインシステム"
  - "アクセシビリティ"
---

## Why Benchmark This
ENGIE Fluid illustrates how a large European energy and utility enterprise structured a shared token and web-component layer across customer billing portals and industrial operational tools. Even in archived status, its domain positioning highlights useful lessons for energy-transition and utility platforms.

- **Utility-Grade Dual Surface:** Bridged public customer energy accounts with internal grid-monitoring and field-operations dashboards under one token architecture.
- **Framework-Neutral Web Components:** Prioritized standards-based web components alongside CSS tokens to serve heterogeneous enterprise tech stacks across subsidiaries.
- **WCAG AA Compliance Mandate:** Embedded European public-utility accessibility expectations into color contrast, form validation, and status indicators.
- **Clean Industrial Palette:** Paired recognizable cyan/blue utility trust tones with restrained data-visualization neutrals.

## Watch-Outs & Boundaries
Fluid is currently marked `archived` due to prior URL instability and portal deprecation/relocation; treat it as a historical domain reference rather than an active upstream dependency.

- Do not depend on `engie.design/fluid-design-system/` for live package installs, active Figma syncing, or current design-token maintenance without verifying current availability.
- Its visual identity is tightly bound to ENGIE's corporate energy branding (`latin` European markets) and lacks modern AI workspace or Japanese localization guidance.
- For active industrial and energy console patterns today, prefer actively maintained equivalents such as `siemens-ix` or `aws-cloudscape`.

## Standout Patterns & Components
- **Energy & Utility Token Layer:** Semantic color mappings distinguishing clean-energy status, consumption alerts, and routine telemetry.
- **Customer-to-Operator Controls:** Shared form fields, date pickers, and tabular account summaries scalable from consumer meter portals to enterprise dashboards.
- **Standards-Based Web Components:** Framework-agnostic packaging patterns useful when large industrial orgs maintain Angular, React, and legacy portals simultaneously.
- **Structured Utility Navigation:** Clear separation of account switching, service alerts, and consumption reports.

## AI Agent Pairing Notes
Treat ENGIE Fluid strictly as historical context for energy-sector UX architecture rather than a live code source. When building new energy, smart-grid, or industrial monitoring products, anchor on active systems like `siemens-ix` or `aws-cloudscape`, scaffold responsive dashboards with `shadcnblocks` and Recharts, and apply a modern `DESIGN.md` from `awesome-design-md`. For Japanese energy or utility portals, apply `locales/en-ja-token-priors.json` (`industry` sector medians: `jp_head_lh: 1.46`, `jp_body_lh: 1.60`) and `playbooks/cjk-jp-localization.md` for `和暦/西暦` billing dates and `郵便番号自動入力`.
