import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import type { ImportWarning, TokenSet } from "../core/model/token-set.js";
import {
  DEFAULT_EMIT_FORMATS,
  EMIT_FORMATS,
  buildBindingReport,
  buildLayerOverrides,
  formatBindingReport,
  generateLayer,
  resolveManifestBrand as resolveBrandFromTokens,
  resolveProjectGuardrails,
  validateManifest,
  type BenchmarkIndexRecord,
  type EnJaPriors,
  type GuardrailsIndex,
  type ManifestBrand,
  type ProjectManifest,
  type RegistryData,
} from "../core/layer/index.js";
import type { LayerOverride } from "../core/model/locale-layer.js";
import type { ResolvedBrand } from "../core/brand/resolve-brand.js";
import { cssFiles } from "./io/css-files.js";
import { readAssetJson } from "./io/assets.js";
import { importCssVarsFile, importDesignMdFile, importDtcgPath, importTailwindV4File } from "./io/importers.js";

export const DEFAULT_MANIFEST_PATH = path.join("templates", "project-guardrails.yaml");
/** Where `enja init` writes the manifest; `enja layer` prefers it over the repo template when it exists. */
export const PROJECT_MANIFEST_PATH = "project-guardrails.yaml";

/** Manifest used when --manifest is not given: ./project-guardrails.yaml if present, else the repo template. */
export function defaultManifestPath(rootDir = process.cwd()): string {
  return fs.existsSync(path.join(rootDir, PROJECT_MANIFEST_PATH)) ? PROJECT_MANIFEST_PATH : DEFAULT_MANIFEST_PATH;
}

/** Pick the importer from `brand.tokens_format` (or infer json/md from the extension) and read the token file. */
export function loadBrandTokenSet(brand: ManifestBrand | undefined, baseDir: string): TokenSet | undefined {
  if (!brand?.tokens_path) return undefined;
  const file = path.isAbsolute(brand.tokens_path) ? brand.tokens_path : path.join(baseDir, brand.tokens_path);
  if (!fs.existsSync(file)) {
    throw new Error(`brand.tokens_path not found: ${file}`);
  }
  const ext = path.extname(file).toLowerCase();
  const format = brand.tokens_format ?? (ext === ".json" ? "dtcg" : ext === ".md" ? "design-md" : undefined);
  switch (format) {
    case "dtcg":
      return importDtcgPath(file);
    case "tailwind-v4":
      return importTailwindV4File(file);
    case "css-vars":
      return importCssVarsFile(file);
    case "design-md":
      return importDesignMdFile(file);
    default:
      throw new Error(`brand.tokens_format is required for "${brand.tokens_path}" (dtcg | tailwind-v4 | css-vars | design-md).`);
  }
}


/** Resolve manifest brand inputs (token file + explicit colors/fonts) into exporter-ready values. */
export function resolveManifestBrand(manifest: ProjectManifest, baseDir: string): ResolvedBrand {
  return resolveBrandFromTokens(manifest, loadBrandTokenSet(manifest.brand, baseDir));
}

/** Read a manifest (relative paths resolve against `rootDir`, default cwd) and validate it against the bundled indices. */
export function loadAndValidateManifest(
  manifestPath: string,
  rootDir = process.cwd(),
): {
  manifest: ProjectManifest;
  benchmarks: BenchmarkIndexRecord[];
  guardrailsIndex: GuardrailsIndex;
  priors: EnJaPriors;
} {
  const resolvedManifest = path.isAbsolute(manifestPath) ? manifestPath : path.join(rootDir, manifestPath);
  if (!fs.existsSync(resolvedManifest)) throw new Error(`Manifest file not found: ${resolvedManifest}`);
  return validateManifest(
    yaml.load(fs.readFileSync(resolvedManifest, "utf8")),
    {
      registry: readAssetJson<RegistryData>("data", "registry-slice.json"),
      guardrailsIndex: readAssetJson<GuardrailsIndex>("guardrails.json"),
      priors: readAssetJson<EnJaPriors>("locales", "en-ja-token-priors.json"),
    },
    manifestPath,
  );
}

