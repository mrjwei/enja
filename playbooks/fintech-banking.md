---
id: "fintech-banking"
title: "Fintech, Banking & Insurance Playbook"
title_ja: "フィンテック・金融・保険 デザインシステム実践プレイブック"
industries:
  - "fintech-banking"
  - "insurance"
archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
empirical_sector: "finance"
primary_benchmarks:
  - "jpmorgan-salt"
  - "freee-vibes"
  - "morningstar-design-system"
  - "localtapiola-duet"
  - "paypay-style-guide"
  - "coinbase-cds"
summary_en: "Domain baseline for institutional trading desks, cloud accounting/ERP, retail mobile wallets, wealth research, and insurance quote/claim portals—calibrated for EN and JA numeric and statutory workflows."
summary_ja: "機関投資家向けトレーディング画面、クラウド会計・労務SaaS、モバイル決済、投資リサーチ、保険見積もり・請求フォームの設計基準と日英トークン補正ガイド。"
prompt_en: "Act as a Senior Design Systems Architect. Load SKILL.md, playbooks/fintech-banking.md, and locales/en-ja-token-priors.json (finance sector). Design a token and component baseline for a [institutional console | SMB accounting SaaS | retail mobile wallet | insurance portal] targeting [EN | JA | EN+JA]. Separate UX-pattern benchmarks (e.g., jpmorgan-salt, freee-vibes, localtapiola-duet) from visual-token skins, enforce tabular-nums and two-step transaction safety, and apply empirical EN<->JA typography and Japanese statutory input rules where applicable."
prompt_ja: "シニア・デザインシステムアーキテクトとして振る舞ってください。SKILL.md、playbooks/fintech-banking.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json（financeセクター）を参照し、［法人金融コンソール｜クラウド会計・業務SaaS｜モバイル決済ウォレット｜保険見積もり・請求ポータル］向けのトークン体系と主要コンポーネント設計を定義してください。jpmorgan-salt や freee-vibes 等のUX骨格とビジュアルスキンを分離し、tabular-nums による数値整列、誤送金防止の2段階確認、全角/半角変換・ふりがな・和暦/西暦・禁則処理を含む日本語金融UI基準を適用してください。"
---

# Fintech, Banking & Insurance Playbook

Financial interfaces span the widest ergonomic spectrum in software design: an institutional FX trader scanning 400 live cells on a multi-monitor workstation (`jpmorgan-salt`) has fundamentally different density and latency needs from a small-business owner filing payroll taxes (`freee-vibes`), a commuter scanning a QR code at checkout (`paypay-style-guide`), or an anxious policyholder filing a property claim (`localtapiola-duet`). Treating "fintech" as a single aesthetic causes catastrophic UX failures.

---

## 1. Sub-Vertical Routing & Benchmark Shortlist

Always route by **user posture and operational density** before selecting tokens or components:

| Sub-Vertical & User Posture | Primary `active` Benchmarks | Complementary Pairing | Key Layers to Extract |
| :--- | :--- | :--- | :--- |
| **Institutional Banking, Trading & Treasury** (desktop multi-monitor, expert operators) | `jpmorgan-salt` | `palantir-blueprint`, AG Grid / TanStack Table patterns | 4-tier density tokens (`High`/`Medium`/`Low`/`Touch`) on a 4px grid, dark/light parity, tabular alignment |
| **Cloud Accounting, Tax, Payroll & B2B ERP** (daily back-office clerks & SMB owners) | `freee-vibes` (`cjk-ja`), `workday-canvas`, `ant-design` (`cjk-zh`/`latin`) | `smarthr-design-system` (for statutory JP writing & HR overlap) | Ledger tables, inline validation, keyboard-fast entry, WCAG AA dialogs |
| **Wealth Advisory, Equity Research & Fund Screening** (hybrid prose + charts) | `morningstar-design-system` | `ibm-carbon` (charting), `govuk-design-system` (disclosures) | Time-series chart palettes, fund-comparison tables, methodology callouts |
| **Consumer Mobile Wallets, QR Payments & Crypto** (thumb-zone speed, high trust) | `paypay-style-guide` (`cjk-ja`), `coinbase-cds` (`latin`) | `shopify-polaris` (merchant side) | 3-tier Philosophy -> Global Rules -> Component specs, dosage discipline, oversized numeric totals |
| **Insurance Quotes, Underwriting & Claims** (low-frequency, high-anxiety forms) | `localtapiola-duet` | `govuk-design-system`, `digital-agency-jp` (`cjk-ja`) | Coverage tier cards, save-draft steppers, accessible date pickers, calm validation |

