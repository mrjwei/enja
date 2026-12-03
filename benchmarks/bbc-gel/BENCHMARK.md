---
id: "bbc-gel"
name: "GEL (Global Experience Language)"
name_ja: "BBC GEL（Global Experience Language）"
organization: "BBC"
organization_ja: "英国放送協会（BBC）"
url: "https://www.bbc.co.uk/gel"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
sub_sector: "broadcast-news-media"
ui_archetypes:
  - "editorial-content"
  - "consumer-mobile-first"
layers_covered:
  - "ux-patterns"
  - "content-guidelines"
  - "brand-philosophy"
scripts:
  - "latin"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "The BBC's multi-device editorial and media framework detailing responsive news grids, accessible media players, typography scales, and global language support."
summary_ja: "BBCのマルチデバイス向け編集・メディア設計フレームワーク。ニュースカード、動画・音声プレイヤー、多様な言語（RTL含む）とWCAG AAを両立する情報設計が学べます。"
keywords_ja:
  - "BBC GEL"
  - "ニュースメディアUI"
  - "アクセシビリティ"
  - "多言語・RTL"
  - "エディトリアル設計"
---

## Why Benchmark This

BBC GEL (Global Experience Language) is a foundational reference for digital journalism, public broadcasting, and multi-device editorial publishing. Serving global audiences across desktop, mobile, connected TV, and radio companions, GEL excels at structuring dense, rapidly updating news and multimedia feeds without sacrificing clarity or WCAG AA accessibility. Its technical guides go deeper than superficial UI kits, dissecting accessible video/audio player controls, live-blogging updates, breaking-news hierarchies, and responsive grid breakpoints that hold up across Latin and right-to-left (`multilingual-rtl`) scripts alike.

## Watch-Outs & Boundaries

GEL is unapologetically media- and editorial-centric. It does not cover enterprise CRUD data tables, multi-step transactional forms, or SaaS workspace chrome, and its visual identity carries distinct British public-broadcasting heritage. Additionally, because GEL focuses on design principles, patterns, and HTML/ARIA technical guidance rather than a single maintained React component package or Figma token pipeline, teams must bring their own implementation primitives.

## Standout Patterns & Components

- **Editorial promo & card grids:** Clear hierarchy for headlines, timestamps, live badges, and media-type indicators across varying viewport densities.
- **Accessible media player guidelines:** Keyboard-operable transport controls, caption/transcript toggles, and audio-description affordances.
- **Multi-script & RTL typography resilience:** Layout and typographic rules engineered to serve dozens of BBC World Service languages seamlessly.
- **Live-event & breaking news patterns:** Chronological stream updates, pinned summaries, and non-disruptive screen-reader live regions.
- **Technical accessibility blueprints:** Component-level ARIA specifications for carousels, tabs, accordions, and navigation menus.

## AI Agent Pairing Notes

Consult BBC GEL when designing news portals, knowledge hubs, video/podcast streaming apps, or multilingual editorial platforms where content scannability and media accessibility are paramount. Pair GEL's editorial card hierarchies and ARIA player guidance with a modern `DESIGN.md` visual baseline from `awesome-design-md` or `DesignMD Library`, and assemble responsive article grids via `shadcnblocks`. If adapting a GEL-style news or media portal for Japan, apply `locales/en-ja-token-priors.json` (media sector `jp_head_lh: 1.40`, `jp_body_lh: 1.71`, `scale_ratio: ~2.46`) and `playbooks/cjk-jp-localization.md` for `禁則処理` and clean headline tracking.
