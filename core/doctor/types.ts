export type StandardId = "S1" | "S2" | "S3" | "S4" | "S5" | "S6";

export interface StandardResult {
  id: StandardId;
  title: string;
  status: "pass" | "fail" | "skipped";
  /** What was found: evidence for a failure, or a short note for a pass. */
  details: string[];
  /** The named fix; present on every failure. */
  fix?: string;
}

export const STANDARD_TITLES: Record<StandardId, string> = {
  S1: "One machine-readable token source",
  S2: "Brand roles are resolvable",
  S3: "Script-dependent type values read through custom properties",
  S4: "lang is declared on pages and mixed-language fragments",
  S5: "EN and JA URLs map by a declared rule",
  S6: "Locale-dependent stateful elements are marked",
};

export const pass = (id: StandardId, details: string[] = []): StandardResult => ({ id, title: STANDARD_TITLES[id], status: "pass", details });
export const fail = (id: StandardId, details: string[], fix: string): StandardResult => ({ id, title: STANDARD_TITLES[id], status: "fail", details, fix });
export const skipped = (id: StandardId, why: string): StandardResult => ({ id, title: STANDARD_TITLES[id], status: "skipped", details: [why] });
