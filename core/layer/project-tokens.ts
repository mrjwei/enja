import type { ResolvedBrand } from "../brand/resolve-brand.js";
import { calibrateEnToJa } from "../calibrate/en-to-ja.js";
import { calibrateProjectTokens, type ProjectCalibration } from "../calibrate/project.js";
import { MODES_KEY, SOURCE_KEY, cssName } from "../emitters/css-vars-common.js";
import type { LayerOverride } from "../model/locale-layer.js";
import type { Token, TokenJson, TokenSet } from "../model/token-set.js";
import { assertNoForbiddenKeys } from "./forbidden-keys.js";
import type { EnJaPriors, ProjectManifest } from "./types.js";

type Json = Record<string, any>;

const FONT_FALLBACK_PATH = "font.family.sans";

/** The tokens the layer is built from: the imported set, plus only what the brand inputs add to it. */
interface ProjectLayer {
  tokens: Token[];
  calibration: ProjectCalibration;
  ja_values: Map<string, TokenJson>;
  overrides: LayerOverride[];
}

const hexOf = (t: Token): string | undefined =>
  t.value && typeof t.value === "object" && !Array.isArray(t.value) ? ((t.value as { hex?: string }).hex ?? undefined) : undefined;

const colorToken = (path: string, hex: string, description: string): Token => {
  const h = hex.replace(/^#/, "").toLowerCase();
  const c = (i: number) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 1000) / 1000;
  return { path, type: "color", value: { colorSpace: "srgb", components: [c(0), c(2), c(4)], hex: `#${h}` }, description };
};

function planProjectLayer(manifest: ProjectManifest, priors: EnJaPriors, brand: ResolvedBrand): ProjectLayer {
  const set = brand.token_set as TokenSet;
  const calibration = calibrateProjectTokens(set, manifest, priors);
  const byPath = new Map<string, Token>(set.tokens.map((t) => [t.path, t]));
  const tokens: Token[] = [];
  const add = (t: Token) => {
    if (byPath.has(t.path)) return;
    byPath.set(t.path, t);
    tokens.push(t);
  };
  for (const t of calibration.added) add(t);

  // Colours the manifest names explicitly are kept next to the project's tokens, never in place of them.
  const hexes = new Set(set.tokens.map(hexOf).filter(Boolean));
  const explicit: Array<[string, string | undefined, boolean]> = [
    ["primary", brand.primary_hex, brand.role_sources.primary === "brand.colors.primary"],
    ["hover", brand.hover_hex, brand.role_sources["primary-hover"] === "brand.colors.hover"],
  ];
  for (const [name, hex, isExplicit] of explicit) {
    if (hex && isExplicit && !hexes.has(hex)) add(colorToken(`color.brand.${name}`, hex, "Colour named in the manifest."));
  }
  for (const [name, hex] of Object.entries(brand.extra_colors)) {
    if (!hexes.has(hex)) add(colorToken(`color.brand.${name}`, hex, "Colour named in the manifest."));
  }

  // Fonts: the Latin token is the project's own; the Japanese stack is the `ja` mode of that same token.
  const ja_values = new Map(calibration.ja_values);
  const overrides = [...calibration.overrides];
  const fontPath = brand.latin_font_path ?? FONT_FALLBACK_PATH;
  if (!byPath.has(fontPath)) {
    add({ path: fontPath, type: "fontFamily", value: [...brand.latin_stack], description: "Base UI family from the manifest or the default stack." });
  }
  const fontBase = (byPath.get(fontPath) as Token).value;
  if (JSON.stringify(fontBase) !== JSON.stringify(brand.ja_stack)) {
    ja_values.set(fontPath, [...brand.ja_stack]);
    if (brand.ja_fallback_override) overrides.push({ ...brand.ja_fallback_override, path: fontPath, base_value: fontBase as string[] });
  }
  return { tokens: [...set.tokens, ...tokens], calibration, ja_values, overrides };
}

/** The overrides the layer proposes, applied and `review` class, for display and for `layer_overrides`. */
export function buildLayerOverrides(manifest: ProjectManifest, priors: EnJaPriors, brand: ResolvedBrand): LayerOverride[] {
  if (brand.token_set && brand.token_set.tokens.length > 0) return planProjectLayer(manifest, priors, brand).overrides;
  return [...calibrateEnToJa(manifest, priors).overrides, ...(brand.ja_fallback_override ? [brand.ja_fallback_override] : [])];
}

