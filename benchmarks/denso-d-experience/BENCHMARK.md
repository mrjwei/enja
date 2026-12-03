---
id: "denso-d-experience"
name: "D-EXPERIENCE DESIGN SYSTEM"
name_ja: "D-EXPERIENCE デザインシステム（デンソー）"
organization: "DENSO"
organization_ja: "株式会社デンソー"
url: "https://ux.system.denso.info/"
status: "active"
last_verified: "2026-12-03"
provenance: "brand-only"
industry:
  - "mobility-automotive"
sub_sector: "automotive-ux"
ui_archetypes:
  - "omnichannel-physical"
  - "marketing-brand-system"
layers_covered:
  - "brand-philosophy"
  - "ux-patterns"
scripts:
  - "cjk-ja"
  - "latin"
a11y_bar: "unspecified"
summary_en: "DENSO's bilingual mobility UX framework defining 6 core principles and 18 design norms to unify automotive hardware, in-vehicle software, and physical touchpoints."
summary_ja: "ハードウェア・車載ソフトウェア・環境接点を一つの体験価値へ統合するため、6つの原則と18の規範を日英バイリンガルで定義したデンソーのモビリティUX指針。"
keywords_ja:
  - "デンソー"
  - "モビリティUX"
  - "原則・規範"
  - "車載体験"
  - "オムニチャネル"
---

## Why Benchmark This
D-EXPERIENCE DESIGN SYSTEM is a distinctive Japanese industrial and mobility benchmark that elevates UX governance above screen-level widgets. Built by DENSO, it codifies six overarching principles and eighteen actionable norms designed to align mechanical hardware, embedded automotive interfaces, and connected services.

- **Principle-and-Norm Hierarchy:** Translates abstract corporate mobility vision into concrete evaluation criteria (`6 principles, 18 norms`) that multidisciplinary hardware and software teams can audit against.
- **Hardware-Software Convergence:** Explicitly addresses physical ergonomics, safety-critical glanceability, and environmental awareness alongside digital interactions.
- **Bilingual EN/JA Framing:** Presents core mobility concepts cleanly across both `cjk-ja` and `latin`, serving global automotive engineering partners.
- **Brand-Neutral Structural Clarity:** Focuses on human-centered trust, safety, and seamlessness rather than ephemeral visual trends.

## Watch-Outs & Boundaries
D-EXPERIENCE is a `brand-only` conceptual and UX-principle system rather than a downloadable CSS token sheet or React component library.

- Do not expect copy-pasteable buttons, tables, or Figma component variants from this URL—it governs high-level experience quality and design reviews.
- Accessibility is `unspecified` at the WCAG web-spec level because the framework spans physical mobility environments as well as screens; digital teams must enforce WCAG AA contrast and keyboard standards independently.
- Its automotive/industrial register is intentionally earnest and safety-oriented, which should be softened for casual consumer apps.

## Standout Patterns & Components
- **6 Principles & 18 Design Norms Matrix:** Structured qualitative rubric evaluating safety, comfort, predictability, and emotional resonance across physical and digital touchpoints.
- **Japanese-English Principle Pairing:** Concise Japanese UX statements utilizing natural `です・ます調` explanations paired with clear English equivalents without `表記ゆれ` across principle titles.
- **Japanese Typography Hygiene:** Clean web presentation demonstrating readable kanji/kana spacing (`禁則処理` line breaks and balanced heading hierarchy) across bilingual principle cards.
- **Cross-Touchpoint Journey Framing:** Guidelines connecting pre-drive mobile prep, in-cabin interaction, and post-drive maintenance touchpoints.

## AI Agent Pairing Notes
Use D-EXPERIENCE as a top-level design-review rubric and brand-philosophy anchor when architecting connected mobility, IoT companion apps, or industrial hardware consoles. Pair its 6-principle/18-norm checklist with concrete UI primitives from `shadcnblocks` and a hardware-friendly `DESIGN.md` from `awesome-design-md-jp`. For Japanese mobility web portals or companion apps, apply `locales/en-ja-token-priors.json` (`industry` sector medians: `jp_head_lh: 1.46`, `jp_body_lh: 1.60`) and `playbooks/cjk-jp-localization.md` to ensure safety-critical labels remain effortless to scan.
