import yaml from "js-yaml";
import schema from "../../schemas/project-guardrails.schema.json" with { type: "json" };

export type TokensFormat = "dtcg" | "tailwind-v4" | "css-vars" | "design-md";

export const LOCALE_MODES = ["en", "ja", "bilingual-en-ja"] as const;
export const SURFACES = ["web-app", "marketing", "both"] as const;
export const SECTORS = (schema.properties.empirical_sector as { enum: string[] }).enum;

export interface InitAnswers {
  projectName: string;
  localeMode: (typeof LOCALE_MODES)[number];
  surface: (typeof SURFACES)[number];
  sector: string;
}

export interface DetectedTokens {
  /** Path relative to the manifest directory, with forward slashes. */
  path: string;
  format: TokensFormat;
}

export const DEFAULT_ANSWERS = { localeMode: "bilingual-en-ja", surface: "web-app", sector: "tech" } as const;

const CATEGORIES = [
  "hierarchy-and-layout",
  "typography-and-cjk",
  "color-and-contrast",
  "forms-and-validation",
  "accessibility-and-aria",
  "usability-and-feedback",
];

/** Accept the short forms people type (`bilingual`, `JA`) and return a schema value, or undefined. */
export function parseLocaleMode(v: string): InitAnswers["localeMode"] | undefined {
  const s = v.trim().toLowerCase();
  if (s === "bilingual" || s === "en+ja" || s === "en,ja" || s === "en-ja") return "bilingual-en-ja";
  return (LOCALE_MODES as readonly string[]).includes(s) ? (s as InitAnswers["localeMode"]) : undefined;
}

/** Pure: render a project-guardrails.yaml (validated by schemas/project-guardrails.schema.json). */
export function buildManifestYaml(a: InitAnswers, tokens?: DetectedTokens, categories: readonly string[] = CATEGORIES): string {
  const doc: Record<string, unknown> = {
    project_name: a.projectName,
    locale_mode: a.localeMode,
    surface_scope: a.surface,
    empirical_sector: a.sector,
    ...(tokens ? { brand: { tokens_path: tokens.path, tokens_format: tokens.format } } : {}),
    required_guardrail_categories: [...categories],
  };
  const header =
    "# Project guardrails manifest, written by `enja init`.\n" +
    "# Edit freely; `enja layer` re-exports DESIGN.md and tokens from it, `enja check` reads rule_packs from it.\n";
  return header + yaml.dump(doc, { lineWidth: 100, noRefs: true });
}
