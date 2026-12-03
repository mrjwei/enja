---
id: "paqt-graphite"
name: "Graphite"
name_ja: "Graphite（PAQT デザインシステム）"
organization: "PAQT"
organization_ja: "PAQT"
url: "https://graphitedesignsystem.com/getting-started/overview/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "cross-industry"
sub_sector: "agency-general-purpose"
ui_archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "PAQT's agency-crafted, brand-neutral design system delivering modular WCAG AA UI tokens, accessible forms, and adaptable foundations for bespoke B2B software."
summary_ja: "受託開発エージェンシーPAQTによる汎用デザインシステム。特定ブランドに偏らない中立的なトークン設計、WCAG AA準拠、カスタム業務Web向けの柔軟な基盤が特長。"
keywords_ja:
  - "汎用デザインシステム"
  - "エージェンシー基盤"
  - "業務Web"
  - "アクセシビリティ"
  - "モジュラーUI"
---

## Why Benchmark This

Graphite is a pragmatic agency-built general-purpose design system created by PAQT to accelerate custom client web applications without imposing heavy Big Tech visual signatures. Unlike sprawling enterprise suites tailored to a single corporation, Graphite focuses on clean modular spacing, straightforward accessible controls, and adaptable neutral surfaces.

- **Brand-Neutral Foundations:** Uses restrained grays, clean semantic tokens, and adaptable typography scales designed to accept client brand skins effortlessly.
- **Practical Form & Console Coverage:** Balances everyday B2B workflow forms, validation states, and structured tables without unnecessary enterprise navigation bloat.
- **WCAG AA Accessibility Defaults:** Builds accessible keyboard traversal, focus rings, and readable contrast pairings directly into its core open-source components.
- **Lean Adoption Footprint:** Useful architectural template for boutique product studios maintaining a repeatable multi-client starter baseline.

## Watch-Outs & Boundaries

Because Graphite comes from a smaller agency ecosystem than `ibm-carbon` or `google-material-3`, its community footprint, third-party integration ecosystem, and release velocity are narrower. Always check package maintenance cadence before taking a direct runtime dependency, and supplement it with domain-specific patterns (such as `jpmorgan-salt` for institutional density or `govuk-design-system` for complex multi-step forms). Documentation targets `latin` English; Japanese client deployments need CJK font tuning and localized form patterns.

## Standout Patterns & Components

- **Adaptable Core Token Layer:** Clean separation of neutral surfaces, semantic feedback roles, and primary brand accents for multi-client theming.
- **Standardized Form & Validation Controls:** Consistent label positioning, inline helper hints, and accessible error alerts across inputs and selectors.
- **Modular Table & Card Primitives:** Straightforward layout blocks supporting CRUD SaaS views without complex proprietary table abstractions.
- **Clear Onboarding Docs:** Concise getting-started documentation structured for rapid developer handoff.

## AI Agent Pairing Notes

Reference Graphite alongside `goodpatch-sparkle` when studying how agencies structure clean, brand-agnostic starter systems for custom B2B software. Implement UI quickly in React/Tailwind using `shadcnblocks` and Radix primitives paired with a client-specific `DESIGN.md` from `awesome-design-md` or `DesignMD Library`. When adapting a general-purpose agency baseline for Japanese client projects, apply `locales/en-ja-token-priors.json` (`tech` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.60–1.70`, zero negative tracking) and `playbooks/cjk-jp-localization.md` with `ふりがな` and `郵便番号自動入力`.
