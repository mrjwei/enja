# Evals

Measure enja's effect on generated pages: the same prompt, with and without enja.

| Piece | Where |
|---|---|
| Prompts (10 x EN/JA, brand tokens, variants) | [`prompts/`](./prompts/README.md) |
| Generation (API) | `npm run eval:generate` (`generate.ts`) |
| Scoring | `npm run eval:score` (`score.ts`, on `evals/runs/<condition>/<run>/<prompt>.{en,ja}.html`) |
| Case study (real site) | [`case-studies/nextjs-hp/`](./case-studies/nextjs-hp/README.md) |

## Generate with the API

```bash
export ANTHROPIC_API_KEY=...            # environment only; never commit a key
npm run eval:generate -- --prompts settings               # prints the plan, then stops
npm run eval:generate -- --prompts settings --yes         # runs it: both conditions, EN and JA, k = 1
npm run eval:generate -- --runs 3 --yes                   # all 10 prompts, k = 3
```

Without a key (or with `--dry-run`) the command prints the plan and exits 0. With a key it still stops after the plan until `--yes` is given, because the number of calls is the spend: prompts x 2 languages x 3 conditions x k runs, plus up to `--rounds` extra calls per "with" or "with-scratch" page. The retrofit ("with") makes no call for a page that has no must finding.

- **without:** the prompt and the brand tokens only (`--variant new-project`: no brand file).
- **with** (retrofit, the main "with"): starts from the "without" page of the same run, prompt and language, so the pair differs by the enja step only. The model gets `SKILL.md` and the enja layer files (built from the same tokens with `enja init`; with `--variant new-project`, `SKILL.md` alone, so neither condition gets a palette) as the system prompt, then the original prompt, the page and the `enja check` must findings (journey 3), and up to `--rounds` (default 3) rounds of feedback (needs Playwright). English pages change only where a finding asks, and `<prompt>.en.changes.md` logs each change in the `change-log.ts` format.
- **with-scratch** (build-time, #200): the same prompt generated again from scratch with the same system prompt and feedback rounds. Its pair also differs by ordinary generation variance.
- "without" is always generated first, so the retrofit finds its base pages. Generating `with` alone works if `without` already exists in the same `--out` folder.
- A reply that stops at `max_tokens` is never saved as a page. If the first reply is cut off, no page is written and the command exits 1 listing it (regenerate it before scoring). If a feedback round is cut off, the page from the round before is kept and `truncated_round` is recorded.
- Fixed model id (`--model`, default `claude-sonnet-5-5`), `max_tokens` 16000 and default sampling, recorded with the prompt and token hashes, feedback rounds and token usage in `<prompt>.<locale>.meta.json` beside each page.

## Generate by hand (no key)

1. Pick a condition and run number, for example `without` and `1`. Make `evals/runs/without/1/`.
2. For each prompt and language, build the prompt as described in [`prompts/README.md`](./prompts/README.md) (prompt body, then the variant text with `brand-tokens.json` inlined).
3. **without:** paste it into a fresh session of the fixed model with no other context. **with** (retrofit): in a fresh session with `SKILL.md` and the files in `enja-layer/` (run `npx @jessewei/enja init --yes --locales bilingual --surface web-app --sector tech` on a folder holding `tokens.json`), give the original prompt, the saved "without" page and its `npx @jessewei/enja check <file> --no-screenshots` must findings; paste back the new must findings after each page, at most 3 rounds, and keep an English change log. **with-scratch:** the same session setup, but from the original prompt alone, with the same feedback rounds.
4. Save the final document as `evals/runs/<condition>/<run>/<prompt>.<en|ja>.html`. Write the model id, date and number of rounds in a `.meta.json` beside it.
5. Score with `npm run eval:score`.
