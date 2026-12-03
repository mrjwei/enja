---
id: "healthcare-welfare"
title: "Healthcare, Clinical SaaS & Welfare Playbook"
title_ja: "医療・ヘルスケア・福祉 デザインシステム実践プレイブック"
industries:
  - "healthcare-welfare"
archetypes:
  - "complex-form-workflow"
  - "data-intensive-console"
  - "consumer-mobile-first"
  - "editorial-content"
empirical_sector: "health"
primary_benchmarks:
  - "nhs-service-manual"
  - "nordhealth-nord"
  - "ubie-vitals"
  - "cms-design-system"
  - "digital-agency-jp"
summary_en: "Dual-posture clinical baseline separating anxious patient triage, symptom intake, and welfare enrollment (WCAG AAA / Section 508) from 8-hour practitioner EHR and scheduling consoles."
summary_ja: "不安や体調不良を抱える患者向け問診・受診案内・福祉申請UI（WCAG AAA / Section 508水準）と、医療従事者向け電子カルテ・予約管理SaaSを明確に分離した設計プレイブック。"
prompt_en: "Act as a Senior Healthcare Design Systems Architect. Load SKILL.md, playbooks/healthcare-welfare.md, and locales/en-ja-token-priors.json (health sector). Architect a design system baseline for a [patient symptom/telehealth app | welfare benefits portal | clinician EHR/practice console] targeting [EN | JA | EN+JA]. Separate patient-facing calm & WCAG AAA readability (nhs-service-manual, ubie-vitals, cms-design-system) from clinician workspace ergonomics (nordhealth-nord), include clinical escalation/triage safety patterns, and apply empirical EN<->JA health typography rules."
prompt_ja: "シニア・ヘルスケアデザインシステムアーキテクトとして、SKILL.md、playbooks/healthcare-welfare.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json（healthセクター）を参照してください。［患者向けAI問診・オンライン診療アプリ｜医療費・福祉給付申請ポータル｜クリニック向け電子カルテ・予約管理SaaS］のトークン・コンポーネント基準を設計してください。患者向けの安心感・WCAG AAA相当の可読性（nhs-service-manual、ubie-vitals）と医療従事者向け業務コンソール（nordhealth-nord）を区別し、緊急受診トリアージ表示、ふりがな・和暦/西暦・やさしい日本語（です・ます調）を含む医療UX指針を定義してください。"
---

# Healthcare, Clinical SaaS & Welfare Playbook

Healthcare UX carries asymmetric human risk: a confusing symptom prompt, buried emergency warning, or abandoned benefit form can delay urgent medical care. Every healthcare design system decision must start by separating **two radically different user postures**:
1. **Patient, Caregiver & Citizen Posture (`nhs-service-manual`, `ubie-vitals`, `cms-design-system`):** Users may be febrile, anxious, elderly, visually impaired, or acting as a proxy for a sick child or parent. Cognitive load must be minimized, tap targets enlarged, and reading ease pushed toward **WCAG AAA / Section 508**.
2. **Practitioner & Clinical Staff Posture (`nordhealth-nord`):** Doctors, nurses, receptionists, and care coordinators work eight-hour shifts under bright exam-room glare. They need calm, low-fatigue neutrals, anchored patient-identity headers, keyboard-fast charting, and high-contrast dosage/allergy alerts.

---

## 1. Sub-Vertical Routing & Benchmark Shortlist

