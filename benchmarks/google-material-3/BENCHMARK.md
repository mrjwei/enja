---
id: "google-material-3"
name: "Material Design (M3)"
name_ja: "Material Design 3（マテリアルデザイン3）"
organization: "Google"
organization_ja: "Google"
url: "https://m3.material.io/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "cross-industry"
sub_sector: "os-platform"
ui_archetypes:
  - "consumer-mobile-first"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "Google's flagship cross-platform design system introducing tonal surface elevation, dynamic HCT color schemes, exhaustive interaction states, and WCAG AA guidance."
summary_ja: "トーンによる階層表現、HCT色空間に基づくダイナミックカラー、網羅的なインタラクション状態定義、WCAG AA基準を備えたGoogleの標準デザインシステム。"
keywords_ja:
  - "マテリアルデザイン"
  - "Google M3"
  - "ダイナミックカラー"
  - "アクセシビリティ"
  - "クロスプラットフォーム"
---

## Why Benchmark This
Material Design 3 (M3) is one of the most thoroughly specified cross-platform design systems in existence, serving as an engineering-grade reference for color math, state layers, and adaptive mobile-to-desktop layouts. Studying M3 alongside Apple HIG clarifies universal interaction mechanics even when building custom web brands.

- **Dynamic HCT Color & Tonal Elevation:** Replaces heavy drop shadows with perceptual tonal surface steps (`surface-container-low` to `highest`) derived mathematically for guaranteed WCAG AA contrast.
- **Exhaustive State-Layer Spec:** Quantifies hover, focus, pressed, and dragged opacity overlays uniformly across every interactive element.
- **Adaptive Canonical Layouts:** Documents responsive navigation rails, bottom bars, and list-detail panes spanning compact phones to large foldables and desktops.
- **Global Script & RTL Depth:** Extensive guidance for `latin` and `multilingual-rtl` mirroring, bidi icons, and open-source Material Web / Compose / Flutter kits.

## Watch-Outs & Boundaries
M3 carries an unmistakable Android/Google visual footprint—large pill FABs, rounded tonal containers, and Material ripple feedback—that can dilute distinct brand identity if applied uncritically on the web.

- Do not adopt Material's signature pill chips, heavy state-layer ripples, or Android top app bars verbatim when designing bespoke desktop SaaS or editorial luxury sites.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Google's public web snapshot falls into Cluster 0 (`en-dominant-display`, `body_lh: 1.5`, `head_ls: -0.01`, `scale_ratio: 3`, `btn_radius: 8`); keep in mind that `m3.material.io` token specs govern product apps rather than marketing CSS.
- Japanese web apps referencing M3 must still adapt headline tracking and CJK line-height explicitly via empirical EN↔JA priors.

## Standout Patterns & Components
- **Tonal Surface Role Matrix:** Clean separation of `primary`, `secondary`, `tertiary`, and `surface` roles with paired `on-*` foreground tokens guaranteeing legibility.
- **Canonical Adaptive Panes:** Supporting-pane, feed, and list-detail responsive templates built cleanly around window size classes.
- **Navigation Bar -> Rail -> Drawer Continuum:** Seamless breakpoint transitions shifting bottom navigation into vertical side rails on tablets and desktops.
- **Accessible Motion & Focus Specs:** Standardized duration/easing tokens alongside clear 3px focus indicators and screen-reader semantics.

## AI Agent Pairing Notes
Use Material Design 3 as a rigorous reference for semantic color-role architecture, state-layer math, and responsive mobile-to-tablet shell transitions. For web SaaS builds, translate M3's clean surface hierarchy into `shadcnblocks` and Radix primitives rather than heavy Material-style ripple wrappers, and pair with a custom visual `DESIGN.md` from `awesome-design-md` to strip away generic Android defaults. For Japanese products, calibrate M3 type scales using `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`, removing any negative heading tracking and raising prose `body_lh` to `1.60+`.