### Registry Availability Caveats
Do not instruct agents to fetch live component specs from restricted or sunset financial portals:
- **`restricted` (4 in registry, 3 in fintech):** `moneyforward-mfui` and `freee-brand-site` restrict public deep-linking to internal/partner portals (rely on `freee-vibes` for open Japanese accounting code); `ft-origami` redirects behind FT Okta OAuth (use `morningstar-design-system` for active financial editorial + data patterns).
- **`archived`:** `goldman-sachs-design` (redirects to corporate homepage) and `uzabase-falcon` (sunset Zeroheight portal) remain useful only as historical taxonomy anchors; prefer `jpmorgan-salt` and `morningstar-design-system`.

---

## 2. Non-Negotiable UX, Accessibility & Component Baselines

### A. Explicit Density Stratification
- **Never hardcode a single global padding scale** across an enterprise financial suite. Adopt `jpmorgan-salt`'s density-token pattern:
  - **High Density (`24px–28px` row/control height):** Institutional blotters, order books, reconciliation grids. Desktop pointer + keyboard only.
  - **Medium Density (`32px–36px`):** Standard B2B SaaS accounting ledgers, invoice builders (`freee-vibes`), advisor workbenches.
  - **Low / Touch Density (`44px–48px` minimum tap target):** Retail banking, mobile QR payments (`paypay-style-guide`), insurance quote wizards (`localtapiola-duet`).

### B. Numeric, Currency & Ledger Integrity
- **Tabular Numerals Mandatory:** Enforce `font-variant-numeric: tabular-nums lining-nums` on every balance, price, delta, timestamp, and table column so digits align vertically across rows and live ticks never jitter horizontally.
- **Alignment Discipline:** Right-align numeric amounts, percentages, and quantities; left-align text labels, ticker symbols, and counterparty names; keep column headers aligned with their cell contents.
- **Explicit Sign, Precision & Unit Clarity:** Never rely on color alone to distinguish credit vs. debit or gain vs. loss. Pair semantic tokens with explicit `+` / `−` prefixes, directional glyphs (`▲` / `▼`), or parentheses. Remember regional convention inversions: in mainland China and Japanese equity boards, **red denotes price rise / gain** and **green or blue denotes decline**, whereas Western markets invert this—always make polarity unmistakable in text and iconography.
- **Large-Unit Readability:** Format thousands separators consistently (`1,234,567.89` in EN) and support native Japanese myriad units (`万円`, `億円`, `兆円`) alongside raw `円` figures in B2B dashboards to prevent tenfold misreads.

### C. Transaction Safety, Idempotency & Auditability
- **Two-Step Review & Attestation:** Any irreversible money movement, wire transfer, tax filing, or policy cancellation requires a dedicated "Check Your Answers" confirmation step (`govuk-design-system` / `localtapiola-duet` pattern) displaying source account, beneficiary details, fees, settlement date, and net total before final execution.
- **Pending & Idempotent States:** Disable duplicate submission on payment triggers while exposing clear asynchronous states (`Submitted` -> `Processing` -> `Settled` / `Action Required`) with copyable reference IDs.
- **Accessibility Bar (`wcag-aa` minimum):** Financial tables, modal confirmations, and multi-step forms must maintain WCAG 2.1 AA contrast (`4.5:1` body text, `3:1` non-text UI boundaries), deterministic keyboard focus order, and `aria-live="polite"` error/status announcements (`freee-vibes`, `jpmorgan-salt`). Note that `paypay-style-guide` lists `a11y_bar: "unspecified"` publicly—always audit bright promotional blues/reds manually against WCAG AA before shipping.

