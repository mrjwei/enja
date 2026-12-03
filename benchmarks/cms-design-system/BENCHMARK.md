---
id: "cms-design-system"
name: "CMS Design System"
name_ja: "CMS デザインシステム（米国メディケア・メディケイド）"
organization: "Centers for Medicare & Medicaid Services (US)"
organization_ja: "米国メディケア・メディケイド・サービスセンター"
url: "https://design.cms.gov/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "healthcare-welfare"
  - "public-sector"
sub_sector: "health-benefits-welfare"
ui_archetypes:
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "section-508"
summary_en: "US federal healthcare design system powering Medicare and HealthCare.gov, specializing in high-trust multi-step eligibility forms and strict Section 508 compliance."
summary_ja: "MedicareやHealthCare.govを支える米国医療保険・福祉向けデザインシステム。複雑な受給資格確認フォームの設計と厳格なSection 508アクセシビリティ準拠が強みです。"
keywords_ja:
  - "医療福祉UI"
  - "保険申請フォーム"
  - "Section 508"
  - "アクセシビリティ"
  - "公的ヘルスケア"
---

## Why Benchmark This

The CMS Design System powers high-stakes US federal healthcare portals including Medicare.gov and HealthCare.gov, making it an essential benchmark for healthcare benefits, insurance enrollment, and patient-facing administrative workflows. Built atop USWDS foundations with healthcare-specific extensions, it tackles scenarios where form errors can delay medical coverage: household income calculators, multi-step eligibility screening, plan comparison cards, and plain-language glossary tooltips. Its strict Section 508 accessibility bar ensures screen-reader announcements, error summaries, large clickable targets, and color-independent validation work reliably for older adults and users with cognitive or motor impairments.

## Watch-Outs & Boundaries

CMS carries an unmistakably US federal government aesthetic and regulatory vocabulary—do not copy its institutional blue-and-gold branding or Medicare-specific legal phrasing into commercial digital therapeutics, consumer wellness apps, or Japanese clinic booking flows. Its layout cadence prioritizes cautious, high-clarity step-by-step confirmation over compact speed, so clinical staff dashboards requiring rapid patient-chart triage should look elsewhere for high-density table ergonomics.

## Standout Patterns & Components

- **High-stakes healthcare form controls:** Masked date-of-birth inputs, multi-field SSN/policy ID validation, accessible radio/checkbox choice lists, and progressive step indicators.
- **Section 508 error handling:** Paired top-of-page alert summaries and field-level error explanations using clear `aria-describedby` associations.
- **Healthcare plan & coverage comparison patterns:** Scannable summary cards and side-by-side benefit breakdowns with inline plain-language definitions.
- **Accessible help & glossary drawers:** Contextual "Why we ask this" disclosures that reassure anxious applicants around sensitive medical or financial questions.
- **Open-source web & React packages:** Themeable Sass/CSS tokens and React components engineered for multi-brand US health portals.

## AI Agent Pairing Notes

Use the CMS Design System as the UX and accessibility backbone when designing insurance onboarding, welfare benefit applications, or patient intake portals. Pair its validation, "Why we ask this" disclosure patterns, and Section 508 focus rules with warmer consumer or clinical visual tokens from `awesome-design-md` and compose React/Tailwind forms via `shadcnblocks`. When building Japanese healthcare or municipal welfare apps, combine CMS's eligibility-flow ergonomics with `digital-agency-jp` (`ふりがな`, `郵便番号自動入力`, `和暦/西暦`) and apply `locales/en-ja-token-priors.json` (health sector `jp_body_lh: 1.80`, `jp_head_lh: 1.40`) alongside `playbooks/cjk-jp-localization.md`.
