---
id: "public-sector-civic"
title: "Public Sector, Civic Digital Services & Open Institutions Playbook"
title_ja: "行政・自治体・公共デジタルサービス実践プレイブック"
industries:
  - "public-sector"
archetypes:
  - "complex-form-workflow"
  - "editorial-content"
  - "omnichannel-physical"
empirical_sector: "culture"
primary_benchmarks:
  - "digital-agency-jp"
  - "govuk-design-system"
  - "uswds"
  - "nsw-design-system"
  - "helsinki-design-system"
  - "wikimedia-codex"
  - "w3c-design-system"
summary_en: "Universal-access baseline for national and municipal government portals, statutory citizen applications, multilingual civic knowledge platforms, and physical-digital public wayfinding."
summary_ja: "国・自治体の行政ポータル、オンライン申請フォーム、多言語公共情報基盤、公共サイン連携のためのユニバーサルデザイン・アクセシビリティ基準。"
prompt_en: "Act as a Principal Civic & Accessibility Design Systems Architect. Load SKILL.md, playbooks/public-sector-civic.md, and locales/en-ja-token-priors.json. Design an inclusive design system baseline for a [municipal/national service portal | statutory permit/benefit form | multilingual public knowledge platform] targeting [EN | JA | Multilingual]. Ground UX patterns in digital-agency-jp, govuk-design-system, uswds, nsw-design-system, and wikimedia-codex, enforce WCAG AA/AAA or Section 508 contrast ladders without copying sovereign government seals/banners, and apply Japanese civic form standards where applicable."
prompt_ja: "プリンシパル・行政デジタル＆アクセシビリティアーキテクトとして、SKILL.md、playbooks/public-sector-civic.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json を参照してください。［自治体・行政ポータル｜オンライン行政手続き・申請フォーム｜多言語公共情報・防災案内サイト］向けのトークン体系とUI設計基準を策定してください。digital-agency-jp（デジタル庁DADS）、govuk-design-system、uswds、wikimedia-codex をベンチマークとし、公的機関固有の紋章・公式ヘッダーの流用を避けつつ、WCAG AA/AAA準拠のコントラスト設計、1ページ1タスクと確認画面パターン、ふりがな・郵便番号自動入力・和暦/西暦・やさしい日本語（です・ます調・表記ゆれ防止）を網羅してください。"
---

# Public Sector, Civic Digital Services & Open Institutions Playbook

Commercial SaaS can choose a target persona; public-sector digital services cannot exclude anyone. A civic portal must serve a 22-year-old smartphone commuter and an 84-year-old first-time applicant using screen magnification over a slow rural connection—with zero dark patterns, zero decorative ambiguity, and complete legal accountability.

Because government teams publish their user research, accessibility rationales, and edge-case failure modes openly, `public-sector` (`14` benchmarks in `registry.json`) is also the single best structural source for **regulated commercial onboarding (KYC, utilities, telecom, education, pensions)**.

---

## 1. Sub-Vertical Routing & Benchmark Shortlist

| Civic Scope & Requirement | Primary `active` Benchmarks | Complementary Pairing | Key Layers to Extract |
| :--- | :--- | :--- | :--- |
| **Japanese National & Municipal Portals / Statutory Forms** | `digital-agency-jp` (`cjk-ja`, `wcag-aa`) | `govuk-design-system` (flow logic), `uswds` (token math) | Illustrated Do/Don't a11y rules, Japanese civic form templates (`ふりがな`, `郵便番号`, `和暦/西暦`), free Figma kits |
| **High-Completion Transactional Citizen Applications** | `govuk-design-system` (`latin`, `wcag-aa`), `canada-design-system` (`latin`, bilingual EN/FR parity) | `cms-design-system` (`section-508`) | "One thing per page" cadence, Task List, Check Your Answers, focus-receiving Error Summary |
| **Mathematical Contrast Tokens & Multi-Agency Theming** | `uswds` (`section-508`), `nsw-design-system` (`wcag-aa`), `helsinki-design-system` (`wcag-aa`) | `w3c-design-system` (`wcag-aaa`) | USWDS grade `0–90` magic-number contrast ladder, co-branded municipal modularity (`nsw-design-system`, `helsinki-design-system`) |
| **Global Multilingual & RTL Open-Knowledge Platforms** | `wikimedia-codex` (`latin`+`cjk-ja`+`cjk-zh`+`multilingual-rtl`, `wcag-aa`), `w3c-design-system` (`wcag-aaa`) | `bbc-gel` (editorial clarity) | Bidirectional RTL/LTR layout tokens, script-resilient line heights across 300+ languages, progressive enhancement |
| **National Place Branding, Events & Omnichannel Wayfinding** | `ndc-experience-japan-pictograms` (`cjk-ja`+`latin`), `expo-2025-design-system`, `brand-estonia` | `helsinki-design-system` | ISO/JIS-aligned tourism pictograms, physical-digital signage harmony, civic storytelling |

