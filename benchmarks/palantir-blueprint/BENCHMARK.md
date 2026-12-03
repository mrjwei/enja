---
id: "palantir-blueprint"
name: "Blueprint"
name_ja: "Blueprint（Palantir デザインシステム）"
organization: "Palantir"
organization_ja: "Palantir（パランティア）"
url: "https://blueprintjs.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "data-analytics-platform"
ui_archetypes:
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Palantir's open-source React UI toolkit built explicitly for high-density desktop analytics workspaces, dark-mode data consoles, and multi-faceted operational filtering."
summary_ja: "高密度なデスクトップ向けデータ分析・運用コンソールに特化したPalantirのOSS Reactツールキット。ダークモード対応、多機能フィルター、濃密な情報表示が特長。"
keywords_ja:
  - "Palantir Blueprint"
  - "高密度UI"
  - "データ分析基盤"
  - "デスクトップSaaS"
  - "Reactツールキット"
---

## Why Benchmark This
Palantir Blueprint (`@blueprintjs/core`) is a legendary open-source React toolkit built unapologetically for desktop-class, data-intensive analytical workspaces. Rather than watering down enterprise controls for casual mobile browsing, Blueprint maximizes information density, keyboard speed, and crisp visual layering for analysts working across complex multi-pane datasets.

- **Unmatched Desktop Data Density:** Compact 24px–30px controls, crisp 1px borders, tight button groups, and virtualized tables let power users inspect vast datasets simultaneously.
- **Light & Dark Analytical Surfaces:** Signature cool-slate light theme (`#f5f8fa`) and deep charcoal dark mode (`#293742`) preserve contrast across multi-panel intelligence workspaces.
- **Rich Operational Primitives:** Includes `Omnibar` command search, multi-select tag inputs, numeric inputs, datetime pickers, and collapsible tree views out of the box.
- **Empirical Functional Alignment:** In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Blueprint lands in Cluster 1 (`convergent-functional`, `body_lh: 1.5`, `scale_ratio: 2.25`, `btn_radius: 4`, `palt: false`), avoiding oversized marketing display traps.

## Watch-Outs & Boundaries
Blueprint explicitly prioritizes desktop workstation ergonomics over mobile responsiveness or narrative consumer UX guidance.

- Never adopt Blueprint directly for mobile-first consumer apps, public civic forms, or touch-first tablets—its compact targets and hover-dependent popovers struggle on small screens.
- Its legacy CSS class architecture (`bp5-*`) and Blueprint-specific Sass variables resist seamless mixing with utility-first Tailwind CSS projects.
- Lacks narrative UX writing guidelines or CJK localization docs; Japanese analytical consoles must widen table row height slightly so kanji characters remain legible at compact sizes.

## Standout Patterns & Components
- **Omnibar & Command Search:** Fast keyboard-invoked `Cmd+K` search overlay filtering entities, actions, and datasets instantaneously.
- **Compact ControlGroups & TagInputs:** Seamlessly joined input-button bars and multi-token filter fields ideal for query builders.
- **PanelStack & Resizable Split Views:** Nested drill-down panels and draggable split panes supporting complex master-detail investigations.
- **Intent-Driven Semantic States:** Consistent `Primary`, `Success`, `Warning`, and `Danger` intent modifiers across buttons, callouts, and tags.

## AI Agent Pairing Notes
Study Blueprint alongside `jpmorgan-salt` and `elastic-eui` whenever an AI agent builds desktop-first intelligence dashboards, AI agent trace explorers, supply-chain consoles, or quantitative workbench tools. Translate Blueprint's compact `ControlGroup`, `Omnibar`, and `4px`-radius Cluster 1 ergonomics cleanly into Tailwind/React using `shadcnblocks` and Radix/cmdk primitives paired with a crisp dark/light `DESIGN.md` from `awesome-design-md`. For Japanese analytical workstations, consult `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md` to ensure compact cells maintain `body_lh >= 1.50` and zero negative tracking.
