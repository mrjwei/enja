---
id: "stackoverflow-stacks"
name: "Stacks"
name_ja: "Stacks（Stack Overflow デザインシステム）"
organization: "Stack Overflow"
organization_ja: "Stack Overflow"
url: "https://stackoverflow.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
  - "devtools-ai"
sub_sector: "developer-qa-community"
ui_archetypes:
  - "editorial-content"
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Stack Overflow's atomic-CSS-driven technical Q&A design system engineered for dense code-heavy reading, voting/reputation metadata, and fast community workflows."
summary_ja: "Stack Overflowの膨大な技術Q&Aを支えるアトミックCSS基盤のデザインシステム。投票・評判メタデータの視認性とコード混在コンテンツの可読性に最適化。"
keywords_ja:
  - "Stack Overflow"
  - "技術Q&A"
  - "開発者コミュニティ"
  - "アトミックCSS"
  - "コード可読性"
---

## Why Benchmark This
Stacks is Stack Overflow's practical, performance-minded design system built to serve millions of daily developers scanning questions, accepted answers, code diffs, and reputation badges. Before utility-first CSS became mainstream, Stacks pioneered a clean atomic CSS token layer paired with accessible community-publishing patterns.

- **Dense Technical Q&A Hierarchy:** Balances question titles, syntax-highlighted code snippets, vote counters, tag pills, and edit timestamps cleanly without burying actual solutions.
- **Atomic CSS Utility Discipline:** Expresses spacing, color, typography, and layout via composable utility classes (`s-btn`, `s-card`, `d-flex`) engineered for minimal CSS footprint.
- **Reputation & Trust Metadata:** Compact user cards, gold/silver/bronze badge dots, and accepted-answer checkmarks communicate community authority at a glance.
- **Light, Dark & High-Contrast Modes:** Maintains WCAG AA legibility across code blocks and dense comment threads in both light and dark themes.

## Watch-Outs & Boundaries
Stacks reflects Stack Overflow's utilitarian Q&A forum heritage rather than modern interactive AI workspace polish or consumer lifestyle warmth.

- Do not adopt its dense forum row layout or dated badge-pill aesthetics wholesale into contemporary SaaS landing pages or modern developer tools (pair with `vercel-geist` or `github-primer` for visual freshness).
- Its atomic CSS + Stimulus JS architecture does not map directly to React component libraries without rewriting markup into JSX.
- Documentation covers `latin` technical English; Japanese developer Q&A communities (`qiita-vi-components` or Zenn-style apps) must widen line-height on Japanese prose interleaved with inline English code tokens.

## Standout Patterns & Components
- **Q&A Post & Vote Rail:** Classic left-aligned score/bookmark column anchored beside long-form markdown and runnable code blocks.
- **Tag & Category Pill System:** Compact, scannable taxonomy tags supporting muted, moderator, and required tag distinctions cleanly.
- **Compact Inline Comment & Edit Streams:** Ultra-lightweight secondary text tiers keeping clarifications legible without inflating vertical thread length.
- **Accessible Notice & Moderation Banners:** Clear distinction between closed-question notices, duplicate links, and bounty announcements.

## AI Agent Pairing Notes
Reference Stacks when designing developer Q&A knowledge bases, internal engineering wikis, prompt-sharing forums, or community moderation queues. Reconstruct its dense metadata hierarchy using modern Tailwind CSS, `shadcnblocks`, and Radix primitives, pairing Stacks' scannable Q&A layout with a sharper contemporary `DESIGN.md` from `awesome-design-md` (`Vercel` or `Linear` baselines). When building Japanese technical Q&A or engineering portals, consult `locales/en-ja-token-priors.json` (`tech` / `media` medians) and `playbooks/cjk-jp-localization.md` so Japanese explanations around code snippets maintain `body_lh >= 1.65` and clean `禁則処理`.
