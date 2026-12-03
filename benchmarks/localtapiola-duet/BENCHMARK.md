---
id: "localtapiola-duet"
name: "Duet Design System"
name_ja: "Duet デザインシステム（LocalTapiola）"
organization: "LocalTapiola (LähiTapiola)"
organization_ja: "LocalTapiola（ラヒタピオラ）"
url: "https://www.duetds.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "insurance"
  - "fintech-banking"
sub_sector: "insurance-financial-services"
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
summary_en: "LocalTapiola's Finnish insurance and wealth design system featuring multi-step quote and claim workflows, accessible web components, and strict WCAG AA compliance."
summary_ja: "フィンランドの保険・金融グループLocalTapiolaのデザインシステム。見積もりや保険金請求の多段階フォーム、WCAG AA準拠のWebコンポーネントが充実しています。"
keywords_ja:
  - "保険UI"
  - "見積もり・請求フォーム"
  - "Web Components"
  - "アクセシビリティ"
  - "金融サービス"
---

## Why Benchmark This
Duet Design System is one of the best dedicated public benchmarks in the insurance sector—an industry famously plagued by dense jargon and abandoned quote forms. Built for Finland's LocalTapiola financial and insurance group, Duet bridges customer-facing policy calculators, claim submissions, and internal advisor consoles with clean WCAG AA web components.

- **Insurance Quote & Claim Mastery:** Documents clear step-by-step intake patterns for selecting coverage tiers, declaring insured assets, and tracking claim status transparently.
- **Framework-Agnostic Web Components:** Ships custom elements (`@duetds/components`) plus an accessible standalone date picker widely respected across European frontend teams.
- **High-Trust Nordic Calm:** Combines reassuring blue-slate surfaces, generous form breathing room, and unmistakable validation states suited to stressful claim moments.
- **WCAG AA Accessibility Rigor:** Enforces strict keyboard operation, ARIA error associations, and high-contrast focus visibility across complex multi-field inputs.

## Watch-Outs & Boundaries
Duet is tailored to insurance, banking, and regulated personal-finance flows rather than high-speed consumer social apps or developer infrastructure tools.

- Do not copy its calm, conservative Nordic insurance palette or spacious form cadence into real-time trading terminals (`jpmorgan-salt`) or playful consumer media apps.
- Insurance domain rules, Finnish/Nordic identity-number assumptions, and Web Component styling wrappers require adaptation for React/Tailwind codebases or Asian regulatory contexts.
- Documentation covers `latin` languages; Japanese insurance portals must add `ふりがな`, `和暦/西暦` birthdate/policy-period support, and `全角/半角変換` on policy numbers.

## Standout Patterns & Components
- **Duet Date Picker & Multi-Field Inputs:** Accessible keyboard-and-calendar date entry handling birthdates and policy start dates reliably across desktop and mobile.
- **Coverage Comparison & Tier Cards:** Scannable policy-plan cards balancing monthly premiums, deductibles, and excluded-risk callouts clearly.
- **Step Progress & Save-Draft Flows:** Persistent step indicators allowing customers to pause lengthy property or health claims safely.
- **Calm Validation & Status Alerts:** Reassuring inline warnings and confirmation summaries reducing user anxiety around financial submissions.

## AI Agent Pairing Notes
Pair Duet Design System with `jpmorgan-salt` or `govuk-design-system` whenever an AI agent designs insurance quote calculators, claims portals, pension dashboards, or regulated fintech onboarding. Implement its accessible step flows and coverage comparison cards using `shadcnblocks` and React Hook Form / Radix primitives, paired with a trust-focused `DESIGN.md` from `awesome-design-md`. When building Japanese insurance or mutual-aid (`共済`) apps, combine Duet's claim ergonomics with `digital-agency-jp` form inputs and calibrate typography via `locales/en-ja-token-priors.json` (`finance` sector medians) and `playbooks/cjk-jp-localization.md`.
