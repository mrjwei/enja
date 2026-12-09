/**
 * enja doctor [--dir <path>] [--manifest <file>] [--url <url>] [--ja-url <url>] [--json]
 *
 * Checks a project against the enja-ready contract (docs/CONTRACT.md, S1-S6) and names the fix for each failure.
 */
import fs from "node:fs";
import path from "node:path";
import { scanLiteralTypeValues } from "../core/doctor/css-literals.js";
import { deriveJaUrl, PAGE_FACTS_SCRIPT, type PageFacts } from "../core/doctor/page.js";
import { checkS1, checkS2, checkS3, checkS4, checkS5, checkS6, type PageSet } from "../core/doctor/standards.js";
import type { StandardResult } from "../core/doctor/types.js";
import type { ManifestBrand, ProjectManifest } from "../core/layer/types.js";
import { normalizeUrl } from "./check.js";
import { detectTokens, isEnjaOutput } from "./init.js";
import { loadAndValidateManifest, loadBrandTokenSet } from "./layer.js";
import { importOptional } from "./io/optional.js";

const HELP = `Usage: enja doctor [--dir <path>] [--manifest <file>] [--url <url>] [--ja-url <url>] [--json]

Checks a project against the enja-ready contract (docs/CONTRACT.md) and prints pass or fail for each
standard with a fix line. Exits 1 when any standard fails, 2 on a usage error.

  S1  one machine-readable token source        (static)
  S2  brand roles are resolvable               (static)
  S3  script-dependent type values are tokens  (static: scans the project's CSS)
  S4  lang on pages and mixed-language text    (needs --url)
  S5  EN/JA URLs map by a declared rule        (declaration is static; the URL is checked with --url)
  S6  locale-dependent state is marked         (needs --url)

Options:
  --dir <path>        Project directory (default: current directory)
  --manifest <file>   Manifest, relative to --dir (default: project-guardrails.yaml when present)
  --url <url>         English page to inspect for S4-S6 (http(s) URL, file URL or local path);
                      needs Playwright: npm i -D playwright && npx playwright install chromium
  --ja-url <url>      Japanese counterpart of --url; default: derived from locales.routes
  --json              Print the result as JSON
  -h, --help          Show this help`;

class UsageError extends Error {}

interface Parsed {
  dir: string;
  manifest?: string;
  url?: string;
  jaUrl?: string;
  json: boolean;
  help: boolean;
}

function parseArgs(argv: string[]): Parsed {
  const p: Parsed = { dir: process.cwd(), json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (!v || (v.startsWith("-") && v !== "-")) throw new UsageError(`${a} needs a value`);
      return v;
    };
    if (a === "-h" || a === "--help") p.help = true;
    else if (a === "--json") p.json = true;
    else if (a === "--dir") p.dir = path.resolve(next());
    else if (a === "--manifest") p.manifest = next();
    else if (a === "--url") p.url = next();
    else if (a === "--ja-url") p.jaUrl = next();
    else throw new UsageError(`Unknown option ${a}`);
  }
  if (p.jaUrl && !p.url) throw new UsageError("--ja-url needs --url");
  return p;
}

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "out", "coverage", ".turbo"]);

function* cssFiles(dir: string, depth = 0): Generator<string> {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
  } catch {
    return;
  }
  for (const e of entries) {
    const f = path.join(dir, e.name);
    if (e.isFile() && e.name.endsWith(".css") && !e.name.endsWith(".min.css")) yield f;
    else if (e.isDirectory() && depth < 6 && !SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) yield* cssFiles(f, depth + 1);
  }
}

async function inspectPages(url: string, jaUrlOpt: string | undefined, manifest: ProjectManifest | undefined): Promise<PageSet> {
  const { chromium } = await importOptional<typeof import("playwright")>("playwright", "enja doctor --url");
  const enUrl = normalizeUrl(url);
  let jaUrl: string | undefined;
  let jaError: string | undefined;
  if (jaUrlOpt) jaUrl = normalizeUrl(jaUrlOpt);
  else if (manifest?.locales?.routes) {
    try {
      jaUrl = deriveJaUrl(enUrl, manifest.locales.routes);
    } catch (e) {
      jaError = e instanceof Error ? e.message : String(e);
    }
  }
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const load = async (u: string): Promise<PageFacts> => {
      const res = await page.goto(u, { waitUntil: "load" });
      if (res && res.status() >= 400) throw new Error(`HTTP ${res.status()}`);
      return { url: u, ...((await page.evaluate(PAGE_FACTS_SCRIPT)) as Omit<PageFacts, "url">) };
    };
    const en = await load(enUrl);
    let ja: PageFacts | undefined;
    if (jaUrl && !jaError) {
      try {
        ja = await load(jaUrl);
      } catch (e) {
        jaError = e instanceof Error ? e.message : String(e);
      }
    }
    return { en, ja, jaUrl, jaError };
  } finally {
    await browser.close();
  }
}

