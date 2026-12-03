---
id: "microsoft-fluent-2"
name: "Fluent Design System (Fluent 2)"
name_ja: "Fluent Design System（Fluent 2）"
organization: "Microsoft"
organization_ja: "Microsoft（マイクロソフト）"
url: "https://fluent2.microsoft.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "cross-industry"
  - "enterprise-it"
sub_sector: "os-productivity-suite"
ui_archetypes:
  - "data-intensive-console"
  - "ai-native-workspace"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "Microsoft's cross-platform Fluent 2 system uniting Windows, Office, Teams, and Copilot AI workspaces with semantic design tokens, React components, and Figma parity."
summary_ja: "Windows、Office、Teams、Copilot AIワークスペースを統合するMicrosoftのFluent 2。セマンティックトークン、Reactコンポーネント、RTL対応まで体系化。"
keywords_ja:
  - "Fluent 2"
  - "Microsoft"
  - "AIワークスペース"
  - "生産性ツール"
  - "デザインシステム"
---

## Why Benchmark This
Fluent 2 is Microsoft's unified design system bridging Windows native surfaces, Microsoft 365 productivity suites, Teams collaboration, and embedded AI Copilot panels. For teams building multi-surface enterprise productivity or AI-assisted workspaces, it offers deep guidance on token portability, elevation materials, and cross-platform consistency.

- **Productivity & AI Workspace Fluency:** Models how inline AI suggestions, side-pane copilots, and collaborative ribbons coexist inside dense document and chat workflows.
- **Cross-Platform Token Architecture:** Structured semantic color, typography, stroke, and corner-radius tokens adapting coherently across Web, Windows, iOS, and Android.
- **Open-Source React & Web Components:** Production `@fluentui/react-components` (v9) suite engineered with Griffel CSS-in-JS, strong keyboard support, and WCAG AA accessibility.
- **Global & RTL Readiness:** Extensive support for `latin` and `multilingual-rtl` enterprise deployments alongside official Figma UI kits.

## Watch-Outs & Boundaries
Fluent 2 carries deep Microsoft ecosystem assumptions—Mica/Acrylic translucent materials, Windows-centric window chrome, and Teams-like ribbon density.

- Do not copy Windows-specific translucent materials or dense Office toolbars verbatim into lean consumer mobile apps or minimalist editorial sites.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Microsoft's public web snapshot falls into Cluster 8 (`en-dominant-trap`, `head_ls: -0.015`, `scale_ratio: 3.75`, `btn_radius: 40`); do not mistake marketing-site pill buttons and negative heading tracking for Fluent 2's `4px–8px` in-app productivity tokens or safe Japanese CSS.
- Primary specs assume `latin` typography; Japanese Office-grade tools require wider heading line-heights and stripped negative tracking.

## Standout Patterns & Components
- **Semantic Neutral & Brand Ramps:** Systematic `NeutralBackground1`–`6` and `BrandBackground` tokens cleanly separating nested panes without heavy drop shadows.
- **Copilot & Contextual AI Surfaces:** Clean distinction between AI-generated drafts, user-edited content, and citation/attribution pills.
- **Accessible Tree, DataGrid & Toolbar Controls:** Keyboard-first roving tabindex and screen-reader announcements across complex productivity widgets.
- **Multi-Mode Light, Dark & High Contrast:** Built-in Windows High Contrast (`forced-colors`) awareness alongside standard light and dark themes.

## AI Agent Pairing Notes
Reference Fluent 2 when designing AI-native productivity suites, enterprise collaboration workspaces, or cross-platform desktop/web SaaS. Scaffold React/Tailwind layouts with `shadcnblocks` and Radix primitives (or `@fluentui/react-components` directly), paired with a custom `DESIGN.md` from `awesome-design-md` if avoiding an overtly Microsoft look. For Japanese productivity apps, explicitly counteract the Cluster 8 public-web snapshot using `locales/en-ja-token-priors.json` (`tech` medians) and `playbooks/cjk-jp-localization.md` (`head_lh: 1.40`, zero negative tracking, compact `4px–8px` button radii).
