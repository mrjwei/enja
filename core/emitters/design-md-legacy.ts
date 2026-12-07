/**
 * Legacy emitter: 9-section DESIGN.md (awesome-design-md layout), reached via `--format design-md-legacy`.
 */
import { computeCalibratedMetrics as computeCoreMetrics, JA_FONT_STACK, LATIN_FONT_STACK } from "../calibrate/en-to-ja.js";
import type { ResolvedBrand } from "../brand/resolve-brand.js";
import type { GuardrailIndexEntry } from "../../scripts/build-index.js";
import type {
  BenchmarkIndexRecord,
  EnJaPriors,
  ProjectManifest,
  ResolvedGuardrails,
} from "../../scripts/export-design-md.js";

export const BASE_CONTROL_RADIUS_PX = 8;

export function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/** Generate the 9-section DESIGN.md (awesome-design-md layout) calibrated from manifest, benchmarks, guardrails, and EN<->JA priors. */
export function buildDesignMd(
  manifest: ProjectManifest,
  benchmarks: BenchmarkIndexRecord[],
  resolved: ResolvedGuardrails,
  priors: EnJaPriors,
  brand?: ResolvedBrand
): string {
  const m = computeCoreMetrics(manifest, priors);
  const primaryHex = brand?.has_palette && brand.primary_hex ? brand.primary_hex : "#1d4ed8";
  const fmtStack = (stack: readonly string[]) =>
    stack.map((f) => (f.includes(" ") ? `"${f}"` : f)).join(", ");
  const latinStackCss = fmtStack(brand?.latin_stack ?? LATIN_FONT_STACK);
  const jaStackCss = fmtStack(brand?.ja_stack ?? JA_FONT_STACK);
  const brandNote = brand?.has_palette
    ? `- **Brand Palette:** Primary action and focus ring use the supplied brand color \`${primaryHex}\` (source: \`${brand.source_format}\`); neutral and status roles stay on the starter scale.\n`
    : "";
  const clusterTarget =
    manifest.surface_scope === "marketing"
      ? "Cluster 1 (`convergent-functional`) or Cluster 4 (`pill-consumer` for consumer CTAs only)"
      : "Cluster 1 (`convergent-functional`, `54.0%` JP share: balanced leading, zero negative tracking, 4–6px control radius)";

  const benchmarkRows = benchmarks
    .map((b) => {
      const aiFlags = b.ai_readiness
        ? Object.entries(b.ai_readiness)
            .filter(([k, v]) => k !== "ai_docs_url" && v === true)
            .map(([k]) => k.replace(/^has_/, ""))
            .join(", ") || "docs"
        : "none";
      return `| \`${b.id}\` | ${b.name} (${b.name_ja}) | \`${b.status}\` | ${b.scripts.join(", ")} | \`${b.a11y_bar}\` | ${aiFlags} | ${b.url} |`;
    })
    .join("\n");

  const benchmarkNotes = benchmarks
    .map((b) => `- **${b.name}** (\`${b.id}\`): ${b.summary_en}`)
    .join("\n");

  const mustRules = resolved.active.filter((g) => g.severity === "must");
  const shouldRules = resolved.active.filter((g) => g.severity === "should");
  const avoidRules = resolved.active.filter((g) => g.severity === "avoid");

  const formatGuardrailBullets = (items: GuardrailIndexEntry[]) =>
    items
      .map((g) => {
        const cjkTag = g.cjk_override ? " `[cjk_override]`" : "";
        return `- **\`${g.id}\`** (${g.category} | \`${g.automation.tool}\`${cjkTag}): **${g.title}** / ${g.title_ja} — ${g.summary_en}`;
      })
      .join("\n");

  const waivedSection =
    resolved.waived.length === 0
      ? "_None documented in manifest._"
      : [
          "| Guardrail ID | Reason | Owner | Expires |",
          "| :--- | :--- | :--- | :--- |",
          ...resolved.waived.map(
            (w) =>
              `| \`${w.guardrail.id}\` | ${w.exception.reason} | \`${w.exception.owner}\` | ${w.exception.expires ?? "unbounded"} |`
          ),
        ].join("\n");

  const pct = (v: number) => `${round3(v * 100)}%`;

  return `# DESIGN.md — ${manifest.project_name}

> Generated deterministically from \`project-guardrails.yaml\`, \`registry.json\`, \`guardrails.json\`, and \`locales/en-ja-token-priors.json\` (\`scope: "${priors.meta.scope}"\`).

## 1. Visual Theme & Atmosphere

- **Project:** ${manifest.project_name}
- **Locale Mode:** \`${manifest.locale_mode}\`
- **Surface Scope:** \`${manifest.surface_scope}\`
- **Empirical Calibration Sector:** \`${manifest.empirical_sector}\` (\`n_en = ${m.sector.n_en}\`, \`n_jp = ${m.sector.n_jp}\` matched snapshots)
- **Target Empirical Cluster:** ${clusterTarget}
- **Anti-Pattern to Avoid:** Cluster 8 (\`en-dominant-trap\`, \`8.8%\` JP share) — tight \`~1.12\` heading line-height, negative heading tracking, and oversized \`38–40px\` marketing pills copied directly into functional UI.
- **Scope Caveat (\`scope: "${priors.meta.scope}"\`):** Empirical CSS priors reflect public marketing and documentation sites (\`n = ${priors.meta.total_matched}\`). Never apply marketing hero scale jumps directly to authenticated \`web-app\` product consoles.

### Pinned Reference Benchmarks

| ID | Name (EN / JA) | Status | Scripts | A11y Floor | AI Readiness | Reference URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${benchmarkRows}

${benchmarkNotes}

## 2. Color Palette & Roles

All UI color values must reference W3C DTCG 2025.10 tokens in \`tokens.dtcg.json\` (enforced via Stylelint \`color-no-hex\` outside token files).

| Semantic Role | DTCG Token Path | Default Hex | Purpose & Contrast Floor |
| :--- | :--- | :--- | :--- |
| Canvas Background | \`color.semantic.surface.canvas\` | \`#ffffff\` | Primary page/panel surface |
| Subtle Surface | \`color.semantic.surface.subtle\` | \`#f8fafc\` | Secondary regions, zebra rows, sidebars |
| Primary Text | \`color.semantic.text.primary\` | \`#0f172a\` | Body copy and headings (\`>= 15:1\` on canvas) |
| Secondary Text | \`color.semantic.text.secondary\` | \`#475569\` | Captions, metadata, helper text (\`>= 4.5:1\` WCAG AA) |
| Primary Action | \`color.semantic.accent.primary\` | \`${primaryHex}\` | Primary buttons, active navigation (\`>= 4.5:1\` with white text) |
| Control Border | \`color.semantic.border.control\` | \`#64748b\` | Input/checkbox boundaries (\`>= 3:1\` WCAG 2.2 SC 1.4.11) |
| Hairline Divider | \`color.semantic.border.subtle\` | \`#cbd5e1\` | Non-interactive card and table gridlines |
| Focus Ring | \`color.semantic.border.focus\` | \`${primaryHex}\` | 2px–3px high-contrast keyboard focus outline |
| Status: Info / Success / Warning / Danger | \`color.semantic.status.*\` | \`#0369a1\` / \`#15803d\` / \`#b45309\` / \`#b91c1c\` | Always paired with explicit icon or text label (never color alone) |

${brandNote}- **EN↔JA Chromaticity Calibration:** Matched empirical priors show Japanese layouts lower saturated surface fill (\`chromatic_share\`: \`${priors.tier1_invariant_shifts.chromaticity.chromatic_share.en_mean}\` EN → \`${priors.tier1_invariant_shifts.chromaticity.chromatic_share.jp_mean}\` JA) and lower mean chroma (\`${priors.tier1_invariant_shifts.chromaticity.mean_chroma.en_mean}\` EN → \`${priors.tier1_invariant_shifts.chromaticity.mean_chroma.jp_mean}\` JA). Keep functional surfaces neutral and reserve high-chroma accents for primary actions and semantic alerts.

## 3. Typography Rules

Never port Latin display defaults 1:1 into Japanese UI. Multi-stroke kanji lack Latin ascenders, descenders, and word spaces, requiring explicit \`:lang(ja)\` calibration.

### Sector-Calibrated EN vs. \`:lang(ja)\` Baseline (\`sector: ${manifest.empirical_sector}\`, \`scope: "${priors.meta.scope}"\`)

| Parameter | EN Baseline | \`:lang(ja)\` Calibrated Target | Empirical Sector Evidence (\`${manifest.empirical_sector}\`) |
| :--- | :--- | :--- | :--- |
| Heading \`line-height\` | \`${m.enHeadLh}\` | **\`${m.jaHeadLh}\`** (\`1.35–1.50\`) | \`${m.sector.en_head_lh}\` (EN) → \`${m.sector.jp_head_lh}\` (JA) |
| Heading \`letter-spacing\` | \`0em\` to \`-0.02em\` | **\`0em\`** functional / \`+0.02–0.05em\` editorial | Negative tracking: \`${pct(m.sector.en_head_ls_neg)}\` EN → \`${pct(m.sector.jp_head_ls_neg)}\` JA; Positive: \`${pct(m.sector.en_head_ls_pos)}\` EN → \`${pct(m.sector.jp_head_ls_pos)}\` JA |
| Body Prose \`line-height\` | \`${m.enBodyLh}\` | **\`${m.jaBodyProseLh}\`** (\`>= 1.60\`) | \`${m.sector.en_body_lh}\` (EN) → \`${m.sector.jp_body_lh}\` (JA); \`blh>=1.6\`: \`${pct(m.sector.en_blh16)}\` → \`${pct(m.sector.jp_blh16)}\` |
| Dense Table / Control \`line-height\` | \`1.45–1.50\` | **\`${m.jaBodyDenseLh}\`** | Surface override for multi-row \`web-app\` tables & inputs |
| Display / Body Scale Ratio | \`${m.enScaleRatio}x\` | **\`${m.jaScaleRatio}x\`** (max \`${m.jaMaxDisplayPx}px\`) | Web marketing median \`${m.sector.en_scale}x\` (EN) → \`${m.sector.jp_scale}x\` (JA); capped for \`${manifest.surface_scope}\` |
| Font Weights Loaded | \`400, 500, 600, 700\` | **\`400\` (Regular) + \`700\` (Bold) only** | Tier-1 median \`n_weights\`: \`${priors.tier1_invariant_shifts.n_weights.en_median}\` (EN) → \`${priors.tier1_invariant_shifts.n_weights.jp_median}\` (JA) |
| Line Measure (\`max-inline-size\`) | \`55–75ch\` | **\`30–40em\`** | Prevents eye fatigue across dense kana/kanji lines |

### Mandatory CJK Typography Rules

- **Zero Faux Italic:** Never set \`font-style: italic\` or \`oblique\` on \`:lang(ja)\` text; use weight \`700\` or \`「鉤括弧」\` for emphasis.
- **Kinsoku (\`禁則処理\`) & Safe Wrapping:** Set \`line-break: strict; word-break: normal; overflow-wrap: break-word;\` on \`:lang(ja)\` prose. Never use \`word-break: break-all\`, which splits embedded English terms mid-syllable.
- **Scoped \`palt\`:** Apply \`font-feature-settings: "palt" 1;\` strictly to headings, compact buttons, badges, and navigation tabs—never to long prose or numeric tables.
- **Tabular Numerals:** Apply \`font-variant-numeric: tabular-nums;\` to financial amounts, timestamps, IDs, and KPI tables.
- **Surface Scope Caveat:** Public-web medians (\`scale_ratio\`, hero sizing) apply only to \`marketing\` landing pages; \`web-app\` interfaces must keep \`H1\` compact (\`20–28px\`) and dense tables at \`line-height: 1.50\`.

\`\`\`css
:root {
  --font-sans: ${latinStackCss};
  --lh-heading: ${m.enHeadLh};
  --lh-body: ${m.enBodyLh};
  --lh-body-dense: ${m.jaBodyDenseLh};
  --radius-control: ${BASE_CONTROL_RADIUS_PX}px;
}

/* ja mode: overrides only script-dependent custom properties. */
:lang(ja) {
  --font-sans: ${jaStackCss};
  --lh-heading: ${m.jaHeadLh};
  --lh-body: ${m.jaBodyProseLh};
  font-family: var(--font-sans);
  line-break: strict;
  word-break: normal;
  overflow-wrap: break-word;
}

:lang(ja) :is(h1, h2, h3, h4) {
  line-height: var(--lh-heading);
  letter-spacing: 0em;
  font-weight: 700;
  font-feature-settings: "palt" 1;
}

:lang(ja) :is(p, li, dd) {
  line-height: var(--lh-body);
}

:lang(ja) :is(em, i, cite) {
  font-style: normal;
  font-weight: 700;
}
\`\`\`

## 4. Component Stylings

- **Buttons & Primary Actions:** Enforce one primary high-emphasis action per decision region. Keep one control radius (\`${BASE_CONTROL_RADIUS_PX}px\` by default) across both locales, avoiding \`38px+\` marketing pills inside \`web-app\` toolbars. Ensure minimum interactive target dimensions meet \`>= 24x24px\` (WCAG 2.2 SC 2.5.8) and \`>= 44x44px\` on primary/mobile controls.
- **Cards & Containers:** Prefer flat surfaces separated by \`1px\` subtle borders or whitespace over nested bordered cards inside cards.
- **Forms & Japanese IME Ergonomics:**
  - Always render persistent visible \`<label>\` elements above inputs (never placeholder-as-label).
  - Guard \`Enter\` key submission with \`!event.isComposing\` (and \`compositionstart\` / \`compositionend\` tracking) so IME kanji conversion never submits forms prematurely.
  - Auto-normalize \`全角/半角変換\` on blur for alphanumeric codes/amounts, support \`ふりがな\` where \`五十音順\` or banking transfers require it, assist 7-digit \`郵便番号自動入力\`, and disambiguate \`和暦/西暦\` dates.
  - Display inline field errors with \`aria-invalid="true"\` and an accessible error summary preserving all entered values.
- **Dialogs & Drawers:** Trap keyboard focus inside open modal dialogs, dismiss on \`Escape\` (unless explicit confirmation is required for unsaved destructive state), and restore focus to the invoking trigger on close.

## 5. Layout Principles

- **Spatial Scale:** Use a strict \`4px\` / \`8px\` spacing progression (\`4, 8, 12, 16, 24, 32, 48px\`) to reinforce visual proximity and group related controls cleanly.
- **Surface Density Discipline:** Keep \`web-app\` console regions compact without collapsing hit targets below WCAG minimums; keep \`marketing\` / \`editorial-content\` sections breathable with bounded measure (\`55–75ch\` EN, \`30–40em\` JA).
- **Semantic Landmarks & Logical CSS:** Structure pages with \`<header>\`, \`<nav>\`, \`<main>\`, and \`<footer>\` landmarks, a single sequential heading outline (\`h1\` -> \`h2\` -> \`h3\`), and CSS logical properties (\`margin-inline\`, \`padding-block\`, \`max-inline-size\`).

## 6. Depth & Elevation

- **Neutral Surface Layering:** Separate navigation rails, canvas, and raised panels via subtle tonal steps (\`#ffffff\` vs. \`#f8fafc\`) and \`1px\` borders rather than heavy drop shadows.
- **Floating Overlays Only:** Reserve elevation shadows (\`elevation.shadow.popover\`, \`elevation.shadow.modal\`) for popovers, menus, and modal dialogs.
- **Unobstructed Focus:** Sticky headers, toolbars, and floating footers must preserve scroll-padding so keyboard-focused elements remain unobscured (WCAG 2.2 SC 2.4.11).

## 7. Do's and Don'ts

### Active Project Guardrails (${resolved.active.length} active)

#### Must (${mustRules.length})
${mustRules.length > 0 ? formatGuardrailBullets(mustRules) : "_None_"}

#### Should (${shouldRules.length})
${shouldRules.length > 0 ? formatGuardrailBullets(shouldRules) : "_None_"}

#### Avoid (${avoidRules.length})
${avoidRules.length > 0 ? formatGuardrailBullets(avoidRules) : "_None_"}

### Documented Exceptions (${resolved.waived.length})

${waivedSection}

## 8. Responsive Behavior

- **Reflow & Zoom (WCAG 2.2 SC 1.4.10 & SC 1.4.12):** All layouts must reflow cleanly down to \`320px\` CSS width and survive \`200%\` browser zoom + text-spacing overrides without horizontal page scroll or clipped labels.
- **Touch & Pointer Parity:** Primary mobile/tablet controls use \`>= 44x44px\` targets with adequate spacing; any drag-and-drop interaction must expose a single-pointer button/menu alternative (WCAG 2.2 SC 2.5.7).
- **Reduced Motion:** Wrap non-essential transitions and animations in \`@media (prefers-reduced-motion: reduce)\` collapsing durations to \`0ms\`.

## 9. Agent Prompt Guide

Use the following instructions when prompting an AI coding agent to implement or audit UI against this specification:

1. **Consume Generated Artifacts Together:** Load this \`DESIGN.md\` alongside \`tokens.dtcg.json\` (W3C DTCG 2025.10) as the single source of styling truth. Never hardcode raw hex literals in components.
2. **Enforce Bilingual \`:lang(ja)\` Calibration:** Preserve all CSS overrides in Section 3 (\`head_lh: ${m.jaHeadLh}\`, \`letter-spacing: 0em\`, \`body_lh: ${m.jaBodyProseLh}\` prose / \`${m.jaBodyDenseLh}\` dense tables, \`400/700\` weights, \`line-break: strict\`, scoped \`palt\`, \`!event.isComposing\` IME guard).
3. **Run Automated Verification Gates:**
   - Query task-specific guardrails: \`npm run query:guardrails -- --surface ${manifest.surface_scope} --json\`
   - Lint CSS with \`templates/stylelint-cjk-guardrails.json\`.
   - Audit rendered states (initial load, \`:lang(ja)\`, dialog open/close, form validation errors, keyboard focus) with \`templates/playwright-a11y.spec.ts\` (\`@axe-core/playwright\` tags \`wcag2a\`, \`wcag2aa\`, \`wcag21aa\`, \`wcag22aa\`).
4. **Complete Manual Accessibility Sign-Off:** Automated scans cover only a subset of accessibility criteria (~57% by volume in a Deque Systems study). Verify keyboard-only flows, Japanese IME composition, and screen-reader announcements before release.
5. **Attribution & Clean-Room Note:** Generated structure follows MIT-licensed starter tooling from \`design-system-benchmarks\`; referenced benchmark trademarks belong to their respective owners and Japan Digital Agency (DADS) references carry PDL 1.0 attribution without implying endorsement.
`;
}

/** DTCG extension key that carries per-mode value overrides. */
