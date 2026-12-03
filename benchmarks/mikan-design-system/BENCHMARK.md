---
id: "mikan-design-system"
name: "mikan Design System"
name_ja: "mikan デザインシステム"
organization: "mikan"
organization_ja: "株式会社mikan"
url: "https://www.figma.com/file/MJiAJCvX3hExiBwRHKWhQT/mikan-Design-System---Public"
status: "figma-only"
last_verified: "2026-12-03"
provenance: "figma-community"
industry:
  - "education"
sub_sector: "mobile-language-learning"
ui_archetypes:
  - "consumer-mobile-first"
layers_covered:
  - "figma-kit"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "mikan's public Figma kit showcasing high-tempo Japanese mobile vocabulary-learning UI structure, bright consumer card hierarchy, and startup component organization."
summary_ja: "英語学習アプリ「mikan」の公開Figmaファイル。テンポの良い語彙学習カードやカラフルなコンシューマー向けモバイルUI、スタートアップ規模の設計整理が学べます。"
keywords_ja:
  - "mikan"
  - "英語学習アプリ"
  - "EdTech"
  - "Figmaキット"
  - "モバイルUI"
---

## Why Benchmark This
mikan Design System offers a candid, practical glimpse into how a popular Japanese consumer EdTech startup structures its mobile product UI inside Figma. Designed for rapid daily flashcard drills and quiz streaks, it highlights lean component organization tailored for small product squads shipping fast on iOS and Android.

- **Japanese Consumer EdTech Reference:** Demonstrates approachable typography, motivating progress accents, and clean mobile quiz-card spacing tuned specifically for Japanese learners (`cjk-ja`).
- **Lean Startup Figma Structure:** Shows how a focused consumer team organizes color styles, buttons, quiz states, and card templates without enterprise governance bloat.
- **High-Tempo Mobile Ergonomics:** Large, unmistakable touch targets support fast repetitive tapping during 4-choice vocabulary drills and review sessions.
- **Friendly Motivational Warmth:** Uses energetic orange/coral highlights and rounded card geometry to keep daily study habits inviting.

## Watch-Outs & Boundaries
This benchmark is a `figma-only` Community file snapshot with no public web documentation site, code package, or formal accessibility verification.

- Do not expect automated agent retrieval of component props, CSS tokens, or behavioral specs—human review inside Figma is required.
- Accessibility criteria are `unspecified`; bright orange/yellow learning accents on white backgrounds must be contrast-checked against WCAG AA before shipping text or interactive controls.
- Its mobile flashcard scope does not cover complex course administration, grading tables, or long-form reading interfaces—pair with `duolingo-brand-guidelines` for brand/illustration rules and `instructure-instui` for full LMS accessibility.

## Standout Patterns & Components
- **Mobile Flashcard & 4-Choice Quiz Cards:** Generous tap targets, clear correct/incorrect feedback states, and uncluttered Japanese-English bilingual term layouts.
- **Japanese Study Microcopy:** Encouraging `です・ます調` prompts and concise streak badges avoiding `表記ゆれ` across proficiency levels.
- **CJK-Safe Mobile Wrapping:** Clean `禁則処理` (`line-break: strict`) handling inside compact quiz options and bilingual example sentences without cramped `palt` body text.
- **Startup-Scale Color & Button Variants:** Focused primary, secondary, and feedback states avoiding over-engineered token abstraction.

## AI Agent Pairing Notes
Use mikan Design System as a lean Japanese mobile EdTech reference alongside `duolingo-brand-guidelines` (for expressive learning personality) and `instructure-instui` (for WCAG AA accessibility rigor). Translate its clean mobile card rhythm into responsive React/Tailwind UI via `shadcnblocks` and a customized `DESIGN.md` from `awesome-design-md-jp`. Apply `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md` so bilingual study cards preserve `body_lh >= 1.60` for Japanese explanations, `head_lh: 1.40`, and crisp CJK font legibility.
