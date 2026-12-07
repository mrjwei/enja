import { classifyTokenPath } from "../../model/token-classes.js";
import type { PaintSnapshot } from "../snapshot.js";
import { pairElements, type PairRule, type RawFinding } from "./index.js";

/** Computed property -> the token path whose script-dependence class governs it. */
const PAINT_TOKEN_PATH: Record<string, string> = {
  color: "color.text.default",
  backgroundColor: "color.surface.default",
  borderRadiusPx: "radius.control",
  paddingPx: "space.padding",
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Matched components must share non-type values unless the property is script-dependent. */
export const localeParityDrift: PairRule = {
  id: "locale-parity-drift",
  guardrailId: "token-only-color-declarations",
  description: "Colour, radius and padding of matched components must not differ between EN and JA.",
  run: (en, ja) => {
    const out: RawFinding[] = [];
    for (const [e, j] of pairElements(en, ja)) {
      if (!e.paint || !j.paint) continue;
      for (const prop of Object.keys(PAINT_TOKEN_PATH) as Array<keyof PaintSnapshot>) {
        if (same(e.paint[prop], j.paint[prop])) continue;
        if (classifyTokenPath(PAINT_TOKEN_PATH[prop]) !== "invariant") continue;
        out.push({
          element: j,
          message: `${prop} differs between locales for a property that must stay invariant.`,
          observed: JSON.stringify(j.paint[prop]),
          expected: JSON.stringify(e.paint[prop]),
        });
      }
    }
    return out;
  },
};

/** Text that fits in one locale but is clipped in the other. */
export const textExpansionOverflow: PairRule = {
  id: "text-expansion-overflow",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "An element must not overflow its box in only one locale.",
  run: (en, ja) => {
    const overflows = (s: { scrollWidth: number; clientWidth: number }) => s.scrollWidth > s.clientWidth;
    const out: RawFinding[] = [];
    for (const [e, j] of pairElements(en, ja)) {
      if (overflows(e) === overflows(j)) continue;
      const jaOverflows = overflows(j);
      out.push({
        element: jaOverflows ? j : e,
        message: `Content overflows its box in ${jaOverflows ? "JA" : "EN"} only.`,
        observed: jaOverflows ? `${j.scrollWidth}>${j.clientWidth}` : `${e.scrollWidth}>${e.clientWidth}`,
        expected: "no horizontal overflow in either locale",
      });
    }
    return out;
  },
};
