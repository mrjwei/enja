---
id: "pinterest-gestalt"
name: "Gestalt"
name_ja: "Gestalt（Pinterest デザインシステム）"
organization: "Pinterest"
organization_ja: "Pinterest（ピンタレスト）"
url: "https://gestalt.pinterest.systems/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
  - "commerce-retail"
sub_sector: "visual-discovery-social"
ui_archetypes:
  - "consumer-mobile-first"
  - "editorial-content"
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
summary_en: "Pinterest's open-source React design system distinguished by performant masonry media grids, dedicated accessibility engineering specs, inclusive copy, and RTL parity."
summary_ja: "PinterestのOSS Reactデザインシステム。高パフォーマンスなメイソンリーグリッド、徹底したアクセシビリティ工学指針、インクルーシブなUXライティング、RTL対応が特長。"
keywords_ja:
  - "Pinterest Gestalt"
  - "メイソンリーグリッド"
  - "ビジュアル発見"
  - "アクセシビリティ"
  - "インクルーシブデザイン"
---

## Why Benchmark This

Gestalt is Pinterest's open-source React design system and a standout industry benchmark for visual-discovery platforms, media-heavy feeds, and engineering-led accessibility documentation. Beyond its famous virtualized masonry layout, Gestalt sets an exceptionally high bar for component-level keyboard, screen-reader, and inclusive-language guidance.

- **Masonry & Media-First Ergonomics:** Solves variable-aspect-ratio image feeds, virtualized scrolling, overlay actions, and non-intrusive visual masks cleanly.
- **Dedicated Accessibility Engineering Docs:** Every component documents explicit ARIA roles, focus restoration, color-blindness safety, and assistive-tech behavior under WCAG AA.
- **Inclusive Content Guidelines:** Thoughtful UX writing standards covering internationalization, respectful error messages, and screen-reader alt-text phrasing.
- **Full Open-Source & RTL Maturity:** Provides maintained `gestalt` React packages, Figma kits, and `multilingual-rtl` layout support.

## Watch-Outs & Boundaries

Gestalt's rounded pill buttons, soft media overlays, and Pinterest red (`#e60023`) accents reflect consumer visual bookmarking rather than dense analytical software. Do not adopt masonry layouts for tabular financial workflows, chronological log streams, or complex multi-step forms where predictable row alignment is essential. In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Pinterest's public web snapshot sits in Cluster 0 (`en-dominant-display`, `body_lh: 1.4`, `head_ls: -0.017`, `scale_ratio: 4.38`, `btn_radius: 16`); do not inherit tight `1.4` body line-height or negative heading tracking for Japanese editorial UI.

## Standout Patterns & Components

- **Virtualized Masonry Grid:** Responsive multi-column media wall maintaining scroll performance and keyboard tab order across dynamic image heights.
- **Media Overlay & Mask Primitives:** Standardized dark gradients and scrims ensuring white save buttons and badges remain readable over bright photography.
- **Accessibility Scorecard & Specs:** Per-component documentation tracking screen-reader labels, keyboard shortcuts, and motion reduction compliance.
- **RTL-Safe Directional Primitives:** Automatic horizontal mirroring for directional icons, drawers, and multi-language feed layouts.

## AI Agent Pairing Notes

Use Gestalt whenever an AI agent designs visual moodboards, creator portfolios, image-heavy commerce discovery feeds, or accessibility checklists for media apps. Implement masonry and card overlays cleanly via `shadcnblocks` and Radix primitives paired with a custom `DESIGN.md` from `awesome-design-md`. When localizing visual-discovery feeds into Japanese, override Pinterest's `public-web-css` snapshot (`body_lh: 1.4`, `head_ls: -0.017`) using `locales/en-ja-token-priors.json` (`media` sector medians: `jp_body_lh: 1.714`, `jp_head_lh: 1.40`) and `playbooks/cjk-jp-localization.md`.
