# Phase 7 results

## Pilot: bilingual Next.js site adopting Linework UI (P7-14, 2026-12)

> **Pilot.** These numbers come from the first design, where A and B were separate agent sessions, so every A-vs-B difference mixes enja's effect with agent-to-agent variation. They are kept unchanged and are not the case study's result. The sequential, paired rerun (A*i* → AE*i*, protocol in [`case-studies/nextjs-hp/README.md`](case-studies/nextjs-hp/README.md), #197) replaces them. Raw data: [`case-studies/nextjs-hp/pilot-2026-12/`](case-studies/nextjs-hp/pilot-2026-12/).

Status on 2026-12-15: criterion 1 is met in both rounds. Criterion 2 is met as the threshold words it (parity and EN findings do not increase). The plan's stricter English screenshot test fails for A vs B and A2 vs B2, but that is agent-to-agent variation: a layer-only rebuild of B2 (with and without the enja layer) gives identical English within the screenshot noise floor (see [English unchanged?](#english-unchanged)). Criterion 3 (blind rating) is waiting for raters, so there is no verdict yet.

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
| 2. English screenshots match A (plan's stricter test) | 0 of 18 identical: **failed**; not attributable to enja (A vs A2 differs as much) | 0 of 18 identical: **failed**; same |
| 3. Blind raters prefer B | pending | pending |

B0 (current site) for reference: 8.52 JA must findings per 100 JA elements, no parity findings and 89 EN findings.

### Findings

Typography findings per 100 JA elements, as the mean of three runs (full tables by rule, page and viewport in [`pilot-2026-12/SUMMARY.md`](case-studies/nextjs-hp/pilot-2026-12/SUMMARY.md)):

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

Criterion 2 as recorded before the runs asks only that parity and EN findings do not increase, and that part is met. The plan also expected A's and B's English pages to match, because enja must not change English, and said any difference counts as a failure of B. That is a separate, stricter test. Full-page screenshots of all 18 English page and viewport pairs were compared pixel by pixel ([`pilot-2026-12/EN-SCREENS.md`](case-studies/nextjs-hp/pilot-2026-12/EN-SCREENS.md)):

- **A vs A again** (screenshot noise floor: one build captured twice): 16 of 18 identical; the other two differ by 0.01–0.02%.
- **A vs A2** (agent baseline: two builds without enja, same prompt, separate sessions; 2026-12-14): 0 of 18 identical; 3.91–38.41% of pixels differ, mean 24.45%.
- **A vs B:** 0 of 18 identical; 3.91–38.68% of pixels differ, mean 24.68%, and B's pages are taller.
- **A2 vs B2:** 0 of 18 identical; 16–34% of pixels differ.

As the plan defines the test, condition B fails it in both rounds. The cause is the trial design. A and B were built by separate agent sessions, so their English differs by as much as any two builds would: page heights, spacing, component choices and badge styles all differ.

The A vs A2 baseline confirms this. A2 had A's prompt and no enja, yet A vs A2 differs page by page almost exactly as A vs B does: the per-page gap between the two comparisons is 0.82 percentage points on average (largest 2.83), and 12 of 18 pages are within 1 point. Agent-to-agent variation alone produces a difference the size of A vs B, so the test cannot attribute any of it to enja.

The baseline does not prove that enja changed nothing in English. Once a layout shifts, nearly every pixel below it differs, so pixel share saturates and a small extra change from enja would not show. Two kinds of evidence cover that gap. The layer's own reach into English was checked directly:

- Every rule in `enja-layer/tokens.css` is scoped to `:lang(ja)`, except one `:root` block.
- In B2, every `:root` value equals Linework's. In B, the values that differ (heading weight written as `500` instead of `var(--font-weight-emphasis)`, the font stacks and `--duration-slow`) are equal in effect or are overridden by B's bridge, which loads after the layer.

So the enja layer itself does not change English in either round. Two changes to English did come from the B workflow:

- **B2's target-size fix** was made because `enja check --a11y` reported it. It changes English as well as Japanese, and it is an improvement: EN findings fall from 68 to 8.
- **A latent risk in the layer:** it re-declares the project's base colours on `:root` and is imported after Linework's tokens. Linework's dark theme is `[data-theme="dark"]`, which has the same specificity as `:root`. On a site that sets `data-theme="dark"` on `<html>`, the layer's light values would win. This site has no dark mode, so the trial does not show it, but it is an enja gap: the layer should emit only script-dependent overrides, not repeat the base.

**Layer-only rebuild (2026-12-15, #192).** One build of B2's output, with the `enja-layer/tokens.css` import (`B2-layer`) and with that import removed (`B2-nolayer`), plus a second capture of the layered build (`B2-layer-repeat`) as noise floor. 9 pages at 1280x800 and 390x844, English and Japanese ([`EN-SCREENS.md`](case-studies/nextjs-hp/pilot-2026-12/EN-SCREENS.md), [`JA-SCREENS.md`](case-studies/nextjs-hp/pilot-2026-12/JA-SCREENS.md)):

- **English, layer vs repeat of layer** (noise floor): 17 of 18 identical; the other differs by 0.01%.
- **English, layer vs no layer:** 17 of 18 identical; the other (the longest project page at 1280x800) differs by 0.03%, the same order as the 0.01–0.02% the noise floor shows on that page across A repeats. Page heights are equal in all 18.
- **Japanese, layer vs no layer:** 0 of 18 identical; 1.06–18.75% of pixels differ, mean 9.23%. The Japanese noise floor is 17 of 18 identical.

So the layer leaves English unchanged within the noise floor and changes Japanese, as intended. The earlier "fails as defined" result for A vs B and A2 vs B2 comes from separate agent builds, not from the layer. Real English changes in B workflows (B2's target-size fix) come from `enja check` findings the agent acted on, not from the layer. The dark-theme cascade risk above is still a gap, and this check does not cover it, because the site has no dark mode.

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

Pending criterion 3. Criterion 1 is met in both rounds: enja's guardrails and checker gave a large, consistent drop in Japanese typography findings. Criterion 2 is met on findings, with no regression in parity or English findings in either round. The stricter English screenshot test fails in both rounds, and the A vs A2 baseline shows that agent-to-agent variation is enough to explain it, and the layer-only rebuild shows the layer leaves English unchanged within the noise floor.
