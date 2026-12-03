---
id: "line-design-system"
name: "LINE Design System"
name_ja: "LINE デザインシステム"
organization: "LY Corporation"
organization_ja: "LINEヤフー株式会社"
url: "https://designsystem.line.me/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
sub_sector: "messaging-superapp"
ui_archetypes:
  - "consumer-mobile-first"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
  - "latin"
a11y_bar: "unspecified"
summary_en: "LY Corporation's mobile messaging and super-app design system articulating platform coherence, tactile consumer micro-interactions, and bilingual Japanese-English UI conventions."
summary_ja: "日本最大級のメッセージング・スーパーアプリLINEの公式デザインシステム。親しみやすいマイクロインタラクション、スタンプ表現、日英のプラットフォーム一貫性を体系化。"
keywords_ja:
  - "LINE"
  - "スーパーアプリ"
  - "モバイルUI"
  - "メッセージング"
  - "マイクロインタラクション"
---

## Why Benchmark This
LINE Design System captures the product design philosophy behind Japan's ubiquitous daily communication and super-app ecosystem. It offers high-signal insights into how a consumer mobile platform maintains recognizable warmth, low-friction daily habit loops, and cross-service cohesion across chat, news, payments, and mini-apps.

- **Super-App Coherence:** Establishes shared visual tokens, header structures, and interaction patterns uniting dozens of diverse consumer mini-services inside one mobile shell.
- **Expressive Chat & Sticker Culture:** Documents how character stickers, reactions, and playful micro-interactions coexist cleanly with high-frequency utility navigation.
- **Japanese Mobile First-Principles:** Designed natively around `cjk-ja` smartphone ergonomics, rapid one-handed scrolling, and familiar Japanese consumer conventions alongside `latin` global releases.
- **Focused Brand Recognition:** Leverages signature LINE Green (`#06c755`) sparingly on high-contrast white/neutral surfaces so user conversations and content stay primary.

## Watch-Outs & Boundaries
LINE Design System is tailored specifically to mobile consumer messaging and super-app ecosystems—not desktop enterprise consoles or complex financial tables.

- Do not force chat-bubble rhythms, playful sticker affordances, or super-app bottom tabs into B2B SaaS workspaces, clinical tools, or formal civic workflows.
- Accessibility specifications are `unspecified` in the public portal; consumer apps referencing LINE's green accents must verify WCAG AA text contrast explicitly (`#06c755` white-text buttons often fall short of 4.5:1 for small text).
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), LINE's public website sits in Cluster 0 (`en-dominant-display`, `body_lh: 1.2`, `scale_ratio: 3.5`, `btn_radius: 8`); never copy `body_lh: 1.2` into Japanese prose or reading views.

## Standout Patterns & Components
- **High-Frequency Mobile List & Action Rows:** Clean Japanese scanning hierarchy balancing avatars, unread badges, timestamps, and single-line previews.
- **Japanese Super-App Microcopy:** Natural, friendly `です・ます調` notifications paired with crisp action verbs and strict `表記ゆれ` control across mini-services.
- **CJK Text & Line-Break Hygiene:** Safe `禁則処理` (`line-break: strict`) inside narrow chat bubbles and rich-menu cards without awkward `palt` body crowding.
- **Mini-App Navigation & Sheet Patterns:** Consistent modal headers and back-navigation conventions keeping users oriented across embedded webviews.

## AI Agent Pairing Notes
Reference LINE Design System when designing Japanese consumer mobile apps, community chat features, LINE Mini App (LIFF) integrations, or super-app service hubs. Build responsive web/mobile components using `shadcnblocks` and Vaul/Radix sheet primitives, paired with a high-contrast `DESIGN.md` from `awesome-design-md-jp`. Strictly override the `body_lh: 1.2` value seen in LINE's `measured_web_tokens` (`scope: "public-web-css"`) via `locales/en-ja-token-priors.json` (`body_lh >= 1.60`, `head_lh: 1.40`) and `playbooks/cjk-jp-localization.md`, and darken green CTA backgrounds where needed for WCAG AA contrast.
