---
id: "nhs-service-manual"
name: "NHS Digital Service Manual"
name_ja: "NHS デジタル・サービスマニュアル"
organization: "NHS (UK)"
organization_ja: "英国国民保健サービス（NHS）"
url: "https://service-manual.nhs.uk/design-system"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "healthcare-welfare"
  - "public-sector"
sub_sector: "clinical-patient-services"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aaa"
summary_en: "The UK National Health Service's patient-centered design system setting a WCAG AAA gold standard for clinical plain language, emergency care cards, and stress-tested forms."
summary_ja: "英国NHSの患者向けデザインシステム。極度の不安下にある利用者にも届く平易な医療ライティング、緊急受診カード、WCAG AAA水準のアクセシビリティが世界最高峰。"
keywords_ja:
  - "NHS"
  - "医療・ヘルスケア"
  - "WCAG AAA"
  - "患者向けUI"
  - "UXライティング"
---

## Why Benchmark This
The NHS Digital Service Manual is the world's premier benchmark for patient-facing healthcare UX, clinical content design, and vulnerable-user accessibility. Targeting WCAG AAA readability wherever possible, every component and care card is backed by published user research with patients experiencing acute pain, anxiety, low health literacy, or assistive-technology reliance.

- **Emergency & Triage Care Cards:** Color-coded, unmistakable Care Cards (`non-urgent`, `urgent`, `immediate 999 emergency`) separate routine self-care advice from life-critical escalation without panic or ambiguity.
- **Clinical Content Style Guide:** Exhaustive guidance on plain-English medical phrasing, reading age targets, symptom wording, and avoiding euphemisms that confuse patients.
- **Stress-Tested Form Ergonomics:** Evolving from GOV.UK foundations, NHS refines NHS-number lookups, proxy-user consent (acting on behalf of a relative), and calm error recovery.
- **Open Research Traceability:** Links components directly to empirical patient usability findings and open-source `nhsuk-frontend` code.

## Watch-Outs & Boundaries
NHS's iconic NHS Blue (`#005eb8`), stark care-card boxes, and UK-specific clinical pathways (`111` / `999` / GP registration) are deeply bound to Britain's public health system.

- Do not copy NHS Blue branding or UK emergency triage numbers directly into private wellness apps, international telehealth startups, or Japanese clinics.
- Its generous, high-whitespace patient cadence is intentionally slow and careful—for high-density clinician EHR dashboards or veterinary/hospital back-office consoles, pair NHS with `nordhealth-nord`.
- Documentation targets `latin` English health literacy; Japanese patient apps must localize medical terminology gently (`です・ます調` reassurance, `ふりがな` for difficult kanji diagnoses, and `和暦/西暦` birthdates).

## Standout Patterns & Components
- **Tiered Clinical Care Cards:** High-contrast red, dark-blue, and slate callout boxes structuring urgent action triggers before explanatory details.
- **Do & Don't Symptom Lists:** Scannable green-check vs. red-cross bullet lists engineered for patients reading through fever, fatigue, or visual impairment.
- **Patient-Friendly Error & Hint Flows:** Non-judgmental inline explanations and single-question steps reducing abandonment on sensitive health questionnaires.
- **Accessible Medical Glossary & Expander:** Clean details/summary disclosures clarifying clinical terms without forcing page exits.

## AI Agent Pairing Notes
Make the NHS Digital Service Manual your mandatory UX and content-clarity reference whenever an AI agent builds patient portals, symptom checkers, digital therapeutics, or elderly-care apps. Pair its triage hierarchy and WCAG AAA contrast rules with `nordhealth-nord` (for practitioner dashboards), scaffold React/Tailwind components via `shadcnblocks` and Radix primitives, and apply a calmer commercial healthcare `DESIGN.md` from `awesome-design-md`. For Japanese medical or welfare apps, combine NHS's patient empathy with `digital-agency-jp` and `ubie-vitals`, calibrating typography via `locales/en-ja-token-priors.json` (`health` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.80` on public web, `1.60+` in intake flows) and `playbooks/cjk-jp-localization.md`.
