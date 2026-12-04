---
id: "atlassian-design-system"
name: "Atlassian Design System"
name_ja: "Atlassian デザインシステム"
organization: "Atlassian"
organization_ja: "アトラシアン"
url: "https://atlassian.design/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "work-management-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "ai-native-workspace"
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
summary_en: "Atlassian's comprehensive multi-product SaaS system spanning brand foundations, semantic tokens, accessible React primitives, and visual content guidelines."
summary_ja: "JiraやConfluenceなど複数プロダクトを統合するアトラシアンのデザインシステム。セマンティックトークン、React実装、図解豊富なコンテンツ指針まで網羅しています。"
keywords_ja:
  - "アトラシアン"
  - "B2B SaaS"
  - "ワークフローUI"
  - "デザイントークン"
  - "AIワークスペース"
ai_readiness:
  has_mcp: true
  has_llms_txt: true
  ai_docs_url: "https://atlassian.design/llms.txt"
---

## Why Benchmark This

Atlassian Design System is one of the best-balanced multi-product benchmarks in enterprise SaaS, uniting issue tracking, knowledge bases, and collaborative AI workflows under one coherent grammar. Rather than leaning heavily toward either pure visual branding or raw code packages, it gives equal rigor to brand personality, semantic design tokens, interactive React components, Figma libraries, and plainspoken content design. Its documentation excels at visual diagrams that clarify spacing, elevation, status semantics, and AI interaction affordances—making it an ideal reference when scaling a single B2B tool into an interconnected product suite.

## Watch-Outs & Boundaries

Because Atlassian serves dozens of sprawling enterprise applications, adopting its full token taxonomy, layout chrome, and multi-layered governance verbatim can overwhelm small product teams. Extract its core conventions—semantic color naming, status badges, and inline editing rules—without replicating heavy navigation sidebars or Jira-specific complexity. Additionally, pay attention to `measured_web_tokens` (`scope: "public-web-css"`): Atlassian's public site registers in **Cluster 8 (`en-dominant-trap`)** with negative heading letter-spacing (`-0.015em`) and `40px` pill buttons, reflecting marketing CSS that should not be transplanted blindly into Japanese enterprise workspaces.

## Standout Patterns & Components

- **Semantic token architecture:** Clean abstraction for surfaces, elevation, interaction states, and light/dark theming across complex work surfaces.
- **Work-management UX patterns:** Inline editable fields, drag-and-drop board cards, smart links, lozenges, and non-blocking inline dialogs.
- **Content & AI interaction design:** Action-oriented button copy, empathetic error messaging, and clear attribution/loading patterns for AI-assisted editing.
- **Diagram-rich documentation:** Illustrated anatomy breakdowns showing focus rings, hit areas, and WCAG AA contrast pairings.
- **Open-source Atlaskit packages:** Modular React primitives covering tables, forms, modals, and rich-text editing.

## AI Agent Pairing Notes

Use Atlassian Design System as a structural template for multi-product B2B SaaS, project management workspaces, and collaborative AI tools. Pair its workflow patterns and inline-edit conventions with `shadcnblocks` + Radix primitives for faster Tailwind implementation, and swap in brand colors via a `DESIGN.md` spec from `awesome-design-md`. When localizing an Atlassian-inspired console for Japanese teams, override its Cluster 8 public-web CSS defaults using `locales/en-ja-token-priors.json` (tech sector `jp_head_lh: 1.40`, `jp_body_lh: 1.60–1.70`, zero negative tracking, `4px–8px` radii) and `playbooks/cjk-jp-localization.md`.