function toDtcgToken(t: Token, paths: Set<string>, ja: TokenJson | undefined, note: string | undefined): Json | undefined {
  if (t.value === undefined || t.value === null) return undefined;
  // A value that is still a `{reference}` could not be resolved on import; it is not a usable token.
  if (typeof t.value === "string" && /^\{[^}]+\}$/.test(t.value)) return undefined;
  const alias = t.alias_of && paths.has(t.alias_of) ? `{${t.alias_of}}` : undefined;
  const ext: Json = { ...(t.extensions ?? {}) };
  if (t.origin) ext[SOURCE_KEY] = { name: t.origin };
  if (ja !== undefined) ext[MODES_KEY] = note ? { ja, ja_description: note } : { ja };
  return {
    ...(t.type ? { $type: t.type } : {}),
    $value: alias ?? t.value,
    ...(t.description ? { $description: t.description } : {}),
    ...(Object.keys(ext).length ? { $extensions: ext } : {}),
  };
}

/** Insert a token into a DTCG tree; a path that is both a token and a group keeps its token under `$root`. */
function insert(root: Json, path: string, token: Json): void {
  const segs = path.split(".");
  let node = root;
  for (const seg of segs.slice(0, -1)) {
    const next = node[seg];
    if (next && "$value" in next) node[seg] = { $root: next };
    else if (!next) node[seg] = {};
    node = node[seg];
  }
  const last = segs[segs.length - 1];
  const existing = node[last];
  if (existing && !("$value" in existing)) existing.$root = token;
  else node[last] = token;
}

/**
 * DTCG tokens for a project with a token source. The base is the imported set exactly as read (aliases kept,
 * original custom property names recorded); the `ja` mode is added only on the paths calibration changes.
 */
export function buildProjectDtcgTokens(manifest: ProjectManifest, priors: EnJaPriors, brand: ResolvedBrand): Record<string, unknown> {
  const plan = planProjectLayer(manifest, priors, brand);
  const paths = new Set(plan.tokens.map((t) => t.path));
  const evidence = new Map(plan.overrides.map((o) => [o.path, o.evidence]));
  const reported = plan.overrides.filter((o) => o.class === "review" || o.evidence.key === brand.ja_fallback_override?.evidence.key);
  const tree: Json = {};
  for (const t of [...plan.tokens].sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))) {
    const ev = evidence.get(t.path);
    const note = ev ? `Japanese value from ${ev.source}: ${ev.key}.` : undefined;
    const tok = toDtcgToken(t, paths, plan.ja_values.get(t.path), note);
    if (tok) insert(tree, t.path, tok);
  }
  const out: Json = {
    $description: "Design tokens imported from the project, with a Japanese (ja) mode on script-dependent paths only.",
    $extensions: {
      "dev.enja": {
        spec: "W3C DTCG 2025.10",
        spec_url: "https://www.designtokens.org/tr/2025.10/",
        project_name: manifest.project_name,
        locale_mode: manifest.locale_mode,
        surface_scope: manifest.surface_scope,
        empirical_sector: manifest.empirical_sector,
        priors_scope: priors.meta.scope,
        pinned_benchmarks: manifest.pinned_benchmarks ?? [],
        brand: { palette: "supplied", source_format: brand.token_set?.source_format },
        ...(reported.length ? { layer_overrides: reported } : {}),
      },
    },
    ...tree,
  };
  assertNoForbiddenKeys(out, "tokens.dtcg.json");
  return out;
}

/**
 * Declarations that point the /try specimen's own variable names at the project's tokens, so its preview
 * reads the project's values (and their `:lang(ja)` overrides) rather than the starter names.
 */
export function specimenBridgeCss(brand: ResolvedBrand, priors: EnJaPriors, manifest: ProjectManifest): string {
  if (!brand.token_set || brand.token_set.tokens.length === 0) return "";
  const plan = planProjectLayer(manifest, priors, brand);
  const r = plan.calibration.roles;
  const byPath = new Map(plan.tokens.map((t) => [t.path, t]));
  const name = (p: string | undefined): string | undefined => {
    const t = p ? byPath.get(p) : undefined;
    return t ? (t.origin?.startsWith("--") ? t.origin.slice(2) : cssName(t.path)) : undefined;
  };
  const decl: string[] = [];
  const bind = (to: string, from: string | undefined) => {
    const n = name(from);
    if (n && n !== to) decl.push(`  --${to}: var(--${n});`); // the same name already binds, and a self-reference would be a cycle
  };
  bind("font-family-sans", brand.latin_font_path ?? FONT_FALLBACK_PATH);
  bind("font-line-height-body", r.body_line_height);
  bind("font-line-height-heading", r.heading_line_height);
  bind("font-size-heading", r.heading_size);
  bind("font-size-body", r.body_size);
  bind("font-letter-spacing-heading", r.heading_tracking);
  if (brand.primary_hex) decl.push(`  --color-semantic-accent-primary: ${brand.primary_hex};`);
  return decl.length ? `\n:root {\n${decl.join("\n")}\n}\n` : "";
}
