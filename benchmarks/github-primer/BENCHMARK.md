---
id: "github-primer"
name: "Primer"
name_ja: "Primer（GitHub デザインシステム）"
organization: "GitHub"
organization_ja: "GitHub"
url: "https://primer.style/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "devtools-ai"
  - "enterprise-it"
sub_sector: "developer-platform"
ui_archetypes:
  - "data-intensive-console"
  - "ai-native-workspace"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "GitHub's open-source developer platform design system providing functional theme primitives, Octicons, keyboard-first command workflows, and Copilot-ready UI patterns."
summary_ja: "GitHubを支える開発者プラットフォーム向けOSSデザインシステム。機能的なテーマトークン、Octicons、キーボード中心のワークフローやAI支援UIの設計規範を提供。"
keywords_ja:
  - "GitHub Primer"
  - "開発者ツール"
  - "コードレビューUI"
  - "ダークモード"
  - "AIワークスペース"
---

## Why Benchmark This
Primer is a cornerstone open-source benchmark for developer tools, code-hosting platforms, and AI-assisted engineering workspaces. It shows how to keep massive technical workflows—pull request diffs, issue queues, CI logs, and Copilot panels—calm, scannable, and keyboard-accessible across light, dark, and colorblind-safe themes.

- **Functional Theme Architecture:** Multi-theme token system supporting light, dark, dimmed, and high-contrast modes with specialized diff-green/red accessibility variants.
- **Developer Workflow Primitives:** Polished patterns for inline code diffs, command palettes, reaction pickers, branch selectors, and threaded review comments.
- **Keyboard & Screen-Reader Rigor:** Extensive focus-management rules, shortcut hints, and WCAG AA compliance tailored for power users who rarely touch a mouse.
- **End-to-End Open Ecosystem:** Pairs React/ViewComponents packages, `Primer CSS`, `Octicons`, content guidelines, and official Figma libraries.

## Watch-Outs & Boundaries
Primer's high-utility developer aesthetic—subtle 1px gray borders, monospace code badges, and compact action bars—can feel overly clinical for consumer lifestyle apps or expressive brand marketing.

- Do not adopt Primer's issue-list density or diff-centric color semantics in non-technical consumer flows or celebratory onboarding experiences.
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), GitHub's public marketing snapshot falls into Cluster 0 (`en-dominant-display`, `scale_ratio: 5.71`, `btn_radius: 6`, `body_lh: 1.5`); never confuse marketing hero sizing (`5.71x`) with Primer's compact in-app console scale.
- Primary guidelines target `latin` developer interfaces; Japanese developer portals must carefully manage mixed English identifiers and Japanese explanations (`禁則処理` and spacing).

## Standout Patterns & Components
- **ActionMenu & Command Triggers:** Keyboard-navigable menus, filterable select panels, and split action buttons engineered for nested developer options.
- **Threaded Timeline & Diff Views:** Chronological activity streams interleaving code reviews, CI status checks, and inline AI suggestions cleanly.
- **Semantic Neutral & Border Tokens:** Layered surface tokens (`canvas.default`, `canvas.subtle`, `border.muted`) preserving hierarchy without heavy drop shadows.
- **Accessible Octicon & Label Pairing:** Standardized 16px/24px iconography paired with high-contrast status pills (`Open`, `Merged`, `Draft`).

## AI Agent Pairing Notes
Anchor on Primer whenever an AI agent designs developer consoles, CI/CD pipelines, prompt-evaluation workbenches, or AI coding copilots. Scaffold React/Tailwind implementations rapidly via `shadcnblocks` and Radix primitives (or `@primer/react` directly), optionally layering a sharper visual `DESIGN.md` from `awesome-design-md` if differentiating from GitHub's look. When localizing developer tools for Japanese engineers, consult `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md`—keep inline code tokens crisp while giving Japanese descriptions `body_lh >= 1.60` and zero negative tracking.
