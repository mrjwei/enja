---
id: "cjk-kinsoku-line-breaking-and-scoped-palt"
title: "Enforce Japanese kinsoku line-breaking and scope proportional palt to headings and compact UI"
title_ja: "日本語の禁則処理（line-break: strict）を徹底し、paltは見出しや短文UIのみに限定する"
category: "typography-and-cjk"
severity: "must"
surface_scope: "both"
check_type: "automated-css"
ui_archetypes:
  - "editorial-content"
  - "data-intensive-console"
  - "complex-form-workflow"
  - "consumer-mobile-first"
  - "marketing-brand-system"
scripts:
  - "cjk-ja"
cjk_override: true
automation:
  tool: "stylelint"
  rule_id: "declaration-property-value-disallowed-list"
summary_en: "Apply JLREQ kinsoku rules (line-break: strict, overflow-wrap: break-word) without word-break: break-all, and restrict palt strictly to headings and buttons."
summary_ja: "禁則処理（line-break: strict＋overflow-wrap: break-word）を適用しつつ word-break: break-all を禁止し、paltは見出し・ボタン等に限定します。"
keywords_ja:
  - "禁則処理"
  - "palt"
  - "行末処理"
  - "和欧混植"
sources:
  - title: "W3C Requirements for Japanese Text Layout (JLREQ)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/TR/jlreq/?lang=en"
  - title: "W3C Japanese Text Layout (jlreq-d / International)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/International/jlreq/"
  - title: "Local Empirical EN↔JA CSS Token Priors (locales/en-ja-token-priors.json)"
    type: "empirical-priors"
---

# Enforce Japanese kinsoku line-breaking and scope proportional palt to headings and compact UI

## Rule

Set `:lang(ja)` typography baselines to `line-break: strict; word-break: normal; overflow-wrap: break-word;` (or `anywhere` inside narrow cards) to preserve JLREQ/`jlreq-d` `禁則処理` while preventing long URLs or tokens from overflowing containers. Prohibit indiscriminate `word-break: break-all` on mixed EN/JA copy, and scope `font-feature-settings: "palt" 1;` strictly to headings, buttons, badges, and navigation tabs.

## Do / Don't

- **Do:** Combine `line-break: strict` with `overflow-wrap: break-word` so Japanese punctuation (`。、` `」` `）`) and small kana (`っゃゅょ`) never orphan at line starts while long English tokens wrap only when wider than the container.
- **Do:** Apply `"palt"` selectively to `h1–h4`, compact nav labels, and short buttons where full-width kana punctuation otherwise leaves awkward visual gaps.
- **Don't:** Set `word-break: break-all` globally, which splits embedded English words (`System` -> `Syst` / `em`) mid-syllable.
- **Don't:** Enable `"palt"` on long body prose or numeric tables, where uneven character widths disrupt scanning rhythm.

## Exceptions & CJK Notes

In `locales/en-ja-token-priors.json` (`scope: "public-web-css"`, `n = 758`), `kinsoku` appears on `98.7%` of matched Japanese web snapshots, whereas `palt` is adopted selectively (`44.2%` matched JA vs. `0%` same-pipeline). Following W3C `jlreq` and `jlreq-d`, pair `text-wrap: pretty` (or `word-break: auto-phrase` on short headings where supported) with `line-break: strict` for clean phrase breaks without compromising URL containment.

## Verification Check

Run Stylelint to reject `word-break: break-all` on `:lang(ja)` prose rules and confirm `"palt"` selectors exclude body paragraphs and data tables.