/** Export deterministic outputs (default: DESIGN.md and tokens.dtcg.json) into outDir. Relative paths resolve against `rootDir` (default cwd). */
export function exportStarter(options: {
  manifestPath?: string;
  outDir: string;
  rootDir?: string;
  formats?: string[];
}): {
  files: string[];
  designMdPath: string;
  tokensPath: string;
  activeCount: number;
  waivedCount: number;
  messages: string[];
  warnings: ImportWarning[];
  overrides: LayerOverride[];
} {
  const rootDir = options.rootDir ?? process.cwd();
  const manifestPath = options.manifestPath ?? defaultManifestPath(rootDir);
  const { manifest, benchmarks, guardrailsIndex, priors } = loadAndValidateManifest(manifestPath, rootDir);

  const resolved = resolveProjectGuardrails(manifest, guardrailsIndex.guardrails);
  const resolvedManifestPath = path.isAbsolute(manifestPath) ? manifestPath : path.join(rootDir, manifestPath);
  const brand = resolveManifestBrand(manifest, path.dirname(resolvedManifestPath));
  const emitted = generateLayer({ manifest, benchmarks, resolved, priors, brand }, options.formats ?? []);

  const outDir = path.isAbsolute(options.outDir) ? options.outDir : path.join(rootDir, options.outDir);
  fs.mkdirSync(outDir, { recursive: true });
  for (const file of emitted) fs.writeFileSync(path.join(outDir, file.filename), file.content, "utf8");

  return {
    files: emitted.map((f) => path.join(outDir, f.filename)),
    designMdPath: path.join(outDir, "DESIGN.md"),
    tokensPath: path.join(outDir, "tokens.dtcg.json"),
    activeCount: resolved.active.length,
    waivedCount: resolved.waived.length,
    messages: brand.messages,
    warnings: brand.warnings,
    overrides: buildLayerOverrides(manifest, priors, brand),
  };
}

function printHelp() {
  console.log(`Usage: tsx scripts/export-design-md.ts --out <dir> [--manifest <path>] [--format <name>]...

Options:
  --manifest <path>  Path to project-guardrails.yaml (default: ./${PROJECT_MANIFEST_PATH} if it exists, else ${DEFAULT_MANIFEST_PATH})
  --out <dir>        Output directory (required)
  --binding-report   List script-dependent values hard-coded in component CSS (selector, property, value) that the layer
                     cannot reach, with the fix. Scans the manifest's folder; --out is then optional
  --css <path>       File or folder to scan for --binding-report; repeatable (default: the manifest's folder)
  --format <name>    Emitter to run; repeatable or comma-separated (default: ${DEFAULT_EMIT_FORMATS.join(", ")}; all: ${EMIT_FORMATS.join(", ")})
  -h, --help         Show this help message`);
}

function parseCliArgs(argv: string[]): { help: boolean; manifestPath?: string; outDir: string; formats: string[]; bindingReport: boolean; css: string[] } {
  let bindingReport = false;
  const css: string[] = [];
  let help = false;
  let manifestPath: string | undefined;
  let outDir = "";
  const formats: string[] = [];

  const readVal = (flag: string, inlineVal: string | undefined, idx: number): [string, number] => {
    if (inlineVal !== undefined) {
      if (inlineVal.length === 0) throw new Error(`Missing value for ${flag}`);
      return [inlineVal, idx];
    }
    const next = argv[idx + 1];
    if (!next || next.startsWith("-")) throw new Error(`Missing value for ${flag}`);
    return [next, idx + 1];
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--") continue;
    if (token === "-h" || token === "--help") {
      help = true;
      continue;
    }

    const eqIdx = token.indexOf("=");
    const flag = eqIdx !== -1 ? token.slice(0, eqIdx) : token;
    const inlineVal = eqIdx !== -1 ? token.slice(eqIdx + 1) : undefined;

    if (flag === "--manifest") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      manifestPath = val;
      i = nextIdx;
      continue;
    }
    if (flag === "--binding-report") {
      bindingReport = true;
      continue;
    }
    if (flag === "--css") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      css.push(val);
      i = nextIdx;
      continue;
    }
    if (flag === "--format") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      formats.push(...val.split(",").filter(Boolean));
      i = nextIdx;
      continue;
    }
    if (flag === "--out") {
      const [val, nextIdx] = readVal(flag, inlineVal, i);
      outDir = val;
      i = nextIdx;
      continue;
    }

    throw new Error(`Unknown flag "${token}". Run with --help for usage.`);
  }

  return { help, manifestPath, outDir, formats, bindingReport, css };
}