*(Registry status note: `paris-2024-design` is `archived` post-Games and serves as a historical event-branding reference; all 13 other `public-sector` systems are `active`.)*

---

## 2. Non-Negotiable UX, Accessibility & Component Baselines

### A. Progressive Form Architecture ("Before You Start" -> Task List -> Check Answers)
- **"What You Need Before Starting" Gate (`uswds` / `digital-agency-jp`):** Never trap citizens on step 6 of an 8-step application by unexpectedly demanding an ID card photo, tax certificate, or bank book. List required documents, estimated completion time, and save-draft availability on screen 0.
- **"One Thing Per Page" vs. Multi-Section Task Lists (`govuk-design-system`):** Break complex eligibility branching into single-concept steps so validation errors stay localized; for lengthy multi-part filings, anchor users with a persistent **Task List** showing `Not started` / `In progress` / `Completed` tags per section.
- **Two-Tier Error Recovery (`govuk-design-system` / `digital-agency-jp` / `cms-design-system`):** On submission failure:
  1. Prefix the `<title>` with `Error: ` / `エラー：` for screen-reader tab orientation.
  2. Render a top-of-page **Error Summary** box, move keyboard focus to it immediately, and link each bullet directly to the invalid `<input id="...">`.
  3. Display human-readable inline error messages directly above/beside the field (`aria-describedby`), **preserving every character the user already typed**.

### B. Mathematical Accessibility & Assistive-Tech Resilience
- **Grade-Based Contrast Safety (`uswds` Magic Numbers):** Adopt luminance-graded color scales (`5, 10, 20 ... 90`) where a grade difference of `>= 50` guarantees WCAG AA (`4.5:1`) normal text and `>= 70` approaches WCAG AAA (`7:1`, `w3c-design-system` / `nhs-service-manual`).
- **Unmistakable Focus & Hit Targets:** Keyboard `:focus-visible` indicators must never rely on subtle shadow glow—use high-contrast dual-ring or thick solid outlines (`govuk-design-system` yellow+black or `digital-agency-jp` high-contrast focus ring) with `>= 44x44px` (`digital-agency-jp` / WCAG 2.2) touch targets and generous inter-control spacing to prevent accidental taps.
- **Zero-JS / Low-Bandwidth Resilience & Printability:** Civic receipts, confirmation numbers, evacuation notices, and permit summaries must render cleanly when printed (`@media print`) or viewed over degraded mobile networks without fragile client-only animations.

### C. Bilingual & Multilingual Civic Parity (`canada-design-system`, `wikimedia-codex`)
- **Equal-Dignity Language Switching:** Place language switchers (`日本語` / `English` / `やさしい日本語` / `中文` / `한국語`) in a predictable top-right utility bar labeled **in each target language's native script** (never flags alone). Maintain 1:1 structural parity across translations (`canada-design-system` principle) and use CSS logical properties (`margin-inline-start`, `padding-inline`, `text-align: start`) when supporting RTL scripts (`wikimedia-codex`).

---

## 3. Visual Token & EN↔JA Cross-Script Calibration

Public-sector interfaces combine long-form policy guidance (`editorial-content`) with structured applications (`complex-form-workflow`). Cross-referencing `locales/en-ja-token-priors.json` (`culture` & `media` editorial medians alongside Tier-1 invariants) and `digital-agency-jp`'s `measured_web_tokens` (`scope: "public-web-css"`, Cluster 2 `jp-native`):

