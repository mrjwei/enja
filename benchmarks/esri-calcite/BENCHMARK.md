---
id: "esri-calcite"
name: "Calcite Design System"
name_ja: "Calcite デザインシステム（Esri）"
organization: "Esri"
organization_ja: "Esri（エスリ）"
url: "https://developers.arcgis.com/calcite-design-system/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "industrial-hardware"
sub_sector: "geospatial-gis"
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
summary_en: "Esri's framework-agnostic Web Components system built for ArcGIS geospatial apps, codifying full-bleed map shells, layer trees, action bars, and spatial analytics panels."
summary_ja: "ArcGISなどの空間情報・地図アプリ向けに設計されたEsriのWeb Componentsデザインシステム。地図キャンバス中心のシェル構造やレイヤーツリー、操作パネルを体系化。"
keywords_ja:
  - "GIS・地図UI"
  - "空間データ"
  - "Web Components"
  - "管理コンソール"
  - "レイヤーパネル"
---

## Why Benchmark This
Esri's Calcite Design System is the essential industry benchmark whenever a product centers on interactive maps, geospatial canvases, or spatial analytics. While standard SaaS systems assume scrolling document pages, Calcite solves the ergonomics of keeping a full-viewport map alive underneath floating toolbars, layer trees, and inspector panels.

- **Map-Centric Shell Architecture:** Purpose-built `Shell`, `ShellPanel`, and `ActionBar` primitives frame edge-to-edge spatial viewports cleanly without trapping users in nested scrollbars.
- **Framework-Agnostic Web Components:** Ships Stencil-based custom elements working smoothly across React, Vue, Angular, and vanilla mapping SDKs.
- **Geospatial Hierarchy & Layer Controls:** Polished patterns for toggling map layers, legend symbology, opacity sliders, and coordinate readouts.
- **Light/Dark Map Harmony:** Neutral chrome tokens ensure UI panels remain legible beside bright satellite imagery or dark cartographic basemaps under WCAG AA contrast.

## Watch-Outs & Boundaries
Calcite's specialized viewport shell is overkill—and ergonomically awkward—for standard text-first web apps, forms, or editorial websites.

- Do not adopt full-height fixed map shells or narrow vertical icon rails (`ActionBar`) for multi-page marketing sites, checkout funnels, or prose-heavy knowledge bases.
- Heavy Web Component shadow DOM styling can require extra glue when integrating deeply with utility-first Tailwind CSS setups.
- Documentation covers `latin` cartographic interfaces; Japanese GIS or municipal hazard-map portals must explicitly verify kanji place-name wrapping and mobile sheet heights.

## Standout Patterns & Components
- **Shell & Dual-Side Panels:** Collapsible left/right drawers paired with compact icon rails so analysts can compare layers and attributes while preserving map real estate.
- **Flow & Panel Drill-Downs:** Stackable panel navigation inside fixed sidebars, preventing spatial disorientation during multi-step geoprocessing tools.
- **Filterable Layer & Legend Lists:** Compact drag-reorderable tree items with visibility toggles, badge counts, and quick action menus.
- **Floating Map Toolbars & Popovers:** Crisp elevated controls for measurement, basemap switching, and feature selection overlays.

## AI Agent Pairing Notes
Reach for Calcite Design System first whenever an AI agent is tasked with building GIS dashboards, fleet-tracking maps, urban-planning portals, or location-intelligence tools. Mirror its shell-panel anatomy using `shadcnblocks` and Radix panels around Mapbox/MapLibre/ArcGIS viewports, styled with a neutral technical `DESIGN.md` from `awesome-design-md`. When building Japanese municipal GIS, disaster-map, or logistics consoles, apply `locales/en-ja-token-priors.json` (`industry` or `tech` medians) and `playbooks/cjk-jp-localization.md` so floating panel headers and `郵便番号` / address search inputs stay crisp.
