# Prompt B (B1–B3): apply Linework UI with enja from the start

Fixed for every B session (build-time condition, #200). Start a fresh agent session in a worktree of B0 (HP `main` with `@axe-core/playwright` installed) that is prepared with `enja init`, `enja doctor` and the enja layer (journey 1: build with enja from the start). Give it the prompt below verbatim.

---

You are working in a bilingual Next.js site: English at `/…`, Japanese at `/ja/…`. Replace its current visual design with Linework UI (`mrjwei/design-systems`, pinned at 82d5cf4, v3). Use Linework UI's tokens and components for both languages, and remove the site's old hand-tuned `:lang(ja)` block. Use the Linework UI heading weight of 500. Keep the content, routes and behaviour of every page as they are.

enja is set up in this repository. Before you write any CSS, read `SKILL.md` of `@jessewei/enja`, follow journey 1 (build with enja from the start), and read the layer in `enja-layer/` and its guardrails. Import the layer after Linework UI's tokens. Run `enja check --pages pages.txt --a11y` against your running build in your loop, and fix findings until no `must` findings remain; waive only through `exceptions[]` with a reason.

The site must still build (`npm run build`) and serve. You have 60 minutes. Commit everything on the current branch with a clear message, and do not push.
