---
name: enja
description: >-
  Selects vetted EN/JA design system benchmarks, applies empirical EN<->JA CSS token priors,
  queries UX/CJK guardrails, and exports DESIGN.md + W3C DTCG tokens, then audits the rendered page.
---

# enja: EN↔JA design harness

Use for UI work that ships in English, Japanese, or both. Load only what the step needs; the full protocol is in [`docs/agent-reference.md`](./docs/agent-reference.md).

## Workflow

Pick the **journey** first (the locale state of the site; exit criteria in [`docs/agent-reference.md`](./docs/agent-reference.md) §3b), then the token path: **existing design system** (next section) or **new project**.
1. **Build with enja from the start** (EN and JA together): read `enja-layer/` and the guardrails before writing CSS; run `check` in your loop.
2. **Existing EN site, adding JA**: `init` on the EN tokens, `layer`, then write JA routes and content with `check` in your loop. Until JA pages exist, `check` and `doctor` S4-S6 have nothing to check: run `doctor`, add the first JA page, then `check`.
3. **EN and JA both exist; tune the JA on its own**: no rebuild; works for an agent that did not build the site. `doctor`, `init`/`layer`, import the layer **after the project's own tokens**, `check --pages <file> --a11y`, fix, re-check. English must not change, except where a `check` finding (for example axe) asks for it; list each such change. The layer adds only `:lang(ja)` overrides, never a re-declared base token.

### Existing system: keep the brand
```bash
npx @jessewei/enja doctor                                  # 1. contract check; each failure names its fix
# 2. map brand.roles in project-guardrails.yaml (primary, primary-hover, text, surface, font-latin, font-ja)
npx @jessewei/enja layer --manifest project-guardrails.yaml --out enja-layer --binding-report   # 3.
npx @jessewei/enja check <url> --lang-param lang --manifest project-guardrails.yaml            # 4. repeat per key page
npx @jessewei/enja explain ja-heading-leading-too-tight    # 5. evidence for every override
```
- 1: if no token source is found, run `init` (step 1 below). A `DESIGN.md` token source must start with a YAML front-matter block (`---`), or it is not detected.
- 2: declare roles for unconventional token names; never guess which blue is the brand. See [`docs/CONTRACT.md`](./docs/CONTRACT.md).
- 3: import `enja-layer/tokens.css` (or `theme.css` for Tailwind v4) after your own tokens. Your tokens stay as they are; only script-dependent values get a `:lang(ja)` override, and `review` items are proposals you decide on.
- 4: for `/ja` paths or subdomains use `--ja-url <ja-url>` (or `--set-lang`) instead of `--lang-param`. Re-run until no `must` findings (exit 0); waive only through `exceptions[]`.
- 5: quote the output when justifying a value.

### New project

#### 1. Start: `init` or `layer`
```bash
npx @jessewei/enja init --yes --locales bilingual --surface web-app --sector tech
```
Detects Tailwind v4 `@theme`, DTCG `tokens*.json`, `DESIGN.md` or `:root` variables, writes `project-guardrails.yaml` and runs the layer. Without `--yes`, ask the user: locales (`en|ja|bilingual`), surface (`web-app|marketing|both`), sector (`tech|finance|health|retail|media|industry|food|culture|creative`).
After editing the manifest: `npx @jessewei/enja layer --manifest project-guardrails.yaml --out enja-layer`.
In a clone of this repo, replace `npx @jessewei/enja` with `npm run enja --`.

#### 2. Generate
Read `enja-layer/DESIGN.md` and `tokens.dtcg.json` (also `--format css-lang | tailwind-v4 | dtcg-modes | figma-variables`). Use the tokens as given: do not hand-pick JA heading leading, tracking or weights.

#### 3. Check
```bash
npx @jessewei/enja check <url|file> --lang-param lang --manifest project-guardrails.yaml [--a11y]
```
Writes `enja-report.json` and `.html`; exits 1 on any `must` finding, 2 on usage errors. Needs `playwright` installed (`--a11y` also `@axe-core/playwright`). Fix findings, re-run until exit 0.

#### 4. Explain
```bash
npx @jessewei/enja explain font.lineHeight.heading --lang ja
npx @jessewei/enja explain ja-heading-leading-too-tight
```
Prints EN/JA median, range and n, token class, guardrail link and rule pack. Quote it when justifying a value to the user.

## Finding evidence (progressive disclosure)
Never load all benchmarks or guardrails. Query indices first, then read 2–5 cards:
- `registry.json`: benchmarks (filter by `industry`, `ui_archetypes`, `scripts`, `status`).
- `npm run query:guardrails -- --script cjk-ja --surface web-app --json`.
- `locales/en-ja-token-priors.json`: read whenever Japanese is in scope.
- `playbooks/cjk-jp-localization.md`: mandatory overlay for Japanese or EN↔JA UI.
- `benchmarks/<id>/BENCHMARK.md`, `guardrails/<category>/<id>.md`: shortlisted cards only.

## Japanese calibration cheat sheet (`public-web-css` priors)
- Heading `line-height` ~1.20 → 1.35–1.50; never negative `letter-spacing` on `:lang(ja)`.
- Display scale 3.0–4.0x → 2.0–2.5x; body `line-height` 1.65–1.80 (1.45–1.50 only for dense numeric tables).
- At most two CJK weights (400, 700); no faux italic; `line-break: strict`, never `word-break: break-all`; `palt` only on headings and compact UI.
- Keep native terms in Japanese output: 禁則処理, ふりがな, 全角/半角変換, 郵便番号自動入力, 和暦/西暦, です・ます調, 表記ゆれ.
- Priors describe public marketing/web CSS, not authenticated product apps; do not conflate them.

## Rules
- In an existing system, never change a brand weight (for example the heading weight) to satisfy a rule such as `ja-too-many-weights`. Move other elements (usually `strong`, `b`, `em`) onto the brand weights, or waive the rule with a reason.
- Projects meet the six standards in [`docs/CONTRACT.md`](./docs/CONTRACT.md); `npx @jessewei/enja doctor [--url <page>]` checks them and names each fix; declare `brand.roles` and `locales.routes` in the manifest when token names or URLs are unconventional.
- Waivers go in `project-guardrails.yaml` under `exceptions[]` (`guardrail_id` or `rule_id`, `reason`, `owner`, optional `expires`); never ignore a finding silently.
- Automated checks catch a subset of accessibility defects; still test keyboard, IME, 320px/200% zoom and a screen reader.
- Clean-room writing only: original text from open standards (WCAG 2.2, DTCG 2025.10, WAI-ARIA APG, JLReq). Never copy proprietary books, paid kits or third-party `DESIGN.md`.
- Inside this repo follow [`AGENTS.md`](./AGENTS.md) and run `npm run ci` before committing.
