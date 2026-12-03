---
id: "grafana-ui"
name: "Grafana UI"
name_ja: "Grafana UI"
organization: "Grafana Labs"
organization_ja: "Grafana Labs"
url: "https://developers.grafana.com/ui/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "devtools-ai"
  - "enterprise-it"
sub_sector: "monitoring-telemetry"
ui_archetypes:
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Grafana Labs' open-source dark-first observability UI system providing time-series panel primitives, PromQL/LogQL query editors, and real-time alert controls."
summary_ja: "Grafana Labsによるダークモード基調の可観測性・監視UI向けOSSライブラリ。時系列チャートパネル、クエリエディタ、リアルタイムアラート操作を提供。"
keywords_ja:
  - "Grafana"
  - "監視ダッシュボード"
  - "時系列データ"
  - "ダークモード"
  - "開発者ツール"
---

## Why Benchmark This
Grafana UI (`@grafana/ui`) is a specialized open-source React benchmark for infrastructure monitoring, real-time telemetry, and AI/ML model-ops observability. Born for NOC wallboards and SRE incident response, it prioritizes dark-theme legibility, dense time-series charting, and syntax-aware query authoring.

- **Dark-First Telemetry Ergonomics:** Surface elevation tokens, muted grid borders, and saturated series colors are tuned for dark NOC displays without halation or eye strain.
- **Specialized Query & Time Controls:** Provides rich code/query editor wrappers, relative time-range pickers, and refresh-interval selectors purpose-built for metrics and logs.
- **High-Density Chart Panels:** Standardized panel headers, tooltip legends, threshold lines, and sparkline gauges organize dozens of live metrics per screen.
- **Production React & TypeScript:** Actively maintained open-source components built specifically for plugin extensibility and custom dashboard panels.

## Watch-Outs & Boundaries
Grafana UI is tightly coupled to monitoring dashboards and telemetry plugins rather than general-purpose business workflows.

- Do not adopt its dark-first observability aesthetic, glowing metric palettes, or query-builder chrome for consumer apps, e-commerce checkouts, or form-heavy enterprise HR/ERP workflows.
- Its internal Emotion theming context and Grafana plugin architecture make it cumbersome as a standalone UI kit outside Grafana-adjacent tooling.
- Documentation covers `latin` technical consoles; Japanese SRE or IoT monitoring tools must ensure kanji alert labels and timestamp formats remain crisp inside narrow panel headers.

## Standout Patterns & Components
- **TimeRangePicker & Refresh Controls:** Intuitive relative (`Last 15m`, `Last 24h`) and absolute time-window selector built for rapid incident triage.
- **QueryEditor & Code Input Rows:** Compact collapsible query builders pairing inline syntax hints with execution status indicators.
- **Threshold & Alert Status Badges:** Clear visual distinction between `OK`, `Pending`, `Alerting`, and `NoData` states in dark telemetry views.
- **Synchronized Chart Tooltips & Legends:** Tabular inline chart legends displaying `min`, `max`, `mean`, and `last` values cleanly underneath graphs.

## AI Agent Pairing Notes
Reference Grafana UI when building LLM evaluation dashboards, GPU/API latency monitors, IoT telemetry consoles, or SRE observability views. Reconstruct its panel layout, time-range picker, and dark-surface hierarchy cleanly using `shadcnblocks`, Radix, and Recharts/ECharts paired with a dark developer `DESIGN.md` from `awesome-design-md`. When localizing monitoring dashboards into Japanese, apply `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md`—preserving `1.40` heading line-height and `1.50+` dense table spacing with zero negative tracking on kanji labels.
