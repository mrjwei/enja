---
id: "mailchimp-pattern-library"
name: "Mailchimp Pattern Library"
name_ja: "Mailchimp パターンライブラリ"
organization: "Mailchimp"
organization_ja: "Mailchimp（メールチンプ）"
url: "https://ux.mailchimp.com/patterns/color"
status: "archived"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "commerce-retail"
sub_sector: "marketing-automation"
ui_archetypes:
  - "complex-form-workflow"
  - "marketing-brand-system"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
scripts:
  - "latin"
a11y_bar: "unspecified"
summary_en: "Mailchimp's classic SMB marketing-automation pattern library recognized for disciplined color semantics, encouraging helper copy, and approachable workflow forms."
summary_ja: "スモールビジネス向けマーケティングSaaSの先駆けであるMailchimpのパターンライブラリ。明快な配色規範、親しみやすいフォーム補助文、実用的な入力設計が特長。"
keywords_ja:
  - "Mailchimp"
  - "マーケティングSaaS"
  - "UXライティング"
  - "フォーム補助"
  - "カラーシステム"
---

## Why Benchmark This
Mailchimp Pattern Library is a classic SMB SaaS benchmark demonstrating how complex marketing automation—audience segmentation, campaign builders, and deliverability warnings—can feel friendly rather than intimidating to solo founders and small teams.

- **Disciplined Color Semantics:** Pairs warm brand character with strict functional distinction between primary actions, warning states, and quiet canvas surfaces.
- **Friendly Form Helper Ergonomics:** Clear inline microcopy anticipates user anxiety around sending mass emails, billing thresholds, and list imports.
- **Approachable Voice & Tone:** Balances dry technical instructions with dry, reassuring plain English that guides users safely past irreversible campaign sends.
- **Legacy SMB Clarity:** Useful historical study in clean form-first web SaaS before heavy multi-panel complexity took over.

## Watch-Outs & Boundaries
As verified on `2026-12-04`, `ux.mailchimp.com/patterns/color` remains retired (`archived`), while Mailchimp's live **Content Style Guide** (`https://styleguide.mailchimp.com/`) remains active and serves as the authoritative reference for current voice, tone, and UX writing rules. Mailchimp's legacy pattern library carries an older documentation footprint compared with modern token-first, multi-theme React systems.

- Do not treat it as an up-to-date open-source React library or a dark-mode analytics toolkit—it lacks modern CSS variable token exports and Figma Variables parity.
- Accessibility guarantees are `unspecified` in the legacy pattern docs; verify WCAG AA contrast explicitly, particularly on warm yellow/amber brand surfaces (`Cavendish` yellow).
- Its English conversational humor relies on Western SMB idioms; literal translation into Japanese often feels overly casual unless adapted to polite `です・ます調`.

## Standout Patterns & Components
- **Pre-Send Campaign Checklists:** Scannable confirmation rows summarizing audience size, subject line, and tracking status before final dispatch.
- **Color & Contrast Pairing Tables:** Straightforward functional color scales mapping primary teal/blue actions cleanly against neutral grays.
- **Helpful Inline Form Hints:** Concise microcopy positioned immediately beside complex inputs (SPF/DKIM setup, subscriber tagging) to prevent guesswork.
- **Feedback & Alert Banners:** Distinct visual treatments separating promotional tips from deliverability or compliance blockers.

## AI Agent Pairing Notes
Reference Mailchimp Pattern Library for SMB-friendly onboarding tone, pre-send confirmation checklists, and helpful inline form descriptions when designing email, CRM, or creator-marketing SaaS. Implement components with modern `shadcnblocks` and Radix primitives paired with an updated `DESIGN.md` from `awesome-design-md` and strict WCAG AA contrast validation. When localizing SMB SaaS tools into Japanese, apply `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md`—replacing casual idioms with courteous `です・ます調` explanations and `body_lh >= 1.60`.