---

## 3. Visual Token & EN↔JA Cross-Script Calibration

Empirical CSS measurements in `locales/en-ja-token-priors.json` (`scope: "public-web-css"`) confirm that finance is the **most compact, low-ornament sector** in both English and Japanese—yet still exhibits sharp cross-script divergence in heading leading and letter-spacing:

| Token Dimension | EN Finance Baseline (`n=25`) | JA Finance Target (`n=8` + Tier-1 Priors) | Rationale & Console Override |
| :--- | :--- | :--- | :--- |
| **Heading `line-height`** | `1.15` (`en_head_lh`) | **`1.29–1.40`** (`jp_head_lh: 1.285`, Tier-1 `1.40`) | Tight `1.15` EN display leading causes vertical kanji collisions in multi-line Japanese card headers. |
| **Heading `letter-spacing`** | Negative in **58.3%** (`-0.01em` to `-0.03em`) | **`0em` to `+0.02em`** (`jp_head_ls_neg: 0%`) | Strip negative tracking completely in JA; dense kanji strokes clog under negative tracking. |
| **Body `line-height` (Tables)** | `1.50` (`en_body_lh`) | **`1.45–1.50`** (`jp_body_lh: 1.50`) | Finance is the prime exception where `1.50` holds across EN and JA for compact ledgers (`freee-vibes` `1.5`, `moneyforward-mfui` `1.43`). |
| **Body `line-height` (Disclosures)** | `1.50–1.60` | **`1.60–1.75`** | Raise leading for statutory terms, risk disclaimers, and insurance policy prose (`morningstar-design-system` / `localtapiola-duet` equivalents). |
| **Display-to-Body `scale_ratio`** | `3.50x` (`en_scale`) | **`2.00x–2.87x`** (`jp_scale: 2.866`) | Compress hero/section type jumps so Japanese headings do not overpower dense account summaries. |
| **Button `border-radius`** | `4px–8px` | **`4px–8px`** (Cluster 1 functional) | Verified JP fintech systems converge in Cluster 1 (`moneyforward-mfui` `4px`, `paypay-style-guide` `6px`, `freee-vibes` `8px`). |
| **Font Weights & `palt`** | 3–4 weights (`400/500/600/700`) | **2 weights (`400` + `700`)**; `palt` on headers only | Never enable `font-feature-settings: "palt"` on numeric columns—it breaks proportional/tabular alignment next to CJK units. |

> **Scope Warning (`public-web-css`):** `measured_web_tokens` snapshots reflect public marketing/docs CSS (`paypay-style-guide` Cluster 0 shows `body_lh: 1.4` and `scale_ratio: 3.44`). Never copy `1.4` marketing body line-height into multi-paragraph Japanese policy disclosures, and never copy `3.44x` hero ratios into authenticated ledger screens.

### Japanese Fintech Form & Microcopy Rules (`cjk-ja`)
1. **`全角/半角変換` (Full-Width / Half-Width Auto-Normalization):** Accept both `１２３４５` and `12345` on transfer amounts, bank/branch codes (`金融機関コード・支店コード`), and MyNumber/tax IDs, normalizing silently on blur rather than throwing punitive validation errors.
2. **Zengin Katakana & `ふりがな`:** Domestic Japanese bank transfers (`全銀システム`) require beneficiary account names in katakana (`フリガナ`), including small-kana (`ァィゥェォッャュョ`) to full-size normalization rules and voiced-mark handling. Pair name inputs with auto-populated furigana fields.
3. **`郵便番号自動入力` & `和暦/西暦`:** Provide 7-digit postal code lookup for KYC address forms and dual-era hints (`1989年 / 平成元年`, `2026年 / 令和8年`) on birthdates, tax years, and insurance maturity dates.
4. **Consistent `です・ます調` & Zero `表記ゆれ`:** Enforce a strict financial glossary (`振込` vs. `振り込み`, `口座番号`, `手数料`) and calm, non-accusatory `です・ます調` validation copy (`freee-vibes`),paired with `禁則処理` (`line-break: strict`) so currency symbols (`¥`) and units (`円`, `%`) never orphan onto a new line.

