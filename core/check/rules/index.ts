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

/** A rule over an EN and a JA snapshot of the same page. */
export interface PairRule {
  id: string;
  guardrailId: string;
  description: string;
  run(en: StyleSnapshot, ja: StyleSnapshot, ctx: RuleContext): RawFinding[];
}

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

export interface RunOptions {
  guardrails: GuardrailRef[];
  thresholds: Thresholds;
  rules: Rule[];
}

export interface PairRunOptions {
  guardrails: GuardrailRef[];
  thresholds: Thresholds;
  rules: PairRule[];
}

/** Rules whose guardrail is missing from the index; empty when the map is sound. */
export function unmappedRules(rules: Array<Rule | PairRule>, guardrails: GuardrailRef[]): Array<Rule | PairRule> {
  const ids = new Set(guardrails.map((g) => g.id));
  return rules.filter((r) => !ids.has(r.guardrailId));
}

function toFindings(rule: Rule | PairRule, raw: RawFinding[], guardrails: GuardrailRef[]): Finding[] {
  const g = guardrails.find((x) => x.id === rule.guardrailId);
  if (!g) throw new Error(`Rules map to unknown guardrails: ${rule.id} -> ${rule.guardrailId}`);
  return raw.map(({ element, ...rest }) => ({
    ruleId: rule.id,
    guardrailId: rule.guardrailId,
    severity: g.severity,
    selector: element.selector,
    lang: element.lang,
    ...rest,
  }));
}

export function runRules(snapshot: StyleSnapshot, options: RunOptions): Finding[] {
  const missing = unmappedRules(options.rules, options.guardrails);
  if (missing.length) {
    throw new Error(`Rules map to unknown guardrails: ${missing.map((r) => `${r.id} -> ${r.guardrailId}`).join(", ")}`);
  }
  const ctx: RuleContext = { thresholds: options.thresholds };
  return options.rules.flatMap((rule) => toFindings(rule, rule.run(snapshot, ctx), options.guardrails));
}

export function runPairRules(en: StyleSnapshot, ja: StyleSnapshot, options: PairRunOptions): Finding[] {
  const ctx: RuleContext = { thresholds: options.thresholds };
  return options.rules.flatMap((rule) => toFindings(rule, rule.run(en, ja, ctx), options.guardrails));
}

/** Pair EN and JA elements: `data-testid` first, then role + selector path. */
export function pairElements(en: StyleSnapshot, ja: StyleSnapshot): Array<[TextElementSnapshot, TextElementSnapshot]> {
  const keyOf = (e: TextElementSnapshot) => (e.testId ? `t:${e.testId}` : `r:${e.role}|${e.selector}`);
  const index = new Map<string, TextElementSnapshot>();
  for (const e of en.elements) if (!index.has(keyOf(e))) index.set(keyOf(e), e);
  const pairs: Array<[TextElementSnapshot, TextElementSnapshot]> = [];
  for (const j of ja.elements) {
    const e = index.get(keyOf(j));
    if (e) pairs.push([e, j]);
  }
  return pairs;
}
