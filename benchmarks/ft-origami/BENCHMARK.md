---
id: "ft-origami"
name: "Origami"
name_ja: "Origami（Financial Times デザインシステム）"
organization: "Financial Times"
organization_ja: "フィナンシャル・タイムズ（FT）"
url: "https://origami.ft.com/"
status: "restricted"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "media-publishing"
  - "fintech-banking"
sub_sector: "financial-news-media"
ui_archetypes:
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "The Financial Times' iconic salmon-pink editorial design system combining newspaper typographic hierarchy, financial market data widgets, and modular web components."
summary_ja: "フィナンシャル・タイムズの象徴的なサーモンピンクを基調としたエディトリアル・デザインシステム。新聞の書体階層と金融データウィジェット、モジュラーUIが特長。"
keywords_ja:
  - "Financial Times"
  - "エディトリアルUI"
  - "金融メディア"
  - "タイポグラフィ階層"
  - "データ可視化"
---

## Why Benchmark This
Origami is one of the web's most enduring editorial and financial-news design systems, governing how the Financial Times blends long-form journalism with live market data. Its architecture offers rare clarity on typographic authority, responsive newsroom grids, and modular front-end governance at publishing scale.

- **Editorial Typographic Authority:** Demonstrates how crisp serif headlines, restrained sans-serif metadata, and disciplined line lengths anchor complex financial reporting.
- **News + Market Data Synergy:** Seamlessly integrates article storytelling alongside live stock tickers, bond yield charts, and economic data tables without visual chaos.
- **Modular Component Engineering:** Long-standing open-source CSS and component packages engineered for fast page loads, paywall clarity, and progressive enhancement.
- **Distinctive Semantic Palette:** Turns iconic FT "salmon" paper surfaces and deep slate/teal accents into high-contrast WCAG AA tokens.

## Watch-Outs & Boundaries
As verified on `2026-12-04`, `origami.ft.com` redirects to an internal Financial Times Okta/Google SSO login wall and `github.com/Financial-Times/origami` returns HTTP 404, so this entry remains marked `restricted` (note that `github.com/ble-ss/Origami` is an unrelated Obsidian theme, not Financial Times Origami). Origami's unmistakable salmon-pink paper tint and broadsheet newspaper hierarchy carry strong Financial Times brand equity.

- Do not copy FT's signature `#fff1e5` salmon background or serif masthead proportions directly unless you intend to evoke financial newsprint—otherwise it reads as derivative imitation.
- It is optimized for content publishing, paywall journeys, and embedded market charts rather than multi-step transactional SaaS consoles or complex enterprise forms.
- Typography rules target `latin` serif/sans pairings; Japanese financial media cannot pair English display serifs directly with heavy Mincho UI labels without testing reading density and weight availability.

## Standout Patterns & Components
- **Broadsheet Grid & Teaser Cards:** Multi-column responsive story grids balancing lead investigative headlines, opinion labels, and compact live-blog timestamps.
- **Paywall & Subscription Banners:** Clear, high-trust conversion modules integrated cleanly into article flow without breaking reader layout stability.
- **Financial Chart & Table Aesthetics:** Minimalist editorial chart styling emphasizing data ink ratio and clear source footnotes.
- **Accessible Editorial Navigation:** Keyboard-friendly mega-menus, topic tags, and skip-links built for heavy content portals.

## AI Agent Pairing Notes
Reference Origami whenever building financial journalism portals, research newsletters, economic data hubs, or editorial SaaS knowledge bases. Implement modern article grids, paywalls, and market cards using `shadcnblocks` and Recharts/TanStack Table, pairing Origami's editorial hierarchy with a neutral or domain-appropriate `DESIGN.md` from `awesome-design-md` (swapping out FT salmon unless intentionally editorial). If localizing financial media into Japanese, apply `locales/en-ja-token-priors.json` (`media` sector medians: `jp_body_lh: 1.714`, `jp_head_lh: 1.40`; Cluster 3 `editorial-serif` insights) and `playbooks/cjk-jp-localization.md`.
