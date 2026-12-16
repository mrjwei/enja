# Blind rating sheet and agreement analysis (P7-19)

Human judgement alongside the rule counts, and the LLM-judge agreement promised in Phase 4.5.

## Run it

```bash
# 1. Pair the JA pages of the two conditions (same prompt and run), shuffle, and hide the condition behind sides A and B
npx tsx evals/rating/rate.ts build --runs-dir evals/runs --conditions without,with   # -> evals/rating/kit/{sheet.csv,pairs/,key.json}
# 2. Send raters sheet.csv, pairs/ and the instructions below. Keep key.json back.
# 3. Analyse the returned sheets (and, optionally, an LLM judge's sheet in the same format)
npx tsx evals/rating/rate.ts analyse --key evals/rating/kit/key.json --raters r1.csv,r2.csv --judge judge.csv --out results.md   # raters are named by file; returned sheets that are all sheet.csv are named by folder (r1/sheet, r2/sheet)
```

Try it on the filled example: `npx tsx evals/rating/rate.ts analyse --key evals/rating/example/key.json --raters evals/rating/example/rater-1.csv,evals/rating/example/rater-2.csv --judge evals/rating/example/judge.csv`.

Owner input: recruit at least two Japanese designers and send them the kit. The numbers go into `evals/RESULTS.md` once real ratings exist (the example is synthetic and is not a result).

## The sheet

[`template.csv`](./template.csv): one row per pair, in shuffled order, with the pair ids only (no condition names). For each criterion write `A`, `B` or `same`; leave a cell empty to skip it.

| Column | Meaning |
|---|---|
| `readability` | Which page is easier to read (body text, spacing, contrast of text blocks) |
| `line_breaks` | Which page breaks lines better (no awkward breaks in words or phrases, no stray punctuation at line starts) |
| `hierarchy` | Which page shows the order of importance more clearly (headings, sizes, weights) |
| `overall` | Which page you would rather ship |
| `comment` | Optional, free text |

## Instructions for raters

**English.** You will see pairs of Japanese pages, `pairs/<id>-A.html` and `pairs/<id>-B.html`. Open both at the same window width, read the Japanese, and fill in one row per pair in `sheet.csv`. Judge only the Japanese typography and layout, not the content, and do not try to guess which page was made how. Answer `A`, `B` or `same` for each criterion. Work alone; do not compare notes until you have sent the sheet back.

**日本語.** 日本語ページのペア（`pairs/<id>-A.html` と `pairs/<id>-B.html`）を見ていただきます。2つを同じウィンドウ幅で開き、日本語を読んで、`sheet.csv` のペアごとに1行ずつ記入してください。評価するのは日本語の文字組みとレイアウトだけで、内容は対象外です。どちらがどのように作られたかを推測しないでください。各項目に `A`、`B`、`same`（差がない）のいずれかを書いてください。ほかの方と相談せずに一人で回答し、シートを返送するまで結果を見せ合わないでください。

| 項目 | 意味 |
|---|---|
| `readability`（読みやすさ） | 本文が読みやすいのはどちらか（余白、行間、文字のコントラスト） |
| `line_breaks`（改行） | 改行が自然なのはどちらか（語や句の途中で切れない、行頭に句読点が来ない） |
| `hierarchy`（階層） | 情報の優先順位が分かりやすいのはどちらか（見出し、サイズ、太さ） |
| `overall`（総合） | 公開するならどちらか |

## What the analysis reports

- **Preference:** per criterion, how often each condition was chosen, how often `same`, and the share of decided ratings for the second condition.
- **Rater agreement:** percent agreement and Cohen's kappa for every pair of raters, per criterion, on the pairs both rated.
- **Judge agreement (`--judge`):** the judge's sheet against the human majority per pair (ties left out): agreement and kappa per criterion.
