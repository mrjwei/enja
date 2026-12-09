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
  /** Set when an unexpired manifest exception covers this finding; waived findings do not count toward the summary. */
  waived?: { owner: string; expires?: string; reason: string };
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

const KANA_KANJI = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff66-\uff9f]/;

/**
 * True for elements whose language is Japanese AND whose own text holds kana or kanji.
 * Script-dependent rules (font stack, line-break, leading, tracking, palt, measure) use this so
 * Latin-only labels inside a `lang="ja"` page are not held to Japanese typography.
 */
export const isJaScript = (el: TextElementSnapshot): boolean => isJa(el) && (el.hasKanaKanji ?? KANA_KANJI.test(el.text));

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

const STATE_KEYS = ["ariaCurrent", "ariaPressed", "ariaSelected", "hreflang"] as const;

/**
 * True when a pair differs by a legitimate state (`aria-current`, `aria-pressed`, `aria-selected`,
 * `hreflang`) or either side sits in a `data-enja-ignore` subtree. Paired rules skip such pairs.
 */
export function isStateDifference(en: TextElementSnapshot, ja: TextElementSnapshot): boolean {
  if (en.state?.ignore || ja.state?.ignore) return true;
  return STATE_KEYS.some((k) => en.state?.[k] !== ja.state?.[k]);
}

/** Pairing key: own `data-testid`, else role + the last PAIR_PATH_SEGMENTS segments of the selector path. */
const PAIR_PATH_SEGMENTS = 4;
const pairKey = (e: TextElementSnapshot): string =>
  e.testId ? `t:${e.testId}` : `r:${e.role}|${e.selector.split(" > ").slice(-PAIR_PATH_SEGMENTS).join(" > ")}`;

/**
 * Pair EN and JA elements by key (own `data-testid`, else role + the tail of the selector path, so an
 * extra wrapper in one template does not break pairing). Elements sharing a key pair by document
 * order: 1st EN with 1st JA, and so on. Pairs that differ by a legitimate state are dropped.
 */
export function pairElements(en: StyleSnapshot, ja: StyleSnapshot): Array<[TextElementSnapshot, TextElementSnapshot]> {
  const keyOf = pairKey;
  const index = new Map<string, TextElementSnapshot[]>();
  for (const e of en.elements) {
    const list = index.get(keyOf(e));
    if (list) list.push(e);
    else index.set(keyOf(e), [e]);
  }
  const used = new Map<string, number>();
  const pairs: Array<[TextElementSnapshot, TextElementSnapshot]> = [];
  for (const j of ja.elements) {
    const k = keyOf(j);
    const n = used.get(k) ?? 0;
    const e = index.get(k)?.[n];
    if (e) {
      used.set(k, n + 1);
      if (!isStateDifference(e, j)) pairs.push([e, j]);
    }
  }
  return pairs;
}
