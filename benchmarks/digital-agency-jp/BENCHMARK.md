---
id: "digital-agency-jp"
name: "Digital Agency Design System"
name_ja: "デジタル庁デザインシステム"
organization: "Digital Agency"
organization_ja: "デジタル庁"
url: "https://design.digital.go.jp/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "public-sector"
  - "healthcare-welfare"
sub_sector: "national-government"
ui_archetypes:
  - "complex-form-workflow"
  - "editorial-content"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "figma-kit"
scripts:
  - "cjk-ja"
a11y_bar: "wcag-aa"
summary_en: "Accessibility-first Japanese civic design system offering free Figma kits, illustrated Do/Don't rules, error rationales, and structured government form templates."
summary_ja: "アクセシビリティを最優先に設計されたデジタル庁の公的デザインシステム。Figmaキットや図解付きのガイドライン、行政手続き向けフォーム設計指針を体系化しています。"
keywords_ja:
  - "デジタル庁"
  - "行政UI"
  - "フォーム設計"
  - "アクセシビリティ"
  - "日本語タイポグラフィ"
---

## Why Benchmark This

Japan's Digital Agency Design System (DADS) sets the national reference bar for accessible, high-trust Japanese civic interfaces. Unlike visual-only brand portals, it explicitly documents the rationale behind accessibility decisions, focus visibility, contrast minimums, and cognitive load reduction for citizens across all age groups and digital literacy levels. Its free Figma libraries and production-oriented HTML/CSS guidance make it immediately actionable for teams designing long-form applications, benefit claims, or municipal portals. Equally important is its rigor around Japanese reading comfort: generous line spacing, disciplined typographic hierarchy, and plain-language microcopy guidelines that prevent bureaucratic jargon from blocking task completion.

## Watch-Outs & Boundaries

Do not adopt the visual aesthetic verbatim for commercial consumer apps, lifestyle brands, or entertainment products. Its deliberately restrained civic palette, high-contrast outlines, and formal spacing prioritize universal legibility and institutional neutrality over emotional brand expression. Similarly, avoid copying multi-step municipal verification friction into low-stakes e-commerce checkouts where speed matters more than legal attestation. Treat DADS as an ergonomic and accessibility floor rather than a visual branding ceiling.

## Standout Patterns & Components

- **Japanese civic form templates:** End-to-end patterns for name entry with `ふりがな` (furigana) guidance, `郵便番号自動入力` (postal code address lookup), `全角/半角変換` (full-width/half-width input tolerance), and clear `和暦/西暦` (Japanese era vs. Gregorian calendar) date selectors.
- **Illustrated Do/Don't accessibility rules:** Concrete visual comparisons explaining keyboard focus rings, touch-target sizing, color-blindness safety, and error-summary placement.
- **Japanese typography & readability standards:** Explicit rules for kanji-dense readability, `禁則処理` (`line-break: strict`), restrained `palt` usage on headings rather than dense prose, and consistent `です・ます調` civic microcopy that minimizes `表記ゆれ`.
- **Error recovery & validation UX:** Actionable inline error messaging paired with top-of-form error summaries that preserve user input on submission failure.

## AI Agent Pairing Notes

Use this card as the primary UX and accessibility skeleton for any Japanese public-sector, healthcare, welfare, or form-heavy B2B product. Pair its structural rules with a commercial `DESIGN.md` visual skin from `awesome-design-md-jp` when building non-government apps, and scaffold React/Tailwind components via `shadcnblocks` or Radix primitives styled to meet DADS contrast and focus targets. Always cross-check `locales/en-ja-token-priors.json` and `playbooks/cjk-jp-localization.md` for token calibration; note that its `measured_web_tokens` entry (Cluster 2, `body_lh: 1.7`, `palt: true`, `btn_radius: 8`) reflects `scope: "public-web-css"` and should be evaluated separately from authenticated application forms.
