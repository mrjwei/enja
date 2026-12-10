import type { InheritedProp, StyleSnapshot, TextElementSnapshot } from "../snapshot.js";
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
  /** The rule's own severity when it declares one, else inherited from the mapped guardrail card. */
  severity: Severity;
  selector: string;
  lang: string;
  message: string;
  observed?: string | number;
  expected?: string | number;
  /**
   * Set on grouped findings: how many elements share this cause. `selector` is then the element
   * (or ancestor, or `html`) that sets the value. Absent means one element.
   */
  affected?: number;
  /** Up to three selectors of the affected elements, on grouped findings. */
  samples?: string[];
  /** Set when an unexpired manifest exception covers this finding; waived findings do not count toward the summary. */
  waived?: { owner: string; expires?: string; reason: string };
}

/** What a rule reports; the engine adds ruleId, guardrailId and severity. */
export type RawFinding = Pick<Finding, "message" | "observed" | "expected" | "affected" | "samples"> & {
  element: TextElementSnapshot;
  /** Overrides the element's selector, e.g. the ancestor that sets an inherited value. */
  selector?: string;
};

/** A rule over an EN and a JA snapshot of the same page. */
export interface PairRule {
  id: string;
  severity?: Severity;
  guardrailId: string;
  description: string;
  run(en: StyleSnapshot, ja: StyleSnapshot, ctx: RuleContext): RawFinding[];
}

export interface RuleContext {
  thresholds: Thresholds;
}

export interface Rule {
  id: string;
  /**
   * The inherited property this rule reports on. Findings that share its value origin
   * (the nearest ancestor that sets the value, or the root) and the same message are
   * reported once, with an `affected` count and sample selectors.
   */
  inherits?: InheritedProp;
  /** Severity of this rule's findings; when absent it is inherited from the mapped guardrail card. */
  severity?: Severity;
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

/**
 * Collapses findings of an inherited property to one per cause: elements whose value comes from the same
 * ancestor with the same message and numbers are one finding located at that ancestor, with `affected`
 * and up to three `samples`. Snapshots without `valueOrigin` keep one finding per element.
 */
export function groupByCause(rule: Pick<Rule, "inherits">, raw: RawFinding[]): RawFinding[] {
  const prop = rule.inherits;
  if (!prop) return raw;
  const groups = new Map<string, { first: RawFinding; selector: string; members: string[] }>();
  for (const r of raw) {
    const at = r.element.valueOrigin?.[prop] ?? r.element.selector;
    const key = JSON.stringify([at, r.message, r.observed, r.expected]);
    const g = groups.get(key);
    if (g) g.members.push(r.element.selector);
    else groups.set(key, { first: r, selector: at, members: [r.element.selector] });
  }
  return [...groups.values()].map(({ first, selector, members }) => ({
    element: first.element,
    message: first.message,
    observed: first.observed,
    expected: first.expected,
    selector,
    affected: members.length,
    samples: members.slice(0, 3),
  }));
}

function toFindings(rule: Rule | PairRule, raw: RawFinding[], guardrails: GuardrailRef[]): Finding[] {
  const g = guardrails.find((x) => x.id === rule.guardrailId);
  if (!g) throw new Error(`Rules map to unknown guardrails: ${rule.id} -> ${rule.guardrailId}`);
  return ("inherits" in rule ? groupByCause(rule, raw) : raw).map(({ element, selector, ...rest }) => ({
    ruleId: rule.id,
    guardrailId: rule.guardrailId,
    severity: rule.severity ?? g.severity,
    selector: selector ?? element.selector,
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

/** Pairing keys: own `data-testid`, else role + the full selector path, else role + its last PAIR_PATH_SEGMENTS segments. */
const PAIR_PATH_SEGMENTS = 4;
const exactKey = (e: TextElementSnapshot): string => (e.testId ? `t:${e.testId}` : `r:${e.role}|${e.selector}`);
const tailKey = (e: TextElementSnapshot): string =>
  e.testId ? `t:${e.testId}` : `r:${e.role}|${e.selector.split(" > ").slice(-PAIR_PATH_SEGMENTS).join(" > ")}`;

/** Pairs `en` and `ja` elements that share `keyOf`, by document order; returns the pairs and the unpaired elements. */
function pairBy(
  en: TextElementSnapshot[],
  ja: TextElementSnapshot[],
  keyOf: (e: TextElementSnapshot) => string,
): { pairs: Array<[TextElementSnapshot, TextElementSnapshot]>; restEn: TextElementSnapshot[]; restJa: TextElementSnapshot[] } {
  const index = new Map<string, TextElementSnapshot[]>();
  for (const e of en) {
    const list = index.get(keyOf(e));
    if (list) list.push(e);
    else index.set(keyOf(e), [e]);
  }
  const used = new Map<string, number>();
  const pairedEn = new Set<TextElementSnapshot>();
  const pairs: Array<[TextElementSnapshot, TextElementSnapshot]> = [];
  const restJa: TextElementSnapshot[] = [];
  for (const j of ja) {
    const k = keyOf(j);
    const n = used.get(k) ?? 0;
    const e = index.get(k)?.[n];
    if (e) {
      used.set(k, n + 1);
      pairedEn.add(e);
      pairs.push([e, j]);
    } else restJa.push(j);
  }
  return { pairs, restEn: en.filter((e) => !pairedEn.has(e)), restJa };
}

/**
 * Pair EN and JA elements: first by own `data-testid` or role + full selector path, then the leftovers by
 * role + the tail of the path, so an extra wrapper in one template does not break pairing while elements
 * whose full paths match are never re-paired across regions. Elements sharing a key pair by document
 * order: 1st EN with 1st JA, and so on. Pairs that differ by a legitimate state are dropped.
 */
export function pairElements(en: StyleSnapshot, ja: StyleSnapshot): Array<[TextElementSnapshot, TextElementSnapshot]> {
  const exact = pairBy(en.elements, ja.elements, exactKey);
  const tail = pairBy(exact.restEn, exact.restJa, tailKey);
  const order = new Map(ja.elements.map((j, i) => [j, i]));
  return [...exact.pairs, ...tail.pairs]
    .sort((a, b) => order.get(a[1])! - order.get(b[1])!)
    .filter(([e, j]) => !isStateDifference(e, j));
}
