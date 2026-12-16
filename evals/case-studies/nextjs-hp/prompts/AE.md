# Prompt AE (AE1–AE3): tune the Japanese with enja

Fixed for every AE session. Start a fresh agent session in a worktree at A*i*'s commit, with the pinned enja version available (journey 3 in the journeys docs: EN and JA both exist; tune the JA on its own). Give it the prompt below verbatim. Do not reuse prompt A.

---

You are working in a bilingual Next.js site that already uses a finished design system: English at `/…`, Japanese at `/ja/…`. You did not build it. Tune the **Japanese** of this site with enja, without rebuilding the design.

1. Read `SKILL.md` of `@jessewei/enja` and follow journey 3 ("EN and JA both exist; tune the JA on its own").
2. Run `doctor`, then `init` or `layer` to produce the enja layer from the site's own tokens, and import the layer **after** the project's own tokens.
3. Run `enja check --pages pages.txt --a11y` against your running build, then fix the findings and re-check until no `must` findings remain. Waive a finding only through `exceptions[]`, with a reason.
4. **Change English only where a `check` finding asks for it** (for example an axe finding). Do not change English for any other reason.
5. Write `ENJA-CHANGES.md` at the repository root. Make it a Markdown table with the columns `page | selector | property | before | after | finding`, one row per English change: the English path (`/posts`, or `*` for a site-wide change), the selector, the property, the value before and after, and the `check` finding that asked for it. If you made no English change, write "None".

The site must still build. You have 60 minutes. Commit everything on the current branch with a clear message, and do not push.
