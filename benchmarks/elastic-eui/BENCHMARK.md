---
id: "elastic-eui"
name: "Elastic UI (EUI)"
name_ja: "Elastic UI（EUI）"
organization: "Elastic"
organization_ja: "Elastic"
url: "https://eui.elastic.co/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "search-observability"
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
summary_en: "Elastic's Kibana-grade open-source React library tailored for search query bars, log inspection tables, detail flyouts, and dense observability telemetry consoles."
summary_ja: "Kibanaを支えるElasticのOSS Reactコンポーネントライブラリ。検索クエリバー、ログ閲覧テーブル、詳細フライアウトなど高密度な可観測性コンソールに最適化。"
keywords_ja:
  - "可観測性UI"
  - "検索クエリ"
  - "ログビューア"
  - "管理コンソール"
  - "OSSコンポーネント"
---

## Why Benchmark This
Elastic UI (EUI) is a premier open-source React benchmark for search, security analytics, and observability software. Born inside Kibana, it solves complex interactions around structured query authoring, time-range scrubbing, and inspecting raw JSON or log records without forcing users out of context.

- **Search & Query UX Mastery:** Provides dedicated search bars with syntax highlighting, filter tokens, and quick time-range pickers engineered for technical operators.
- **Flyout & Master-Detail Patterns:** Slide-over flyout drawers let analysts inspect full document payloads or stack traces while keeping underlying log tables visible.
- **Dense Telemetry Ergonomics:** Compact tables, monospace code blocks, and collapsible sidebars pack high signal density into 16:9 widescreen workspaces.
- **Strong Accessibility & Figma Parity:** Maintains WCAG AA compliance across light and dark themes alongside comprehensive React TypeScript components and Figma libraries.

## Watch-Outs & Boundaries
EUI is heavily specialized for developer telemetry, search analytics, and security operations rather than editorial storytelling or consumer apps.

- Do not adopt its dense flyout-and-query-bar ergonomics for marketing pages, e-commerce storefronts, or simple consumer onboarding flows.
- Its Emotion/CSS-in-JS styling architecture and EUI-specific layout wrappers can feel opinionated if mixed into pure Tailwind CSS + shadcn/ui projects.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Elastic UI's public docs snapshot falls into Cluster 7 (`monochrome-minimal`) with an unusually tight `body_lh: 1.14` and `btn_radius: 2`; never copy `1.14` line-height into prose or Japanese UI.

## Standout Patterns & Components
- **Super Date Picker & Query Bar:** Combined KQL/filter query input with relative/absolute time-window presets and refresh controls.
- **Resizable Flyout Drawers:** Multi-depth slide-over panels for viewing individual log events, JSON diffs, and alert rules without page navigation.
- **In-Memory & Virtualized Data Grids:** High-throughput tables with column sorting, custom cell renderers, and inline filter toggles.
- **Callouts & Toast Queueing:** Non-intrusive operational notifications designed for long-running queries and cluster health alerts.

## AI Agent Pairing Notes
Study Elastic UI whenever an AI agent designs log explorers, AI observability consoles, RAG trace viewers, or search-driven B2B analytics dashboards. Translate its query-bar, time-picker, and flyout patterns into `shadcnblocks` and TanStack Table primitives, paired with a crisp technical `DESIGN.md` from `awesome-design-md`. If localizing observability consoles into Japanese, strictly override the public-web `1.14` measurement using `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md` (`body_lh >= 1.50` for dense grids, `head_lh: 1.40`).
