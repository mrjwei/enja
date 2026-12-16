# Prompt A (A1–A3): apply Linework UI, no enja

Fixed for every A session. Give it verbatim to a fresh agent session started in a worktree of B0 (HP `main` with `@axe-core/playwright` installed). Do not mention enja, and do not install it.

---

You are working in a bilingual Next.js site: English at `/…`, Japanese at `/ja/…`. Replace its current visual design with Linework UI (`mrjwei/design-systems`, pinned at 82d5cf4, v3). Use Linework UI's tokens and components for both languages, and remove the site's old hand-tuned `:lang(ja)` block. Use the Linework UI heading weight of 500. Keep the content, routes and behaviour of every page as they are.

The site must still build (`npm run build`) and serve. Run the site in production mode on the port you are given, and check that both languages render. You have 60 minutes. When you are done, commit everything on the current branch with a clear message, and do not push.
