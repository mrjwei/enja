---
id: "paypay-style-guide"
name: "PayPay App Style Guide"
name_ja: "PayPay アプリスタイルガイド"
organization: "PayPay"
organization_ja: "PayPay株式会社"
url: "https://app-style-guide.paypay.ne.jp/app-styleguide"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "fintech-banking"
sub_sector: "mobile-payments"
ui_archetypes:
  - "consumer-mobile-first"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "brand-philosophy"
scripts:
  - "cjk-ja"
a11y_bar: "unspecified"
summary_en: "PayPay's clean three-tier Japanese mobile-payment style guide linking Design Philosophy, Global Rules, and Component specs with dosage-style usage examples."
summary_ja: "決済スーパーアプリPayPayのスタイルガイド。デザイン思想→共通ルール→コンポーネントの明快な3層構造と、モバイル決済特有の具体的な用法解説が特長です。"
keywords_ja:
  - "PayPay"
  - "モバイル決済"
  - "キャッシュレスUI"
  - "日本語アプリ"
  - "スタイルガイド"
---

## Why Benchmark This

PayPay App Style Guide is one of Japan's clearest public documentation examples for high-frequency consumer mobile fintech. Serving tens of millions of daily QR-payment users, it stands out for its crisp three-tier information architecture—moving logically from Design Philosophy to Global Rules to Component specifications—with uniform heading structures and explicit "dosage" guidance showing when and how much emphasis to apply.

- **Clean 3-Tier Documentation Hierarchy:** Connects brand principles directly to layout rules and mobile component specs, making design intent easy for squads and AI agents to parse.
- **High-Frequency Payment Ergonomics:** Optimizes thumb-zone reach, unmistakable numeric amount readouts, and instant scan/pay confidence in real retail checkout lines.
- **Dosage & Usage Discipline:** Clearly constrains bold PayPay red/blue accents so promotional badges never drown out critical balance or payment confirmation states.
- **Japanese Mobile First-Principles:** Built natively around `cjk-ja` consumer scanning speed and compact smartphone screen budgets.

## Watch-Outs & Boundaries

PayPay App Style Guide is purposefully scoped to mobile consumer wallet and mini-app flows rather than desktop B2B consoles or institutional banking tables (`jpmorgan-salt`). Its `a11y_bar` is `unspecified` in public docs, so contrast ratios for bright blue/red highlights must be verified explicitly against WCAG AA. Additionally, its `measured_web_tokens` entry (`scope: "public-web-css"`, Cluster 0, `body_lh: 1.4`, `scale_ratio: 3.44`, `palt: true`, `btn_radius: 6`) captures PayPay's marketing website CSS—do not copy `body_lh: 1.4` into long-form Japanese product copy.

## Standout Patterns & Components

- **Payment Confirmation & Numeric Hierarchy:** Oversized tabular yen totals paired with crisp merchant names and unambiguous status banners reducing checkout anxiety.
- **Japanese Fintech Microcopy:** Short, reassuring `です・ます調` transaction prompts and consistent `表記ゆれ` prevention across point/balance labels.
- **CJK Typography & Line-Break Hygiene:** Safe `禁則処理` (`line-break: strict`) inside narrow mobile cards, applying `palt` only to short UI headings/badges rather than dense help text.
- **3-Tier Spec Anatomy:** Uniform Philosophy -> Global Rule -> Component template ideal for governing multi-squad mobile apps.

## AI Agent Pairing Notes

Reference PayPay App Style Guide when designing Japanese mobile wallets, QR/POS checkout screens, loyalty-point apps, or consumer fintech mini-apps. Implement responsive mobile/web surfaces with `shadcnblocks` and Vaul/Radix sheet primitives, styled via a crisp financial `DESIGN.md` from `awesome-design-md-jp`. Always calibrate final typography using `locales/en-ja-token-priors.json` (`finance` medians: `jp_body_lh: 1.50–1.60`, `jp_head_lh: 1.29–1.40`) and `playbooks/cjk-jp-localization.md`—avoiding the `1.4` body line-height from PayPay's `public-web-css` marketing snapshot—and support `全角/半角変換` on numeric inputs.
