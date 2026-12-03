---
id: "nordhealth-nord"
name: "Nord."
name_ja: "Nord.（Nordhealth デザインシステム）"
organization: "Nordhealth"
organization_ja: "Nordhealth"
url: "https://nordhealth.design/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "healthcare-welfare"
sub_sector: "clinical-practice-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Nordhealth's Nordic healthcare SaaS design system built with Web Components, high-contrast modes, and calm practitioner scheduling and clinical-note workflows."
summary_ja: "医療・獣医クリニック向けSaaSを手掛けるNordhealthのデザインシステム。Web Components実装、高コントラストテーマ、落ち着いた診療記録・予約コンソールUIが特長。"
keywords_ja:
  - "Nordhealth"
  - "医療SaaS"
  - "電子カルテUI"
  - "Web Components"
  - "アクセシビリティ"
---

## Why Benchmark This
Nord. is one of the cleanest modern SaaS design systems dedicated specifically to clinical practitioners—powering electronic health records (EHR), veterinary practice management, and therapy booking software across Nordic and European clinics. While `nhs-service-manual` excels at public patient guidance, Nord. excels at the daily back-office ergonomics doctors, nurses, and clinic receptionists rely on for eight hours a day.

- **Calm Clinical Ergonomics:** Replaces harsh legacy medical software clutter with soothing Nordic neutrals, crisp 1px borders, and restrained indigo/teal status highlights that reduce practitioner fatigue.
- **Framework-Agnostic Web Components:** Ships clean, well-documented custom elements (`@nordhealth/components`) plus CSS design tokens usable across React, Vue, and legacy clinical stacks.
- **High-Contrast & Dark Accessibility Modes:** Includes dedicated high-contrast light and dark theme presets engineered to meet WCAG AA visibility under bright exam-room lighting.
- **Figma-to-Code Transparency:** Openly publishes token naming, component anatomy, keyboard navigation specs, and Figma libraries.

## Watch-Outs & Boundaries
Nord. is tailored to practitioner-facing clinical SaaS workflows rather than consumer patient self-triage or flashy marketing websites.

- Do not rely on Nord. alone for anxious patient-facing crisis copy or public medical explainers—pair it with `nhs-service-manual` for patient communication.
- Its calm, understated Nordic visual aesthetic can feel too quiet for consumer fitness/wellness brands seeking high-energy motivational visuals.
- Documentation covers `latin` European clinical interfaces; Japanese clinic EHR or reservation SaaS must handle `ふりがな`, `和暦/西暦` patient birthdates, insurance-card inputs, and taller kanji line-heights.

## Standout Patterns & Components
- **Clinical Layout & Header Shells:** Clean workspace navigation rails, patient-context headers, and quick-create appointment actions keeping chart context anchored.
- **Accessible Clinical Form Controls:** Compact yet legible date pickers, segmented toggles, validation banners, and keyboard-fast input rows for rapid charting.
- **High-Contrast Theme Switching:** Explicit token sets (`nord-light`, `nord-dark`, `nord-light-high-contrast`) ensuring critical dosage or allergy badges remain unmistakable.
- **Non-Intrusive Status & Toast Queueing:** Predictable notification timing preventing interruptions during live patient consultations.

## AI Agent Pairing Notes
Select Nord. as the practitioner-console reference alongside `nhs-service-manual` (patient side) whenever an AI agent builds EHR dashboards, telemedicine admin portals, dental/veterinary booking SaaS, or clinical trial consoles. Scaffold React/Tailwind implementations using `shadcnblocks` and Radix primitives paired with a calm clinical `DESIGN.md` from `awesome-design-md`. For Japanese healthcare SaaS or clinic tools, combine Nord.'s clinical restraint with `ubie-vitals` and `digital-agency-jp`, calibrating typography via `locales/en-ja-token-priors.json` (`health` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.60–1.80`) and `playbooks/cjk-jp-localization.md`.
