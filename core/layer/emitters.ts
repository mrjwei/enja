import type { ResolvedBrand } from "../brand/resolve-brand.js";
import { buildDesignMd } from "../emitters/design-md-legacy.js";
import { emitGoogleDesignMd } from "../emitters/design-md-google.js";
import { emitCssLang } from "../emitters/css-lang.js";
import { emitTailwindV4 } from "../emitters/tailwind-v4.js";
import { emitDtcgModes } from "../emitters/dtcg-modes.js";
import { emitFigmaVariables, FIGMA_MD } from "../emitters/figma-variables.js";
import { buildDtcgTokens, buildStarterDtcgTokens } from "./tokens.js";
import type { BenchmarkIndexRecord, EnJaPriors, ProjectManifest, ResolvedGuardrails } from "./types.js";

export interface EmitContext {
  manifest: ProjectManifest;
  benchmarks: BenchmarkIndexRecord[];
  resolved: ResolvedGuardrails;
  priors: EnJaPriors;
  brand: ResolvedBrand;
}

export interface EmittedFile {
  filename: string;
  content: string;
}


/** Emitter registry: one entry per `--format` value. Later P3 emitters register here. */
export const EMITTERS = {
  "design-md-legacy": (c: EmitContext): EmittedFile => ({
    filename: "DESIGN.md",
    content: buildDesignMd(c.manifest, c.benchmarks, c.resolved, c.priors, c.brand),
  }),
  "design-md-google": (c: EmitContext): EmittedFile => ({
    filename: "DESIGN.md",
    content: emitGoogleDesignMd({
      // The Google DESIGN.md front matter reads the starter's semantic groups, so it maps the brand onto them.
      tokens: buildStarterDtcgTokens(c.manifest, c.priors, c.brand),
      projectName: c.manifest.project_name,
      localeMode: c.manifest.locale_mode,
      surfaceScope: c.manifest.surface_scope,
      guardrails: c.resolved.active,
    }),
  }),
  "css-lang": (c: EmitContext): EmittedFile => ({
    filename: "tokens.css",
    content: emitCssLang(buildDtcgTokens(c.manifest, c.priors, c.brand), {
      // With a project token source the layer adds only `:lang(ja)` overrides and what the project lacks.
      base: c.brand.token_set && c.brand.token_set.tokens.length > 0 ? "added-only" : "all",
    }),
  }),
  "tailwind-v4": (c: EmitContext): EmittedFile => ({
    filename: "theme.css",
    content: emitTailwindV4(buildDtcgTokens(c.manifest, c.priors, c.brand)),
  }),
  "dtcg-modes": (c: EmitContext): EmittedFile[] => {
    const { base, ja } = emitDtcgModes(buildDtcgTokens(c.manifest, c.priors, c.brand));
    return [
      { filename: "tokens.base.json", content: JSON.stringify(base, null, 2) + "\n" },
      { filename: "tokens.ja.json", content: JSON.stringify(ja, null, 2) + "\n" },
    ];
  },
  "figma-variables": (c: EmitContext): EmittedFile[] => {
    const { base, ja } = emitFigmaVariables(buildDtcgTokens(c.manifest, c.priors, c.brand));
    return [
      { filename: "figma.base.json", content: JSON.stringify(base, null, 2) + "\n" },
      { filename: "figma.ja.json", content: JSON.stringify(ja, null, 2) + "\n" },
      { filename: "FIGMA.md", content: FIGMA_MD },
    ];
  },
  dtcg: (c: EmitContext): EmittedFile => ({
    filename: "tokens.dtcg.json",
    content: JSON.stringify(buildDtcgTokens(c.manifest, c.priors, c.brand), null, 2) + "\n",
  }),
} as const;

export type EmitFormat = keyof typeof EMITTERS;
export const EMIT_FORMATS = Object.keys(EMITTERS) as EmitFormat[];

export const DEFAULT_EMIT_FORMATS: EmitFormat[] = EMIT_FORMATS.filter((f) => f !== "design-md-google");
/** (design-md-google also writes DESIGN.md, so it is opt-in) */
export function assertEmitFormats(formats: string[]): EmitFormat[] {
  for (const f of formats) {
    if (!(EMIT_FORMATS as string[]).includes(f)) {
      throw new Error(`Unknown --format "${f}". Valid formats: ${EMIT_FORMATS.join(", ")}`);
    }
  }
  return formats as EmitFormat[];
}


/** Pure: run the requested emitters and return the file map (filename -> content). */
export function generateLayer(ctx: EmitContext, formats: string[] = DEFAULT_EMIT_FORMATS): EmittedFile[] {
  const fmts = assertEmitFormats(formats.length ? formats : DEFAULT_EMIT_FORMATS);
  const emitted = [...new Set(fmts)].flatMap((f) => EMITTERS[f](ctx));
  const names = emitted.map((f) => f.filename);
  if (new Set(names).size !== names.length) {
    throw new Error(`--format values ${fmts.join(", ")} write the same file; pick one DESIGN.md format.`);
  }
  return emitted;
}
