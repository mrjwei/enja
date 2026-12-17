# Case study: bilingual HP adopting Linework UI

Measures enja on a real bilingual Next.js site (the HP) moving to Linework UI. The first design (the pilot, 2026-12) is archived in [`pilot-2026-12/`](./pilot-2026-12/) and summarised in [`../../RESULTS.md`](../../RESULTS.md) under "Pilot". The rerun below holds the agent's output fixed and measures the enja step alone.

## Rerun protocol: sequential and paired

Written on **2026-12-16**, before any rerun build exists (#197). Harness: #198. Run: #199. Follow-up (build-time vs retrofit): #200.

**Why.** In the pilot, A and B were built by separate agent sessions, so every difference between them mixed enja's effect with agent-to-agent variation (A vs A2, both without enja, differs as much as A vs B). The rerun starts each enja session from a finished non-enja build, so the only thing that differs inside a pair is the enja step.

**Conditions**

- **B0:** HP `main`, with `@axe-core/playwright` as a dev dependency from the start.
- **A1–A3:** three fresh agent sessions, each applying Linework UI to B0 without enja, from the same fixed prompt ([`prompts/A.md`](./prompts/A.md)), 60-minute limit. Each is committed.
- **AE1–AE3:** for each A*i*, a fresh agent session starts from A*i*'s commit and uses enja only to tune the JA (journey 3: EN and JA both exist; tune the JA on its own). It gets the enja addendum ([`prompts/AE.md`](./prompts/AE.md)), runs `enja check --pages --a11y` in its loop, writes a change log (`ENJA-CHANGES.md`), and commits.
- One enja version for everything (layer and check), released with #191, #193, #194 and #195 fixed.
- Measurement, as in the pilot: `check --pages` over `pages.txt`, 1280x800 and 390x844, `--a11y`, three check runs per build.

**Thresholds** (fixed before any run)

1. JA must findings per 100 JA elements: AE*i* at least 60% below A*i*, in at least 2 of 3 pairs, and in the pooled mean.
2. Parity and EN findings do not increase from A*i* to AE*i*. English screenshots: AE*i*'s English matches A*i*'s within the noise floor (an A*i* re-capture), except where the agent's change log ties a difference to a `check` finding.
3. Blind raters prefer AE*i* over A*i* in at least 60% of JA pairs.

Deviations from this protocol are listed in `evals/RESULTS.md` when the rerun is reported.

## Build-time vs retrofit (#200)

Written on **2026-12-16**, before any B build exists. It reuses B0 and AE1–AE3 from the rerun above and asks whether using enja **during the build** (journey 1) gives a different, better or worse design than adding it **afterwards** (journey 3). The rerun measures journey 3 only.

- **B1–B3:** three fresh sessions apply Linework UI to B0 with enja from the start ([`prompts/B.md`](./prompts/B.md): the A prompt plus the enja addendum, a worktree prepared with `init`, `doctor` and the layer, `check --pages --a11y` in the loop). Compare B*i* with AE*i*: both used enja, so the difference is *when*.
- **Measures:** JA must and typography findings per 100 JA elements (B vs AE), parity and EN findings (`summarise.ts`, "Build-time vs retrofit"); design divergence on key elements and token values (`design-diff.ts`); blind rating of JA pages B*i* vs AE*i* (`rating.ts build --build-time`); process (agent time, check runs and waivers per session; the size of the EN change compared with A*i*); and agent variance (B1–B3 among themselves, against A1–A3 among themselves, also in `summarise.ts`).
- **Threshold:** build-time beats retrofit if B is preferred in at least 60% of JA pairs and has no more JA must findings than AE (in the pooled rate and in every pair).
- **Acceptance:** B1–B3 measured and the comparison written into `evals/RESULTS.md`. This depends on the rerun.

## Running the rerun

```bash
export ENJA_VERSION=<release with #191, #193, #194 and #195>   # required, no default; one version for the whole rerun (run.sh refuses 0.2.2 and older; the fixes are in 0.2.3, summarise.ts refuses mixed versions)
./run.sh B0 http://localhost:3000 1       # condition (B0, A1-A3, AE1-AE3), base URL, check run 1-3; each build serves its own worktree
npx tsx summarise.ts results --out results/SUMMARY.md           # per-condition tables, then the paired A -> AE tables; verdicts read "incomplete" until all three pairs are measured
npx tsx screens.ts A1=http://localhost:3001 AE1=http://localhost:3002 A1-repeat=http://localhost:3001   # ... and the other pairs
npx tsx compare-en.ts --change-log AE1=ENJA-CHANGES.md          # default pairs A1:AE1, A2:AE2, A3:AE3 and A1:A1-repeat (the noise floor)
npx tsx compare-en.ts --locale ja                               # positive control: the JA pages should differ
npx tsx rating.ts build                                         # rounds are the pairs A_i vs AE_i, stored in the key
npx tsx rating.ts reveal ratings-*.json                         # results/RATINGS.md, scored with the key's own rounds (a pilot key without rounds is read as A vs B, A2 vs B2)
```

Dry run on the pilot data (A as A1, B as AE1): `npx tsx summarise.ts pilot-2026-12 --map B0=B0,A1=A,AE1=B`.

**English change attribution.** Each AE session writes `ENJA-CHANGES.md`, a table of `page | selector | property | before | after | finding`. `compare-en.ts --change-log AE<i>=<file>` marks each differing English page of the pair A*i*:AE*i* as explained (a row names the page, or `*`, with a finding) or unexplained. Criterion 2's screenshot test passes only when every differing page is explained or within the noise floor.

## Prompts

[`prompts/A.md`](./prompts/A.md) is the fixed prompt for A1–A3. [`prompts/AE.md`](./prompts/AE.md) is for AE1–AE3; it is not A's prompt reused: the job is to tune the Japanese, and English changes only where a `check` finding asks for it, each logged.

---

# Pilot (2026-12, archived)

The pilot data (reports, screenshots summaries, labels, per-condition tables) is in [`pilot-2026-12/`](./pilot-2026-12/). `summarise.ts` and `check-labels.ts` read it when given that directory. `run.sh`, `compare-en.ts` and `rating.ts reveal` have no directory option: they write into `results/`, which now belongs to the rerun. To redo a pilot step, run it, then move its output from `results/` into `pilot-2026-12/` before any rerun output is written there.

Measures enja in three conditions:

- **B0**: the current site (baseline; the pilot run on 0.1.0 is used only to label false positives).
- **A**: Linework UI adopted by an agent without enja.
- **B**: Linework UI adopted by an agent with enja.

### Running

```bash
./run.sh B0 http://localhost:3000 1         # condition, base URL, run 1-3; also A, B; each condition serves its own worktree; writes results/B0-1.json (move it to pilot-2026-12/)
npx tsx summarise.ts pilot-2026-12 --out pilot-2026-12/SUMMARY.md
npx tsx check-labels.ts pilot-2026-12/B0-1.json    # pilot labels still hold (also A, B)

# Stage 5, with A, B, A2 and B2 served on ports 3001-3004
npx tsx screens.ts --ja-pattern '/ja{path}' A=http://localhost:3001 B=http://localhost:3002 A2=http://localhost:3003 B2=http://localhost:3004 A-repeat=http://localhost:3001
npx tsx compare-en.ts A:A-repeat A:A2 A:B A2:B2 B2-layer:B2-layer-repeat B2-layer:B2-nolayer   # writes results/EN-SCREENS.md and en-screens.json (the archived copies are in pilot-2026-12/); JA with --locale ja; A vs A-repeat is the screenshot noise floor, A vs A2 the agent baseline
npx tsx rating.ts build                      # screens/rating/ for raters, screens/rating-key.json kept back
npx tsx rating.ts reveal ratings-*.json      # writes results/RATINGS.md and ratings.json once raters return their files (move them to pilot-2026-12/)
```

`screens/` is gitignored (screenshots, diff images, the rating kit and its key).

`run.sh` pins `@jessewei/enja@0.2.1` (with Playwright 1.65.2 and `@axe-core/playwright` 4.14.1) and uses the same flags for every condition (`--pages`, 1280x800 and 390x844, `--a11y`). It runs `npx` outside this repo, because this repo's own package is also `@jessewei/enja` and would shadow the published bin. Each run writes `results/<condition>-<run>.json`; the pilot's runs were moved to `pilot-2026-12/`. `summarise.ts` pools the runs of a condition. It reports typography findings per 100 JA elements by rule, page, viewport and condition; parity and axe findings have their own sections, as mean counts per run.

### Status

0.2.0 does not write per-entry `elements` counts in `--pages` reports, so `summarise.ts` refuses its output. 0.2.1 adds them and is the release used for the B0, A, B, A2 and B2 runs (it replaces 0.2.0 in the P7-14 acceptance).

B0, A and B each have three runs (2026-12-10). `pilot-2026-12/SUMMARY.md` compares them.

#### Stage 4 run, condition B (2026-12-10)

- A fresh session on Sonnet 5.5, the same model as A, got A's prompt plus the enja addendum. It took about 11 minutes, within the 60-minute limit, and committed `4bce9c6` on `exp/linework-enja` (not pushed); the commit was later amended to `216d5f7`, which only drops the two stray files below. It ran `enja check --pages` without `--a11y`, because `@axe-core/playwright` is not installed in the HP, so axe findings were never in its loop.
- `4bce9c6` also carried two stray `-E` copies of `tokens.css` and `components.css` in `app/linework/` (a macOS `sed -i -E` side effect). Nothing imported them, so the measured build is unaffected.
- B is a production build on port 3002; the three runs are `pilot-2026-12/B-1.json` to `B-3.json` and agree exactly.
- Per run: 4,083 JA elements; 4 JA typography findings (0.10 per 100, all `ja-faux-italic`); 1.76 JA must findings per 100 JA elements against A's 15.70, which is 89% fewer (criterion 1 met); no parity findings against A's 2 and 68 EN findings, the same as A (criterion 2 met on findings; see Stage 5 for the English screenshot test). Axe is unchanged from A (136: 120 `target-size`, 16 `scrollable-region-focusable`).
- Criterion 3 (blind rating) is still to run.

#### Second round with axe installed: A2 and B2 (2026-12-10)

B's agent could not run `--a11y`, because the HP did not have `@axe-core/playwright`. A2 and B2 rerun both conditions as new experiments, so A and B are kept as they are.

- New worktrees from `main` (d52f150): `../nextjs-hp-a2` on `exp/linework-no-enja-axe` and `../nextjs-hp-b2` on `exp/linework-enja-axe`. Each first gets a commit adding `@axe-core/playwright@4.14.1` as a dev dependency. B2 then gets a copy of B's setup commit (manifest, layer, skill and the two doctor fixes).
- Fresh Sonnet 5.5 sessions got the same prompts as A and B. Because the two ran at the same time, each was told a port to use (3011 and 3012); A and B were not.
- A2 took about 3.5 minutes and committed `5c8c53f`. B2 took about 10.5 minutes and committed `572fd19`, running `enja check --pages --a11y` in its loop and using no waivers. Neither is pushed.
- Production builds on ports 3003 (A2) and 3004 (B2), three runs each (`pilot-2026-12/A2-*.json`, `pilot-2026-12/B2-*.json`).
- Per run: A2 has 8.16 JA typography findings per 100 JA elements and 9.38 JA must findings per 100; B2 has 0.02 and 0.22, which is 98% fewer (criterion 1 met). Parity is 0 in both, and EN findings are 68 in A2 and 8 in B2 (criterion 2 met on findings; see Stage 5 for the English screenshot test). B2 cleared the 120 `target-size` findings A, B and A2 all have; the 16 `scrollable-region-focusable` findings remain in every condition.

#### Stage 0 pilot (done, 2026-12-10)

enja 0.1.0, one EN/JA pair at a time with `--a11y`, against the HP's `main` (d52f150) as a production build. Reports are in `pilot-2026-12/pilot-B0/`. The JSON reports are committed. The HTML reports and logs are gitignored because of their embedded screenshots, so rerun the pilot to view them.

- 3,575 findings in 38 groups. The owner labelled 35 groups correct and 3 false positives: the language switcher's colour, in both locales (`locale-parity-drift`), and an icon button (`axe:button-name`).
- `labels.csv` is the owner's sheet. `labels.json` holds the same groups with an expectation for 0.2.x: `reported`, `absent` or `not-checked` (axe rules, which enja passes through).
- `-0.07px` and `-0.08px` tracking on JA controls is labelled correct, but sits inside the 0.01em tolerance, which the owner chose to keep. Those groups are expected `absent`.
- `check-labels.ts` checks a 0.2.x report against `labels.json`. A single-viewport 0.2.1 run over `pages.txt` matched 31 of 31 checked groups. `scripts/test-case-study.ts` tests the check itself in CI.

#### Trial decisions (owner, 2026-12-10)

- **Success threshold.** B succeeds only if all three hold, using the mean of the three runs per condition:
  1. at least 60% fewer JA must findings per 100 JA elements in B than in A, counting enja's typography rules and axe together;
  2. no increase in parity findings or EN findings in B compared with A;
  3. blind raters prefer B in at least 60% of A-vs-B pairs.
- **Runs per condition:** three. Each A and B run is its own fresh agent session.
- **Time limit:** 60 minutes per A or B run, the same for both conditions. Set by the owner on 2026-12-10, after B0 and once A had already started, so unlike the other decisions it was not fixed before every run.
- **H2:** the old hand-tuned `:lang(ja)` block is removed in both A and B, to isolate enja's effect.
- **Heading weight:** Linework UI's 500.
- **Manifest:** surface `marketing`, sector `tech`.
- **Linework UI pin:** `mrjwei/design-systems` main at 82d5cf4 (v3: C2 names, `lw-` diagram classes, type variables). It is not tagged.

#### Stage 1 and 2 (2026-12-10)

- HP worktrees from `main` (d52f150): `../nextjs-hp-a` on `exp/linework-no-enja` and `../nextjs-hp-b` on `exp/linework-enja`. Nothing is merged.
- B0 is `main` at d52f150 as a production build on port 3000. The three runs are `pilot-2026-12/B0-1.json` to `B0-3.json`; `pilot-2026-12/SUMMARY.md` is built from them. The runs agree closely (434, 433 and 433 must findings in all), and each matches 31 of 31 checked pilot label groups.
- B0 per run: 4,043 JA elements; 272 JA typography findings (6.73 per 100 JA elements); 8.52 JA must findings per 100 JA elements (criterion 1); no parity findings; 89 EN findings (all axe); 179 axe findings. The largest typography rule is `ja-latin-only-font-stack` (2.42 per 100).
- Criterion 1 counts every Japanese finding at must, enja's typography rules and axe together (owner, 2026-12-10). Parity findings count only under criterion 2.
- `pilot-2026-12/B0-doctor.txt` and `.json` hold `enja doctor` on `main` with `--url http://localhost:3000/`: S1, S3 and S4 pass; S2, S5 and S6 fail, because the HP has no manifest yet and its switcher and current-page links are unmarked. S1 reads `app/global.css` (13 tokens), not the HP's DTCG `tokens/tokens.json`.

#### Stage 4 setup in worktree B (2026-12-10)

- `enja init` (marketing, tech) detected the HP's own `app/global.css`. The manifest was edited to point at Linework UI v3's `tokens.json` (82d5cf4) instead, with `brand.roles` from Linework's "Tokens for tools" table (primary `color.solid`, primary-hover `color.graphite`, text `color.ink`, surface `color.paper`, both fonts `font.family.sans`), `brand.fonts.ja` led by IBM Plex Sans JP, and `locales.routes` path-prefix `/ja`.
- `enja doctor` needed two site changes in B, which A does not get: the literal `line-height: 1.5` on `.prose pre code` now reads `var(--font-line-height-normal)` (same value), and the header marks the language switcher with `data-enja-ignore` and the current home and nav links with `aria-current="page"`. Doctor then passes S1–S6 on `/` and `/posts` (`pilot-2026-12/B-doctor.txt`, `.json`).
- 0.2.1's layer forced weight 700 on Japanese headings (against the 500 decision) and wrote leading overrides under its own names, which Linework never reads. 0.2.2 fixes both, so B's layer is generated with 0.2.2. The checks stay on 0.2.1 for every condition: 0.2.2 changes only the layer, not `enja check`.

#### Stage 5 compare (2026-12-12)

- Tables: `pilot-2026-12/SUMMARY.md` (typography, parity and axe in separate sections) and the case-study section of `../../RESULTS.md`.
- English screenshots: 0 of 18 page and viewport pairs match in A vs B or in A2 vs B2, against 16 of 18 for A vs a repeat of A. This fails the plan's stricter test (English must match), which is separate from criterion 2 as worded (findings do not increase, met).
- Agent baseline (2026-12-14): A vs A2, two builds without enja, is also 0 of 18 identical and differs page by page within 0.82 points on average of A vs B (mean 24.45% against 24.68%). The difference comes from separate agent builds, not from enja. Every rule in the enja layer is scoped to `:lang(ja)` except a `:root` block whose values match Linework's or are overridden. The layer-only rebuild of B2 (2026-12-15, #192) shows English identical within the noise floor, and Japanese different. See `../../RESULTS.md` for details, including a dark-theme cascade risk in the layer.
- `compare-en.ts` writes `pilot-2026-12/EN-SCREENS.md` for all six pairs; `--locale ja` writes `JA-SCREENS.md` (layer-only pairs).
- Blind rating: 36 shuffled, unlabelled pairs (18 from each round) in `screens/rating/`, zipped as `screens/enja-rating-kit.zip`. Waiting for raters.

#### Owner input still needed

- Blind rating: rate the pairs, and recruit one or two Japanese designers.
- Choose the branch to keep, then merge it in the HP repo through a squash PR.

