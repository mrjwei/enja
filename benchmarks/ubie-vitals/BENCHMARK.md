---
id: "ubie-vitals"
name: "Ubie Vitals"
name_ja: "Ubie Vitals（ユビー デザインシステム）"
organization: "Ubie"
organization_ja: "Ubie株式会社"
url: "https://vitals.ubie.life/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "healthcare-welfare"
  - "devtools-ai"
sub_sector: "medical-ai-consumer"
ui_archetypes:
  - "complex-form-workflow"
  - "consumer-mobile-first"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "cjk-ja"
a11y_bar: "wcag-aa"
summary_en: "Ubie's open-source Japanese medical-AI design system focused on calm patient readability, accessible symptom-intake questionnaires, and trustworthy clinical color hierarchy."
summary_ja: "症状検索・問診AIを手掛けるUbieのOSSデザインシステム。体調不良の患者でも迷わず読める落ち着いた医療UI階層と、アクセシブルな日本語問診コンポーネントが特長。"
keywords_ja:
  - "Ubie Vitals"
  - "医療AI"
  - "問診UI"
  - "患者体験"
  - "日本語ヘルスケア"
---

## Why Benchmark This
Ubie Vitals is a standout Japanese domain-specific benchmark built for AI-assisted medical symptom triage and patient intake questionnaires. Unlike generic consumer startup kits, Vitals addresses the acute cognitive vulnerability of sick or anxious Japanese patients answering clinical questions on mobile phones—combining calm visual hierarchy with open-source React components (`@ubie/ubie-ui`).

- **Patient-First Clinical Calm:** Balances trustworthy cobalt/indigo accents (`#3959cc`) and generous whitespace so symptom questions feel reassuring rather than alarming.
- **AI Symptom-Intake Ergonomics:** Purpose-built radio cards, multi-select symptom chips, step progress headers, and readable medical disclaimers tailored for mobile triage.
- **Open-Source Japanese React Library:** Publishes real TypeScript components and CSS tokens engineered with WCAG AA contrast and keyboard operability.
- **Medical + AI Bridge:** Rare real-world production reference uniting Japanese healthcare accessibility with AI-driven adaptive branching flows.

## Watch-Outs & Boundaries
Ubie Vitals is focused on patient-facing mobile questionnaires and calm medical portals rather than dense multi-monitor hospital EHR tables.

- Do not rely on Vitals alone for high-density clinician scheduling grids (pair with `nordhealth-nord`) or comprehensive crisis-copy research (pair with `nhs-service-manual`).
- In `data/measured-web-tokens.json` (`scope: "public-web-css"`), Ubie's public marketing snapshot falls into Cluster 2 (`jp-native`, `body_lh: 1.8`, `body_ls: 0.05`, `head_ls: 0.05`, `scale_ratio: 5.14`, `palt: true`); keep in mind that `5.14x` hero scaling and `0.05em` body tracking reflect marketing pages—do NOT inflate in-app clinical questionnaire headings to `5.14x`.
- Verify custom component package compatibility before mixing directly with Tailwind CSS utility architectures.

## Standout Patterns & Components
- **Accessible Symptom Choice Cards:** Large tap-target radio and checkbox rows resilient to tired eyes and one-handed mobile use.
- **Gentle Japanese Medical Microcopy:** Respectful, anxiety-reducing `です・ます調` prompts paired with clear `ふりがな` / plain-Japanese explanations for technical symptoms and zero `表記ゆれ`.
- **CJK Clinical Readability:** Safe `禁則処理` (`line-break: strict`) and generous `1.60–1.80` prose line-height (using `palt` strictly on display titles, never dense medical instructions), plus `全角/半角変換` tolerance on age/clinic-ID inputs.
- **Clear Triage & Next-Step Callouts:** Unmistakable visual hierarchy guiding patients smoothly from AI intake toward clinic booking or urgent care.

## AI Agent Pairing Notes
Use Ubie Vitals alongside `nhs-service-manual` and `digital-agency-jp` whenever an AI agent builds Japanese telehealth apps, AI medical intake, elder-care portals, or mental-health check-ins. Scaffold responsive intake flows via `shadcnblocks` and Radix primitives (or `@ubie/ubie-ui` directly) with a calm clinical `DESIGN.md` from `awesome-design-md-jp`. Calibrate typography via `locales/en-ja-token-priors.json` (`health` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.80` on editorial web, `1.60–1.70` inside app forms) and `playbooks/cjk-jp-localization.md`.
