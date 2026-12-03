---
id: "cjk-jp-localization"
title: "CJK / Japanese Localization & EN↔JA Token Calibration Playbook"
title_ja: "日本語（CJK-JA）ローカライズ & 日英トークン実証補正プレイブック"
industries:
  - "cross-industry"
  - "enterprise-it"
  - "fintech-banking"
  - "healthcare-welfare"
  - "public-sector"
  - "commerce-retail"
  - "media-publishing"
archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
  - "editorial-content"
  - "marketing-brand-system"
empirical_sector: "tech"
primary_benchmarks:
  - "digital-agency-jp"
  - "smarthr-design-system"
  - "freee-vibes"
  - "ubie-vitals"
  - "cyberagent-spindle"
  - "gmo-pepabo-inhouse"
  - "paypay-style-guide"
summary_en: "Empirically calibrated EN<->JA adaptation layer grounded in 758 matched CSS snapshots (locales/en-ja-token-priors.json): Tier-1 token shifts, 9 sector overrides, Cluster 1 vs. Cluster 8 traps, and native Japanese form/microcopy engineering."
summary_ja: "公開Web CSS 758件の実証比較（locales/en-ja-token-priors.json）に基づく日英UI適応ガイド。Tier-1不変シフト、9セクター別補正値、Cluster 8の移植罠、日本語特有のフォーム・組版・表記ルールを体系化。"
prompt_en: "Act as a Bilingual EN/JA Design Systems & Localization Architect. Load SKILL.md, playbooks/cjk-jp-localization.md, and locales/en-ja-token-priors.json. Adapt our Western/Latin design system (or design a native Japanese UI) for [sector: tech | finance | health | retail | media | civic]. Apply Tier-1 invariant shifts (heading line-height -> 1.40, strip negative tracking, compress scale ratio -> 2.0-2.5x, body line-height >= 1.60 for prose / 1.50 for dense tables, 2 CJK weights), avoid Cluster 8 marketing CSS traps, and enforce Japanese IME, form (furigana, postal lookup, zen/han normalization, wareki/seireki), kinsoku, palt, and desu/masu microcopy standards."
prompt_ja: "日英バイリンガル対応のデザインシステム＆ローカライズアーキテクトとして、SKILL.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json を読み込んでください。欧米発のデザインシステムを日本語UIへ適応（または日本語ネイティブUIを新規設計）するため、対象セクター［tech｜finance｜health｜retail｜media｜公共］に応じたトークン補正とUX規約を定義してください。Tier-1不変シフト（見出し行間1.40、ネガティブ字間排除、ジャンプ率2.0–2.5倍への圧縮、本文行間1.60以上／高密度テーブル1.50、和文ウェイト400+700の2種制限）、Cluster 8の移植罠回避、IME確定Enter誤送信防止、全角/半角自動変換、ふりがな、郵便番号自動入力、和暦/西暦、禁則処理（line-break: strict）、paltの適用境界、表記ゆれのない「です・ます調」を網羅してください。"
---

# CJK / Japanese Localization & EN↔JA Token Calibration Playbook

Porting an English design system into Japanese by swapping strings and adding `Noto Sans JP` breaks visual hierarchy immediately. Latin typography relies on x-height, ascenders/descenders, word spaces, and `3–4` font weights; Japanese mixes dense ideographic **kanji** (`漢字`), phonetic **hiragana/katakana** (`ひらがな・カタカナ`), and embedded **Latin/numerals** (`英数字`) inside square full-width em-boxes with **no spaces between words**.

In our empirical corpus (`locales/en-ja-token-priors.json`, `n_en = 379`, `n_jp = 379`, `758` matched snapshots, `200` bootstrap draws), **typography tokens alone separate English from Japanese interfaces with `0.881` ROC-AUC** (`0.904` combined with color/surface tokens, vs. `0.701` for color alone). This playbook turns those empirical priors and the registry's **24 `cjk-ja` benchmarks** into deterministic engineering rules.