export interface DoctorResult {
  dir: string;
  manifest?: string;
  results: StandardResult[];
  ok: boolean;
}

export async function runDoctor(opts: { dir: string; manifest?: string; url?: string; jaUrl?: string }): Promise<DoctorResult> {
  const dir = opts.dir;
  const manifestRel = opts.manifest ?? (fs.existsSync(path.join(dir, "project-guardrails.yaml")) ? "project-guardrails.yaml" : undefined);
  const manifest = manifestRel ? loadAndValidateManifest(manifestRel, dir).manifest : undefined;
  const manifestDir = manifestRel ? path.dirname(path.resolve(dir, manifestRel)) : dir;

  // S1: the token source, from the manifest or by detection.
  let brandForLoad: ManifestBrand | undefined = manifest?.brand?.tokens_path ? manifest.brand : undefined;
  let tokensPath = brandForLoad?.tokens_path;
  let baseDir = manifestDir;
  if (!brandForLoad) {
    const d = detectTokens(dir);
    if (d) {
      brandForLoad = { tokens_path: d.path, tokens_format: d.format };
      tokensPath = d.path;
      baseDir = dir;
    }
  }
  let tokenSet;
  let importError: string | undefined;
  if (brandForLoad) {
    try {
      tokenSet = loadBrandTokenSet(brandForLoad, baseDir);
    } catch (e) {
      importError = e instanceof Error ? e.message : String(e);
    }
  }
  const tokenFileAbs = tokensPath ? path.resolve(baseDir, tokensPath) : undefined;

  // S3: component CSS, excluding the token file and enja's own output.
  const files: Array<{ file: string; findings: ReturnType<typeof scanLiteralTypeValues> }> = [];
  let scanned = 0;
  for (const f of cssFiles(dir)) {
    if (f === tokenFileAbs) continue;
    const text = fs.readFileSync(f, "utf8");
    if (isEnjaOutput(text)) continue;
    scanned++;
    files.push({ file: path.relative(dir, f).split(path.sep).join("/"), findings: scanLiteralTypeValues(text) });
  }

  const pages = opts.url ? await inspectPages(opts.url, opts.jaUrl, manifest) : undefined;
  const results = [
    checkS1({ tokensPath, importError, tokenSet }),
    checkS2({ brand: manifest?.brand, tokenSet }),
    checkS3({ files, scanned }),
    checkS4(pages),
    checkS5(pages, manifest?.locales?.routes),
    checkS6(pages),
  ];
  return { dir, manifest: manifestRel, results, ok: results.every((r) => r.status !== "fail") };
}

function render(r: DoctorResult): string {
  const lines: string[] = [];
  for (const s of r.results) {
    const mark = s.status === "pass" ? "PASS" : s.status === "fail" ? "FAIL" : "SKIP";
    lines.push(`${mark}  ${s.id}  ${s.title}`);
    for (const d of s.details) lines.push(`        ${d}`);
    if (s.fix) lines.push(`      fix: ${s.fix}`);
  }
  const failed = r.results.filter((s) => s.status === "fail").length;
  lines.push("", failed ? `${failed} of ${r.results.length} standards failed. See docs/CONTRACT.md.` : "The project meets the checked standards.");
  return lines.join("\n");
}

/** `enja doctor`: returns the process exit code. */
export async function doctorMain(argv: string[]): Promise<number> {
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
  if (!fs.existsSync(p.dir) || !fs.statSync(p.dir).isDirectory()) {
    console.error(`Not a directory: ${p.dir}`);
    return 2;
  }
  const result = await runDoctor(p);
  console.log(p.json ? JSON.stringify(result, null, 2) : render(result));
  return result.ok ? 0 : 1;
}
