export type Lang = "en" | "ja";

export interface MeasuredTokenValues {
  body_lh?: number | null;
  body_ls?: number | null;
  head_ls?: number | null;
  scale_ratio?: number | null;
  btn_radius?: number | null;
  serif?: boolean;
  palt?: boolean;
  vertical?: boolean;
}

export interface MeasuredWebTokenRecord {
  scope: "public-web-css";
  point_slug: string;
  point_name: string;
  lang: "en" | "jp";
  source: string;
  sector: string;
  cluster: number;
  primary_color: string | null;
  bg_color: string | null;
  dark: boolean;
  tokens: MeasuredTokenValues;
}

export interface MeasuredWebTokens extends MeasuredWebTokenRecord {
  jp_variant?: MeasuredWebTokenRecord;
}

export interface ExternalRefs {
  design_md_url?: string;
  github_repo?: string;
  figma_url?: string;
}

export interface AiReadiness {
  has_mcp?: boolean;
  has_agent_skill?: boolean;
  has_llms_txt?: boolean;
  has_dtcg_tokens?: boolean;
  has_design_md?: boolean;
  ai_docs_url?: string;
}

export interface BenchmarkEntry {
  id: string;
  name: string;
  name_ja: string;
  organization: string;
  organization_ja: string;
  url: string;
  status: "active" | "archived" | "restricted" | "figma-only";
  last_verified: string;
  provenance:
    | "first-party-docs"
    | "figma-community"
    | "extracted-visual-spec"
    | "brand-only"
    | "zeroheight-portal";
  industry: string[];
  sub_sector: string;
  ui_archetypes: string[];
  layers_covered: string[];
  scripts: string[];
  a11y_bar: "wcag-aa" | "wcag-aaa" | "section-508" | "unspecified";
  summary_en: string;
  summary_ja: string;
  keywords_ja: string[];
  has_ja_full: boolean;
  external_refs?: ExternalRefs;
  ai_readiness?: AiReadiness;
  measured_web_tokens?: MeasuredWebTokens;
}

export type GuardrailCategory =
  | "hierarchy-and-layout"
  | "typography-and-cjk"
  | "color-and-contrast"
  | "forms-and-validation"
  | "accessibility-and-aria"
  | "usability-and-feedback";

export type GuardrailSeverity = "must" | "should" | "avoid";
export type GuardrailSurfaceScope = "web-app" | "marketing" | "both";
export type GuardrailCheckType =
  | "automated-css"
  | "a11y-audit"
  | "visual-review"
  | "interaction-review";
export type GuardrailAutomationTool =
  | "stylelint"
  | "axe-core"
  | "eslint"
  | "playwright"
  | "grep"
  | "manual";
export type GuardrailSourceType =
  | "normative-standard"
  | "community-spec"
  | "w3c-note-or-guide"
  | "government-guideline"
  | "empirical-priors"
  | "hci-literature";

export interface GuardrailSource {
  title: string;
  type: GuardrailSourceType;
  url?: string;
}

export interface GuardrailAutomation {
  tool: GuardrailAutomationTool;
  rule_id?: string;
  wcag_sc?: string[];
}

export interface GuardrailEntry {
  id: string;
  title: string;
  title_ja: string;
  category: GuardrailCategory;
  severity: GuardrailSeverity;
  surface_scope: GuardrailSurfaceScope;
  check_type: GuardrailCheckType;
  ui_archetypes: string[];
  scripts: string[];
  cjk_override: boolean;
  automation: GuardrailAutomation;
  summary_en: string;
  summary_ja: string;
  keywords_ja: string[];
  sources: GuardrailSource[];
  path: string;
}

export interface GuardrailsIndexData {
  schema_version: string;
  guardrail_count: number;
  guardrails: GuardrailEntry[];
}

export interface GuardrailCardData extends GuardrailEntry {
  body: string;
}

export interface ExternalResource {
  id: string;
  name: string;
  url: string;
  layer: string;
  provenance: string;
  best_use_in_ai_workflow: string;
  license_and_usage_notes: string;
}

export interface RegistryData {
  schema_version: string;
  benchmark_count: number;
  external_resource_count: number;
  benchmarks: BenchmarkEntry[];
  external_resources: ExternalResource[];
}

export interface CiBand {
  mid: number | null;
  lo: number | null;
  hi: number | null;
}

export interface SectorMedian {
  n_en: number;
  n_jp: number;
  en_head_lh: number;
  jp_head_lh: number;
  en_body_lh: number;
  jp_body_lh: number;
  en_scale: number;
  jp_scale: number;
  en_head_ls_neg?: number;
  jp_head_ls_neg?: number;
  en_head_ls_pos: number;
  jp_head_ls_pos: number;
  en_blh16: number;
  jp_blh16: number;
}

export interface VisualCluster {
  id: number;
  role_tag: string;
  n: number;
  en: number;
  jp: number;
  jp_share: number;
  high_traits: string[];
  low_traits: string[];
  means: {
    body_lh: number;
    head_lh: number;
    body_ls: number;
    head_ls: number;
    btn_radius: number;
    pill: number;
    n_weights: number;
    chromatic_share: number;
    mean_chroma: number;
    serif: number;
    dark: number;
  };
  examples_en: string[];
  examples_jp: string[];
}