---

## 1. Scope & Methodological Guardrails (`public-web-css`)

Before applying any number from `locales/en-ja-token-priors.json` or `registry.json` (`measured_web_tokens`), enforce three strict guardrails:
1. **Public-Web CSS Scope (`scope: "public-web-css"`):** Every empirical token measurement reflects public marketing or documentation web CSS snapshots (`35` verified registry overlaps / `36` data points including `apple-hig`'s `jp_variant`). **Never conflate public-web hero scales (`3.5x–6.0x`) or `40px` marketing CTA pills with authenticated B2B console ergonomics.**
2. **Same-Pipeline Control Validation:** Because community `DESIGN.md` extractors vary in DOM sampling, every shift is cross-checked against a `same_pipeline_n` control (`en = 61`, `jp = 51`). Shifts that hold across both matched bootstrap CIs and same-pipeline controls are **Tier-1 Invariants**; shifts sensitive to extractor pipelines are **Tier-2 Tendencies** and require human/font validation.
3. **Excluded Noise:** Subjective `mood` tags and nearest-neighbor marketing-site pairings (`trans`) are intentionally excluded from this repository; always pair **domain UX architecture** separately from **calibrated visual tokens**.

---

## 2. Tier-1 Invariant EN→JA Token Shifts (Always Apply)

When adapting any Latin-first design system (`latin`) to Japanese (`cjk-ja`), apply these nine empirically verified Tier-1 shifts from `locales/en-ja-token-priors.json`:

| # | Token Parameter | EN Baseline (95% CI) | JA Target (95% CI) | Same-Pipeline (`EN -> JA`) | Effect (`d`) | Mandatory CSS / Token Adaptation Rule |
| :- | :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Heading `line-height` (`head_lh`)** | `1.20` (`1.20–1.20`) | **`1.40`** (`1.40–1.40`) | `1.20 -> 1.40` | `+1.081` | Raise `H1–H4` line-height from `1.10–1.20` to **`1.35–1.45`** so wrapped multi-stroke kanji never collide vertically. |
| **2** | **Heading `letter-spacing` (`head_ls`)** | **44.2%** negative; `7.6%` positive | **3.6%** negative; **48.7%** positive | Neg: `62.5% -> 30%` Pos: `0% -> 40%` | `+0.996` | **Strip all negative tracking (`-0.01em` to `-0.04em`)** on `:lang(ja)` headings; set `0em` (functional UI) or `+0.02em–0.05em` (editorial/brand). |
| **3** | **Display-to-Body `scale_ratio`** | `3.00x` (orig median `4.00x`) | **`2.50x`** (`2.43–2.50x`) | `2.75x -> 2.00x` | `-0.327` | Compress `H1 / body` jump from `3.0x–4.0x` to **`2.0x–2.5x`** on web (`1.43x–2.0x` inside dense app consoles). Full-width kanji appear optically larger than lowercase Latin at identical `px`. |
| **4** | **Max Display Size (`head_max_px`)** | `48px` (orig median `64px`) | **`38px`** (`36.5–40px`) | `44px -> 32px` | `-0.359` | Cap Japanese marketing `H1` around **`32px–40px`** (`20px–26px` in B2B app headers) to prevent awkward 4-character line breaks. |
| **5** | **Body `line-height` (`body_lh`)** | `1.50` (`39.3% >= 1.60`) | **`1.60`** (`1.60–1.625`; `55.9% >= 1.60`) | `>=1.6`: `18.0% -> 37.3%` | `+0.555` | Set `:lang(ja)` prose/help/editorial leading to **`1.65–1.80`**. Reserve `1.45–1.50` strictly for dense B2B/finance tables and single-line controls. |
| **6** | **Button `border-radius` (`btn_radius`)** | `8px` (`57.3%` in `4–12px`) | **`4px` median** (bimodal) | `8px -> 4px` | — | JA splits bimodally: **`38.0%` sharp/crisp (`0–2px`)**, `26.1%` rounded (`4–12px`), **`21.4%` pill (`24px+`)**. Use `4px–8px` for B2B/civic UI; pill for consumer media/mobile CTAs. |
| **7** | **Font Weight Count (`n_weights`)** | Median `3` (mean `3.08`) | **Median `2`** (mean `2.57`) | — | `-0.572` | Constrain CJK font loading to **2 weights (`Regular 400` + `Bold 700`)**. Each unsubsetted Japanese weight weighs several MB, and synthetic/mid-weight (`500`/`600`) kanji distinctions blur on standard DPI screens. |
| **8** | **Surface Chromaticity** | Share `0.388`, chroma `0.242` | **Share `0.298`, chroma `0.188`** | — | `-0.532` / `-0.503` | Reduce saturated background fills by ~20–25%; rely on clean off-white/neutral surfaces (`#f7f5f5` `freee-vibes`, `#f2f1f0` `smarthr-design-system`) so dense black kanji strokes breathe. |
| **9** | **Font Delivery Strategy** | `9.8%` webfont, `21.5%` custom | **`88.1%` subsetted/CDN webfont**, `2.6%` custom | Webfont: `14.8% -> 72.5%` | — | Pair a custom/variable Latin font (`Inter`, `Geist`, `Plus Jakarta Sans`) with **system Japanese gothic** (`Hiragino Kaku Gothic ProN`, `Yu Gothic UI`, `Meiryo`, `BIZ UDPGothic`) or dynamically subsetted `Noto Sans JP` (`400` + `700` only). |

---

## 3. Tier-2 Corpus Tendencies (Apply With Domain Judgment)

| Tendency | Corpus Signal (`locales/en-ja-token-priors.json`) | Pipeline Caveat & Engineering Rule |
| :--- | :--- | :--- |
| **`kinsoku` (`禁則処理`)** | `98.7%` JA presence in matched corpus (`0%` EN) | Unflagged in same-pipeline extractor, but **mandatory in all Japanese UI**: set `line-break: strict; word-break: normal; overflow-wrap: anywhere;` so punctuation (`。、` `」` `）`), small kana (`っゃゅょ`), and iteration marks (`々`) never start a line. |
| **`palt` (Proportional Kana Metrics)** | `44.2%` JA adoption (`0%` EN, `0%` same-pipeline) | Apply `font-feature-settings: "palt" 1;` **only to headings, hero copy, navigation tabs, and compact UI badges** (`digital-agency-jp`, `ikyu-design-guideline`, `raksul-kamii`). **Never** enable `palt` on long body prose (destroys uniform CJK reading rhythm) or numeric tables (`smarthr-design-system` & `freee-vibes` keep `palt: false`). |
| **Positive Body Tracking (`body_ls_pos`)** | `40.3%` JA vs `4.5%` EN (`0%` JA in same-pipeline) | Optional `+0.02em–0.05em` (`digital-agency-jp` `0.02`, `ubie-vitals` `0.05`) improves airy editorial/patient prose, but keep **`0em`** in B2B tables, forms, and mobile cards. |
| **Dark Surfaces (`dark`)** | `21.4%` matched JA vs `7.4%` EN (**reverses** to `3.9%` JA vs `6.6%` EN in same-pipeline) | Artifact of creative/brand showcase sampling in JP corpus. Do **not** assume Japanese users prefer dark mode; keep light mode default for civic, healthcare, accounting, and e-commerce UI. |
| **Vertical Writing (`vertical`)** | `4.7%` JA (`writing-mode: vertical-rl`), `0%` EN | Restrict strictly to cultural storytelling, luxury hospitality (`ikyu` / ryokan editorials), or traditional publishing—**never** SaaS, forms, or dashboards. |

---

## 4. Sector-by-Sector Calibration Matrix (`sector_medians`)

Override global defaults with the empirical sector medians from `locales/en-ja-token-priors.json` (`scope: "public-web-css"`), adjusting scale ratios downward when moving from marketing pages into authenticated product views:

| Empirical Sector | `head_lh` (`EN -> JA`) | `body_lh` (`EN -> JA`) | `scale_ratio` (`EN -> JA` Web) | Neg `head_ls` (`EN -> JA`) | Recommended In-App JA Overrides |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`tech`** (`n=219/122`) | `1.16 -> 1.40` | `1.50 -> 1.70` | `3.50x -> 3.23x` | `73.8% -> 6.1%` | Console grids `body_lh: 1.50`, drawers/docs `1.70`, in-app `scale_ratio: 1.5–2.0x`, `btn_radius: 4–6px`. |
| **`finance`** (`n=25/8`) | `1.15 -> 1.29` | `1.50 -> 1.50` | `3.50x -> 2.87x` | `58.3% -> 0.0%` | Dense ledgers `body_lh: 1.45–1.50` (`tabular-nums`), policy disclosures `1.65`, `head_lh: 1.30–1.40`. |
| **`health`** (`n=43/9`) | `1.25 -> 1.40` | `1.60 -> 1.80` | `3.00x -> 3.13x` | `40.0% -> 0.0%` | Highest readability floor: patient prose `1.75–1.80`, intake cards `1.60`, in-app `scale_ratio: 2.0–2.4x`. |
| **`retail`** (`n=2574/113`) | `1.25 -> 1.40` | `1.55 -> 1.55` | `3.00x -> 2.13x` | `29.1% -> 3.8%` | Tight product-card titles (`head_lh: 1.35–1.40`), `scale_ratio ~2.0x` (`muji` `2.0x`, `raksul` `1.43x`), `+0.02em` heading tracking (`55.7%` pos). |
| **`media`** (`n=15/69`) | `1.20 -> 1.40` | `1.50 -> 1.71` | `3.38x -> 2.46x` | `50.0% -> 3.1%` | Long-form articles `body_lh: 1.75–1.85` (`cyberagent-spindle` `1.80`, `qiita` `1.80`, `WIRED.jp` `1.75`). |
| **`industry`** (`n=16/66`) | `1.16 -> 1.46` | `1.50 -> 1.60` | `4.00x -> 2.45x` | `33.3% -> 3.1%` | Halve Western `4.0x` industrial hero scales to `2.0–2.45x`; crisp `2–4px` control radius. |
| **`food`** (`n=39/77`) | `1.15 -> 1.40` | `1.50 -> 1.60` | `3.00x -> 2.25x` | `55.3% -> 1.3%` | Recipe/menu lists `body_lh: 1.55–1.65`, warm low-chroma off-white surfaces (`cookpad-apron` `#f8f6f2`). |
| **`culture`** (`n=10/52`) | `1.20 -> 1.50` | `1.55 -> 1.70` | `2.70x -> 2.25x` | `33.3% -> 0.0%` | Civic & cultural institutions: `70.8%` positive heading tracking (`+0.03–0.06em`), generous `1.50` heading leading. |
| **`creative`** (`n=25/12`) | `1.17 -> 1.34` | `1.38 -> 1.70` | `2.00x -> 3.32x` | `46.7% -> 0.0%` | Agency portfolios allow dramatic `scale_ratio`, but still require `1.70` Japanese body leading and `0` negative tracking. |

---

## 5. Visual Cluster Diagnostics & Brand-Pair Proof Points

### The Cluster 8 Trap vs. Cluster 1 Functional Convergence
In our 9-cluster space (`locales/en-ja-token-priors.json`), two clusters determine whether a bilingual EN/JA product succeeds or breaks:
- **Cluster 8 (`en-dominant-trap` — `52 EN / 5 JP`, `jp_share: 8.8%`):** Characterized by ultra-tight `head_lh: 1.122`, negative `head_ls: -0.014em`, large `log_head`, and `96.5%` pill buttons (`btn_radius: 38.1px`). Public-web snapshots of `apple-hig`, `atlassian-design-system`, `aws-cloudscape`, `microsoft-fluent-2`, `twilio-paste`, `vercel-geist`, and `figma-ui2` all sit here. **Importing Cluster 8 CSS tokens directly into Japanese UI crushes kanji ascenders/descenders and bloats toolbar buttons.**
- **Cluster 1 (`convergent-functional` — `64 EN / 75 JP`, `jp_share: 54.0%`):** Balanced `head_lh: 1.376`, `body_lh: 1.571`, zero tracking (`head_ls: 0.001`, `body_ls: 0`), `2.69` weights, and crisp `4.63px` button radius. Nearly every flagship Japanese B2B/commerce benchmark (`smarthr-design-system`, `freee-vibes`, `moneyforward-mfui`, `raksul-kamii`, `ikyu-design-guideline`, `muji-world-tag-system`, `qiita-vi-components`) converges here alongside `palantir-blueprint` and `gitlab-pajamas`. **Target Cluster 1 whenever building bilingual EN+JA software.**
- **Clusters 2, 5 & 6 (`jp-native` — `89.8%–100%` JP share) & Cluster 4 (`pill-consumer` — `71.1%` JP share):** Use Cluster 2 (`digital-agency-jp`, `ubie-vitals`; `body_lh: 1.72`, gentle positive tracking `+0.03em`, `btn_radius: ~8–11px`) for high-empathy civic/medical portals, and Cluster 4 (`cyberagent-spindle`, `wantedly-ui-components`; `body_lh: 1.63`, pill CTAs) for consumer mobile/media apps.

### Real-World Brand Pairs (`brand_pairs`)
1. **`Wired` → `WIRED.jp` (Full Editorial Recalibration):** Raises `head_lh` from `1.078` to **`1.60`**, raises `body_lh` from `1.50` to **`1.75`**, strips `head_ls` from `-0.008em` to **`0`**, halves `scale_ratio` from `4.0x` to **`2.0x`**, halves `head_max` from `64px` to **`32px`**, and enables `kinsoku: 1` across `6` CJK font fallbacks.
2. **`Notion` → `Notion 日本語版` (SaaS Marketing Adjustment):** Strips negative heading tracking (`-0.012em -> 0`), compresses `scale_ratio` (`5.0x -> 4.0x`) and `head_max` (`80px -> 64px`), and enables `kinsoku: 1`.
3. **`Apple` → `Apple Japan` (Controlled Brand Exception):** Retains Cluster 8 global brand drama via bespoke Japanese display copywriting and manual `<br>` art direction (`kinsoku: 1`, `head_ls: -0.005 -> +0.004`), proving that Cluster 8 proportions survive in Japanese *only* when every headline is hand-typeset rather than dynamically data-driven.

---

## 6. Routing Across the 24 `cjk-ja` Registry Benchmarks

| Need / Layer | Primary `active` `cjk-ja` Benchmarks | Notes & Secondary (`figma-only` / `restricted`) References |
| :--- | :--- | :--- |
| **Civic, Accessibility & Universal Forms** | `digital-agency-jp` | Gold standard for JP form templates, Do/Don't a11y, and free Figma kits. |
| **B2B SaaS, HR, Accounting & Multi-Brand** | `smarthr-design-system`, `freee-vibes`, `gmo-pepabo-inhouse` | OSS React + plain JP UX writing (`smarthr`), accounting tables (`freee-vibes`), multi-brand "Flavor" tokens (`gmo-pepabo-inhouse`). (`moneyforward-mfui` & `freee-brand-site` are `restricted`; `uzabase-falcon` is `archived`.) |
| **Medical AI & Patient Intake** | `ubie-vitals` | Calm mobile symptom questionnaires + `@ubie/ubie-ui` OSS components. |
| **Consumer Media, Payments, Messaging & EC** | `cyberagent-spindle`, `paypay-style-guide`, `line-design-system`, `raksul-kamii`, `ikyu-design-guideline` | Ameba accessibility (`cyberagent-spindle`), 3-tier payment dosage (`paypay`), B2B print/logistics EC (`raksul-kamii`), luxury hospitality (`ikyu`). (`cookpad-apron`, `mikan-design-system`, `qiita-vi-components`, `wantedly-ui-components` are `figma-only`; `muji-world-tag-system` is `restricted`.) |
| **Starter Kits, Mobility, Signage & Global CJK** | `goodpatch-sparkle`, `denso-d-experience`, `ndc-experience-japan-pictograms`, `expo-2025-design-system`, `wikimedia-codex`, `apple-hig` | Agency starter (`goodpatch-sparkle`—override its Cluster 8 agency-site CSS in apps), ISO/JIS tourism icons (`ndc-experience-japan-pictograms`), multilingual parity (`wikimedia-codex`). |

---

## 7. Japanese Typography, Form & Microcopy Engineering Checklist

### A. Mixed-Script CSS Baseline (`:lang(ja)`)
```css
:root:lang(ja) {
  --font-sans-ja: "Inter", "Hiragino Kaku Gothic ProN", "Hiragino Sans",
    "BIZ UDPGothic", "Noto Sans JP", "Yu Gothic UI", sans-serif;
  --lh-heading: 1.4;
  --lh-body-prose: 1.7;
  --lh-body-dense: 1.5;
  --ls-heading: 0em;
  line-break: strict;       /* 禁則処理 (kinsoku shori) */
  word-break: normal;
  overflow-wrap: anywhere;  /* Prevent long URLs/IDs from overflowing cards */
}

/* Apply proportional kana kerning ONLY to headings & compact tabs—never tables or prose */
:lang(ja) :is(h1, h2, h3, [data-ui-heading]) {
  font-feature-settings: "palt" 1;
  letter-spacing: var(--ls-heading);
  line-height: var(--lh-heading);
  text-wrap: pretty;        /* Pair with word-break: auto-phrase where supported */
}
```
- **Never italicize CJK glyphs:** Japanese has no native italic (`<em>` slant distorts kanji strokes uglily). Use **bold (`700`)**, subtle highlight tint, or `「鉤括弧」` (corner brackets) for emphasis.
- **Minimum Font Size Floor:** Keep body copy `>= 14px` (dense B2B console) or `>= 16px` (consumer/civic/health), and never render kanji micro-labels below `11px–12px`.

### B. Japanese Input, IME & Form Ergonomics
1. **IME Composition Guard (`event.isComposing`):** In chat inputs, search bars, tag creators, and modal forms, pressing `Enter` confirms kanji conversion (`漢字変換確定`). **Never submit on `keydown` `Enter` when `event.nativeEvent.isComposing === true` or `keyCode === 229`.**
2. **`全角/半角変換` (Full-Width / Half-Width Auto-Normalization):** Normalize full-width ASCII digits, hyphens (`ー`/`−`/`‐`), and spaces via Unicode NFKC + hyphen mapping on `onBlur` for phone numbers, amounts, postal codes, and IDs—never force users to switch mobile keyboards manually.
3. **`ふりがな` (Furigana) Collection & Sorting:** Provide dedicated `せい / めい` (`ひらがな`) or `セイ / メイ` (`カタカナ`) fields (converting automatically if the user enters the other kana script) whenever records must be sorted in五十音順 (`Gojūon`) or sent to banking (`全銀`) / municipal systems.
4. **`郵便番号自動入力` (7-Digit Postal Lookup):** Accept both `150-0001` and `1500001`, auto-populating Prefecture (`都道府県`) and Municipality/Town (`市区町村・町域`) while placing focus in the street-number (`番地`) field without overwriting user edits.
5. **`和暦/西暦` (Japanese Era & Gregorian Dates):** Support `西暦` (`YYYY`) numeric inputs with live era confirmation (`1985年 / 昭和60年`, `2026年 / 令和8年`) on birthdates, academic/career histories, tax filings, and medical charts.

### C. Japanese UX Writing (`です・ます調` & Zero `表記ゆれ`)
- **Polite `です・ます調` Voice:** Use calm, concise `です・ます調` for helper text, empty states, notifications, and error recovery (`smarthr-design-system`, `digital-agency-jp`, `freee-vibes`). Keep compact UI labels (buttons, tabs, table headers) in consistent noun or dictionary-verb form—never mix `保存する` and `保存` across adjacent dialogs.
- **Eliminate `表記ゆれ` (Orthographic Drift):** Lock a project-wide glossary covering:
  - Katakana long-vowel trailing bars (`ユーザー` / `サーバー` / `カテゴリー` per JIS Z 8301 modern IT usage—pick one rule and enforce it).
  - Kanji vs. hiragana auxiliary verbs (`ください` not `下さい`, `いたします` not `致します`, `すべて` vs `全て`, `開く` conventions).
  - Punctuation width (`、` `。` `：` `（）` full-width in Japanese sentences; half-width numerals `1,200円` with `tabular-nums`).

---

## 8. Ready-to-Copy AI Prompts (EN / 日本語)

### English Adaptation Prompt
```text
Act as a Bilingual EN/JA Design Systems & Localization Architect. Read SKILL.md, playbooks/cjk-jp-localization.md, and locales/en-ja-token-priors.json.
We are adapting an English [SaaS console | fintech app | healthcare portal | e-commerce site] to support Japanese (`cjk-ja`) with first-class native quality.
1. Audit our current tokens against Tier-1 invariant shifts and the matching sector_medians in locales/en-ja-token-priors.json, flagging any Cluster 8 traps (tight <1.25 heading line-height, negative letter-spacing, >2.5x scale jumps, 3+ font weights, or uncalibrated pill buttons).
2. Output a concrete `:lang(ja)` CSS token override sheet (mixed Latin + Japanese font stack, heading/body line-heights, tracking, kinsoku `line-break: strict`, scoped `palt` rules, and zero-italic emphasis).
3. Reference active `cjk-ja` benchmarks from registry.json (e.g., smarthr-design-system, digital-agency-jp, freee-vibes, ubie-vitals, cyberagent-spindle) to specify IME `isComposing` handling, zen/han normalization, furigana, postal auto-fill, wareki/seireki dates, and desu/masu glossary rules preventing hyoki-yure.
```

### 日本語ローカライズ・新規設計プロンプト
```text
日英バイリンガル対応のデザインシステム＆ローカライズアーキテクトとして、SKILL.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json を読み込んでください。
対象プロダクトは［B2B業務SaaS｜フィンテック・金融｜医療・ヘルスケア｜EC・コンシューマー｜行政・公共］（［欧米デザインシステムの日本語適応｜日英同時対応の新規設計］）です。
1. locales/en-ja-token-priors.json の Tier-1 不変シフトおよび該当セクター中央値に基づき、Cluster 8（ネガティブ字間・見出し行間1.2以下・過大なジャンプ率・過剰なフォントウェイト）の罠を排除した `:lang(ja)` 用CSSデザイントークン（欧文＋和文混植フォントスタック、見出し行間1.40、本文/テーブル行間、角丸、2ウェイト構成）を出力してください。
2. 禁則処理（`line-break: strict`）、見出し限定の `palt` 適用ルール、斜体（italic）禁止の強調表現をCSS仕様として定義してください。
3. registry.json の日本語ベンチマーク（smarthr-design-system、digital-agency-jp、freee-vibes、ubie-vitals、cyberagent-spindle 等）に準拠し、IME変換確定Enter誤送信防止（`isComposing`）、全角/半角自動変換、ふりがな（五十音ソート対応）、郵便番号自動入力、和暦/西暦対応、および表記ゆれを防ぐ「です・ます調」UXライティング規約を策定してください。
```
