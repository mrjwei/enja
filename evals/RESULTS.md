# Phase 7 results

## Case study: bilingual Next.js site adopting Linework UI (P7-14)

Status on 2026-12-12: criteria 1 and 2 are measured and met in both rounds. Criterion 3 (blind rating) is waiting for raters, so there is no verdict yet.

### Setup

- **Site:** the owner's bilingual Next.js site (`nextjs-hp`), English at `/…` and Japanese at `/ja/…`, `main` at d52f150.
- **Design system:** Linework UI v3, `mrjwei/design-systems` main at 82d5cf4 (not tagged).
- **Conditions:** B0 is the current site. A is Linework UI applied by an agent without enja. B is the same prompt plus the enja addendum, in a worktree prepared with `enja init`, `enja doctor` and the enja 0.2.2 layer.
- **Rounds:** in round 1 (A, B), B's agent could not run axe, because the site did not have `@axe-core/playwright`. Round 2 (A2, B2) repeats both conditions from `main` with axe installed. Rounds 1 and 2 are kept as separate experiments.
- **Agents:** one fresh Sonnet 5.5 session per condition and round, with the same fixed prompt and a 60-minute limit. Nothing in the site's code is shared between A and B except `main`.
- **Measurement:** enja 0.2.1 `check --pages` over the 9 page pairs in [`case-studies/nextjs-hp/pages.txt`](case-studies/nextjs-hp/pages.txt), at 1280x800 and 390x844, with `--a11y`. There are three check runs per condition against one production build, so they measure how stable the checker is, not how much agents vary.
- **Success threshold**, recorded before any run: B succeeds only if (1) it has at least 60% fewer JA must findings per 100 JA elements than A, counting enja's typography rules and axe together; (2) parity and EN findings do not increase; (3) blind raters prefer B in at least 60% of A-vs-B pairs.

### Criteria

| | Round 1: A → B | Round 2: A2 → B2 |
|---|---|---|
| 1. JA must findings per 100 JA elements | 15.70 → 1.76 (89% fewer): **met** | 9.38 → 0.22 (98% fewer): **met** |
| 2. Parity findings (mean per run) | 2 → 0: **met** | 0 → 0: **met** |
| 2. EN findings (mean per run) | 68 → 68: **met** | 68 → 8: **met** |
| 3. Blind raters prefer B | pending | pending |

B0 (current site) for reference: 8.52 JA must findings per 100 JA elements, no parity findings and 89 EN findings.

### Findings

Typography findings per 100 JA elements, as the mean of three runs (full tables by rule, page and viewport in [`results/SUMMARY.md`](case-studies/nextjs-hp/results/SUMMARY.md)):

| Condition | JA elements | Typography /100 JA | JA must /100 JA | Parity | EN | Axe |
|---|---|---|---|---|---|---|
| B0 | 4043 | 6.73 | 8.52 | 0 | 89 | 179.3 |
| A | 4083 | 14.47 | 15.70 | 2 | 68 | 136 |
| B | 4083 | 0.10 | 1.76 | 0 | 68 | 136 |
| A2 | 4083 | 8.16 | 9.38 | 0 | 68 | 136 |
| B2 | 4083 | 0.02 | 0.22 | 0 | 8 | 16 |

- Without enja, applying Linework UI made Japanese typography worse than the current site in both rounds (A 14.47 and A2 8.16, against B0's 6.73 per 100). The largest rules were `ja-heading-negative-tracking` (5.39 in A) and `ja-latin-only-font-stack` (4.51 in A).
- With enja, the typography findings almost disappear: B's 4 per run are all `ja-faux-italic`, on two project pages, and B2 has 1 `ja-measure-too-long`.
- Axe: B kept A's 120 `target-size` findings, because its agent had no axe in its loop. B2, with axe, cleared them. The 16 `scrollable-region-focusable` findings are in every condition, B0 included.

### English unchanged?

The plan expected A's and B's English pages to match, because enja must not change English, and said any difference counts as a failure of B. Full-page screenshots of all 18 English page and viewport pairs were compared pixel by pixel ([`results/EN-SCREENS.md`](case-studies/nextjs-hp/results/EN-SCREENS.md)):

- **A vs A again** (noise floor): 16 of 18 identical; the other two differ by 0.01–0.02%.
- **A vs B:** 0 of 18 identical; 4–39% of pixels differ, and B's pages are taller.
- **A2 vs B2:** 0 of 18 identical; 16–34% of pixels differ.

As the plan defines the test, condition B fails it. The cause is the trial design, not the layer. A and B were built by separate agent sessions, so their English differs by as much as any two builds would: page heights, spacing, component choices and badge styles all differ. The layer's own reach into English was checked directly:

- Every rule in `enja-layer/tokens.css` is scoped to `:lang(ja)`, except one `:root` block.
- In B2, every `:root` value equals Linework's. In B, the values that differ (heading weight written as `500` instead of `var(--font-weight-emphasis)`, the font stacks and `--duration-slow`) are equal in effect or are overridden by B's bridge, which loads after the layer.

So the enja layer itself does not change English in either round. Two changes to English did come from the B workflow:

- **B2's target-size fix** was made because `enja check --a11y` reported it. It changes English as well as Japanese, and it is an improvement: EN findings fall from 68 to 8.
- **A latent risk in the layer:** it re-declares the project's base colours on `:root` and is imported after Linework's tokens. Linework's dark theme is `[data-theme="dark"]`, which has the same specificity as `:root`. On a site that sets `data-theme="dark"` on `<html>`, the layer's light values would win. This site has no dark mode, so the trial does not show it, but it is an enja gap: the layer should emit only script-dependent overrides, not repeat the base.

A fair version of this check would build B twice from one agent's output, with and without the layer import. That needs a rebuild per condition and is not part of this run.

### Process

| | A | B | A2 | B2 |
|---|---|---|---|---|
| Agent time (minutes) | about 11 | about 11 | about 3.5 | about 10.5 |
| `enja check` runs in the agent's loop | 0 | 10 | 0 | 13 |
| `--a11y` in the loop | no | no | no | yes |
| Waivers in the manifest | – | none | – | none |

Times are from the first to the last message of each agent session. Every A and B run was well within the 60-minute limit.

Deviations to note:

- **B's agent set Japanese heading weight to 700.** Its bridge file maps every emphasis and heading weight to 700 under `:lang(ja)`, which goes against the owner's decision to keep Linework's 500. It did this to satisfy `ja-too-many-weights`, which allows at most two weights. B2's agent kept 500 on headings and set only `strong`, `b` and `em` to the medium weight.
- **The decision of "three runs per condition, each its own fresh agent session"** was carried out as one agent session per condition and round, with three check runs each. Rounds 1 and 2 give two agent runs per condition in total.
- The time limit was set after B0 and once A had started.

### Blind rating (criterion 3)

The rating kit is in `case-studies/nextjs-hp/screens/rating/` and is not committed (19 MB). It has 36 pairs of Japanese pages: 18 from A vs B and 18 from A2 vs B2, at both viewports. Each pair is shown left and right in random order and with no labels, with the key kept apart in `screens/rating-key.json`. Images stop at 3,200 CSS px high. `rating.ts reveal` maps the ratings back to conditions and writes `results/RATINGS.md`.

### Verdict

Pending criterion 3. On criteria 1 and 2, enja's guardrails and checker gave a large, consistent drop in Japanese typography findings and no regression in parity or English findings in both rounds.
