---
id: "mongodb-leafygreen"
name: "LeafyGreen"
name_ja: "LeafyGreen（MongoDB デザインシステム）"
organization: "MongoDB"
organization_ja: "MongoDB"
url: "https://www.mongodb.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "devtools-ai"
  - "enterprise-it"
sub_sector: "cloud-database"
ui_archetypes:
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "MongoDB's open-source React design system for Atlas cloud database consoles, featuring accessible code blocks, light/dark developer themes, and clean technical forms."
summary_ja: "MongoDB Atlasのクラウドコンソールを支えるOSS Reactデザインシステム。読みやすいコードブロック、ライト/ダーク両対応、技術者向け設定フォームが特長です。"
keywords_ja:
  - "MongoDB"
  - "クラウドDB"
  - "開発者コンソール"
  - "コード表示UI"
  - "OSSコンポーネント"
---

## Why Benchmark This
LeafyGreen is MongoDB's open-source React design system powering MongoDB Atlas, Compass, and developer documentation. It is an excellent practical reference for cloud database, vector-search, and AI-data-infrastructure consoles that need crisp code displays, connection wizards, and accessible multi-step cluster configurations.

- **Developer-Friendly Code & Query Primitives:** Polished multi-language code blocks, copyable CLI/connection strings, and inline syntax formatting built directly into the core kit.
- **Balanced Technical Warmth:** Pairs MongoDB's signature forest-green accents (`#00684a` / `#00ed64`) with high-contrast neutral grays across light and dark modes.
- **Accessible Cloud-Console Forms:** Clean validation states, segmented cluster-tier selectors, and keyboard-operable modals meeting WCAG AA standards.
- **Open-Source React + Figma Parity:** Exposes maintained `@leafygreen-ui/*` packages alongside comprehensive usage guidelines and Figma libraries.

## Watch-Outs & Boundaries
LeafyGreen's visual personality and component catalog are tailored squarely to technical developer infrastructure and cloud data platforms.

- Do not copy its bright spring-green dark-mode accents or database connection wizards into consumer e-commerce apps, editorial media, or conservative financial systems.
- Its Emotion-based React component packages carry specific styling assumptions that may conflict with pure Tailwind CSS + shadcn/ui architectures if imported wholesale.
- Documentation covers `latin` developer English; Japanese AI/data-platform consoles must ensure Japanese helper captions around English JSON/MongoDB query snippets maintain readable spacing.

## Standout Patterns & Components
- **Copyable Code & Language Switcher:** Multi-tab code snippets (`Node.js`, `Python`, `Go`, `Shell`) with one-click copy confirmation and line-highlighting support.
- **Wizard & Cluster Tier Cards:** Structured card radios balancing pricing estimates, region flags, and compute specs cleanly without overwhelming new developers.
- **Light & Dark Theme Contrast Pairings:** Carefully calibrated green-on-dark and green-on-light contrast tokens preventing neon glare in dark consoles.
- **Inline Callout & Banner Hierarchy:** Clear visual separation between billing alerts, security advisories, and feature tips.

## AI Agent Pairing Notes
Reference LeafyGreen alongside `hashicorp-helios` and `github-primer` whenever an AI agent builds vector-database consoles, RAG pipeline dashboards, API key portals, or developer onboarding wizards. Recreate its clean code tabs, copy inputs, and configuration cards using `shadcnblocks` and Radix primitives paired with a technical `DESIGN.md` from `awesome-design-md`. When localizing developer consoles into Japanese, apply `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md` so mixed Japanese guidance and monospace code blocks keep `body_lh >= 1.60` and zero negative tracking.
