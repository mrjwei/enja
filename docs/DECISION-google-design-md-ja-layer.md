# Decision: JA layer in a Google-spec DESIGN.md (P3-2)

Status: accepted. Pinned tool: `@google/design.md@0.4.0` (npm `latest` on 2026-12-07; spec `version: alpha`).

## Evidence (all run with `npx @google/design.md@0.4.0 lint|export`)

| Probe | Lint result | Notes |
|---|---|---|
| Baseline (colors, typography, rounded, spacing, components) | 0 errors, 0 warnings | exit 0 |
| Top-level `x-locales: { ja: { typography: ... } }` | 1 warning `token-like-ignored` | Exit stays 0, but the block is "silently ignored by export commands"; `export --format dtcg` drops the JA values. |
| Top-level `locales: { ja: ... }` | same warning | Same outcome. |
| Top-level scalar unknown key (`typography-ja-note: "..."`) | clean | Passes, but carries no tokens. |
| Extra typography token `body-ja` + fenced `css` block in the Typography prose | clean | Token is inside the recognized schema, so tools see it. |
| Ten sections incl. Motion & Micro-interaction and Voice & Content Strategy | clean | `section-order` does not flag sections beyond the spec's eight. |

Spec facts that matter: the spec lists eight sections (Overview, Colors, Typography, Layout, Elevation & Depth, Shapes, Components, Do's and Don'ts); the issue's ten-section list is a superset and lints clean. Dimension units are only `px`, `em`, `rem`. Recognized token groups are `colors`, `typography`, `rounded`, `spacing`, `components`.

## Decision

Do **not** use an `x-locales` block. Express the JA layer inside the recognized schema:

1. Front matter: emit JA-specific typography as sibling tokens with a `-ja` suffix (`body-ja`, `heading-ja`), holding only the script-dependent values from the locale layer (font stack, line-height, letter-spacing). Invariant tokens are never duplicated, matching the parity rules in `core/model/layer-parity.ts`.
2. Typography prose: explain when `-ja` tokens apply and carry the CSS-only rules that have no token form (`line-break: strict`, `palt`, `禁則処理`) in a fenced `css` block.
3. A separate `DESIGN.ja.md` stays optional and out of scope for the P3-3 emitter.

Why: `x-locales` lints with a warning and is dropped by every Google export, so JA values would vanish downstream. The `-ja` token route lints clean, survives `export`, and stays readable by agents.

## Consequences for P3-3

- Emitter output must lint with 0 errors and 0 warnings under the pinned version.
- CI runs `npx @google/design.md@0.4.0 lint` on the golden output.
- Revisit if a later spec version adds first-class locale support.
