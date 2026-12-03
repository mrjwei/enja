---
id: "expo-2025-design-system"
name: "EXPO 2025 Design System"
name_ja: "大阪・関西万博 デザインシステム"
organization: "Japan Association for the 2025 World Exposition"
organization_ja: "2025年日本国際博覧会協会"
url: "https://www.expo2025.or.jp/overview/design_system/"
status: "active"
last_verified: "2026-12-03"
provenance: "brand-only"
industry:
  - "public-sector"
  - "travel-hospitality"
sub_sector: "world-expo-event"
ui_archetypes:
  - "omnichannel-physical"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
  - "latin"
a11y_bar: "unspecified"
summary_en: "The Osaka-Kansai World Expo 2025 visual system governing logo/mascot combinations, wayfinding signage, packaging, social media, and physical installations across Japan and global audiences."
summary_ja: "大阪・関西万博のロゴ・公式キャラクター活用から会場サイン、パッケージ、SNS、物理展示空間までを統一された視覚言語で規定する2025年日本国際博覧会協会のシステム。"
keywords_ja:
  - "大阪・関西万博"
  - "イベントデザイン"
  - "サイン計画"
  - "ブランドシステム"
  - "オムニチャネル"
---

## Why Benchmark This
The EXPO 2025 Design System is a compelling Japanese public-event benchmark illustrating how an international mega-event coordinates thousands of external vendors, pavilions, and licensed goods under a single cohesive visual system. It bridges bold graphic identity with physical venue wayfinding and bilingual digital communications.

- **Multi-Vendor Governance Scale:** Provides unambiguous rules for logo lockups, mascot ("Myaku-Myaku") integration, and third-party co-branding across merchandise and digital banners.
- **Physical-to-Digital Continuity:** Translates cellular/organic graphic motifs cleanly across venue signage, directional pictograms, packaging, and social media graphics.
- **Bilingual Public Reach:** Coordinates `cjk-ja` and `latin` typography for domestic Japanese citizens and international visitors alike.
- **Distinctive Visual Grammar:** Demonstrates how modular graphic elements ("ID elements") can flex creatively without losing instant event recognition.

## Watch-Outs & Boundaries
EXPO 2025 is a `brand-only` mega-event identity and signage manual, not an interactive web-application UI kit or WCAG-audited form system, and carries post-event archival risk.

- Do not treat this guideline as a specification for ticketing web apps, reservation queues, or accessible form validation—pair it with `digital-agency-jp` or `govuk-design-system` for interactive booking flows.
- Its vibrant red/blue organic motifs are deeply tied to the Expo 2025 event identity and should never be copied literally into unrelated corporate or civic products.
- Public accessibility criteria are `unspecified` in the brand overview; digital event portals must explicitly test WCAG AA contrast and `禁則処理` line-breaking.

## Standout Patterns & Components
- **Modular Graphic "ID" Elements:** Flexible organic frames and cellular connectors enabling varied layouts across posters, merchandise, and digital headers.
- **Mascot & Emblem Lockup Rules:** Explicit clearance, scale, and forbidden-combination matrices protecting brand integrity across partner media.
- **Venue Wayfinding & Signage Logic:** High-visibility directional hierarchies built for crowded physical environments and multilingual visitors.
- **Bilingual Japanese Microcopy:** Consistent `です・ます調` public announcements and `表記ゆれ` prevention across event collateral.

## AI Agent Pairing Notes
Study the EXPO 2025 Design System when structuring brand governance rules for large multi-partner events, cultural festivals, or omnichannel campaigns. For interactive event ticketing, venue maps, or visitor apps, pair its omnichannel structure with `shadcnblocks` form/booking flows, `digital-agency-jp` accessibility guardrails, and a custom `DESIGN.md` from `awesome-design-md-jp`. Apply `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md` so Japanese event headlines avoid negative tracking (`head_lh: 1.40`) and prose maintains `body_lh >= 1.60` with strict `禁則処理`.
