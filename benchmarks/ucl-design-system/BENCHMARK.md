---
id: "ucl-design-system"
name: "UCL Design System"
name_ja: "UCL デザインシステム"
organization: "University College London"
organization_ja: "ユニバーシティ・カレッジ・ロンドン（UCL）"
url: "https://design-system.ucl.ac.uk/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "education"
sub_sector: "higher-education-web"
ui_archetypes:
  - "editorial-content"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "University College London's higher-education web design system governing academic course directories, faculty publishing templates, and WCAG AA institutional portals."
summary_ja: "ユニバーシティ・カレッジ・ロンドン（UCL）の大学Web向けデザインシステム。学部・コース一覧の情報設計、学術ポータル用テンプレート、WCAG AA準拠を整備。"
keywords_ja:
  - "大学Web"
  - "高等教育"
  - "コース検索UI"
  - "エディトリアル"
  - "アクセシビリティ"
---

## Why Benchmark This
The UCL Design System is a focused higher-education web benchmark showing how a major global research university standardizes hundreds of faculty websites, prospectus course directories, research news hubs, and student information pages. While `instructure-instui` covers interactive LMS classrooms, UCL covers the external academic publishing and prospective-student discovery layer.

- **Academic Directory & Prospectus IA:** Clean patterns for course-finder cards, tuition/entry-requirement summaries, and multi-faculty navigation menus.
- **Accessible Institutional Publishing:** Enforces WCAG AA readability across dense academic prose, faculty profiles, research citations, and event calendars.
- **Modular Web Templates:** Provides reusable open-source web components and CSS patterns preventing departmental microsites from drifting into inconsistent silos.
- **Editorial Authority:** Balances classic academic gravitas with clean modern responsive grids and predictable breadcrumb orientation.

## Watch-Outs & Boundaries
UCL's system is tailored to public university marketing, course catalogues, and institutional publishing—not interactive software applications or LMS gradebooks.

- Do not look to UCL for authenticated student assignment workflows (`instructure-instui`), playful mobile study gamification (`duolingo-brand-guidelines`), or enterprise data grids.
- Its distinct UCL institutional color accents and UK university degree taxonomy must be replaced when designing private EdTech startups or non-UK institutions.
- Documentation covers `latin` English academic web pages; Japanese university portals (`入試情報`, `シラバス`) require vertical rhythm adjustments and `和暦/西暦` academic-year clarity.

## Standout Patterns & Components
- **Course & Program Summary Cards:** Scannable academic metadata blocks presenting degree level, duration, attendance mode, and application deadlines clearly.
- **Multi-Level Faculty Navigation:** Predictable top-bar and local-section sidebar patterns keeping deep departmental trees navigable on mobile and desktop.
- **Research & News Editorial Grids:** Structured article teasers, pull quotes, and profile cards suited to academic journalism and faculty directories.
- **Accessible Accordion & Tab Disclosures:** Clean progressive disclosure for long module syllabi and admissions FAQs.

## AI Agent Pairing Notes
Reference the UCL Design System when designing university portals, research-institute hubs, conference websites, or online course catalogues—pairing it with `instructure-instui` if an authenticated learning portal is also part of the scope. Build responsive academic directories quickly using `shadcnblocks` and Radix primitives paired with an institutional `DESIGN.md` from `awesome-design-md`. When building Japanese university or research portals, apply `locales/en-ja-token-priors.json` (`culture` or `media` medians: `jp_head_lh: 1.40–1.50`, `jp_body_lh: 1.70`) and `playbooks/cjk-jp-localization.md` for `禁則処理` and polite `です・ます調` admissions copy.
