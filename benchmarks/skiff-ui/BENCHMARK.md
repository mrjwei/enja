---
id: "skiff-ui"
name: "Skiff UI Design System"
name_ja: "Skiff UI デザインシステム"
organization: "Skiff"
organization_ja: "Skiff"
url: "https://skiff.com/ui"
status: "archived"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "devtools-ai"
  - "enterprise-it"
sub_sector: "privacy-collaboration"
ui_archetypes:
  - "ai-native-workspace"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
scripts:
  - "latin"
a11y_bar: "unspecified"
summary_en: "Archived privacy-first workspace UI reference originally published by encrypted mail/docs platform Skiff prior to its 2024 acquisition and shutdown by Notion."
summary_ja: "暗号化メール・ドキュメント基盤Skiffが2024年のNotionによる買収・サービス終了前に公開していたワークスペースUI参照システム（現在はアーカイブ済み）。"
keywords_ja:
  - "Skiff UI"
  - "アーカイブ済み"
  - "プライバシー設計"
  - "ワークスペースUI"
  - "暗号化メール"
---

## Why Benchmark This

Skiff UI Design System remains a notable historical study in calm, modern privacy-first productivity design. Before Skiff's 2024 acquisition by Notion and product sunset, its public `/ui` portal documented how an end-to-end encrypted email, calendar, and collaborative document suite avoided clunky cryptographic UX through serene whitespace, crisp monochrome-plus-warm-orange accents, and streamlined key-verification flows.

- **Calm Privacy-First Aesthetics:** Demonstrated that security-focused workspaces do not have to look intimidating—pairing soft neutral surfaces with subtle elevation and focused typography.
- **Collaborative Workspace Ergonomics:** Illustrated clean inbox/document split panes, distraction-free writing surfaces, and lightweight slash-command interaction habits.
- **Cryptographic Onboarding Simplicity:** Focused on making recovery phrases, encryption badges, and external recipient warnings understandable to everyday non-technical users.
- **Startup-Scale Polish:** Served as a clean example of how small product teams documented core tokens and principles succinctly.

## Watch-Outs & Boundaries

Skiff UI is permanently `archived` following Skiff's 2024 shutdown, and its primary documentation URL (`https://skiff.com/ui`) is likely offline or redirected—never treat it as an active dependency or verified live docs source. Its `a11y_bar` was also `unspecified` in historical records. For active, maintained equivalents covering privacy/security workspaces, use `okta-odyssey`, `firefox-acorn`, `github-primer`, or `vercel-geist` instead.

## Standout Patterns & Components

- **Minimalist Mail & Doc Split Panes:** Restrained sidebar and reading-pane chrome keeping focus firmly on user-authored messages and notes.
- **Human-Friendly Encryption Indicators:** Subtle lock/shield pills and clear plain-language trust prompts around end-to-end encrypted threads.
- **Warm Neutral & Sunset Accent Pairing:** Low-saturation surface tokens paired with sparing coral/orange highlights for primary compose actions.
- **Compact Workspace Toolbar:** Streamlined formatting and action strips avoiding multi-row legacy ribbon clutter.

## AI Agent Pairing Notes

Keep Skiff UI strictly as historical visual inspiration for calm encrypted-communication or minimalist workspace aesthetics—anchor actual production architecture on active systems like `vercel-geist`, `github-primer`, or `okta-odyssey`. Scaffold minimalist workspace layouts in React/Tailwind using `shadcnblocks` and Radix primitives paired with a clean `DESIGN.md` from `awesome-design-md`. When adapting calm collaborative workspaces for Japanese users, apply `locales/en-ja-token-priors.json` (`tech` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.60–1.70`, zero negative tracking) and `playbooks/cjk-jp-localization.md`.
