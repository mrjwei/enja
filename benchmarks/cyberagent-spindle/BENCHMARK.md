---
id: "cyberagent-spindle"
name: "Spindle"
name_ja: "Spindle（サイバーエージェント）"
organization: "CyberAgent"
organization_ja: "サイバーエージェント"
url: "https://spindle.ameba.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
sub_sector: "consumer-web-media"
ui_archetypes:
  - "editorial-content"
  - "consumer-mobile-first"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "wcag-aa"
summary_en: "CyberAgent's Good Design Award-winning system for Ameba web media, featuring a shared brand-to-component glossary, WCAG AA tokens, and open-source UI packages."
summary_ja: "サイバーエージェントがAmeba向けに構築したデザインシステム（グッドデザイン賞受賞）。ブランドから実装までを繋ぐ用語集や明確な設計原則、OSSコンポーネントを公開しています。"
keywords_ja:
  - "サイバーエージェント"
  - "Spindle"
  - "Ameba"
  - "WebメディアUI"
  - "アクセシビリティ"
---

## Why Benchmark This

Spindle is one of Japan's cleanest, most transparent examples of a production consumer-media design system. Built for CyberAgent's Ameba ecosystem and recognized with a Good Design Award, it stands out for bridging brand identity, design governance, and frontend velocity—reportedly tripling development speed through unified primitives. Its documentation follows a crisp overview-to-detail structure anchored by an explicit glossary that aligns designers, writers, and engineers on what constitutes a style, token, or component. Equally valuable is its commitment to WCAG AA accessibility in Japanese consumer publishing, proving high-traffic ad-supported media can remain clean and inclusive.

## Watch-Outs & Boundaries

Spindle is purpose-built for consumer web media, blogging, and content-discovery feeds rather than complex B2B enterprise workflows. It does not offer multi-column financial grids, dense property filters, or intricate back-office CRUD wizards. Also treat its `measured_web_tokens` snapshot (`scope: "public-web-css"`, Cluster 4 pill-consumer, `body_lh: 1.8`, `scale_ratio: 1.69`, `btn_radius: 40`) as a public marketing/portal profile rather than a universal template for dense productivity tables.

## Standout Patterns & Components

- **Shared brand-to-code glossary:** Clear taxonomy distinguishing brand principles, foundation tokens, and reusable React/CSS components so cross-functional teams speak one language.
- **Japanese reading & publishing ergonomics:** Generous line heights, clean article card proportions, `禁則処理` (`line-break: strict`) safety, and restrained `palt` handling for scannable Japanese headlines and long-form blog prose.
- **Accessible consumer UI primitives:** Open-source buttons, links, dialogs, pagination, and toast notifications audited for keyboard navigation and contrast.
- **Consistent overview-to-detail docs:** Predictable component documentation covering intent, accessibility checklist, props, and Do/Don't states.

## AI Agent Pairing Notes

Use Spindle when building Japanese consumer media platforms, creator communities, or mobile-first editorial portals that need OSS implementation patterns alongside strong documentation governance. Pair Spindle's Japanese readability and glossary structure with `shadcnblocks` or its own open-source React primitives, and overlay brand colors via a `DESIGN.md` file from `awesome-design-md-jp`. Cross-reference `locales/en-ja-token-priors.json` (media sector `jp_head_lh: 1.40`, `jp_body_lh: 1.71`, `btn_radius: 4px` or `24px+` pill depending on consumer vs. utility surface) and `playbooks/cjk-jp-localization.md` for `です・ます調` consistency and `表記ゆれ` checks.
