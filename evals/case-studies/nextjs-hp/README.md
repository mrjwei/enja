# Case study: bilingual HP adopting Linework UI

Measures enja on a real bilingual Next.js site moving to a new design system, in three conditions:

- **B0**: the current site (baseline; the pilot run on 0.1.0 is used only to label false positives).
- **A**: Linework UI adopted by an agent without enja.
- **B**: Linework UI adopted by an agent with enja.

## Running

```bash
./run.sh B0 http://localhost:3000         # also A, B; each condition serves its own worktree
npx tsx summarise.ts --out results/SUMMARY.md
npx tsx check-labels.ts results/B0.json    # pilot labels still hold (also A, B)
```

`run.sh` pins `@jessewei/enja@0.2.1` and uses the same flags for every condition (`--pages`, 1280x800 and 390x844, `--a11y`). `summarise.ts` reports typography findings per 100 JA elements by rule, page, viewport and condition; parity and axe findings have their own sections.

## Status

0.2.0 does not write per-entry `elements` counts in `--pages` reports, so `summarise.ts` refuses its output. 0.2.1 adds them and is the release used for the B0, A and B runs (it replaces 0.2.0 in the P7-14 acceptance).

No B0, A or B results exist yet, and the items below need the owner.

### Stage 0 pilot (done, 2026-12-10)

enja 0.1.0, one EN/JA pair at a time with `--a11y`, against the HP's `main` (d52f150) as a production build. Reports are in `results/pilot-B0/`. The JSON reports are committed. The HTML reports and logs are gitignored because of their embedded screenshots, so rerun the pilot to view them.

- 3,575 findings in 38 groups. The owner labelled 35 groups correct and 3 false positives: the language switcher's colour, in both locales (`locale-parity-drift`), and an icon button (`axe:button-name`).
- `labels.csv` is the owner's sheet. `labels.json` holds the same groups with an expectation for 0.2.x: `reported`, `absent` or `not-checked` (axe rules, which enja passes through).
- `-0.07px` and `-0.08px` tracking on JA controls is labelled correct, but sits inside the 0.01em tolerance, which the owner chose to keep. Those groups are expected `absent`.
- `check-labels.ts` checks a 0.2.x report against `labels.json`. A single-viewport 0.2.1 run over `pages.txt` matched 31 of 31 checked groups. `scripts/test-case-study.ts` tests the check itself in CI.

### Success threshold (record before any run)

> NOT YET RECORDED. The owner sets runs per condition and the threshold here, and commits it before the first 0.2.1 run.

### Owner input still needed

- The old `:lang(ja)` block, heading weight, surface and sector.
- Runs per condition and the success threshold.
- Slug approval and the final merge in the HP repo.