| Sub-Vertical & User Posture | Primary `active` Benchmarks | Complementary Pairing | Key Layers to Extract |
| :--- | :--- | :--- | :--- |
| **Patient Symptom Triage, Telehealth & Public Health Guidance** | `nhs-service-manual` (`latin`, `wcag-aaa`), `ubie-vitals` (`cjk-ja`, `wcag-aa`) | `govuk-design-system` (single-question cadence) | Tiered Care Cards (`non-urgent` / `urgent` / `emergency`), plain clinical writing, mobile intake cards |
| **Clinician EHR, Practice Management & Scheduling SaaS** | `nordhealth-nord` (`latin`, `wcag-aa`) | `jpmorgan-salt` or `ibm-carbon` (for dense lab/billing tables) | Calm Nordic surface tokens, high-contrast light/dark modes, persistent patient-context headers |
| **Health Insurance Enrollment, Medicare/Welfare & Disability Claims** | `cms-design-system` (`latin`, `section-508`), `digital-agency-jp` (`cjk-ja`, `wcag-aa`) | `nsw-design-system`, `helsinki-design-system` | Multi-step eligibility wizards, "Why we ask this" disclosures, Section 508 error summaries |
| **Municipal & Regional Social Care Portals** | `helsinki-design-system`, `nsw-design-system`, `govuk-design-system` | `digital-agency-jp` (`cjk-ja`) | Inclusive service directories, multilingual accessibility, household/proxy application flows |

*(All 8 `healthcare-welfare` benchmarks in `registry.json` are `active` first-party systems with open documentation.)*

---

## 2. Non-Negotiable UX, Accessibility & Component Baselines

### A. Clinical Triage & Escalation Hierarchy
- **Tiered Care Callouts (`nhs-service-manual` Pattern):** Whenever an interface discusses symptoms, medication side effects, or mental health check-ins, provide unmistakable visual tiers that state **action urgency before clinical explanation**:
  1. **Non-Urgent / Self-Care:** Calm neutral/blue border; actionable home-care steps or routine clinic booking.
  2. **Urgent Clinical Review:** High-contrast dark-blue or amber header; clear timeframe ("Contact a doctor or clinic today").
  3. **Immediate Emergency Escalation:** High-contrast red/dark callout with explicit local emergency instructions (never copy UK `999`/`111` into non-UK apps—localize explicitly to `119` / `#7119` in Japan, `000` in Australia, `911` in North America).
- **AI Medical Intake Guardrails (`ubie-vitals`):** When AI dynamically branches symptom questions, always show progress/step context, allow immediate "Back" correction without losing prior answers, avoid diagnostic certainty claims in UI copy, and provide an immediate exit ramp if red-flag symptoms (chest pain, dyspnea, stroke signs) are selected.

### B. Patient-Safety Identity & Chart Anchoring (Practitioner Side)
- **Wrong-Patient Error Prevention (`nordhealth-nord`):** In multi-tab EHR or clinic consoles, pin a persistent Patient Context Bar displaying **Full Name (+ `ふりがな` in JA), Date of Birth + Calculated Age, Administrative/Clinical Sex, Patient ID, and Critical Allergy/Contraindication Badges** across every scroll state and modal.
- **Exam-Room Lighting Resilience:** Standard subtle SaaS borders (`#f1f5f9` on `#ffffff`) wash out completely on washed-out hospital monitors or sunlit tablets. Offer explicit high-contrast theme tokens (`nord-light-high-contrast` / USWDS 50+ grade delta) guaranteeing `>= 3:1` input/card borders and `>= 7:1` WCAG AAA text contrast for medication names and dosages.

### C. Empathetic Forms, Proxy Consent & Privacy Reassurance
- **One Concept Per Step for Vulnerable Users:** In symptom checkers and disability/welfare intake (`ubie-vitals`, `nhs-service-manual`, `cms-design-system`), group no more than one logical question per mobile screen with `>= 48px` tap-target choice cards so trembling hands or tired eyes never mis-tap.
- **"Why We Ask This" Disclosures (`cms-design-system`):** Sensitive questions (income, household composition, mental health, reproductive history, disability status) must include an accessible inline disclosure explaining exactly how the data affects care or eligibility.
- **Proxy / Caregiver Mode:** Explicitly clarify *whose* details are requested ("Your child's date of birth" vs. "Your date of birth")—a primary failure mode identified in `nhs-service-manual` and `govuk-design-system` field research.

---

## 3. Visual Token & EN↔JA Cross-Script Calibration

Empirical measurements in `locales/en-ja-token-priors.json` (`scope: "public-web-css"`) reveal that **`health` has the highest body line-height of all 9 sectors** in both languages (`en_body_lh: 1.60`, `jp_body_lh: 1.80`, with `77.8%` of Japanese health sites using `body_lh >= 1.60`):

