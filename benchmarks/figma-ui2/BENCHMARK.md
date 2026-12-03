---
id: "figma-ui2"
name: "UI2: Figma's Design System"
name_ja: "UI2：Figma デザインシステム"
organization: "Figma"
organization_ja: "Figma（フィグマ）"
url: "https://www.figma.com/community/file/1271813911103366792"
status: "figma-only"
last_verified: "2026-12-03"
provenance: "figma-community"
industry:
  - "devtools-ai"
sub_sector: "design-tool"
ui_archetypes:
  - "data-intensive-console"
layers_covered:
  - "figma-kit"
  - "visual-tokens"
scripts:
  - "latin"
a11y_bar: "unspecified"
summary_en: "Figma's classic UI2 Figma Community library documenting pro-tool floating inspector panels, compact property rows, and dense canvas-workspace controls."
summary_ja: "FigmaのクラシックなプロダクトUI「UI2」のFigmaコミュニティ公開ライブラリ。高密度な右インスペクターパネルやツールバー、キャンバス操作UIの設計参考。"
keywords_ja:
  - "Figma UI2"
  - "デザインツール"
  - "インスペクター"
  - "高密度UI"
  - "AIワークスペース"
---

## Why Benchmark This
UI2 is Figma's canonical Figma Community reference for dense, mouse-and-keyboard creative tooling. Unlike marketing websites, UI2 reveals how a multiplayer canvas application organizes hundreds of numeric coordinates, auto-layout toggles, and layer trees inside 240px–280px sidebars without overwhelming the central viewport.

- **Pro-Tool Inspector Density:** Demonstrates ultra-compact 24px–28px input rows, icon-paired numeric scrubbers, and collapsible property sections suited to creative and AI workspaces.
- **Variable & Token Discipline:** Showcases Figma Variables and semantic light/dark surfaces tuned to remain neutral behind vibrant user artwork.
- **Multiplayer Canvas Chrome:** Clean patterns for cursor presence, floating toolbars, quick-action menus, and unobtrusive zoom/status pills.
- **Direct Component Anatomy:** Inspectable auto-layout frames, variant states, and tight icon-spacing metrics inside Figma itself.

## Watch-Outs & Boundaries
UI2 is a `figma-only` community file representing Figma's pre-UI3 interface era, and it must not be treated as a general consumer web system.

- Do not copy its tiny 11px–12px control labels or dense numeric scrubbers into consumer apps, public forms, or Japanese B2B workflows where kanji complexity makes micro-text illegible.
- Accessibility specifications are `unspecified` in the Figma file; teams must independently verify keyboard traversal and WCAG AA contrast on subtle gray dividers.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Figma's public marketing snapshot falls into Cluster 8 (`en-dominant-trap`, `body_lh: 1.45`, `body_ls: -0.014`, `head_ls: -0.013`, `btn_radius: 40`); never conflate Figma's marketing-site CSS with its in-app canvas UI or Japanese UI norms.

## Standout Patterns & Components
- **240px Property Inspector Panels:** Tabular numeric grids, inline alignment icon strips, and linked-input lock toggles.
- **Collapsible Layer & Asset Trees:** Compact nested indentation with hover-only visibility/lock icons reducing visual noise.
- **Compact Segmented & Icon Controls:** High-precision toggle groups and dropdown triggers sharing tight 2px–4px radii inside tool panels.
- **Light & Dark Canvas Chrome:** Low-chroma neutral gray tokens isolating UI controls from user-authored design canvases.

## AI Agent Pairing Notes
Reference UI2 when designing AI canvas editors, node-graph tools, design-to-code workbenches, or parameter-heavy inspector sidebars. Implement interactive controls cleanly using `shadcnblocks` and Radix primitives with explicit compact sizing classes, and pair with a crisp technical `DESIGN.md` from `awesome-design-md`. If localizing an inspector-style workspace for Japanese users, strictly override UI2's micro-text and Figma's Cluster 8 web snapshot via `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md`, using `12px–14px` minimum Japanese UI labels with zero negative tracking.
