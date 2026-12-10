# The enja-ready contract

enja can only calibrate and check what it can find. When a project hides its tokens, names its brand in a way enja cannot read, or ships pages that never say which language they are in, enja has to guess, and a guess shows up as a placeholder palette or a missed finding. This contract is the short list of things a project does so that enja can work from the project's own facts. It has six standards. `enja doctor` checks each one and names the fix.

The contract is a standard for your project, not for enja's output. It is written from the open specifications it cites (W3C DTCG 2025.10, WCAG 2.2, WAI-ARIA, HTML `lang`), not from any product's documentation.

| # | Standard | Checked | Gap it closes |
|---|----------|---------|---------------|
| S1 | One machine-readable token source | static | G-L2 |
| S2 | Brand roles resolvable | static | G-L2, G-L3 |
| S3 | Script-dependent type values read through custom properties | static | G-C4 |
| S4 | `lang` on every page and mixed-language fragment | `--url` | G-C5 |
| S5 | EN and JA URLs map by a declared rule | `--url` | G-D3 |
| S6 | Locale-dependent stateful elements are marked | `--url` | G-D3 |

## S1. One machine-readable token source

The project keeps its design tokens in one file that a tool can parse: a DTCG JSON file (`$value` tokens), a Tailwind v4 stylesheet with an `@theme` block, a stylesheet with CSS custom properties on `:root`, or a Google-spec `DESIGN.md` with front matter. Point to it with `brand.tokens_path` and `brand.tokens_format` in `project-guardrails.yaml`.

- **Why:** a token source is the only place enja can read real colours and font stacks. Without one it falls back to a neutral placeholder palette.
- **`enja doctor` checks:** that `brand.tokens_path` exists, or that a token source can be detected in the project directory, and that it parses to at least one token.
- **Fix:** add or point to the token file; run `enja init` to detect it.

## S2. Brand roles are resolvable

enja needs six roles: `primary`, `primary-hover`, `text`, `surface`, `font-latin` and `font-ja`. A role is resolvable when its token has a conventional name (for example `color.primary`, `--font-sans` or `fontFamily.sans`), or when the manifest declares it under `brand.roles` as a map from role to token path.

```yaml
brand:
  tokens_path: "design/tokens.json"
  tokens_format: "dtcg"
  roles:
    primary: "color-light.solid.9"
    primary-hover: "color-light.solid.10"
    font-latin: "fontFamily.sans"
    font-ja: "fontFamily.sans-ja"
```

- **Resolution order:** explicit `brand.colors` and `brand.fonts`, then `brand.roles`, then naming heuristics (tokens named `primary`, `brand`, `accent`, `solid` or `action`; font tokens named `sans`, `body`, `ja`, `jp`), then the fixed paths `color.primary` and `font.family.sans`. A mixed font stack such as `Inter, IBM Plex Sans JP, sans-serif` is split: the Japanese family is kept for Japanese text, so no fallback stack is proposed.
- **Why:** guessing which of forty blues is the brand colour produces a wrong layer; declaring it takes one line.
- **`enja doctor` checks:** that `primary` resolves to a colour and that `font-latin` resolves to a font stack, from `brand.roles` first and conventional names second. `font-ja` is satisfied by a Japanese family in a mixed stack.
- **Fix:** add the missing role to `brand.roles`.

## S3. Script-dependent type values are read through custom properties

Values that must differ between English and Japanese (`line-height`, `letter-spacing`, `font-size`, font stacks) are written as `var(--token)` in component rules, and the tokens carry the EN and JA values. Literal numbers in component CSS cannot be switched by `:lang(ja)`.

- **Why:** enja's Japanese layer works by overriding tokens. A literal `line-height: 1.2` in a component rule is out of its reach.
- **`enja doctor` checks:** scans the project's CSS for literal `line-height`, `letter-spacing` and `font-size` values in rules outside the token file, and lists each location.
- **Fix:** replace the literal with a custom property defined in the token file.
- **`enja layer` writes your names:** the `:lang(ja)` block in `tokens.css` and `theme.css` overrides the custom properties your CSS reads (for example `--font-sans` and `--leading-heading`), because each imported token keeps the name it was declared under.
- **`enja layer --binding-report`** lists the literals the layer cannot reach (selector, property, value, line) and the fix: expose the value as a custom property, or use the one that already holds it. `--css <path>` limits the scan to a file or folder.
- **What `enja layer` does with your tokens:** when a token source is present, the base output is your token set unchanged (aliases and values kept), and the `ja` mode overrides only script-dependent paths, calibrated from your own values: leading is raised to the Japanese floor (1.35 heading, 1.6 body) only where you are below it, negative tracking becomes 0, and heading sizes are compressed by the priors' Japanese/English ratio, never below your body size. Font weights stay as they are when they meet the two-weight limit; otherwise the proposed changes are listed as `review` overrides and never applied. The priors fill in only a heading or body line-height your tokens do not define. Without a token source the starter set is used.

## S4. `lang` is declared

Every page sets `<html lang>` to the page's language (`en`, `ja`), and fragments in another language carry their own `lang`.

- **Why:** `:lang(ja)` selectors, screen-reader pronunciation and font selection all depend on it (WCAG 2.2, 3.1.1 and 3.1.2).
- **`enja doctor` checks (with `--url`):** that `<html lang>` is present and matches the requested locale, and that elements with Japanese text inside an English page carry `lang="ja"`.
- **Fix:** set `lang` on the root element from the locale, and on mixed-language fragments.

## S5. EN and JA URLs map by a declared rule

The project says how an English URL becomes its Japanese one, under `locales.routes`: `path-prefix` (`/ja`), `query` (a parameter name such as `lang`) or `subdomain` (a label such as `ja`).

```yaml
locales:
  routes:
    kind: "path-prefix"
    ja: "/ja"
```

- **Why:** the paired checks compare the same page in both languages, and need a rule to find the pair.
- **`enja doctor` checks (with `--url`):** that `locales.routes` is declared and that the Japanese URL it produces answers with a page whose `<html lang>` is `ja`.
- **Fix:** declare `locales.routes`, or fix the route that does not switch language.

## S6. Locale-dependent stateful elements are marked

Elements whose state legitimately differs between locales, such as a language switcher or a current-page link, carry `aria-current` or `data-enja-ignore`. Documented exceptions for other elements go in `exceptions[]` with a `selector`.

- **Why:** the parity check reports any difference between the EN and JA renderings. State that differs by design is noise unless it is marked.
- **`enja doctor` checks (with `--url`):** that language-switcher links and the current-page link carry one of the two markers.
- **Fix:** add `aria-current="page"` to the current link, `data-enja-ignore` to the switcher.

## Using the contract

1. Run `enja init` to write `project-guardrails.yaml`.
2. Declare `brand.roles` and `locales.routes` where your names or URLs are unconventional.
3. Run `enja doctor` and fix what it names. Add `--url <your English page>` to check S4–S6 in a browser (needs Playwright); `--json` prints the result for CI, and the exit code is 1 when any standard fails.

Schema reference: [`schemas/project-guardrails.schema.json`](../schemas/project-guardrails.schema.json).