| Token Dimension | EN Health Baseline (`n=43`) | JA Health Target (`n=9` + Tier-1 Priors) | Clinical Scope Separation |
| :--- | :--- | :--- | :--- |
| **Heading `line-height`** | `1.25` (`en_head_lh`) | **`1.40`** (`jp_head_lh: 1.40`) | Prevents kanji crowding on multi-line symptom questions and care-card headers. |
| **Heading `letter-spacing`** | Negative in **40.0%** (`en_head_ls_neg`) | **`0em` to `+0.04em`** (`jp_head_ls_neg: 0%`, `pos: 42.9%`) | Zero negative tracking; slight open tracking (`+0.02em`) aids calm readability for older adults. |
| **Body `line-height` (Patient Prose)** | `1.60` (`en_body_lh`) | **`1.70–1.80`** (`jp_body_lh: 1.80`) | Generous vertical breathing room reduces reading fatigue for febrile or elderly patients. |
| **Body `line-height` (Intake / EHR UI)** | `1.50` | **`1.55–1.65`** | Keep multi-option symptom cards (`ubie-vitals`) and clinician notes (`nordhealth-nord`) cohesive without excessive scrolling. |
| **Display-to-Body `scale_ratio`** | `3.00x` (`en_scale`) | **`2.00x–2.50x`** in-app (`3.125x` public web) | Keep clinical UI hierarchy calm; avoid towering hero typography inside patient portals. |
| **Chromatic Restraint & Radius** | Calm blue/teal/slate; `4px–8px` radius | Low surface chroma (`mean_chroma ~0.19`); **`6px–8px` radius** | Avoid harsh neon accents or sharp `0px` corners in patient interfaces (`ubie-vitals` & `digital-agency-jp` both measure `btn_radius: 8px`). |

> **Scope Warning (`public-web-css`):** `ubie-vitals`'s `measured_web_tokens` snapshot (Cluster 2, `body_lh: 1.8`, `body_ls: 0.05`, `scale_ratio: 5.14`) captures Ubie's public corporate/marketing web CSS. Inside authenticated/in-app questionnaires, cap `scale_ratio` at `2.0x–2.4x` and keep `body_ls` at `0`–`0.02em`.

### Japanese Healthcare & Welfare Localization Rules (`cjk-ja`)
1. **Plain Japanese Medical Phrasing & `ふりがな`:** Medical kanji compounds (`既往歴`, `嚥下困難`, `処方箋`, `被保険者証`) intimidate lay patients. Pair unavoidable statutory/clinical terms with inline plain-Japanese glosses or `<ruby>` / parenthetical `ふりがな`, and collect `フリガナ` on all patient registration forms (`digital-agency-jp`) to prevent homophone chart mix-ups in clinic reception.
2. **`和暦/西暦` Birthdate & Insurance Card Support:** Elderly Japanese patients universally recall birthdates in Japanese eras (`昭和` / `平成`). Support seamless `和暦/西暦` input or live era conversion (`昭和25年 = 1950年`) so birthdates are never misentered by a decade.
3. **`全角/半角変換` & `郵便番号自動入力`:** Auto-normalize full-width digits on body temperature (`３８．５`), phone numbers, clinic chart IDs, and health-insurance / MyNumber inputs; provide 7-digit `郵便番号自動入力` to minimize typing while ill.
4. **Reassuring `です・ます調`, `禁則処理` & Zero `表記ゆれ`:** Use calm, non-judgmental `です・ます調` prompts, enforce `line-break: strict` (`禁則処理`) so dosage numbers (`1日3回`, `500mg`) never split across lines, and standardize terminology (`受診` / `診察`, `お薬` / `処方薬`) to eliminate `表記ゆれ`.

---

## 4. Anti-Patterns & Cross-Domain Guardrails

