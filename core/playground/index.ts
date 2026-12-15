/**
 * Browser-safe entry for the gallery playground: pasted or uploaded tokens in, the same layer files
 * as `enja layer` out. Pure: no Node built-ins, no file or network access; the caller passes the data.
 */
import { importCssVars } from "../importers/css-vars.js";
import { importDesignMd } from "../importers/design-md.js";
import { importDtcg, importFigmaModes } from "../importers/dtcg.js";
import { importTailwindV4 } from "../importers/tailwind-v4.js";
import { resolveManifestBrand } from "../layer/brand.js";
import { emitCssLang } from "../emitters/css-lang.js";
import { buildDtcgTokens } from "../layer/tokens.js";
import { generateLayer, type EmittedFile } from "../layer/emitters.js";
import { resolveProjectGuardrails } from "../layer/guardrails.js";
import { buildLayerOverrides, specimenBridgeCss } from "../layer/project-tokens.js";
import { resolveManifestReferences, type ManifestData } from "../layer/manifest-refs.js";
import type { EnJaPriors, GuardrailsIndex, ProjectManifest, RegistryData } from "../layer/types.js";
import type { LayerOverride } from "../model/locale-layer.js";
import type { ImportWarning, TokenSet } from "../model/token-set.js";
import { detectTokenFormat, TOKEN_FORMATS, type TokenFormat } from "./detect.js";

export { buildLayerZip, crc32, createZip, LAYER_ZIP_FILES, MANIFEST_FILENAME, type ZipEntry } from "./zip.js";
export { detectTokenFormat, TOKEN_FORMATS, type TokenFormat } from "./detect.js";

export interface PlaygroundInput {
  /** File name, when uploaded. Used for format detection and, for DTCG files, as the mode name. */
  filename?: string;
  text: string;
}

export interface PlaygroundOptions {
  inputs: PlaygroundInput[];
  /** Skip detection and use this format for every input. */
  format?: TokenFormat;
  surface_scope: ProjectManifest["surface_scope"];
  empirical_sector: ProjectManifest["empirical_sector"];
  locale_mode: ProjectManifest["locale_mode"];
}

/** The bundled data the caller supplies: the registry slice, `guardrails.json` and the priors. */
export type PlaygroundData = ManifestData;

export interface PlaygroundResult {
  tokenSet: TokenSet;
  warnings: ImportWarning[];
  overrides: LayerOverride[];
  files: EmittedFile[];
  /** `:root` declarations that bind the /try specimen to the project's own variable names; empty for the starter set. */
  specimenCss: string;
  /** Full `tokens.css` including the project's base values, for the specimen; the downloaded file omits them. */
  previewCss: string;
  /** The guardrail categories this run required, so a downloaded manifest regenerates the same files. */
  categories: string[];
}

const stem = (filename: string | undefined, fallback: string): string => {
  const base = (filename ?? "").split(/[\\/]/).pop() ?? "";
  const name = base.replace(/\.[^.]*$/, "");
  return name || fallback;
};

function importInputs(inputs: PlaygroundInput[], format: TokenFormat | undefined): TokenSet {
  if (inputs.length === 0) throw new Error("runPlayground needs at least one input.");
  const formats = inputs.map((i) => format ?? detectTokenFormat(i.text, i.filename));
  const unknown = inputs.findIndex((_, i) => !formats[i]);
  if (unknown !== -1) {
    throw new Error(
      `Could not detect the token format of ${inputs[unknown].filename ?? `input ${unknown + 1}`}; choose one of: ${TOKEN_FORMATS.join(", ")}.`,
    );
  }
  if (inputs.length > 1) {
    // Several files only make sense as a Figma per-mode export, same as a directory for `enja layer`.
    if (!formats.every((f) => f === "dtcg")) {
      throw new Error("Multiple inputs are only supported for DTCG JSON files (one file per mode).");
    }
    const modes = inputs.map((i, idx) => ({ mode: stem(i.filename, `mode-${idx + 1}`), doc: JSON.parse(i.text) as unknown }));
    const seen = new Set<string>();
    for (const { mode } of modes) {
      const key = mode.toLowerCase();
      if (seen.has(key)) {
        throw new Error(
          `Two files would be stored under the same name (${mode}.json). Each Figma mode file needs a distinct name.`,
        );
      }
      seen.add(key);
    }
    // Order by the file name the CLI will see (`<mode>.json`, plain code-unit order) so the base mode matches `enja layer`.
    const file = (m: { mode: string }) => `${m.mode}.json`;
    const files = modes.sort((a, b) => (file(a) < file(b) ? -1 : file(a) > file(b) ? 1 : 0));
    return importFigmaModes(files);
  }
  const { text } = inputs[0];
  switch (formats[0]) {
    case "dtcg":
      return importDtcg(JSON.parse(text));
    case "tailwind-v4":
      return importTailwindV4(text);
    case "css-vars":
      return importCssVars(text);
    default:
      return importDesignMd(text);
  }
}

/** Import tokens, resolve the brand, and emit the default layer files (what `enja layer` writes). */
export function runPlayground(options: PlaygroundOptions, data: PlaygroundData): PlaygroundResult {
  const tokenSet = importInputs(options.inputs, options.format);

  const categories = [...new Set(data.guardrailsIndex.guardrails.map((g) => g.category))].sort();
  const rawManifest: ProjectManifest = {
      project_name: "Playground",
      locale_mode: options.locale_mode,
      surface_scope: options.surface_scope,
      empirical_sector: options.empirical_sector,
      required_guardrail_categories: categories,
    };
  const { manifest, benchmarks, guardrailsIndex, priors } = resolveManifestReferences(rawManifest, data);

  const resolved = resolveProjectGuardrails(manifest, guardrailsIndex.guardrails);
  const brand = resolveManifestBrand(manifest, tokenSet);
  const files = generateLayer({ manifest, benchmarks, resolved, priors, brand });

  const overrides = buildLayerOverrides(manifest, priors, brand);
  const specimenCss = specimenBridgeCss(brand, priors, manifest);

  const previewCss = emitCssLang(buildDtcgTokens(manifest, priors, brand));

  return { tokenSet, warnings: brand.warnings, overrides, files, categories, specimenCss, previewCss };
}

export type { EnJaPriors, GuardrailsIndex, RegistryData };
