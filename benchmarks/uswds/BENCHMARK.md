---
id: "uswds"
name: "U.S. Web Design System (USWDS)"
name_ja: "米国政府Webデザインシステム（USWDS）"
organization: "U.S. Federal Government"
organization_ja: "アメリカ合衆国連邦政府"
url: "https://designsystem.digital.gov/"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "public-sector"
sub_sector: "national-government"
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
a11y_bar: "section-508"
summary_en: "The authoritative U.S. federal design system engineered around Section 508 accessibility, magic-number contrast tokens, plain-language civic forms, and agency adoption."
summary_ja: "米国連邦政府の公式デザインシステム。Section 508準拠の厳格なアクセシビリティ、コントラスト保証トークン体系、明快な行政フォーム設計の規範として広く参照される。"
keywords_ja:
  - "USWDS"
  - "米国政府"
  - "Section 508"
  - "アクセシビリティ"
  - "コントラスト基準"
ai_readiness:
  has_llms_txt: true
  ai_docs_url: "https://designsystem.digital.gov/llms.txt"
---

## Why Benchmark This
The U.S. Web Design System (USWDS) is one of the world's most rigorous public-sector token and accessibility architectures, serving hundreds of US federal agencies and forming the foundation for systems like `cms-design-system`. Its standout engineering contribution is mathematically encoded contrast safety alongside exhaustive Section 508 form and pattern documentation.

- **"Magic Number" Contrast Token System:** Color grades (`0` to `90`) encode guaranteed WCAG contrast differences automatically—any two tokens 40+ steps apart meet AA large text, and 50+ steps apart guarantee AA normal text.
- **Section 508 Accessibility Authority:** Exhaustive keyboard, screen-reader, focus-visibility, and assistive-technology testing built into every open-source component.
- **Civic Form & Identity Patterns:** Well-researched patterns for official government banners, phone/address validation, date ranges, and file uploads.
- **Design Principles & Maturity:** Balances institutional authority with practical plain-language content guidance and modular Sass token tooling.

## Watch-Outs & Boundaries
USWDS's official `.gov` banner ("An official website of the United States government"), Public Sans typography, and federal blue/red palette carry unmistakable sovereign identity.

- Do not copy the US federal masthead, official `.gov` trust banner, or bureaucratic boxy styling into commercial consumer apps, startups, or non-US portals.
- Its wide utility-class CSS footprint and legacy-browser resilience targets can feel heavier than modern React/Tailwind setups.
- Patterns reflect US `latin` postal/phone/date conventions; Japanese public-sector or civic portals must follow `digital-agency-jp` for `郵便番号自動入力`, `ふりがな`, and `和暦/西暦`.

## Standout Patterns & Components
- **Contrast-Encoded Color Grades:** Predictable numeric token ladder (`blue-60v` on `gray-5`) eliminating guesswork in multi-agency theming.
- **Memorable Date & Character Count Inputs:** Explicit multi-field date entry and live accessible character-count announcements for long-form civic responses.
- **Step Indicator & Summary Box:** Clear multi-phase progress trackers and concise "What you need before starting" overview cards.
- **Identifier & Trust Footer Patterns:** Standardized legal, FOIA, and accessibility-statement footers engineered for transparent public accountability.

## AI Agent Pairing Notes
Reference USWDS whenever an AI agent needs mathematical contrast-grade token design, Section 508 compliance checklists, or resilient civic form validation. Pair its contrast-ladder philosophy and accessible form patterns with `shadcnblocks` and Radix primitives, swapping US federal branding for a bespoke `DESIGN.md` from `awesome-design-md`. When building Japanese civic, healthcare, or regulated B2B applications, pair USWDS's contrast rigor directly with `digital-agency-jp` and calibrate typography via `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md`.
