import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import yaml from "js-yaml";
import {
  buildManifestYaml,
  DEFAULT_ANSWERS,
  parseLocaleMode,
  SECTORS,
  SURFACES,
  type DetectedTokens,
  type InitAnswers,
} from "../core/init/manifest.js";
import { exportStarter } from "./layer.js";

const SKIP = new Set(["node_modules", ".git", "dist", "build", ".next", "out", "coverage", ".turbo"]);
const MAX_DEPTH = 3;

function* walk(dir: string, skip: Set<string>, depth = 0): Generator<string> {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  } catch {
    return;
  }
  for (const e of entries) if (e.isFile()) yield path.join(dir, e.name);
  if (depth >= MAX_DEPTH) return;
  for (const e of entries) if (e.isDirectory() && !SKIP.has(e.name) && !e.name.startsWith(".") && !skip.has(path.join(dir, e.name))) yield* walk(path.join(dir, e.name), skip, depth + 1);
}

const read = (f: string) => {
  try {
    return fs.readFileSync(f, "utf8");
  } catch {
    return "";
  }
};

/** Find the project's own token source. Priority: Tailwind v4 @theme, DTCG, DESIGN.md, then plain :root variables. */
export function detectTokens(dir: string, skipDirs: string[] = []): DetectedTokens | undefined {
  const found: Partial<Record<DetectedTokens["format"], string>> = {};
  const note = (fmt: DetectedTokens["format"], f: string) => {
    found[fmt] ??= f;
  };
  const skip = new Set(skipDirs.map((d) => path.resolve(dir, d)));
  for (const f of walk(dir, skip)) {
    const base = path.basename(f);
    const ext = path.extname(f).toLowerCase();
    if (ext === ".css") {
      const text = read(f);
      if (/@theme\b/.test(text)) note("tailwind-v4", f);
      else if (/:root\s*\{[^}]*--[\w-]+\s*:/s.test(text)) note("css-vars", f);
    } else if (ext === ".json" && /^(tokens?[\w.-]*|[\w.-]*\.tokens)\.json$/i.test(base)) {
      if (/"\$value"/.test(read(f))) note("dtcg", f);
    } else if (base === "DESIGN.md" && read(f).startsWith("---")) {
      note("design-md", f);
    }
  }
  for (const fmt of ["tailwind-v4", "dtcg", "design-md", "css-vars"] as const) {
    const f = found[fmt];
    if (f) return { format: fmt, path: path.relative(dir, f).split(path.sep).join("/") };
  }
  return undefined;
}

const HELP = `Usage: enja init [--yes] [--locales <en|ja|bilingual>] [--surface <web-app|marketing|both>] [--sector <sector>]
                 [--name <project>] [--dir <path>] [--out <dir>] [--no-layer] [--force]

Detects your token source (Tailwind v4 @theme, DTCG tokens*.json, DESIGN.md, :root variables), asks three
questions (locales, surface, sector), writes project-guardrails.yaml and runs \`enja layer\`.

  -y, --yes       Do not prompt; unanswered questions use bilingual-en-ja, web-app, tech
  --locales       en | ja | bilingual (bilingual-en-ja)
  --surface       ${SURFACES.join(" | ")}
  --sector        ${SECTORS.join(" | ")}
  --name          Project name (default: package.json name or the folder name)
  --dir <path>    Project directory (default: current directory)
  --out <dir>     Layer output directory, relative to --dir (default: enja-layer)
  --no-layer      Only write the manifest
  --force         Overwrite an existing project-guardrails.yaml`;

interface Parsed {
  yes: boolean;
  locales?: string;
  surface?: string;
  sector?: string;
  name?: string;
  dir: string;
  out: string;
  layer: boolean;
  force: boolean;
  help: boolean;
}

function parseArgs(argv: string[]): Parsed {
  const p: Parsed = { yes: false, dir: process.cwd(), out: "enja-layer", layer: true, force: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (!v || v.startsWith("-")) throw new UsageError(`${a} needs a value`);
      return v;
    };
    if (a === "-h" || a === "--help") p.help = true;
    else if (a === "-y" || a === "--yes") p.yes = true;
    else if (a === "--locales") p.locales = next();
    else if (a === "--surface") p.surface = next();
    else if (a === "--sector") p.sector = next();
    else if (a === "--name") p.name = next();
    else if (a === "--dir") p.dir = path.resolve(next());
    else if (a === "--out") p.out = next();
    else if (a === "--no-layer") p.layer = false;
    else if (a === "--force") p.force = true;
    else throw new UsageError(`Unknown option ${a}`);
  }
  return p;
}

