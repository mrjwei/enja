---
id: "duolingo-brand-guidelines"
name: "Duolingo Brand Guidelines"
name_ja: "Duolingo ブランドガイドライン"
organization: "Duolingo"
organization_ja: "Duolingo（デュオリンゴ）"
url: "https://design.duolingo.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "brand-only"
industry:
  - "education"
sub_sector: "consumer-edtech"
ui_archetypes:
  - "consumer-mobile-first"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "brand-philosophy"
  - "content-guidelines"
scripts:
  - "latin"
  - "multilingual-rtl"
a11y_bar: "unspecified"
summary_en: "Duolingo's expressive brand identity system codifying character illustration geometry, playful display typography, vivid color tokens, and encouraging consumer microcopy."
summary_ja: "幾何学的なキャラクター設計、躍動感のある見出しタイポグラフィ、鮮やかなカラー、学習者を励ますトーン＆マナーを体系化したDuolingoのブランドガイドライン。"
keywords_ja:
  - "EdTech"
  - "ブランドガイド"
  - "ゲーミフィケーション"
  - "イラストレーション"
  - "コンシューマーUI"
---

## Why Benchmark This
Duolingo Brand Guidelines is a masterclass in expressive consumer brand cohesion, proving that a playful mascot-driven identity can still operate with strict geometric discipline. It excels at turning character illustration, motion personality, and encouraging copy into repeatable rules for global consumer teams.

- **Geometric Illustration Construction:** Documents exact grid proportions, rounded stroke terminals, and color constraints so character art stays consistent across squads and markets.
- **Distinctive Verbal Personality:** Writing principles show how to keep feedback witty, encouraging, and concise without becoming irritating during daily learning streaks.
- **Vivid Yet Controlled Color Hierarchy:** Pairs signature Feather Green with disciplined secondary hues and clear contrast pairings across marketing and product surfaces.
- **Global Multilingual Readiness:** Considers how expressive display type and layouts hold up across `latin` and `multilingual-rtl` campaigns.

## Watch-Outs & Boundaries
Duolingo's `brand-only` portal governs visual identity, illustration, and voice rather than interactive web-app engineering components or accessibility testing specs.

- Do not transplant Duolingo's overt gamification, mascot reactions, or bouncy display typography into serious B2B SaaS, institutional finance, clinical healthcare, or civic forms.
- Its `a11y_bar` is `unspecified` in the brand documentation; interactive products inspired by its bright palette must verify WCAG AA text contrast on saturated backgrounds.
- Custom brand fonts and chunky display scales assume Latin letterforms; Japanese consumer EdTech apps need careful CJK font pairing and smaller heading-to-body scale ratios.

## Standout Patterns & Components
- **Character & Shape Grid Rules:** Standardized corner radii, eye proportions, and limb geometry preventing stylistic drift in bespoke illustrations.
- **Expressive Brand Typography:** Clear rules separating chunky display headlines from clean, legible UI body text.
- **Encouraging Microcopy Patterns:** Actionable examples of celebratory streak messages, gentle error nudges, and habit-forming notifications.
- **Color Pairing Guardrails:** Explicit approved versus forbidden color combinations preserving brand vibrancy without muddying hierarchy.

## AI Agent Pairing Notes
Reference Duolingo Brand Guidelines when an AI agent needs to inject cohesive consumer warmth, habit-forming microcopy, or structured illustration direction into EdTech, wellness, or consumer mobile products. Scaffold interactive flows with `shadcnblocks` and Radix primitives, pairing them with a crisp consumer `DESIGN.md` from `awesome-design-md` and strict WCAG AA contrast tokens. When adapting playful consumer brands to Japanese audiences, consult `locales/en-ja-token-priors.json` (Cluster 4 `pill-consumer` medians) and `playbooks/cjk-jp-localization.md` to compress oversized English display ratios (`3.0x–4.0x`) down to `2.0x–2.5x` and keep `body_lh >= 1.60`.