/** Scan component CSS for hard-coded script-dependent values; the token file and the layer output are skipped. */
export function runBindingReport(manifestPath: string | undefined, cssPaths: string[], outDir: string | undefined, rootDir = process.cwd()): string {
  const manifestFile = manifestPath ?? defaultManifestPath(rootDir);
  const resolvedManifest = path.resolve(rootDir, manifestFile);
  const { manifest } = loadAndValidateManifest(manifestFile, rootDir);
  const tokenSet = loadBrandTokenSet(manifest.brand, path.dirname(resolvedManifest));
  const skip = new Set<string>();
  if (manifest.brand?.tokens_path) skip.add(path.resolve(path.dirname(resolvedManifest), manifest.brand.tokens_path));
  const outAbs = outDir ? path.resolve(rootDir, outDir) : undefined;
  const roots = cssPaths.length ? cssPaths.map((c) => path.resolve(rootDir, c)) : [path.dirname(resolvedManifest)];
  const files: Array<{ path: string; text: string }> = [];
  for (const r of roots) {
    if (!fs.existsSync(r)) throw new Error(`--css path not found: ${r}`);
    const list = fs.statSync(r).isDirectory() ? [...cssFiles(r)] : [r];
    for (const f of list) {
      if (skip.has(f) || (outAbs && (f === outAbs || f.startsWith(outAbs + path.sep)))) continue;
      files.push({ path: path.relative(rootDir, f) || f, text: fs.readFileSync(f, "utf8") });
    }
  }
  return formatBindingReport(buildBindingReport(files, tokenSet));
}

/** CLI entry shared by `npm run export:starter` and `enja layer`. Returns the process exit code. */
export function runLayerCli(argv: string[]): number {
  try {
    const parsed = parseCliArgs(argv);
    if (parsed.help) {
      printHelp();
      return 0;
    }
    if (!parsed.outDir && !parsed.bindingReport) throw new Error("Missing required --out <dir> flag. Run with --help for usage.");
    if (parsed.bindingReport) console.log(runBindingReport(parsed.manifestPath, parsed.css, parsed.outDir));
    if (!parsed.outDir) return 0;
    const result = exportStarter({ manifestPath: parsed.manifestPath, outDir: parsed.outDir, formats: parsed.formats });
    console.log(`Exported ${result.files.join(", ")} (${result.activeCount} active guardrails, ${result.waivedCount} waived)`);
    for (const message of result.messages) console.log(`note: ${message}`);
    for (const o of result.overrides.filter((x) => x.class === "review")) {
      console.log(`review: ${o.path} ${JSON.stringify(o.base_value)} -> ${JSON.stringify(o.target_value)} (${o.evidence.key}); proposed only, not applied`);
    }
    for (const w of result.warnings) console.warn(`warning [${w.code}]${w.path ? ` ${w.path}` : ""}: ${w.message}`);
    return 0;
  } catch (err) {
    console.error("export-design-md failed:", err instanceof Error ? err.message : String(err));
    return 1;
  }
}
