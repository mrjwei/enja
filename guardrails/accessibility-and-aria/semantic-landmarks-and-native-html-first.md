---
id: "semantic-landmarks-and-native-html-first"
title: "Use semantic HTML landmarks and native controls before custom ARIA, documenting content boundaries"
title_ja: "カスタムARIAよりネイティブHTMLとランドマーク構造を優先し、部品とコンテンツの責務境界を明記する"
category: "accessibility-and-aria"
severity: "must"
surface_scope: "both"
check_type: "a11y-audit"
ui_archetypes:
  - "editorial-content"
  - "complex-form-workflow"
  - "data-intensive-console"
  - "marketing-brand-system"
  - "consumer-mobile-first"
  - "ai-native-workspace"
scripts:
  - "latin"
  - "cjk-ja"
  - "cjk-zh"
  - "multilingual-rtl"
cjk_override: false
automation:
  tool: "axe-core"
  rule_id: "landmark-one-main"
  wcag_sc:
    - "1.3.1"
    - "2.4.6"
    - "4.1.2"
summary_en: "Prefer native HTML controls and logical heading/landmark structure over custom ARIA; note APG is informative and component libraries alone never guarantee page conformance."
summary_ja: "ネイティブHTML要素と論理的な見出し・ランドマーク構造を優先し、APGの参考位置づけと部品採用だけではページ準拠が保証されない境界を明確にします。"
keywords_ja:
  - "セマンティックHTML"
  - "ランドマーク"
  - "WAI-ARIA"
  - "見出し構造"
sources:
  - title: "W3C WCAG 2.2 / ISO/IEC 40500:2025"
    type: "normative-standard"
    url: "https://www.w3.org/TR/WCAG22/"
  - title: "W3C WAI-ARIA Authoring Practices Guide (APG)"
    type: "w3c-note-or-guide"
    url: "https://www.w3.org/WAI/ARIA/apg/"
  - title: "Digital Agency Design System (DADS)"
    type: "government-guideline"
    url: "https://design.digital.go.jp/dads/"
---

# Use semantic HTML landmarks and native controls before custom ARIA, documenting content boundaries

## Rule

Use native semantic HTML elements (`<header>`, `<nav>`, `<main>`, `<footer>`, `<button>`, `<a href>`, `<table>`) and a sequential non-skipping heading outline (`h1` -> `h2` -> `h3`) before adding ARIA attributes (WCAG 2.2 SC 1.3.1, SC 2.4.6, SC 4.1.2). Document clearly that WAI-ARIA Authoring Practices Guide (APG) patterns are non-normative guides requiring real assistive-technology testing, and—consistent with Digital Agency Design System (DADS) guidance—accessible components alone do not make page-level structure or copy accessible.

## Do / Don't

- **Do:** Wrap primary page content in a single `<main>` landmark, label multiple `<nav>` regions via `aria-label`, and use `<button type="button">` for actions vs. `<a href>` for navigation.
- **Do:** Set accurate `lang="en"` or `lang="ja"` attributes on `<html>` and inline foreign-language phrases so screen readers select the right speech synthesizer.
- **Don't:** Replace native `<button>` or `<select>` with `<div role="button">` unless custom widget requirements leave no native alternative.
- **Don't:** Skip heading levels (e.g., `<h1>` directly to `<h4>`) solely to borrow smaller visual font sizes.

## Exceptions & CJK Notes

Complex composite widgets (comboboxes, treegrids, multi-select command palettes) require WAI-ARIA APG roles and keyboard roving `tabindex`, which must still be tested with NVDA/VoiceOver rather than assumed compliant from APG syntax alone. Note `lang` switching is vital in Japanese products because unannotated English sentences inside a `lang="ja"` document are read aloud in broken katakana-accented speech.

## Verification Check

Run `@axe-core/playwright` (`landmark-one-main`, `heading-order`, `button-name`) and verify HTML landmark outlines and `lang` attributes across EN and JA routes.
