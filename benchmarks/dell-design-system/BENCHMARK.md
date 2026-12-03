---
id: "dell-design-system"
name: "Dell Design System"
name_ja: "Dell デザインシステム"
organization: "Dell Technologies"
organization_ja: "Dell Technologies（デル・テクノロジーズ）"
url: "https://www.delldesignsystem.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "industrial-hardware"
  - "enterprise-it"
sub_sector: "hardware-enterprise-web"
ui_archetypes:
  - "marketing-brand-system"
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Dell Technologies' cross-surface design system connecting enterprise hardware e-commerce configurators, support portals, and technical infrastructure management consoles."
summary_ja: "エンタープライズ向けハードウェアECの構成画面からサポートポータル、インフラ管理コンソールまでを横断するDell Technologiesの公式デザインシステム。"
keywords_ja:
  - "ハードウェアEC"
  - "エンタープライズIT"
  - "製品構成UI"
  - "サポートポータル"
  - "アクセシビリティ"
---

## Why Benchmark This
Dell Design System bridges a rare combination of high-SKU enterprise hardware commerce, technical support knowledge bases, and infrastructure administration consoles. Its documentation shows how one corporate foundation balances promotional hardware storytelling with dense specification comparison tables.

- **Hardware-to-Console Continuity:** Unifies customer-facing server/PC configurators, driver download portals, and B2B IT fleet management interfaces under predictable token scales.
- **Specification & Comparison Ergonomics:** Clear tabular grids, technical badge hierarchies, and expandable spec drawers help buyers parse complex SKUs without overwhelming vertical scroll.
- **WCAG AA Component Baseline:** Accessible form inputs, modal focus traps, and keyboard-operable tabs backed by documented implementation guidance.
- **Framework Portability:** Provides tokens and open-source web component patterns suited to multi-team enterprise web properties.

## Watch-Outs & Boundaries
Dell's visual language reflects conservative corporate hardware branding and deep B2B procurement workflows.

- Do not lift its corporate blue surfaces, sharp enterprise borders, or hardware-catalog density into playful consumer lifestyle apps or AI creative tools.
- Its extensive enterprise portal assumptions can introduce unnecessary navigation weight for lightweight single-product SaaS apps.
- Primary specification focuses on `latin` typography; Japanese enterprise hardware or procurement portals need adjusted kanji line-heights and localized currency/tax display rules.

## Standout Patterns & Components
- **SKU & Hardware Configurator Rows:** Structured option selectors pairing pricing deltas, compatibility warnings, and inline spec summaries.
- **Technical Filter Sidebars:** Multi-facet checkbox and range filters built for large inventories of drivers, servers, and peripherals.
- **Data Tables & Status Badges:** Compact operational tables displaying warranty status, serial identifiers, and downloadable asset links.
- **Modular Page Grids:** Predictable 12-column responsive breakpoints reconciling editorial hardware banners with structured utility cards.

## AI Agent Pairing Notes
Reference Dell Design System when building B2B hardware configurators, procurement portals, or technical support hubs. Scaffold page layouts with `shadcnblocks` and Radix/TanStack Table primitives, pairing them with a tailored `DESIGN.md` from `awesome-design-md` if a fresher SaaS visual identity is required. When localizing enterprise hardware portals into Japanese, consult `locales/en-ja-token-priors.json` (`industry` and `tech` sector medians) and `playbooks/cjk-jp-localization.md` so dense specification tables maintain readable `1.50+` line-heights without negative heading tracking.
