import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import yaml from "js-yaml";
import {
  normalizeProjectManifest,
  type GuardrailIndexEntry,
  type GuardrailsIndex,
} from "./build-index.js";
import {
  computeCalibratedMetrics as computeCoreMetrics,
  JA_FONT_STACK,
  LATIN_FONT_STACK,
} from "../core/calibrate/en-to-ja.js";
import { assertNoForbiddenKeys } from "./extract-en-ja-priors.js";
import { resolveBrand, type ResolvedBrand } from "../core/brand/resolve-brand.js";
import { importDtcgPath } from "../core/importers/dtcg.js";
import { importTailwindV4File } from "../core/importers/tailwind-v4.js";
import { importCssVarsFile } from "../core/importers/css-vars.js";
import { importDesignMdFile } from "../core/importers/design-md.js";
import { emitGoogleDesignMd } from "../core/emitters/design-md-google.js";
import type { ImportWarning, TokenSet } from "../core/model/token-set.js";

const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

const ROOT = process.cwd();
const BASE_CONTROL_RADIUS_PX = 8;
const DEFAULT_MANIFEST_PATH = path.join("templates", "project-guardrails.yaml");

export interface ManifestException {
  guardrail_id: string;
  reason: string;
  owner: string;
  expires?: string;
}

export interface ManifestBrand {
  tokens_path?: string;
  tokens_format?: "dtcg" | "tailwind-v4" | "css-vars" | "design-md";
  colors?: { primary: string; [name: string]: string };
  fonts?: { latin?: string[]; ja?: string[] };
}

export interface ProjectManifest {
  project_name: string;
  locale_mode: "en" | "ja" | "bilingual-en-ja";
  surface_scope: "web-app" | "marketing" | "both";
  empirical_sector:
    | "creative"
    | "culture"
    | "finance"
    | "food"
    | "health"
    | "industry"
    | "media"
    | "retail"
    | "tech";
  pinned_benchmarks?: string[];
  brand?: ManifestBrand;
  required_guardrail_categories: string[];
  pinned_guardrails?: string[];
  exceptions?: ManifestException[];
}

export interface BenchmarkIndexRecord {
  id: string;
  name: string;
  name_ja: string;
  organization: string;
  organization_ja: string;
  url: string;
  status: string;
  industry: string[];
  sub_sector: string;
  ui_archetypes: string[];
  layers_covered: string[];
  scripts: string[];
  a11y_bar: string;
  summary_en: string;
  summary_ja: string;
  ai_readiness?: Record<string, unknown>;
}

export interface RegistryData {
  schema_version: string;
  benchmark_count: number;
  benchmarks: BenchmarkIndexRecord[];
}

export interface SectorMedianEntry {
  n_en: number;
  n_jp: number;
  en_head_lh: number;
  jp_head_lh: number;
  en_body_lh: number;
  jp_body_lh: number;
  en_scale: number;
  jp_scale: number;
  en_head_ls_neg: number;
  jp_head_ls_neg: number;
  en_head_ls_pos: number;
  jp_head_ls_pos: number;
  en_blh16: number;
  jp_blh16: number;
}

export interface EnJaPriors {
  meta: {
    scope: string;
    n_en: number;
    n_jp: number;
    total_matched: number;
    separability_auc: { typo: number; color: number; all: number };
  };
  tier1_invariant_shifts: {
    head_lh: { en_ci: { mid: number }; jp_ci: { mid: number }; cohen_d: number; guidance: string };
    head_ls_polarity: {
      head_ls_neg_share: { en_ci: { mid: number }; jp_ci: { mid: number } };
      head_ls_pos_share: { en_ci: { mid: number }; jp_ci: { mid: number } };
      cohen_d: number;
      guidance: string;
    };
    scale_ratio: { en_ci: { mid: number }; jp_ci: { mid: number }; guidance: string };
    head_max_px: { en_ci: { mid: number }; jp_ci: { mid: number }; guidance: string };
    blh_ge16_and_body_lh: {
      body_lh_en_ci: { mid: number };
      body_lh_jp_ci: { mid: number };
      blh_ge16_en_ci: { mid: number };
      blh_ge16_jp_ci: { mid: number };
      guidance: string;
    };
    btn_radius_px: { en_median_ci: { mid: number }; jp_median_ci: { mid: number }; guidance: string };
    n_weights: { en_median: number; jp_median: number; guidance: string };
    chromaticity: {
      chromatic_share: { en_mean: number; jp_mean: number; cohen_d: number };
      mean_chroma: { en_mean: number; jp_mean: number; cohen_d: number };
      guidance: string;
    };
  };
  sector_medians: Record<string, SectorMedianEntry>;
  methodological_caveats: string[];
}

