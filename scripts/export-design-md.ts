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
import { BASE_CONTROL_RADIUS_PX, buildDesignMd, round3 } from "../core/emitters/design-md-legacy.js";
export { buildDesignMd };
import { emitCssLang } from "../core/emitters/css-lang.js";
import { emitTailwindV4 } from "../core/emitters/tailwind-v4.js";
import { emitDtcgModes } from "../core/emitters/dtcg-modes.js";
import { emitFigmaVariables, FIGMA_MD } from "../core/emitters/figma-variables.js";
import type { ImportWarning, TokenSet } from "../core/model/token-set.js";

const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

const ROOT = process.cwd();
const DEFAULT_MANIFEST_PATH = path.join("templates", "project-guardrails.yaml");

export interface ManifestException {
  guardrail_id?: string;
  rule_id?: string;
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
    if (ex.guardrail_id !== undefined && !guardrailById.has(ex.guardrail_id)) {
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
    (manifest.exceptions ?? []).flatMap((ex) =>
      ex.guardrail_id !== undefined ? [[ex.guardrail_id, ex] as const] : []
    )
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
  "css-lang": (c: EmitContext): EmittedFile => ({
    filename: "tokens.css",
    content: emitCssLang(buildDtcgTokens(c.manifest, c.priors, c.brand)),
  }),
  "tailwind-v4": (c: EmitContext): EmittedFile => ({
    filename: "theme.css",
    content: emitTailwindV4(buildDtcgTokens(c.manifest, c.priors, c.brand)),
  }),
  "dtcg-modes": (c: EmitContext): EmittedFile[] => {
    const { base, ja } = emitDtcgModes(buildDtcgTokens(c.manifest, c.priors, c.brand));
    return [
      { filename: "tokens.base.json", content: JSON.stringify(base, null, 2) + "\n" },
      { filename: "tokens.ja.json", content: JSON.stringify(ja, null, 2) + "\n" },
    ];
  },
  "figma-variables": (c: EmitContext): EmittedFile[] => {
    const { base, ja } = emitFigmaVariables(buildDtcgTokens(c.manifest, c.priors, c.brand));
    return [
      { filename: "figma.base.json", content: JSON.stringify(base, null, 2) + "\n" },
      { filename: "figma.ja.json", content: JSON.stringify(ja, null, 2) + "\n" },
      { filename: "FIGMA.md", content: FIGMA_MD },
    ];
  },
  dtcg: (c: EmitContext): EmittedFile => ({
    filename: "tokens.dtcg.json",
    content: JSON.stringify(buildDtcgTokens(c.manifest, c.priors, c.brand), null, 2) + "\n",
  }),
} as const;

export type EmitFormat = keyof typeof EMITTERS;
export const EMIT_FORMATS = Object.keys(EMITTERS) as EmitFormat[];

export const DEFAULT_EMIT_FORMATS: EmitFormat[] = EMIT_FORMATS.filter((f) => f !== "design-md-google");
/** (design-md-google also writes DESIGN.md, so it is opt-in) */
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
  const emitted = [...new Set(formats)].flatMap((f) => EMITTERS[f](ctx));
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