export interface BrandPairTokenRow {
  en: number | null;
  predicted: number | null;
  actual: number | null;
}

export interface BrandPair {
  slug: string;
  name_en: string;
  name_jp: string;
  primary_en: string;
  primary_jp: string;
  tokens: Record<string, BrandPairTokenRow>;
  jp_extra: {
    palt: number;
    kinsoku: number;
    cjk_fonts: number;
    serif: number;
  };
}

export interface TokenPriorsData {
  meta: {
    scope: string;
    n_en: number;
    n_jp: number;
    total_matched: number;
    bootstrap_draws: number;
    same_pipeline_n: { en: number; jp: number };
    cluster_count: number;
    separability_auc: { typo: number; color: number; all: number };
  };
  tier1_invariant_shifts: {
    head_lh: {
      en_ci: CiBand;
      jp_ci: CiBand;
      same_pipeline: { en: number; jp: number };
      cohen_d: number;
      guidance: string;
    };
    head_ls_polarity: {
      head_ls_neg_share: { en_ci: CiBand; jp_ci: CiBand; same_pipeline: { en: number; jp: number } };
      head_ls_pos_share: { en_ci: CiBand; jp_ci: CiBand; same_pipeline: { en: number; jp: number } };
      cohen_d: number;
      guidance: string;
    };
    scale_ratio: {
      en_ci: CiBand;
      jp_ci: CiBand;
      orig_median: { en: number; jp: number };
      same_pipeline: { en: number; jp: number };
      log_scale_cohen_d: number;
      guidance: string;
    };
    head_max_px: {
      en_ci: CiBand;
      jp_ci: CiBand;
      orig_median: { en: number; jp: number };
      same_pipeline: { en: number; jp: number };
      log_head_cohen_d: number;
      guidance: string;
    };
    blh_ge16_and_body_lh: {
      body_lh_en_ci: CiBand;
      body_lh_jp_ci: CiBand;
      blh_ge16_en_ci: CiBand;
      blh_ge16_jp_ci: CiBand;
      same_pipeline_blh_ge16: { en: number; jp: number };
      body_lh_cohen_d: number;
      guidance: string;
    };
    btn_radius_px: {
      en_median_ci: CiBand;
      jp_median_ci: CiBand;
      same_pipeline: { en: number; jp: number };
      distribution: Record<string, { en: number; jp: number }>;
      guidance: string;
    };
    n_weights: {
      en_mean: number;
      jp_mean: number;
      en_median: number;
      jp_median: number;
      cohen_d: number;
      guidance: string;
    };
    chromaticity: {
      chromatic_share: { en_mean: number; jp_mean: number; cohen_d: number };
      mean_chroma: { en_mean: number; jp_mean: number; cohen_d: number };
      guidance: string;
    };
    font_delivery: {
      webfont: { en_ci: CiBand; jp_ci: CiBand; same_pipeline: { en: number; jp: number } };
      custom_font: { en_ci: CiBand; jp_ci: CiBand; same_pipeline: { en: number; jp: number } };
      guidance: string;
    };
  };
  tier2_corpus_tendencies: Record<
    string,
    {
      en_ci?: CiBand;
      jp_ci?: CiBand;
      same_pipeline?: { en: number; jp: number };
      en_share?: number;
      jp_share?: number;
      pipeline_sensitivity_caveat: string;
    }
  >;
  sector_medians: Record<string, SectorMedian>;
  visual_clusters: VisualCluster[];
  brand_pairs: BrandPair[];
  methodological_caveats: string[];
}

export interface PlaybookData {
  id: string;
  title: string;
  title_ja: string;
  industries: string[];
  archetypes: string[];
  empirical_sector: string;
  primary_benchmarks: string[];
  summary_en: string;
  summary_ja: string;
  prompt_en: string;
  prompt_ja: string;
  body: string;
}

export interface JaLocaleDict {
  status: Record<string, string>;
  provenance: Record<string, string>;
  industry: Record<string, string>;
  ui_archetypes: Record<string, string>;
  layers_covered: Record<string, string>;
  scripts: Record<string, string>;
  a11y_bar: Record<string, string>;
  sectors: Record<string, string>;
  cluster_roles: Record<string, string>;
  ai_readiness: Record<string, string>;
  guardrail_category: Record<string, string>;
  guardrail_severity: Record<string, string>;
  guardrail_surface_scope: Record<string, string>;
  guardrail_check_type: Record<string, string>;
  guardrail_automation_tool: Record<string, string>;
  guardrail_source_type: Record<string, string>;
  ui: Record<string, string>;
}

/** Enum dictionaries in `locales/ja.json` used only by /try. */
export interface JaLocaleTryLabels {
  token_class: Record<string, string>;
  evidence_source: Record<string, string>;
}

export interface BenchmarkDetail {
  entry: BenchmarkEntry;
  bodyEn: string;
  bodyJa: string | null;
}