| Token Dimension | EN Civic Baseline (`govuk` / `uswds` / `nsw`) | JA Civic Target (`digital-agency-jp` + Priors) | Rationale & Guidance |
| :--- | :--- | :--- | :--- |
| **Base Body Font Size** | `16px–19px` (`govuk` uses `19px` desktop) | **`16px–17px`** (`1rem` minimum; never `< 14px` for helper text) | Complex multi-stroke kanji (`住民票`, `課税証明書`) become illegible for older citizens below `16px`. |
| **Heading `line-height`** | `1.20–1.25` | **`1.40–1.50`** (`culture` `jp_head_lh: 1.50`, Tier-1 `1.40`) | Long Japanese procedural titles wrap across 2–3 lines on mobile; `1.40+` prevents vertical crowding. |
| **Heading `letter-spacing`** | `0em` (civic systems avoid tight marketing tracking) | **`0em` to `+0.02em`** (`digital-agency-jp` `head_ls: 0.015em`) | Clean, open kanji spacing without artificial gaps. |
| **Body `line-height`** | `1.50–1.60` | **`1.70–1.75`** (`digital-agency-jp` `1.70`, `media` `1.714`) | Essential for multi-sentence statutory explanations and eligibility criteria. |
| **Display-to-Body `scale_ratio`** | `2.25x–3.00x` | **`2.00x–2.65x`** (`digital-agency-jp` `2.65x`, `culture` `2.25x`) | Clear, institutional hierarchy without dramatic promotional display type. |
| **Control `border-radius`** | `0px–4px` (`govuk` `0px`, `uswds` `4px`, `nsw` `4px`) | **`4px–8px`** (`digital-agency-jp` `8px`) | Moderately rounded `4px–8px` inputs distinguish interactive fields clearly from static summary tables. |
| **Font Delivery & Weights** | System / open-source sans (`Public Sans`, `Noto Sans`) | **System UI / Noto Sans JP (`400` + `700`)** | Fast first-contentful paint over mobile connections without heavy custom font payloads. |

> **Scope Warning (`public-web-css`):** `digital-agency-jp`'s measured public-web CSS enables `palt: true` on site headings with `body_ls: 0.02`. Keep `palt` restricted to headings/navigation—do not apply proportional kana kerning inside form `<input>` values, postal codes, or tabular fee schedules.

### Japanese Civic Form & Plain-Language Standards (`digital-agency-jp`)
1. **Inclusive Name & `ふりがな` Entry:** Avoid splitting names rigidly if international residents (`アルファベット` / middle names) use the form, or provide clear guidance; collect `ふりがな` (specifying `ひらがな` or `カタカナ` explicitly and auto-converting between them) so staff never guess name readings.
2. **`郵便番号自動入力` & Flexible Address Fields:** Auto-fill prefecture and municipality from the 7-digit postal code (accepting both `100-0001` and `1000001`), while keeping building/room fields optional and paste-friendly.
3. **`和暦/西暦` Dual-Clarity Dates:** Prefer separate `Year` / `Month` / `Day` numeric text inputs (rather than 80-year calendar dropdown scrolling) with explicit `西暦（例：1980）` labels or a `和暦/西暦` selector that displays the corresponding era (`昭和55年`) live for confirmation.
4. **`全角/半角変換` Tolerance:** Never reject a citizen's phone number, address block number (`番地`), or MyNumber portal code solely because their mobile IME output full-width numerals (`１ー２ー３`)—normalize inputs automatically.
5. **Plain Civic Japanese (`やさしい日本語`, `です・ます調`, `禁則処理`, Zero `表記ゆれ`):** Replace bureaucratic legalese (`当該`, `貼付`, `遅滞なく`) with everyday verbs (`この`, `貼り付ける`, `すぐに`), maintain polite `です・ます調`, enforce `line-break: strict` (`禁則処理`), and govern consistent terms (`マイナンバーカード`, `本人確認書類`) across every step.

---

## 4. Anti-Patterns & Cross-Domain Guardrails

