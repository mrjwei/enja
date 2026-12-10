# Case study: bilingual HP adopting Linework UI

Measures enja on a real bilingual Next.js site moving to a new design system, in three conditions:

- **B0**: the current site (baseline; the pilot run on 0.1.0 is used only to label false positives).
- **A**: Linework UI adopted by an agent without enja.
- **B**: Linework UI adopted by an agent with enja.

## Running

```bash
./run.sh B0 http://localhost:3000         # also A, B; each condition serves its own worktree
npx tsx summarise.ts --out results/SUMMARY.md
```

`run.sh` pins `@jessewei/enja@0.2.0` and uses the same flags for every condition (`--pages`, 1280x800 and 390x844, `--a11y`). `summarise.ts` reports typography findings per 100 JA elements by rule, page, viewport and condition; parity and axe findings have their own sections.

## Status

The published 0.2.0 site report has no per-entry `elements` counts (added in this harness), so `summarise.ts` refuses its output. Move the `run.sh` pin to the first release that writes `elements` before the B0, A and B runs.

Harness only. No B0, A or B results exist yet, and the items below need the owner.

### Success threshold (record before any run)

> NOT YET RECORDED. The owner sets runs per condition and the threshold here, and commits it before the first 0.2.0 run.

### Owner input still needed

- The real `pages.txt`, the old `:lang(ja)` block, heading weight, surface and sector.
- Runs per condition and the success threshold.
- Slug approval and the final merge in the HP repo.
