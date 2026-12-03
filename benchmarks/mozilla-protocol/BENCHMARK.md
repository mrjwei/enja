---
id: "mozilla-protocol"
name: "Mozilla Protocol"
name_ja: "Mozilla Protocol"
organization: "Mozilla"
organization_ja: "Mozilla（モジラ）"
url: "https://protocol.mozilla.org/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
  - "devtools-ai"
sub_sector: "nonprofit-web-brand"
ui_archetypes:
  - "marketing-brand-system"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
  - "brand-philosophy"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Mozilla's open-source web brand system governing mozilla.org and Firefox marketing sites with bold editorial typography, modular campaign blocks, and WCAG AA tokens."
summary_ja: "mozilla.orgやFirefoxのマーケティングサイトを支えるOSS Webブランドシステム。力強いエディトリアル書体、キャンペーン用モジュール群、WCAG AA準拠を提供。"
keywords_ja:
  - "Mozilla Protocol"
  - "ブランドサイト"
  - "Webマーケティング"
  - "OSSデザイン"
  - "アクセシビリティ"
---

## Why Benchmark This
Mozilla Protocol is a clean open-source benchmark for mission-driven web publishing, product marketing sites, and campaign landing pages. Crucially, Mozilla separates Protocol (public brand and marketing web properties) from `firefox-acorn` (browser application UI), offering a textbook example of keeping marketing expressiveness from polluting daily software ergonomics.

- **Purpose-Built Marketing Separation:** Designed explicitly for editorial stories, advocacy campaigns, download pages, and modular landing sections rather than app consoles.
- **Open-Source CSS & Component Architecture:** Lightweight Sass/CSS (`@mozilla-protocol/core`) patterns built for fast static-site performance and progressive enhancement.
- **Bold Typographic Storytelling:** High-contrast headline scales, split-media hero modules, and clean newsletter sign-up banners that remain WCAG AA compliant.
- **Transparent Governance:** Open GitHub contribution workflow serving diverse global Mozilla campaign and localization teams.

## Watch-Outs & Boundaries
Protocol is strictly a marketing and editorial web system—never use it as a blueprint for authenticated SaaS dashboards, complex forms, or productivity software.

- Do not look to Protocol for data tables, multi-step wizard flows, or in-app navigation drawers (reference `firefox-acorn` or `github-primer` instead).
- Its expressive bold display scales and Mozilla campaign aesthetic reflect nonprofit tech advocacy; adapt fonts and colors for commercial B2B or financial brands.
- Token defaults target `latin` marketing pages; Japanese campaign sites using Protocol-like hero layouts must compress oversized display-to-body scale ratios (`3.0x–4.0x` -> `2.0x–2.5x`) and raise heading line-height.

## Standout Patterns & Components
- **Split & Billboard Hero Modules:** Responsive asymmetrical media-and-copy blocks engineered to stack cleanly from desktop widescreens to mobile viewports.
- **Callout & Newsletter Subscription Bands:** High-contrast inline signup forms with clear privacy consent checkboxes.
- **Modular Card & Picto Lists:** Clean icon-and-summary grids presenting product privacy benefits without heavy card clutter.
- **Accessible Navigation & Language Footer:** Clean global header and multi-locale footer switcher built for dozens of international Mozilla sites.

## AI Agent Pairing Notes
Use Mozilla Protocol when an AI agent builds open-source project homepages, developer advocacy sites, nonprofit portals, or product marketing layers paired alongside a separate app-UI benchmark. Implement responsive hero and feature bands quickly with `shadcnblocks` marketing blocks and a tailored `DESIGN.md` from `awesome-design-md`. When localizing marketing landing pages into Japanese, calibrate Protocol's bold display proportions via `locales/en-ja-token-priors.json` (`tech` or `media` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.60–1.71`, zero negative heading tracking) and `playbooks/cjk-jp-localization.md`.
