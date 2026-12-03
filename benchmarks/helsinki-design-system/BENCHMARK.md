---
id: "helsinki-design-system"
name: "Helsinki Design System (HDS)"
name_ja: "ヘルシンキ・デザインシステム（HDS）"
organization: "City of Helsinki"
organization_ja: "ヘルシンキ市"
url: "https://hds.hel.fi/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "public-sector"
  - "healthcare-welfare"
sub_sector: "municipal-government"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "The City of Helsinki's approachable municipal design system featuring trilingual Finnish/Swedish/English parity, WCAG AA React components, and distinctive civic koro graphics."
summary_ja: "ヘルシンキ市の公式自治体デザインシステム。フィンランド語・スウェーデン語・英語の3言語対応、WCAG AA準拠のReactコンポーネント、親しみやすい公共デザインが特徴。"
keywords_ja:
  - "自治体UI"
  - "ヘルシンキ市"
  - "多言語対応"
  - "アクセシビリティ"
  - "公共サービス"
---

## Why Benchmark This
Helsinki Design System (HDS) is a standout municipal civic benchmark showing that public-sector portals do not have to look sterile or bureaucratic. Built for residents navigating schools, transit, healthcare, and city permits, it pairs warm Nordic civic personality with strict multilingual accessibility.

- **Trilingual Municipal Architecture:** Engineered from the ground up to support Finnish, Swedish, and English side by side—handling long compound words cleanly inside navigation and buttons.
- **Approachable Civic Warmth:** Balances friendly pastel-and-bold civic palettes with high-contrast WCAG AA text/input pairings and signature geometric "koro" wave dividers.
- **Full Open-Source & Figma Parity:** Provides maintained React and Core CSS packages (`hds-react`, `hds-core`) alongside well-documented Figma libraries.
- **City-Scale Pattern Breadth:** Covers municipal service announcements, complex citizen forms, cookie consent banners, and neighborhood event cards.

## Watch-Outs & Boundaries
HDS's signature koro wave motifs, Nordic city palette, and Helsinki-specific branding belong uniquely to the City of Helsinki.

- Do not lift Helsinki's koro wave dividers or municipal colors directly into private SaaS products or non-Finnish government portals.
- Its component proportions accommodate lengthy Finnish compound words; Japanese interfaces have very different horizontal-compression and vertical-density dynamics.
- While strong on civic forms and municipal portals, HDS is not designed for high-density financial analytics or real-time developer telemetry.

## Standout Patterns & Components
- **Compound-Word-Resilient Navigation:** Header menus, language switchers, and button labels engineered to wrap gracefully without breaking visual alignment across FI/SV/EN.
- **Accessible Citizen Form Controls:** Clear date inputs, file uploaders, steppers, and inline validation adhering strictly to WCAG AA focus and contrast standards.
- **Civic Announcement & Cookie Banners:** Transparent, non-manipulative consent and emergency notice patterns suited to trusted public websites.
- **Semantic City Palette Tokens:** Structured color hierarchies pairing friendly civic accents with accessible dark-ink foregrounds.

## AI Agent Pairing Notes
Reference Helsinki Design System alongside `digital-agency-jp` and `nsw-design-system` when designing municipal portals, public-transit apps, civic healthcare hubs, or multilingual community platforms. Scaffold responsive React/Tailwind layouts with `shadcnblocks` and Radix primitives, swapping Helsinki's signature koro graphics for a local brand `DESIGN.md` from `awesome-design-md`. When building Japanese municipal or welfare portals, pair HDS's warm civic tone with `digital-agency-jp`'s `ふりがな`, `郵便番号自動入力`, and `和暦/西暦` patterns, calibrated via `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`.
