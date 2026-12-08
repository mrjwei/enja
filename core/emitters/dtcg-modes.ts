import { LEGACY_MODES_KEY, MODES_KEY, jaModes } from "./css-vars-common.js";

type Json = Record<string, any>;

/** Deep-copy a DTCG tree, either keeping base values or promoting each token's ja mode to its $value. */
function project(node: Json, mode: "base" | "ja"): Json {
  const out: Json = {};
  for (const [key, child] of Object.entries(node)) {
    if (!child || typeof child !== "object" || Array.isArray(child)) {
      out[key] = child;
      continue;
    }
    if (key === "$extensions" || key === "$value") {
      out[key] = child;
      continue;
    }
    if ("$value" in child) {
      const { $extensions, ...token } = child as Json;
      const modes = jaModes($extensions);
      const value = mode === "ja" && modes?.ja !== undefined ? modes.ja : token.$value;
      const rest: Json = { ...$extensions };
      delete rest[MODES_KEY];
      delete rest[LEGACY_MODES_KEY];
      out[key] = {
        ...token,
        $value: value,
        ...(Object.keys(rest).length ? { $extensions: rest } : {}),
      };
    } else {
      out[key] = project(child, mode);
    }
  }
  return out;
}

/**
 * Split a DTCG token object into two files with identical paths: `base` (EN/default) and `ja`.
 * Importing both into Figma as modes of one collection keeps paths aligned.
 */
export function emitDtcgModes(tokens: Json): { base: Json; ja: Json } {
  const { $extensions, ...rest } = tokens;
  const withRoot = (mode: "base" | "ja"): Json => ({
    ...project(rest, mode),
    ...($extensions ? { $extensions } : {}),
  });
  return { base: withRoot("base"), ja: withRoot("ja") };
}
