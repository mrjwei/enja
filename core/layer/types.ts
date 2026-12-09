export interface GuardrailIndexEntry {
  id: string;
  title: string;
  title_ja: string;
  category: string;
  severity: string;
  surface_scope: string;
  check_type: string;
  ui_archetypes: string[];
  scripts: string[];
  cjk_override: boolean;
  automation: {
    tool: string;
    rule_id?: string;
    wcag_sc?: string[];
  };
  summary_en: string;
  summary_ja: string;
  keywords_ja: string[];
  sources: Array<{
    title: string;
    type: string;
    url?: string;
  }>;
  path: string;
}

export interface GuardrailsIndex {
  schema_version: string;
  guardrail_count: number;
  guardrails: GuardrailIndexEntry[];
}


export interface ManifestException {
  guardrail_id?: string;
  rule_id?: string;
  reason: string;
  owner: string;
  expires?: string;
  /** Optional CSS selector that scopes the exception to matching elements. */
  selector?: string;
}

export interface ManifestBrand {
  tokens_path?: string;
  tokens_format?: "dtcg" | "tailwind-v4" | "css-vars" | "design-md";
  colors?: { primary: string; [name: string]: string };
  fonts?: { latin?: string[]; ja?: string[] };
  /** Brand role to token path, for example `{ primary: "color-light.solid.9" }`. */
  roles?: Partial<Record<BrandRole, string>>;
}

export const BRAND_ROLES = ["primary", "primary-hover", "text", "surface", "font-latin", "font-ja"] as const;
export type BrandRole = (typeof BRAND_ROLES)[number];

export interface ManifestLocales {
  routes?: { kind: "path-prefix" | "query" | "subdomain"; ja: string };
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
  locales?: ManifestLocales;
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