- **Copying Sovereign Health Branding:** Never reuse NHS Blue (`#005eb8`) lozenges, UK `999`/`111` copy, or US Medicare banners in commercial digital health products—impersonating public health authorities erodes trust and violates trademark/regulatory rules.
- **Gamifying Acute Clinical Flows:** Streaks, confetti, and playful consumer badges (`duolingo-brand-guidelines` style) can work for voluntary fitness/habit apps, but are deeply inappropriate inside symptom triage, oncology/chronic-care portals, bereavement welfare forms, or clinician EHRs.
- **Low-Contrast Pastel Wellness Palettes:** Trendy mint-on-cream or light-gray placeholder text fails older eyes and cataract/glare conditions immediately. Enforce `>= 4.5:1` (AA) as an absolute floor and `>= 7:1` (AAA, per `nhs-service-manual`) on clinical instructions and medication labels.

---

## 5. Recommended AI Agent Pairing Recipe

1. **UX & Safety Skeleton:** Use `nhs-service-manual` + `ubie-vitals` for patient-facing triage/telehealth, `cms-design-system` + `digital-agency-jp` for insurance/welfare eligibility forms, or `nordhealth-nord` for practitioner EHR/clinic SaaS.
2. **Visual Skin (`DESIGN.md`):** Select a calm, high-contrast neutral + cobalt/teal palette from `awesome-design-md` or `awesome-design-md-jp`, verifying contrast grades via `uswds`'s 50+-step contrast rule.
3. **Component Implementation:** Build accessible radio choice cards, progress headers, Care Card callouts, and high-contrast theme toggles with `shadcnblocks` + Radix UI primitives, calibrated to `locales/en-ja-token-priors.json` (`health` sector).

---

## 6. Ready-to-Copy AI Prompts (EN / 日本語)

### English Kickoff Prompt
```text
Act as a Senior Healthcare Design Systems Architect. Read SKILL.md, playbooks/healthcare-welfare.md, and locales/en-ja-token-priors.json (health sector).
We are designing a [patient symptom-triage & telehealth app | health benefits enrollment portal | clinician EHR & scheduling SaaS] for [EN | EN+JA] users.
1. Select primary UX benchmarks from registry.json, explicitly separating patient-posture ergonomics (nhs-service-manual, ubie-vitals, cms-design-system) from practitioner-console ergonomics (nordhealth-nord).
2. Define high-contrast light/dark CSS tokens (WCAG AAA 7:1 target for clinical instructions/dosages, >=3:1 control borders) and health-sector calibrated typography (generous 1.60-1.80 prose line-height).
3. Specify clinical escalation Care Cards (localized emergency numbers), wrong-patient header safeguards or proxy-user form rules, and empathetic error recovery.
```

### 日本語キックオフ・プロンプト
```text
シニア・ヘルスケアデザインシステムアーキテクトとして、SKILL.md、playbooks/healthcare-welfare.md、playbooks/cjk-jp-localization.md、および locales/en-ja-token-priors.json（healthセクター）を読み込んでください。
対象プロダクトは［患者向けAI問診・オンライン診療アプリ｜医療費・福祉給付申請ポータル｜クリニック向け電子カルテ・予約管理SaaS］（対象言語：［日本語のみ｜日英バイリンガル］）です。
1. registry.json から、患者向けの安心感・高可読性ベンチマーク（ubie-vitals、nhs-service-manual、digital-agency-jp）と医療従事者向け業務コンソール（nordhealth-nord）を適切に分離して選定してください。
2. WCAG AA〜AAA（本文・用法用量は7:1推奨）を満たす高コントラストなセマンティックカラーと、healthセクター実測値に基づく日本語タイポグラフィ（見出し行間1.40、案内文行間1.70–1.80、問診フォーム内1.60）を定義してください。
3. 日本国内向けの緊急受診トリアージ表示（119番・#7119等の適切な導線）、患者取り違え防止ヘッダー（または代理人入力対応）、ふりがな併記、和暦/西暦対応の生年月日入力、全角/半角自動変換、禁則処理（用量単位の改行防止）、不安を和らげる「です・ます調」ライティング指針を策定してください。
```
