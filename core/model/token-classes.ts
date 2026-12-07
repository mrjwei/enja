import scriptDependence from "../../locales/script-dependence.json" with { type: "json" };

export type TokenClass = "script-dependent" | "invariant" | "review";

export interface ScriptDependenceRule {
  pattern: string;
  class: TokenClass;
  note?: string;
}

export interface ScriptDependenceData {
  default_class: TokenClass;
  rules: ScriptDependenceRule[];
}

interface CompiledRule {
  segments: RegExp[];
  wildcards: number;
  cls: TokenClass;
}

function segmentToRegExp(segment: string): RegExp {
  const escaped = segment.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`);
}

function compile(rules: ScriptDependenceRule[]): CompiledRule[] {
  return rules.map((rule) => {
    const parts = rule.pattern.split(".");
    return {
      segments: parts.map(segmentToRegExp),
      wildcards: parts.filter((p) => p.includes("*")).length,
      cls: rule.class,
    };
  });
}

/** Build a classifier from rule data. Pure: no fs access, so core stays isomorphic. */
export function createTokenClassifier(data: ScriptDependenceData): (path: string) => TokenClass {
  const compiled = compile(data.rules);
  return (path: string): TokenClass => {
    const parts = path.split(".");
    let best: CompiledRule | undefined;
    for (const rule of compiled) {
      if (rule.segments.length > parts.length) continue;
      if (!rule.segments.every((re, i) => re.test(parts[i]))) continue;
      if (
        !best ||
        rule.segments.length > best.segments.length ||
        (rule.segments.length === best.segments.length && rule.wildcards < best.wildcards)
      ) {
        best = rule;
      }
    }
    return best ? best.cls : data.default_class;
  };
}

/**
 * Classify a dotted token path (e.g. "font.lineHeight.ja.heading") as
 * script-dependent, invariant or review, using the longest matching path-prefix
 * rule from locales/script-dependence.json. Unknown paths default to invariant.
 */
export const classifyTokenPath = createTokenClassifier(scriptDependence as ScriptDependenceData);
