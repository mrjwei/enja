---
id: "siemens-ix"
name: "Siemens iX"
name_ja: "Siemens iX（シーメンス）"
organization: "Siemens"
organization_ja: "Siemens（シーメンス）"
url: "https://ix.siemens.io/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "industrial-hardware"
  - "enterprise-it"
sub_sector: "industrial-iot-scada"
ui_archetypes:
  - "data-intensive-console"
  - "omnichannel-physical"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Siemens' open-source industrial IoT and factory-operations design system offering framework-agnostic Web Components, high-contrast alarm tokens, and hardware telemetry layouts."
summary_ja: "シーメンスが公開する産業IoT・工場オペレーション向けOSSデザインシステム。Web Components基盤、高コントラストなアラーム表現、計装テレメトリUIが特長です。"
keywords_ja:
  - "Siemens iX"
  - "産業IoT"
  - "SCADA・制御盤"
  - "Web Components"
  - "ファクトリーUI"
---

## Why Benchmark This

Siemens iX (`@siemens/ix`) is the premier active open-source benchmark for industrial IoT, manufacturing execution systems (MES), energy grids, and SCADA-adjacent control software. Unlike consumer or office SaaS systems, Siemens iX engineers every surface for factory floor operators, control-room engineers, and ruggedized touchscreens where alarm visibility and hardware status precision are critical.

- **Industrial Control-Room Ergonomics:** Offers classic dark ("Classic Dark") and light ("Classic Light") themes tuned for low-light factory control rooms and bright tablet inspections alike.
- **Unambiguous Alarm & Telemetry Semantics:** Codifies distinct alarm severity tokens (`alarm`, `critical`, `warning`, `info`, `success`, `neutral`) separating hardware faults from routine notifications.
- **Framework-Agnostic Web Components:** Ships Stencil-built custom elements with first-class Angular, React, and Vue bindings plus official Figma kits.
- **WCAG AA Industrial Clarity:** Prioritizes crisp iconography, clear active states, and keyboard-operable application frames (`Application`, `Menu`, `Pane`).

## Watch-Outs & Boundaries

Siemens iX's industrial control-room aesthetic—high-contrast teal/cyan highlights on deep slate surfaces and rigid SCADA-like status tiles—feels overly mechanical for consumer lifestyle apps, creative tools, or casual marketing sites. Its Web Component wrappers and industrial alarm severity taxonomy are also specialized for physical machinery and energy telemetry; simplify its alert tiers before applying them to standard B2B CRUD SaaS. Documentation focuses on `latin` engineering English, so Japanese factory or smart-manufacturing consoles must ensure kanji equipment labels remain readable inside compact KPI tiles.

## Standout Patterns & Components

- **Application Shell & Flip Tiles:** Persistent industrial navigation rail paired with KPI tiles capable of flipping or expanding to reveal diagnostic metrics.
- **Severity-Ranked Event & Alarm Lists:** Structured tabular and list rows pinning critical equipment alerts with timestamps and acknowledgment actions.
- **ECharts Industrial Theme Integration:** Coordinated dark/light charting palettes for sensor waveforms, power load curves, and machine uptime gauges.
- **Pane & Category Filter Panels:** Dockable slide-over diagnostic panes preserving live machine telemetry on the primary canvas.

## AI Agent Pairing Notes

Use Siemens iX as the primary benchmark whenever an AI agent designs industrial IoT dashboards, robotics fleet monitors, energy-grid consoles, or hardware diagnostics interfaces. Implement equivalent dark-mode telemetry layouts and alarm badges in React/Tailwind using `shadcnblocks`, Radix, and ECharts/Recharts paired with an industrial `DESIGN.md` from `awesome-design-md`. When localizing industrial or manufacturing consoles for Japan, apply `locales/en-ja-token-priors.json` (`industry` sector medians: `jp_head_lh: 1.46`, `jp_body_lh: 1.60`, adjusting dense telemetry grids to `1.50`) and `playbooks/cjk-jp-localization.md`.
