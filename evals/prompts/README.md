# Eval prompts (P7-15)

A fixed prompt set for the with-vs-without enja evaluation. It reflects the main use case: a product UI for an **existing brand system**.

## Files

- `<id>.en.md`, `<id>.ja.md`: 10 prompts, each in English and Japanese, 20 files. Each asks for one self-contained HTML page with the right `lang`. Ids: `settings`, `signup` (ふりがな, 郵便番号), `table` (yen amounts), `pricing`, `dashboard`, `empty-state`, `error-state`, `article`, `address` (和暦/西暦), `toast`.
- `brand-tokens.json`: the same brand token file every prompt receives (a neutral DTCG fixture; use Linework UI's `tokens.json` for a case study).
- `variants/`: the two input variants. `brand` (the default) appends the token file. `new-project` has no brand file and asks the model to choose its own palette, type and spacing.

## Assembling a prompt

`prompt = <id>.<locale>.md body (below the front matter) + "\n\n" + variants/<variant>.<locale>.md`, with `{{brand-tokens.json}}` replaced by the file's contents. Use the language-matched variant text. The run's metadata records the id, locale, variant and the token file's SHA-256.

## Generation rules (same for every condition)

- **Model and settings:** one fixed model id (default `claude-sonnet-5-5`), default sampling settings, a 16,000-token output limit, no tools except what the condition adds. The model id, settings and date go into every run's metadata. Use the same model for both conditions.
- **Limit:** one pass for the "without" condition. The "with" condition may use up to N rounds of `enja check` feedback (N is fixed per experiment, default 3), then stops. For manual generation, a 30-minute limit per page.
- **Runs:** k independent runs per prompt, condition and language (k ≥ 3 for intervals).
- **Output:** `evals/runs/<condition>/<run>/<id>.{en,ja}.html`, one file each, no external requests.
- **Never** show the model the scoring rules or other conditions' outputs.

JA prompts are drafts for the owner's review: they should read naturally to a Japanese product designer.
