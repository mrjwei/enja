import type { StyleSnapshot, TextElementSnapshot } from "../snapshot.js";
import type { Thresholds } from "../thresholds.js";

export type Severity = "must" | "should" | "may";

/** Minimal slice of a guardrails.json entry the engine needs. */
export interface GuardrailRef {
  id: string;
  severity: Severity;
}

export interface Finding {
  ruleId: string;
  guardrailId: string;
  /** Inherited from the mapped guardrail card, never set by a rule. */
  severity: Severity;
  selector: string;
  lang: string;
  message: string;
  observed?: string | number;
  expected?: string | number;
}

/** What a rule reports; the engine adds ruleId, guardrailId and severity. */
export type RawFinding = Pick<Finding, "message" | "observed" | "expected"> & {
  element: TextElementSnapshot;
};

export interface RuleContext {
  thresholds: Thresholds;
}

export interface Rule {
  id: string;
  /** Must exist in guardrails.json. */
  guardrailId: string;
  description: string;
  run(snapshot: StyleSnapshot, ctx: RuleContext): RawFinding[];
}

/** True for elements whose effective language is Japanese. */
export const isJa = (el: TextElementSnapshot): boolean => el.lang.toLowerCase().split("-")[0] === "ja";

/** Rules register themselves here via `registerRule`; P4-3 onward add entries. */
export const RULES: Rule[] = [];

export function registerRule(rule: Rule): Rule {
  if (RULES.some((r) => r.id === rule.id)) throw new Error(`Duplicate rule id: ${rule.id}`);
  RULES.push(rule);
  return rule;
}

export interface RunOptions {
  guardrails: GuardrailRef[];
  thresholds: Thresholds;
  rules?: Rule[];
}

/** Rules whose guardrail is missing from the index; empty when the map is sound. */
export function unmappedRules(rules: Rule[], guardrails: GuardrailRef[]): Rule[] {
  const ids = new Set(guardrails.map((g) => g.id));
  return rules.filter((r) => !ids.has(r.guardrailId));
}

export function runRules(snapshot: StyleSnapshot, options: RunOptions): Finding[] {
  const rules = options.rules ?? RULES;
  const missing = unmappedRules(rules, options.guardrails);
  if (missing.length) {
    throw new Error(`Rules map to unknown guardrails: ${missing.map((r) => `${r.id} -> ${r.guardrailId}`).join(", ")}`);
  }
  const severity = new Map(options.guardrails.map((g) => [g.id, g.severity]));
  const ctx: RuleContext = { thresholds: options.thresholds };
  return rules.flatMap((rule) =>
    rule.run(snapshot, ctx).map(({ element, ...rest }) => ({
      ruleId: rule.id,
      guardrailId: rule.guardrailId,
      severity: severity.get(rule.guardrailId)!,
      selector: element.selector,
      lang: element.lang,
      ...rest,
    })),
  );
}
