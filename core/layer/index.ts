import { resolveBrand, type ResolvedBrand } from "../brand/resolve-brand.js";
import { JA_FONT_STACK, LATIN_FONT_STACK } from "../calibrate/en-to-ja.js";
import type { TokenSet } from "../model/token-set.js";
import type { ProjectManifest } from "./types.js";

export * from "./types.js";
export * from "./guardrails.js";
export * from "./tokens.js";
export * from "./emitters.js";
export * from "./manifest.js";
export { assertNoForbiddenKeys } from "./forbidden-keys.js";
export { BASE_CONTROL_RADIUS_PX, buildDesignMd, round3 } from "../emitters/design-md-legacy.js";

/** Resolve manifest brand inputs (an already-imported token set + explicit colors/fonts) into exporter-ready values. */
export function resolveManifestBrand(manifest: ProjectManifest, tokens?: TokenSet): ResolvedBrand {
  return resolveBrand(manifest.brand, tokens, {
    locale_mode: manifest.locale_mode,
    latin_default: LATIN_FONT_STACK,
    ja_default: JA_FONT_STACK,
  });
}
