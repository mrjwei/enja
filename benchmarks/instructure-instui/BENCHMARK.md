---
id: "instructure-instui"
name: "InstUI"
name_ja: "InstUI（Instructure デザインシステム）"
organization: "Instructure"
organization_ja: "Instructure（インストラクチャー）"
url: "https://instructure.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "education"
sub_sector: "lms-edtech"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Instructure's production open-source React library powering Canvas LMS, rigorously tested with screen readers for inclusive academic and student assignment workflows."
summary_ja: "学習管理システムCanvasを支えるInstructureのOSS Reactデザインシステム。学生・教員向けの多様な課題提出や評価フローにおける厳格なアクセシビリティ検証が特長。"
keywords_ja:
  - "EdTech"
  - "学習管理システム"
  - "LMS"
  - "アクセシビリティ"
  - "Reactコンポーネント"
---

## Why Benchmark This
InstUI (`@instructure/ui`) powers Canvas LMS across thousands of universities and K–12 institutions worldwide, making it the premier open-source production reference for academic and EdTech software. Unlike brand-led consumer learning apps, InstUI focuses relentlessly on inclusive utility for students, instructors, and screen-reader users under heavy academic deadlines.

- **Classroom-Grade Accessibility Rigor:** Every core component—gradebooks, rich text assignment editors, quiz timers, and discussion threads—undergoes rigorous screen-reader and keyboard testing under WCAG AA standards.
- **Academic Workflow Breadth:** Covers structured course navigation, rubric grading controls, file submission trays, calendar views, and dense student rosters.
- **Multi-Institution Theming:** Themeable Emotion/token architecture lets universities inject institutional brand colors while preserving accessible contrast guardrails.
- **Battle-Tested Open-Source React:** Mature TypeScript packages engineered for long-term educational stability across varied campus devices.

## Watch-Outs & Boundaries
InstUI carries a clean, functional institutional LMS look rather than the playful energy of consumer study apps.

- Do not expect engaging consumer gamification, streak celebrations, or mobile-first habit loops—pair InstUI with `duolingo-brand-guidelines` only if you specifically want playful consumer EdTech tone.
- Its internal Emotion theming engine and InstUI-specific layout primitives can add unnecessary weight compared to modern Tailwind + Radix stacks.
- Documentation covers `latin` academic English; Japanese EdTech or university LMS portals must adapt form labels, vertical rhythm, and `和暦/西暦` academic-year date pickers.

## Standout Patterns & Components
- **Accessible Rich-Content & Quiz Controls:** Screen-reader-friendly assignment prompts, timed assessment alerts, and clear keyboard focus indicators.
- **Academic Tray & Modal Patterns:** Slide-out grading and feedback drawers allowing instructors to annotate submissions without losing roster context.
- **Tokenized Institutional Contrast Guardrails:** Theme overrides structured so university primary colors never break link or button contrast minimums.
- **Structured Course Navigation & Breadcrumbs:** Clear hierarchical orientation across multi-module syllabi and term archives.

## AI Agent Pairing Notes
Select InstUI as the accessibility and workflow blueprint when designing university LMS platforms, online course portals, corporate training hubs, or assessment grading tools. Scaffold React/Tailwind interfaces via `shadcnblocks` and Radix primitives rather than adopting InstUI's Emotion runtime directly, and layer a fresh visual `DESIGN.md` from `awesome-design-md`. When building Japanese EdTech or university portals, apply `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`—raising prose `body_lh` to `1.60+`, removing negative heading tracking, and adding `ふりがな` / `全角/半角変換` support on student registration forms.