---

## 4. Anti-Patterns & Cross-Domain Guardrails

- **Transplanting Institutional Density into Retail Onboarding:** Putting `jpmorgan-salt` High-density grids into a consumer savings or insurance quote flow spikes abandonment; conversely, applying `localtapiola-duet`'s spacious single-column wizard to a daily accounting voucher screen frustrates expert bookkeepers.
- **Unbounded Promotional Color Dosage:** In consumer super-apps, promotional banners easily drown out balance and payment states. Follow `paypay-style-guide`'s explicit dosage rules: reserve high-chroma red/amber strictly for destructive alerts or primary payment confirmation boundaries.
- **Floating-Point & Unmasked Input Traps:** Never use browser `type="number"` steppers for bank account numbers, credit cards, postal codes, or big-decimal currency inputs (`inputmode="numeric"` or `"decimal"` with formatted text strings prevents leading-zero loss and scroll-wheel mutations).

---

## 5. Recommended AI Agent Pairing Recipe

1. **UX & Density Skeleton:** Choose `jpmorgan-salt` (institutional console), `freee-vibes` (B2B accounting/ERP), `morningstar-design-system` (wealth/analytics), `localtapiola-duet` (insurance/claims), or `paypay-style-guide` (mobile payments).
2. **Visual Skin (`DESIGN.md`):** Pull a clean, high-trust neutral/slate token baseline from `awesome-design-md` (EN) or `awesome-design-md-jp` (JA), then run all typography and radius tokens through `locales/en-ja-token-priors.json` (`finance` sector).
3. **Component Implementation:** Compose production React + Tailwind + Radix primitives via `shadcnblocks` paired with TanStack Table (`tabular-nums` enforced) and explicit CSS density custom properties (`--density-row-h`, `--density-cell-px`).

---

## 6. Ready-to-Copy AI Prompts (EN / 日本語)

### English Kickoff Prompt
```text
Act as a Senior Design Systems Architect. Read SKILL.md, playbooks/fintech-banking.md, and locales/en-ja-token-priors.json (finance sector).
We are designing a [institutional trading console | B2B accounting SaaS | consumer mobile wallet | insurance claims portal] for [EN | EN+JA] users.
1. Recommend a 2-3 benchmark shortlist from registry.json separating UX-pattern architecture (e.g., jpmorgan-salt, freee-vibes, morningstar-design-system, localtapiola-duet) from visual-token styling.
2. Define CSS design tokens including explicit density modes, WCAG AA semantic status colors (color-blind safe with +/- polarity), and tabular-nums typography calibrated to finance sector medians.
3. Specify critical form, ledger-table, and two-step transaction confirmation rules (plus Japanese statutory input handling if JA is in scope).
```

### 日本語キックオフ・プロンプト
```text
シニア・デザインシステムアーキテクトとして、SKILL.md、playbooks/fintech-banking.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json（financeセクター）を読み込んでください。
対象プロダクトは［法人金融コンソール｜クラウド会計・労務SaaS｜モバイル決済アプリ｜保険見積もり・請求ポータル］（対象言語：［日本語のみ｜日英バイリンガル］）です。
1. registry.json からUXパターンの骨格（freee-vibes、jpmorgan-salt、localtapiola-duet、paypay-style-guide 等）とビジュアルスキンを分離してベンチマークを選定してください。
2. 情報密度モード、WCAG AA準拠のセマンティックカラー（色覚多様性対応・符号併記）、tabular-nums、および実測値に基づく日本語タイポグラフィ補正（見出し行間1.30–1.40、ネガティブ字間禁止、テーブル行間1.50）を含むCSSトークンを定義してください。
3. 誤送金・誤申請を防ぐ2段階確認UX、全角/半角自動変換、全銀フリガナ・郵便番号自動入力、和暦/西暦併記、禁則処理（line-break: strict）、表記ゆれのない「です・ます調」マイクロコピー指針を策定してください。
```
