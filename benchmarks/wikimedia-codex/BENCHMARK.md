---
id: "wikimedia-codex"
name: "Codex"
name_ja: "Codex（Wikimedia デザインシステム）"
organization: "Wikimedia Foundation"
organization_ja: "ウィキメディア財団"
url: "https://doc.wikimedia.org/codex/latest/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "media-publishing"
  - "public-sector"
sub_sector: "open-knowledge-platform"
ui_archetypes:
  - "editorial-content"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
  - "figma-kit"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
a11y_bar: "wcag-aa"
summary_en: "Wikimedia Foundation's hyper-multilingual open-source design system supporting 300+ languages across Latin, CJK, and RTL scripts with neutral knowledge-base UI."
summary_ja: "300以上の言語とLatin・CJK・RTLスクリプトを支えるウィキメディア財団のOSSデザインシステム。中立的なナレッジ基盤UIと徹底した国際化設計が特長です。"
keywords_ja:
  - "Wikimedia Codex"
  - "多言語・RTL"
  - "ナレッジベース"
  - "国際化i18n"
  - "アクセシビリティ"
---

## Why Benchmark This
Codex is the world's premier extreme-internationalization benchmark, built by the Wikimedia Foundation to power Wikipedia and its sister knowledge projects across more than 300 languages—simultaneously spanning `latin`, `cjk-ja`, `cjk-zh`, and `multilingual-rtl` scripts. Few systems match its discipline around neutral encyclopedic legibility, bidi CSS logic, and low-bandwidth accessibility.

- **300+ Language & Script Resilience:** Components, directional icons, and spacing tokens use logical CSS properties (`inset-inline-start`, `padding-inline`) to mirror seamlessly across LTR, RTL, and compact/tall CJK glyphs.
- **Distraction-Free Knowledge UI:** Calm monochrome surfaces, crisp 1px borders, and restrained Wikimedia blue links ensure user-contributed articles, citations, and diffs remain primary.
- **Progressive Enhancement & Performance:** Lightweight Vue 3 and CSS-only component tiers designed to function reliably on modest hardware and slower global connections.
- **WCAG AA Accessibility & Governance:** Transparent token documentation, keyboard navigation specs, and official Figma parity.

## Watch-Outs & Boundaries
Codex's deliberately neutral, encyclopedic aesthetic is optimized for public reading, wiki editing, and community moderation—not persuasive SaaS sales or expressive consumer branding.

- Do not copy its plain neutral academic look into luxury e-commerce, consumer entertainment, or high-energy marketing sites without layering custom visual tokens.
- Its open-source implementation targets Vue 3 (`@wikimedia/codex`) and MediaWiki CSS conventions rather than React/Tailwind directly.
- While Codex excels at global script compatibility, Japanese consumer apps still benefit from domain-specific JP form helpers (`digital-agency-jp`) and Japanese editorial rhythm checks.

## Standout Patterns & Components
- **Logical-Property Layout & Bidi Icons:** Automatic RTL mirroring alongside safe `cjk-ja` / `cjk-zh` glyph clearance (`禁則処理` line wrapping and zero clipped kanji descenders without forced `palt` crowding in dense reference text).
- **TypeaheadSearch & Lookup Menus:** Keyboard-accessible search inputs handling multi-script IME composition (`全角/半角変換` and Japanese `ふりがな` / kanji candidate selection) cleanly without premature submit bugs.
- **Neutral Semantic Token Architecture:** Strict separation of base colors from themeable surface/progressive/destructive roles, compatible with calm `です・ます調` or encyclopedic UI copy free of `表記ゆれ`.
- **Table, Accordion & Message Banners:** Clean content-heavy widgets engineered for long-form reference reading and moderation logs.

## AI Agent Pairing Notes
Benchmark Codex whenever an AI agent builds multilingual knowledge bases, global AI search interfaces, cross-script localization tooling, or RTL-ready publishing platforms. Reconstruct its bidi-safe layouts and IME-friendly search inputs in React/Tailwind using `shadcnblocks` and Radix primitives paired with a custom `DESIGN.md` from `awesome-design-md`. When tuning the Japanese surface of a Codex-style global app, consult `locales/en-ja-token-priors.json` (`media` sector medians: `jp_head_lh: 1.40`, `jp_body_lh: 1.71`) and `playbooks/cjk-jp-localization.md`.