export interface WaivedGuardrail {
  guardrail: GuardrailIndexEntry;
  exception: ManifestException;
}

export interface ResolvedGuardrails {
  active: GuardrailIndexEntry[];
  waived: WaivedGuardrail[];
}

function compareAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function severityRank(severity: string): number {
  if (severity === "must") return 0;
  if (severity === "should") return 1;
  return 2;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function hexToDtcgColor(hex: string) {
  const clean = hex.replace(/^#/, "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return {
    colorSpace: "srgb",
    components: [round3(r), round3(g), round3(b)],
    hex: `#${clean.toLowerCase()}`,
  };
}

/** Pick the importer from `brand.tokens_format` (or infer json/md from the extension) and read the token file. */
export function loadBrandTokenSet(brand: ManifestBrand | undefined, baseDir: string): TokenSet | undefined {
  if (!brand?.tokens_path) return undefined;
  const file = path.isAbsolute(brand.tokens_path) ? brand.tokens_path : path.join(baseDir, brand.tokens_path);
  if (!fs.existsSync(file)) {
    throw new Error(`brand.tokens_path not found: ${file}`);
  }
  const ext = path.extname(file).toLowerCase();
  const format = brand.tokens_format ?? (ext === ".json" ? "dtcg" : ext === ".md" ? "design-md" : undefined);
  switch (format) {
    case "dtcg":
      return importDtcgPath(file);
    case "tailwind-v4":
      return importTailwindV4File(file);
    case "css-vars":
      return importCssVarsFile(file);
    case "design-md":
      return importDesignMdFile(file);
    default:
      throw new Error(`brand.tokens_format is required for "${brand.tokens_path}" (dtcg | tailwind-v4 | css-vars | design-md).`);
  }
}

/** Resolve manifest brand inputs (token file + explicit colors/fonts) into exporter-ready values. */
export function resolveManifestBrand(manifest: ProjectManifest, baseDir: string): ResolvedBrand {
  return resolveBrand(manifest.brand, loadBrandTokenSet(manifest.brand, baseDir), {
    locale_mode: manifest.locale_mode,
    latin_default: LATIN_FONT_STACK,
    ja_default: JA_FONT_STACK,
  });
}

/** Parse, normalize, and validate a project-guardrails.yaml manifest against schema and indices. */
export function loadAndValidateManifest(
  manifestPath: string,
  rootDir = ROOT
): {
  manifest: ProjectManifest;
  benchmarks: BenchmarkIndexRecord[];
  guardrailsIndex: GuardrailsIndex;
  priors: EnJaPriors;
} {
  const resolvedManifest = path.isAbsolute(manifestPath)
    ? manifestPath
    : path.join(rootDir, manifestPath);
  if (!fs.existsSync(resolvedManifest)) {
    throw new Error(`Manifest file not found: ${resolvedManifest}`);
  }

  const schemaPath = path.join(rootDir, "schemas", "project-guardrails.schema.json");
  const registryPath = path.join(rootDir, "registry.json");
  const guardrailsPath = path.join(rootDir, "guardrails.json");
  const priorsPath = path.join(rootDir, "locales", "en-ja-token-priors.json");

  const projectSchema = JSON.parse(fs.readFileSync(schemaPath, "utf8")) as Record<string, unknown>;
  const registry = JSON.parse(fs.readFileSync(registryPath, "utf8")) as RegistryData;
  const guardrailsIndex = JSON.parse(fs.readFileSync(guardrailsPath, "utf8")) as GuardrailsIndex;
  const priors = JSON.parse(fs.readFileSync(priorsPath, "utf8")) as EnJaPriors;

  assertNoForbiddenKeys(priors, "en-ja-token-priors");

  const rawYaml = yaml.load(fs.readFileSync(resolvedManifest, "utf8"));
  if (!rawYaml || typeof rawYaml !== "object" || Array.isArray(rawYaml)) {
    throw new Error(`Manifest ${manifestPath} must parse to a YAML mapping object.`);
  }
  const normalized = normalizeProjectManifest(rawYaml as Record<string, unknown>);

  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(projectSchema);
  if (!validate(normalized)) {
    const errs = (validate.errors ?? [])
      .map((e) => `${e.instancePath || "/"} ${e.message}`)
      .join("; ");
    throw new Error(`Manifest schema validation failed (${manifestPath}): ${errs}`);
  }

  const manifest = normalized as unknown as ProjectManifest;
  const benchmarkById = new Map(registry.benchmarks.map((b) => [b.id, b]));
  const guardrailById = new Map(guardrailsIndex.guardrails.map((g) => [g.id, g]));

  const resolvedBenchmarks: BenchmarkIndexRecord[] = [];
  for (const bId of manifest.pinned_benchmarks ?? []) {
    const found = benchmarkById.get(bId);
    if (!found) {
      throw new Error(`Manifest references unknown benchmark id "${bId}" in pinned_benchmarks.`);
    }
    resolvedBenchmarks.push(found);
  }

  for (const gId of manifest.pinned_guardrails ?? []) {
    if (!guardrailById.has(gId)) {
      throw new Error(`Manifest references unknown guardrail id "${gId}" in pinned_guardrails.`);
    }
  }

  for (const ex of manifest.exceptions ?? []) {
    if (!guardrailById.has(ex.guardrail_id)) {
      throw new Error(
        `Manifest references unknown guardrail_id "${ex.guardrail_id}" in exceptions.`
      );
    }
  }

  return {
    manifest,
    benchmarks: resolvedBenchmarks,
    guardrailsIndex,
    priors,
  };
}

function matchesSurface(guardrailSurface: string, targetSurface: ProjectManifest["surface_scope"]): boolean {
  if (targetSurface === "both") return true;
  return guardrailSurface === targetSurface || guardrailSurface === "both";
}

function matchesLocale(guardrailScripts: string[], localeMode: ProjectManifest["locale_mode"]): boolean {
  if (localeMode === "en") return guardrailScripts.includes("latin");
  if (localeMode === "ja") return guardrailScripts.includes("cjk-ja");
  return guardrailScripts.includes("latin") || guardrailScripts.includes("cjk-ja");
}

/** Resolve active and waived guardrails deterministically from manifest scope, locale, and exceptions. */
export function resolveProjectGuardrails(
  manifest: ProjectManifest,
  allGuardrails: GuardrailIndexEntry[]
): ResolvedGuardrails {
  const requiredCategories = new Set(manifest.required_guardrail_categories);
  const pinnedIds = new Set(manifest.pinned_guardrails ?? []);
  const exceptionMap = new Map(
    (manifest.exceptions ?? []).map((ex) => [ex.guardrail_id, ex])
  );

  const active: GuardrailIndexEntry[] = [];
  const waived: WaivedGuardrail[] = [];

  for (const g of allGuardrails) {
    const isExplicitlyPinned = pinnedIds.has(g.id);
    const inCategory = requiredCategories.has(g.category);
    const isExcepted = exceptionMap.has(g.id);

    if (!isExplicitlyPinned && !inCategory && !isExcepted) {
      continue;
    }

    if (!isExplicitlyPinned && !isExcepted) {
      if (!matchesSurface(g.surface_scope, manifest.surface_scope)) continue;
      if (!matchesLocale(g.scripts, manifest.locale_mode)) continue;
    }

    const exception = exceptionMap.get(g.id);
    if (exception) {
      waived.push({ guardrail: g, exception });
    } else {
      active.push(g);
    }
  }

  active.sort(
    (a, b) =>
      severityRank(a.severity) - severityRank(b.severity) ||
      compareAscii(a.category, b.category) ||
      compareAscii(a.id, b.id)
  );
  waived.sort((a, b) => compareAscii(a.guardrail.id, b.guardrail.id));

  return { active, waived };
}

/** Generate Google Stitch 9-section DESIGN.md calibrated from manifest, benchmarks, guardrails, and EN<->JA priors. */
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
export const MODES_EXTENSION = "dev.dsb.modes";

/** Attach a `ja` mode override to a base DTCG token; the base value stays the EN/default value. */
function withJaMode<T extends object>(
  token: T,
  jaValue: unknown,
  jaDescription?: string
): T & { $extensions: Record<string, { ja: unknown; ja_description?: string }> } {
  return {
    ...token,
    $extensions: {
      [MODES_EXTENSION]: jaDescription ? { ja: jaValue, ja_description: jaDescription } : { ja: jaValue },
    },
  };
}

/** Generate a W3C Design Tokens Community Group (DTCG) 2025.10 compliant tokens.dtcg.json object. */
export function buildDtcgTokens(
  manifest: ProjectManifest,
  priors: EnJaPriors,
  brand?: ResolvedBrand
): Record<string, unknown> {
  const m = computeCoreMetrics(manifest, priors);
  const brandPalette = brand?.has_palette && brand.primary_hex ? brand : undefined;
  const accentRef = brandPalette ? "{color.primitive.brand.primary}" : "{color.primitive.blue.700}";
  const accentHoverRef = brandPalette
    ? brandPalette.hover_hex
      ? "{color.primitive.brand.hover}"
      : "{color.primitive.brand.primary}"
    : "{color.primitive.blue.800}";
  const accentPrimitives: Record<string, unknown> = brandPalette
    ? {
        brand: {
          primary: { $type: "color", $value: hexToDtcgColor(brandPalette.primary_hex!) },
          ...(brandPalette.hover_hex
            ? { hover: { $type: "color", $value: hexToDtcgColor(brandPalette.hover_hex) } }
            : {}),
          ...Object.fromEntries(
            Object.entries(brandPalette.extra_colors).map(([name, hex]) => [
              name,
              { $type: "color", $value: hexToDtcgColor(hex) },
            ])
          ),
        },
      }
    : {
        blue: {
          "700": { $type: "color", $value: hexToDtcgColor("#1d4ed8") },
          "800": { $type: "color", $value: hexToDtcgColor("#1e40af") },
        },
      };
  const latinStack = brand ? [...brand.latin_stack] : [...LATIN_FONT_STACK];
  const jaStack = brand ? [...brand.ja_stack] : [...JA_FONT_STACK];

  const tokens: Record<string, unknown> = {
    $description:
      "W3C Design Tokens Community Group (DTCG) 2025.10 starter token set calibrated with empirical EN<->JA CSS priors (scope: public-web-css).",
    $extensions: {
      "com.design-system-benchmarks": {
        spec: "W3C DTCG 2025.10",
        spec_url: "https://www.designtokens.org/tr/2025.10/",
        project_name: manifest.project_name,
        locale_mode: manifest.locale_mode,
        surface_scope: manifest.surface_scope,
        empirical_sector: manifest.empirical_sector,
        priors_scope: priors.meta.scope,
        pinned_benchmarks: manifest.pinned_benchmarks ?? [],
        ...(brand && (brandPalette || brand.ja_fallback_override)
          ? {
              brand: {
                palette: brandPalette ? "supplied" : "placeholder",
                ...(brand.source_format ? { source_format: brand.source_format } : {}),
              },
            }
          : {}),
        ...(brand?.ja_fallback_override ? { layer_overrides: [brand.ja_fallback_override] } : {}),
      },
    },
    color: {
      primitive: {
        neutral: {
          "0": { $type: "color", $value: hexToDtcgColor("#ffffff") },
          "50": { $type: "color", $value: hexToDtcgColor("#f8fafc") },
          "100": { $type: "color", $value: hexToDtcgColor("#f1f5f9") },
          "300": { $type: "color", $value: hexToDtcgColor("#cbd5e1") },
          "500": { $type: "color", $value: hexToDtcgColor("#64748b") },
          "600": { $type: "color", $value: hexToDtcgColor("#475569") },
          "950": { $type: "color", $value: hexToDtcgColor("#0f172a") },
        },
        ...accentPrimitives,
        sky: {
          "700": { $type: "color", $value: hexToDtcgColor("#0369a1") },
        },
        green: {
          "700": { $type: "color", $value: hexToDtcgColor("#15803d") },
        },
        amber: {
          "700": { $type: "color", $value: hexToDtcgColor("#b45309") },
        },
        red: {
          "700": { $type: "color", $value: hexToDtcgColor("#b91c1c") },
        },
      },
      semantic: {
        surface: {
          canvas: {
            $type: "color",
            $value: "{color.primitive.neutral.0}",
            $description: "Primary canvas surface.",
          },
          subtle: {
            $type: "color",
            $value: "{color.primitive.neutral.50}",
            $description: "Secondary surface for sidebars, grouped panels, and zebra rows.",
          },
          muted: {
            $type: "color",
            $value: "{color.primitive.neutral.100}",
            $description: "Muted surface for subtle interactive backgrounds.",
          },
        },
        text: {
          primary: {
            $type: "color",
            $value: "{color.primitive.neutral.950}",
            $description: "Primary text (>= 15:1 contrast against canvas).",
          },
          secondary: {
            $type: "color",
            $value: "{color.primitive.neutral.600}",
            $description: "Secondary metadata and helper text (>= 4.5:1 WCAG AA on canvas).",
          },
          inverse: {
            $type: "color",
            $value: "{color.primitive.neutral.0}",
            $description: "Foreground text on solid accent or status fills.",
          },
        },
        border: {
          subtle: {
            $type: "color",
            $value: "{color.primitive.neutral.300}",
            $description: "Non-interactive structural divider hairline.",
          },
          control: {
            $type: "color",
            $value: "{color.primitive.neutral.500}",
            $description: "Form input and control border (>= 3:1 WCAG 2.2 SC 1.4.11).",
          },
          focus: {
            $type: "color",
            $value: accentRef,
            $description: "Keyboard focus ring color (>= 3:1 against adjacent surfaces).",
          },
        },
        accent: {
          primary: {
            $type: "color",
            $value: accentRef,
          },
          hover: {
            $type: "color",
            $value: accentHoverRef,
          },
        },
        status: {
          info: { $type: "color", $value: "{color.primitive.sky.700}" },
          success: { $type: "color", $value: "{color.primitive.green.700}" },
          warning: { $type: "color", $value: "{color.primitive.amber.700}" },
          danger: { $type: "color", $value: "{color.primitive.red.700}" },
        },
      },
    },
    font: {
      family: {
        sans: withJaMode(
          {
            $type: "fontFamily",
            $value: latinStack,
            $description: "Base UI family. The ja mode swaps in a cross-OS Japanese gothic fallback stack paired with Latin UI metrics.",
          },
          jaStack
        ),
        mono: {
          $type: "fontFamily",
          $value: ["JetBrains Mono", "BIZ UDGothic", "ui-monospace", "monospace"],
        },
      },
      weight: {
        regular: { $type: "fontWeight", $value: 400 },
        medium: {
          $type: "fontWeight",
          $value: 500,
          $description: "Latin UI emphasis only; omit for CJK-JA to stay within the 2-weight ceiling.",
        },
        semibold: {
          $type: "fontWeight",
          $value: 600,
          $description: "Latin heading/button emphasis only; use 700 for CJK-JA.",
        },
        bold: { $type: "fontWeight", $value: 700 },
        heading: withJaMode(
          { $type: "fontWeight", $value: 600, $description: "Heading and primary-button weight." },
          700
        ),
      },
      size: {
        body: { $type: "dimension", $value: { value: 16, unit: "px" } },
        caption: { $type: "dimension", $value: { value: 14, unit: "px" } },
        heading: withJaMode(
          {
            $type: "dimension",
            $value: { value: m.enMaxDisplayPx, unit: "px" },
            $description: `Display cap calibrated for surface_scope=${manifest.surface_scope} (marketing: 48px EN / 36px JA; web-app: 32px EN / 28px JA).`,
          },
          { value: m.jaMaxDisplayPx, unit: "px" }
        ),
      },
      lineHeight: {
        heading: withJaMode(
          { $type: "number", $value: m.enHeadLh },
          m.jaHeadLh,
          `Calibrated from ${manifest.empirical_sector} sector median (${m.sector.jp_head_lh}) within Tier-1 1.35-1.50 range.`
        ),
        body: withJaMode(
          { $type: "number", $value: m.enBodyLh },
          m.jaBodyProseLh,
          `Calibrated from ${manifest.empirical_sector} sector median (${m.sector.jp_body_lh}) with >= 1.60 floor.`
        ),
        bodyDense: {
          $type: "number",
          $value: m.jaBodyDenseLh,
          $description: "Dense numeric tables and single-line controls only; shared by both locales.",
        },
      },
      letterSpacing: {
        heading: withJaMode(
          {
            $type: "dimension",
            $value: { value: -0.02, unit: "rem" },
            $description: "Latin display negative tracking (-0.02em equivalent at 16px root).",
          },
          { value: 0, unit: "rem" },
          "Zero negative tracking on :lang(ja); optional +0.02rem to +0.05rem for pure-kanji editorial titles."
        ),
        body: {
          $type: "dimension",
          $value: { value: 0, unit: "rem" },
        },
      },
      scaleRatio: withJaMode({ $type: "number", $value: m.enScaleRatio }, m.jaScaleRatio),
    },
    typography: {
      heading: {
        $type: "typography",
        $value: {
          fontFamily: "{font.family.sans}",
          fontSize: "{font.size.heading}",
          fontWeight: "{font.weight.heading}",
          letterSpacing: "{font.letterSpacing.heading}",
          lineHeight: "{font.lineHeight.heading}",
        },
      },
      body: {
        $type: "typography",
        $value: {
          fontFamily: "{font.family.sans}",
          fontSize: "{font.size.body}",
          fontWeight: "{font.weight.regular}",
          letterSpacing: "{font.letterSpacing.body}",
          lineHeight: "{font.lineHeight.body}",
        },
      },
      bodyDense: {
        $type: "typography",
        $value: {
          fontFamily: "{font.family.sans}",
          fontSize: "{font.size.caption}",
          fontWeight: "{font.weight.regular}",
          letterSpacing: "{font.letterSpacing.body}",
          lineHeight: "{font.lineHeight.bodyDense}",
        },
      },
    },
    space: {
      "1": { $type: "dimension", $value: { value: 4, unit: "px" } },
      "2": { $type: "dimension", $value: { value: 8, unit: "px" } },
      "3": { $type: "dimension", $value: { value: 12, unit: "px" } },
      "4": { $type: "dimension", $value: { value: 16, unit: "px" } },
      "6": { $type: "dimension", $value: { value: 24, unit: "px" } },
      "8": { $type: "dimension", $value: { value: 32, unit: "px" } },
      "12": { $type: "dimension", $value: { value: 48, unit: "px" } },
    },
    radius: {
      control: {
        $type: "dimension",
        $value: { value: BASE_CONTROL_RADIUS_PX, unit: "px" },
        $description: "Single control radius shared by every locale; set it from your base system.",
      },
      card: { $type: "dimension", $value: { value: 8, unit: "px" } },
      pill: { $type: "dimension", $value: { value: 9999, unit: "px" } },
    },
    size: {
      target: {
        aaMinimum: {
          $type: "dimension",
          $value: { value: 24, unit: "px" },
          $description: "WCAG 2.2 SC 2.5.8 minimum interactive target floor.",
        },
        touchRecommended: {
          $type: "dimension",
          $value: { value: 44, unit: "px" },
          $description: "Recommended mobile/civic/AAA interactive hit target.",
        },
      },
      measure: {
        jaProseMax: {
          $type: "dimension",
          $value: { value: 40, unit: "rem" },
          $description: "Upper bound for comfortable Japanese prose measure (~35-40 full-width glyphs at 16px).",
        },
      },
    },
    elevation: {
      shadow: {
        popover: {
          $type: "shadow",
          $value: {
            color: hexToDtcgColor("#0f172a"),
            offsetX: { value: 0, unit: "px" },
            offsetY: { value: 4, unit: "px" },
            blur: { value: 12, unit: "px" },
            spread: { value: 0, unit: "px" },
          },
        },
        modal: {
          $type: "shadow",
          $value: {
            color: hexToDtcgColor("#0f172a"),
            offsetX: { value: 0, unit: "px" },
            offsetY: { value: 12, unit: "px" },
            blur: { value: 28, unit: "px" },
            spread: { value: -4, unit: "px" },
          },
        },
      },
    },
    motion: {
      duration: {
        fast: { $type: "duration", $value: { value: 120, unit: "ms" } },
        normal: { $type: "duration", $value: { value: 200, unit: "ms" } },
        reduced: { $type: "duration", $value: { value: 0, unit: "ms" } },
      },
    },
  };

  assertNoForbiddenKeys(tokens, "tokens.dtcg.json");
  return tokens;
}

export interface EmitContext {
  manifest: ProjectManifest;
  benchmarks: BenchmarkIndexRecord[];
  resolved: ResolvedGuardrails;
  priors: EnJaPriors;
  brand: ResolvedBrand;
}

export interface EmittedFile {
  filename: string;
  content: string;
}

/** Emitter registry: one entry per `--format` value. Later P3 emitters register here. */
export const EMITTERS = {
  "design-md-legacy": (c: EmitContext): EmittedFile => ({
    filename: "DESIGN.md",
    content: buildDesignMd(c.manifest, c.benchmarks, c.resolved, c.priors, c.brand),
  }),
  "design-md-google": (c: EmitContext): EmittedFile => ({
    filename: "DESIGN.md",
    content: emitGoogleDesignMd({
      tokens: buildDtcgTokens(c.manifest, c.priors, c.brand),
      projectName: c.manifest.project_name,
      localeMode: c.manifest.locale_mode,
      surfaceScope: c.manifest.surface_scope,
      guardrails: c.resolved.active,
    }),
  }),
  dtcg: (c: EmitContext): EmittedFile => ({
    filename: "tokens.dtcg.json",
    content: JSON.stringify(buildDtcgTokens(c.manifest, c.priors, c.brand), null, 2) + "\n",
  }),
} as const;

export type EmitFormat = keyof typeof EMITTERS;
export const EMIT_FORMATS = Object.keys(EMITTERS) as EmitFormat[];

/** Formats emitted when --format is omitted (design-md-google also writes DESIGN.md, so it is opt-in). */
export const DEFAULT_EMIT_FORMATS: EmitFormat[] = ["design-md-legacy", "dtcg"];

export function assertEmitFormats(formats: string[]): EmitFormat[] {
  for (const f of formats) {
    if (!(EMIT_FORMATS as string[]).includes(f)) {
      throw new Error(`Unknown --format "${f}". Valid formats: ${EMIT_FORMATS.join(", ")}`);
    }
  }
  return formats as EmitFormat[];
}

/** Export deterministic outputs (default: DESIGN.md and tokens.dtcg.json) into outDir. */
export function exportStarter(options: {
  manifestPath?: string;
  outDir: string;
  rootDir?: string;
  formats?: string[];
}): {
  files: string[];
  designMdPath: string;
  tokensPath: string;
  activeCount: number;
  waivedCount: number;
  messages: string[];
  warnings: ImportWarning[];
} {
  const rootDir = options.rootDir ?? ROOT;
  const manifestPath = options.manifestPath ?? DEFAULT_MANIFEST_PATH;
  const { manifest, benchmarks, guardrailsIndex, priors } = loadAndValidateManifest(
    manifestPath,
    rootDir
  );

  const resolved = resolveProjectGuardrails(manifest, guardrailsIndex.guardrails);
  const resolvedManifestPath = path.isAbsolute(manifestPath) ? manifestPath : path.join(rootDir, manifestPath);
  const brand = resolveManifestBrand(manifest, path.dirname(resolvedManifestPath));
  const formats = assertEmitFormats(options.formats?.length ? options.formats : DEFAULT_EMIT_FORMATS);
  const ctx: EmitContext = { manifest, benchmarks, resolved, priors, brand };
  const emitted = [...new Set(formats)].map((f) => EMITTERS[f](ctx));
  const names = emitted.map((f) => f.filename);
  if (new Set(names).size !== names.length) {
    throw new Error(`--format values ${formats.join(", ")} write the same file; pick one DESIGN.md format.`);
  }

  const outDir = path.isAbsolute(options.outDir)
    ? options.outDir
    : path.join(rootDir, options.outDir);
  fs.mkdirSync(outDir, { recursive: true });

  const designMdPath = path.join(outDir, "DESIGN.md");
  const tokensPath = path.join(outDir, "tokens.dtcg.json");

  for (const file of emitted) fs.writeFileSync(path.join(outDir, file.filename), file.content, "utf8");

  return {
    files: emitted.map((f) => path.join(outDir, f.filename)),
    designMdPath,
    tokensPath,
    activeCount: resolved.active.length,
    waivedCount: resolved.waived.length,
    messages: brand.messages,
    warnings: brand.warnings,
  };
}

function printHelp() {
  console.log(`Usage: tsx scripts/export-design-md.ts --out <dir> [--manifest <path>] [--format <name>]...

Options:
  --manifest <path>  Path to project-guardrails.yaml (default: ${DEFAULT_MANIFEST_PATH})
  --out <dir>        Output directory (required)
  --format <name>    Emitter to run; repeatable or comma-separated (default: ${DEFAULT_EMIT_FORMATS.join(", ")}; all: ${EMIT_FORMATS.join(", ")})
  -h, --help         Show this help message`);
}

function parseCliArgs(argv: string[]): { help: boolean; manifestPath: string; outDir: string; formats: string[] } {
  let help = false;
  let manifestPath = DEFAULT_MANIFEST_PATH;
  let outDir = "";
  const formats: string[] = [];

  const readVal = (flag: string, inlineVal: string | undefined, idx: number): [string, number] => {
    if (inlineVal !== undefined) {
      if (inlineVal.length === 0) throw new Error(`Missing value for ${flag}`);
      return [inlineVal, idx];
    }
    const next = argv[idx + 1];
    if (!next || next.startsWith("-")) throw new Error(`Missing value for ${flag}`);
    return [next, idx + 1];
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--") continue;
    if (token === "-h" || token === "--help") {
      help = true;
      continue;
    }

    const eqIdx = token.indexOf("=");
    const flag = eqIdx !== -1 ? token.slice(0, eqIdx) : token;
    const inlineVal = eqIdx !== -1 ? token.slice(eqIdx + 1) : undefined;

    if (flag === "--manifest") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      manifestPath = val;
      i = nextIdx;
      continue;
    }
    if (flag === "--format") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      formats.push(...val.split(",").filter(Boolean));
      i = nextIdx;
      continue;
    }
    if (flag === "--out") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      outDir = val;
      i = nextIdx;
      continue;
    }

    throw new Error(`Unknown flag "${token}". Run with --help for usage.`);
  }

  return { help, manifestPath, outDir, formats };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const parsed = parseCliArgs(process.argv.slice(2));
    if (parsed.help) {
      printHelp();
      process.exit(0);
    }
    if (!parsed.outDir) {
      throw new Error("Missing required --out <dir> flag. Run with --help for usage.");
    }
    const result = exportStarter({
      manifestPath: parsed.manifestPath,
      outDir: parsed.outDir,
      formats: parsed.formats,
    });
    console.log(
      `Exported ${result.files.join(", ")} (${result.activeCount} active guardrails, ${result.waivedCount} waived)`
    );
    for (const message of result.messages) console.log(`note: ${message}`);
    for (const w of result.warnings) console.warn(`warning [${w.code}]${w.path ? ` ${w.path}` : ""}: ${w.message}`);
  } catch (err) {
    console.error("export-design-md failed:", err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
