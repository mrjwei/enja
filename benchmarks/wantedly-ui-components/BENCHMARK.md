---
id: "wantedly-ui-components"
name: "Wantedly UI Components"
name_ja: "Wantedly UI コンポーネント"
organization: "Wantedly"
organization_ja: "ウォンテッドリー株式会社"
url: "https://www.figma.com/file/9SB5TMb2OnmYge9Kc2V2ed/Wantedly-UI-Components-Community"
status: "figma-only"
last_verified: "2026-12-03"
provenance: "figma-community"
industry:
  - "media-publishing"
  - "enterprise-it"
sub_sector: "recruiting-social"
ui_archetypes:
  - "consumer-mobile-first"
  - "editorial-content"
layers_covered:
  - "figma-kit"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "Wantedly's community Figma UI kit showcasing Japanese recruiting-social card anatomy, bright cyan-led consumer action hierarchy, and mobile-friendly profile layouts."
summary_ja: "ビジネスSNS・採用プラットフォームWantedlyのコミュニティ公開Figmaキット。日本語の募集カード構成、爽やかなシアン基調の導線、モバイル対応UIの参考に。"
keywords_ja:
  - "Wantedly"
  - "採用プラットフォーム"
  - "Figmaキット"
  - "ビジネスSNS"
  - "日本語UI"
---

## Why Benchmark This
Wantedly UI Components is a useful Japanese community Figma reference from one of Japan's best-known career-networking and recruiting-media platforms. Unlike austere B2B HR compliance tools (`smarthr-design-system`), Wantedly illustrates how a Japanese work-related platform adopts an approachable, editorial consumer-social tone to highlight company culture and casual career discovery.

- **Japanese Recruiting-Media Card Anatomy:** Shows how company story photos, role tags, team member avatars, and Japanese job titles balance cleanly inside scannable feed cards.
- **Social-Editorial Hybrid:** Bridges consumer-friendly profile/feed browsing with structured B2B employer posting interfaces.
- **Inspectable Figma Component Kit:** Provides community-accessible button variants, form inputs, avatar stacks, and navigation primitives tailored for `cjk-ja` text lengths.
- **Bright Approachable Palette:** Uses signature cyan (`#21bddb`) and clean white editorial canvases to differentiate from traditional, rigid Japanese job-board aesthetics.

## Watch-Outs & Boundaries
Wantedly UI Components is strictly a `figma-only` Community file lacking public prose UX guidelines, maintained npm code packages, or WCAG audit documentation (`a11y_bar: unspecified`).

- Do not assume AI agents can read live API specs from the Figma link—manual inspection is needed, and cyan-on-white small text or buttons must be darkened/checked for WCAG AA contrast.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Wantedly's public site sits in Cluster 4 (`pill-consumer`, `btn_radius: 40`, `scale_ratio: 5.14`, `palt: true`, `body_lh: 1.57`); avoid copying the `5.14x` marketing hero scale into dense B2B recruiter consoles.
- For deep Japanese HR form workflows and accessibility governance, pair Wantedly with `smarthr-design-system` or `seek-braid`.

## Standout Patterns & Components
- **Job & Story Feed Cards:** Clean visual hierarchy balancing cover photography, Japanese role headlines (`禁則処理` safe line breaks), and subtle bookmark/interest triggers.
- **Japanese Profile & Career Forms:** Structured input rows mindful of `ふりがな`, `郵便番号自動入力`, and `全角/半角変換` alongside polite `です・ます調` recruiting copy free of `表記ゆれ`.
- **Consumer-Friendly Pill CTAs:** Rounded `40px` pill action patterns for lightweight social actions ("話を聞きに行きたい"), paired with restrained `palt` on display headings only.
- **Team & Avatar Clusters:** Compact overlapping member chips conveying workplace atmosphere quickly.

## AI Agent Pairing Notes
Reference Wantedly UI Components alongside `seek-braid` (for employment-marketplace architecture) and `smarthr-design-system` (for WCAG AA Japanese HR forms) when designing Japanese career platforms, talent marketplaces, or community media. Scaffold responsive React/Tailwind cards using `shadcnblocks` and a customized `DESIGN.md` from `awesome-design-md-jp`, verifying cyan contrast against WCAG AA. Apply `locales/en-ja-token-priors.json` (`tech` medians) and `playbooks/cjk-jp-localization.md`—compressing `5.14x` marketing ratios down to `2.0x–2.5x` and maintaining `body_lh >= 1.60`.