- **Impersonating Official Government Trust Banners:** Never copy USWDS's *"An official website of the United States government"*, GOV.UK's Crown crest + GDS Transport font, or Japan's national ministries' emblems into private-sector, NGO, or municipal vendor sites—doing so misleads citizens and can violate impersonation statutes. Borrow the **accessibility, contrast math, and form UX**, never the sovereign marks.
- **PDF-Only Dead Ends:** Never force citizens to download, print, hand-fill, and re-upload static PDF forms when structured HTML steps (`govuk-design-system` / `digital-agency-jp`) can collect and validate the data accessibly on mobile.
- **Forced Account Creation Before Eligibility Check:** Let residents run anonymous eligibility screeners (`cms-design-system` pattern) before requiring high-friction identity verification.

---

## 5. Recommended AI Agent Pairing Recipe

1. **UX & Accessibility Skeleton:** Combine `digital-agency-jp` (Japanese civic patterns & Figma kit) + `govuk-design-system` (single-task flow & Error Summary) + `uswds` (luminance-grade contrast math), adding `wikimedia-codex` if multilingual/RTL support is required.
2. **Visual Skin (`DESIGN.md`):** For non-sovereign civic tech, NGOs, utilities, or municipal SaaS, pair those structural patterns with a neutral, high-contrast civic palette (`nsw-design-system` / `helsinki-design-system` modular model) rather than national government trade dress.
3. **Component Implementation:** Build accessible semantic HTML + React/Tailwind form primitives (`fieldset`/`legend` radios, Error Summary focus anchors, `aria-describedby` hints, print stylesheets) calibrated to `16px+` base size and `1.70+` Japanese prose leading.

---

## 6. Ready-to-Copy AI Prompts (EN / 日本語)

### English Kickoff Prompt
```text
Act as a Principal Civic & Accessibility Design Systems Architect. Read SKILL.md, playbooks/public-sector-civic.md, and locales/en-ja-token-priors.json.
We are designing a [municipal resident portal | benefit/permit application workflow | multilingual civic information site] for [EN | JA | Multilingual] residents.
1. Select primary UX and accessibility benchmarks from registry.json (e.g., digital-agency-jp, govuk-design-system, uswds, nsw-design-system, wikimedia-codex), stripping sovereign government crests/banners while preserving their ergonomic foundations.
2. Define a USWDS-style contrast-safe color ladder (WCAG AA 4.5:1 floor, AAA 7:1 body target), >=44px touch targets, unmistakable dual-ring focus indicators, and 16px+ typography calibrated for EN/JA readability.
3. Specify the end-to-end citizen form architecture ("Before you start" checklist, Task List / one-thing-per-page cadence, focus-receiving Error Summary + inline recovery, Check Your Answers, print stylesheet, and Japanese civic input standards if JA is targeted).
```

### 日本語キックオフ・プロンプト
```text
プリンシパル・行政デジタル＆アクセシビリティアーキテクトとして、SKILL.md、playbooks/public-sector-civic.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json を読み込んでください。
対象プロダクトは［自治体・公共ポータル｜オンライン行政手続き・給付申請フォーム｜多言語対応の住民案内・防災情報サイト］（対象言語：［日本語・やさしい日本語｜日英・多言語対応］）です。
1. registry.json から digital-agency-jp（デジタル庁DADS）、govuk-design-system、uswds、wikimedia-codex 等をベンチマークとして選定し、国の公式紋章・固有ヘッダーを流用せずにアクセシビリティ骨格とフォームUXを抽出してください。
2. WCAG AA〜AAA準拠のコントラスト保証カラースケール、44px以上のタップ領域、明瞭なフォーカスリング、本文16px以上・見出し行間1.40–1.50・案内文行間1.70–1.75の日本語タイポグラフィトークンを定義してください。
3. 「手続き前の準備案内」→「1ページ1タスク／タスクリスト」→「フォーカス移動付きエラーサマリー＋入力値保持」→「入力内容確認画面」のフローに加え、ふりがな（ひらがな/カタカナ自動補完）、郵便番号自動入力、和暦/西暦対応の生年月日入力、全角/半角自動変換、禁則処理、表記ゆれのない平易な「です・ます調」ライティング規約を策定してください。
```
