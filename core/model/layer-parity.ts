import type { LocaleLayer } from "./locale-layer.js";
import { classifyTokenPath } from "./token-classes.js";

export interface ParityViolation {
  path: string;
  reason: string;
}

/**
 * Layers may only override script-dependent or review paths. The class is
 * recomputed from the path, so a layer cannot launder an invariant token by
 * declaring a different `class` on the override.
 */
export function findParityViolations(layer: LocaleLayer): ParityViolation[] {
  const violations: ParityViolation[] = [];
  for (const o of layer.overrides) {
    const actual = classifyTokenPath(o.path);
    if (actual === "invariant") {
      violations.push({ path: o.path, reason: "invariant tokens must not differ between locales" });
    } else if (o.class !== actual) {
      violations.push({ path: o.path, reason: `declared class "${o.class}" but path classifies as "${actual}"` });
    }
  }
  return violations;
}
