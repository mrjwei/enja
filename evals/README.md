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

Without a key (or with `--dry-run`) the command prints the plan and exits 0. With a key it still stops after the plan until `--yes` is given, because the number of calls is the spend: prompts x 2 languages x 2 conditions x k runs, plus up to `--rounds` extra calls per "with" page.

- **without:** the prompt and the brand tokens only (`--variant new-project`: no brand file).
- **with:** the same prompt, with `SKILL.md` and the enja layer files (built from the same tokens with `enja init`; with `--variant new-project`, `SKILL.md` alone, so neither condition gets a palette) as the system prompt, and up to `--rounds` (default 3) rounds of `enja check` feedback on the generated page (needs Playwright).
- A reply that stops at `max_tokens` is never saved as a page. If the first reply is cut off, no page is written and the command exits 1 listing it (regenerate it before scoring). If a feedback round is cut off, the page from the round before is kept and `truncated_round` is recorded.
- Fixed model id (`--model`, default `claude-sonnet-5-5`), `max_tokens` 16000 and default sampling, recorded with the prompt and token hashes, feedback rounds and token usage in `<prompt>.<locale>.meta.json` beside each page.

## Generate by hand (no key)

1. Pick a condition and run number, for example `without` and `1`. Make `evals/runs/without/1/`.
2. For each prompt and language, build the prompt as described in [`prompts/README.md`](./prompts/README.md) (prompt body, then the variant text with `brand-tokens.json` inlined).
3. **without:** paste it into a fresh session of the fixed model with no other context. **with:** give the session `SKILL.md` and the files in `enja-layer/` first (run `npx @jessewei/enja init --yes --locales bilingual --surface web-app --sector tech` on a folder holding `tokens.json`), then, after each page, run `npx @jessewei/enja check <file> --no-screenshots` and paste the must findings back, at most 3 rounds.
4. Save the final document as `evals/runs/<condition>/<run>/<prompt>.<en|ja>.html`. Write the model id, date and number of rounds in a `.meta.json` beside it.
5. Score with `npm run eval:score`.