class UsageError extends Error {}

function defaultName(dir: string): string {
  try {
    const n = JSON.parse(read(path.join(dir, "package.json"))).name;
    if (typeof n === "string" && n) return n;
  } catch {}
  return path.basename(dir) || "project";
}

async function choose<T extends string>(rl: readline.Interface | undefined, question: string, options: readonly T[], preset: string | undefined, fallback: T, parse: (v: string) => T | undefined): Promise<T> {
  if (preset !== undefined) {
    const v = parse(preset);
    if (!v) throw new UsageError(`Invalid value "${preset}" for ${question}. Choose one of: ${options.join(", ")}`);
    return v;
  }
  if (!rl) return fallback;
  for (;;) {
    const answer = (await rl.question(`${question} (${options.join(" | ")}) [${fallback}]: `)).trim();
    if (!answer) return fallback;
    const v = parse(answer);
    if (v) return v;
    console.log(`  Please choose one of: ${options.join(", ")}`);
  }
}

/** `enja init`: returns the process exit code. */
export async function initMain(argv: string[]): Promise<number> {
  let p: Parsed;
  try {
    p = parseArgs(argv);
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    console.error(`${e.message}\n\n${HELP}`);
    return 2;
  }
  if (p.help) {
    console.log(HELP);
    return 0;
  }
  const manifestPath = path.join(p.dir, "project-guardrails.yaml");
  if (!fs.existsSync(p.dir) || !fs.statSync(p.dir).isDirectory()) {
    console.error(`Not a directory: ${p.dir}`);
    return 2;
  }
  if (fs.existsSync(manifestPath) && !p.force) {
    console.error(`${manifestPath} already exists. Re-run with --force to overwrite, or run \`enja layer --manifest ${manifestPath} --out ${p.out}\`.`);
    return 1;
  }

  const interactive = !p.yes && !!process.stdin.isTTY;
  const rl = interactive ? readline.createInterface({ input: process.stdin, output: process.stdout }) : undefined;
  let answers: InitAnswers;
  try {
    const sectors = SECTORS as readonly string[];
    answers = {
      projectName: p.name ?? defaultName(p.dir),
      localeMode: await choose(rl, "Locales", ["en", "ja", "bilingual-en-ja"], p.locales, DEFAULT_ANSWERS.localeMode, parseLocaleMode),
      surface: await choose(rl, "Surface", SURFACES, p.surface, DEFAULT_ANSWERS.surface, (v) => (SURFACES as readonly string[]).includes(v) ? (v as InitAnswers["surface"]) : undefined),
      sector: await choose(rl, "Sector", sectors, p.sector, DEFAULT_ANSWERS.sector, (v) => (sectors.includes(v) ? v : undefined)),
    };
  } catch (e) {
    if (!(e instanceof UsageError)) throw e;
    console.error(e.message);
    return 2;
  } finally {
    rl?.close();
  }

  const tokens = detectTokens(p.dir, [p.out]);
  console.log(tokens ? `Detected ${tokens.format} tokens: ${tokens.path}` : "No token source detected; the layer will use a neutral placeholder palette.");
  const text = buildManifestYaml(answers, tokens);
  yaml.load(text); // sanity: must round-trip
  fs.writeFileSync(manifestPath, text, "utf8");
  console.log(`Wrote ${manifestPath}`);

  if (!p.layer) return 0;
  try {
    const res = exportStarter({ manifestPath, outDir: p.out, rootDir: p.dir });
    console.log(`Layer written to ${path.relative(process.cwd(), path.dirname(res.designMdPath)) || "."} (${res.files.length} files, ${res.activeCount} active guardrails)`);
    for (const m of res.messages) console.log(`note: ${m}`);
    for (const w of res.warnings) console.warn(`warning [${w.code}]${w.path ? ` ${w.path}` : ""}: ${w.message}`);
  } catch (e) {
    console.error(`Manifest written, but the layer export failed: ${e instanceof Error ? e.message : e}`);
    return 1;
  }
  return 0;
}
