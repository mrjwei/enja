import type { TokenClass } from "./token-classes.js";

export type Locale = "en" | "ja";
export type SurfaceScope = "web-app" | "marketing" | "both";
export type EmpiricalSector =
  | "creative"
  | "culture"
  | "finance"
  | "food"
  | "health"
  | "industry"
  | "media"
  | "retail"
  | "tech";

export type EvidenceSource = "priors" | "app-ui-priors" | "guardrail";

export interface DimensionValue {
  value: number;
  unit: "px" | "rem" | "em" | "ch" | "%";
}

export type TokenValue = string | number | boolean | Array<string | number> | DimensionValue;

export interface OverrideEvidence {
  source: EvidenceSource;
  key: string;
  n?: number;
  ci?: [number, number];
}

export interface LayerOverride {
  path: string;
  base_value: TokenValue;
  target_value: TokenValue;
  class: TokenClass;
  evidence: OverrideEvidence;
}

export interface LocaleLayer {
  base_locale: Locale;
  target_locale: Locale;
  surface_scope: SurfaceScope;
  sector: EmpiricalSector;
  overrides: LayerOverride[];
}
