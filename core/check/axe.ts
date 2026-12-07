import type { Finding, GuardrailRef } from "./rules/index.js";

/** The slice of an axe-core violation this tool reads. */
export interface AxeViolationLike {
  id: string;
  impact?: string | null;
  help: string;
  helpUrl?: string;
  nodes: Array<{ target: unknown[] }>;
}

export const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

/** Fallback card for axe rules without a closer guardrail. */
export const DEFAULT_AXE_GUARDRAIL = "semantic-landmarks-and-native-html-first";

/** axe rule id -> existing guardrail id. */
export const AXE_GUARDRAIL: Record<string, string> = {
  "color-contrast": "enforce-wcag-contrast-floors",
  "color-contrast-enhanced": "enforce-wcag-contrast-floors",
  "link-in-text-block": "never-convey-state-by-color-alone",
  "target-size": "minimum-interactive-target-size",
  label: "explicit-persistent-form-labels",
  "label-title-only": "explicit-persistent-form-labels",
  "select-name": "explicit-persistent-form-labels",
  "focus-order-semantics": "visible-unobstructed-focus-and-keyboard-access",
  tabindex: "visible-unobstructed-focus-and-keyboard-access",
  "scrollable-region-focusable": "visible-unobstructed-focus-and-keyboard-access",
};

const MAX_NODES_PER_VIOLATION = 5;

/** One Finding per affected node (capped), severity inherited from the mapped guardrail. */
export function axeFindings(violations: AxeViolationLike[], lang: string, guardrails: GuardrailRef[]): Finding[] {
  const severity = new Map(guardrails.map((g) => [g.id, g.severity]));
  return violations.flatMap((v) => {
    const guardrailId = AXE_GUARDRAIL[v.id] ?? DEFAULT_AXE_GUARDRAIL;
    const sev = severity.get(guardrailId);
    if (!sev) throw new Error(`axe rule ${v.id} maps to unknown guardrail ${guardrailId}`);
    return v.nodes.slice(0, MAX_NODES_PER_VIOLATION).map((n) => ({
      ruleId: `axe:${v.id}`,
      guardrailId,
      severity: sev,
      selector: n.target.map(String).join(" "),
      lang,
      message: v.help,
      observed: v.impact ?? "unknown",
      expected: v.helpUrl ?? "axe-core rule passes",
    }));
  });
}
