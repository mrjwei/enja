/**
 * dsb check <url> [--ja-url <url> | --lang-param <name> | --set-lang] [--out <file>]
 *
 * Loads a page in Chromium, collects style snapshots per locale, runs the rules
 * and writes dsb-report.json. Exits 1 when any `must` finding is reported.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium, type Page } from "playwright";
import { collectorScript } from "../core/check/collect.js";
import type { StyleSnapshot } from "../core/check/snapshot.js";
import { thresholdsFromPriors, type PriorsForChecks } from "../core/check/thresholds.js";
import { ALL_PAIR_RULES, ALL_RULES } from "../core/check/rules/all.js";
import { runPairRules, runRules, type Finding, type GuardrailRef } from "../core/check/rules/index.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export type LocaleMode =
  | { kind: "single" }
  | { kind: "ja-url"; jaUrl: string }
  | { kind: "lang-param"; param: string }
  | { kind: "set-lang" };

export interface CheckOptions {
  url: string;
  mode: LocaleMode;
  viewport?: { width: number; height: number };
}

export interface CheckResult {
  url: string;
  mode: LocaleMode["kind"];
  locales: Array<"en" | "ja">;
  snapshots: Partial<Record<"en" | "ja", StyleSnapshot>>;
  findings: Finding[];
  summary: { must: number; should: number; may: number; total: number };
}

/** Accepts http(s)/file URLs or an existing local path. */
export function normalizeUrl(input: string): string {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(input)) return input;
  const abs = path.resolve(input);
  if (fs.existsSync(abs)) return pathToFileURL(abs).href;
  throw new Error(`Not a URL or an existing file: ${input}`);
}

function withParam(url: string, name: string, value: string): string {
  const u = new URL(url);
  u.searchParams.set(name, value);
  return u.href;
}

async function snapshotAt(page: Page, url: string, forceLang?: string): Promise<StyleSnapshot> {
  await page.goto(url, { waitUntil: "load" });
  if (forceLang) await page.evaluate((l) => document.documentElement.setAttribute("lang", l), forceLang);
  return (await page.evaluate(collectorScript())) as StyleSnapshot;
}

export async function runCheck(options: CheckOptions): Promise<CheckResult> {
  const readJson = (...p: string[]) => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), "utf8"));
  const guardrails = readJson("guardrails.json").guardrails as GuardrailRef[];
  const thresholds = thresholdsFromPriors(readJson("locales", "en-ja-token-priors.json") as PriorsForChecks);
  const url = normalizeUrl(options.url);

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: options.viewport ?? { width: 1280, height: 800 } });
    const snapshots: CheckResult["snapshots"] = {};
    const mode = options.mode;
    if (mode.kind === "single") {
      const snap = await snapshotAt(page, url);
      snapshots[snap.documentLang.toLowerCase().startsWith("ja") ? "ja" : "en"] = snap;
    } else if (mode.kind === "ja-url") {
      snapshots.en = await snapshotAt(page, url);
      snapshots.ja = await snapshotAt(page, normalizeUrl(mode.jaUrl));
    } else if (mode.kind === "lang-param") {
      snapshots.en = await snapshotAt(page, withParam(url, mode.param, "en"));
      snapshots.ja = await snapshotAt(page, withParam(url, mode.param, "ja"));
    } else {
      snapshots.en = await snapshotAt(page, url, "en");
      snapshots.ja = await snapshotAt(page, url, "ja");
    }

    const findings: Finding[] = [];
    for (const snap of Object.values(snapshots)) {
      if (snap) findings.push(...runRules(snap, { guardrails, thresholds, rules: ALL_RULES }));
    }
    if (snapshots.en && snapshots.ja) {
      findings.push(...runPairRules(snapshots.en, snapshots.ja, { guardrails, thresholds, rules: ALL_PAIR_RULES }));
    }
    const count = (s: string) => findings.filter((f) => f.severity === s).length;
    return {
      url,
      mode: mode.kind,
      locales: (Object.keys(snapshots) as Array<"en" | "ja">).sort(),
      snapshots,
      findings,
      summary: { must: count("must"), should: count("should"), may: count("may"), total: findings.length },
    };
  } finally {
    await browser.close();
  }
}

export function parseArgs(argv: string[]): { options: CheckOptions; out: string } | { help: true } {
  let url: string | undefined;
  let mode: LocaleMode = { kind: "single" };
  let out = "dsb-report.json";
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      const v = argv[++i];
      if (!v) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === "-h" || a === "--help") return { help: true };
    else if (a === "--ja-url") mode = { kind: "ja-url", jaUrl: next() };
    else if (a === "--lang-param") mode = { kind: "lang-param", param: next() };
    else if (a === "--set-lang") mode = { kind: "set-lang" };
    else if (a === "--out") out = next();
    else if (a.startsWith("-")) throw new Error(`Unknown option ${a}`);
    else if (!url) url = a;
    else throw new Error(`Unexpected argument ${a}`);
  }
  if (!url) throw new Error("Missing <url>");
  return { options: { url, mode }, out };
}

const HELP = `Usage: dsb check <url|file> [--ja-url <url> | --lang-param <name> | --set-lang] [--out <file>]

  --ja-url <url>       Page in Japanese; <url> is the English page
  --lang-param <name>  Load <url> with ?<name>=en and ?<name>=ja
  --set-lang           Load <url> twice and force <html lang> to en / ja
  --out <file>         Report path (default: dsb-report.json)
Without a locale option only the page as served is checked (no EN/JA pair rules).
Exits 1 when any must finding is reported.`;

async function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if ("help" in parsed) return void console.log(HELP);
  const result = await runCheck(parsed.options);
  const report = {
    url: result.url,
    mode: result.mode,
    locales: result.locales,
    summary: result.summary,
    findings: result.findings,
  };
  fs.writeFileSync(parsed.out, JSON.stringify(report, null, 2) + "\n");
  for (const f of result.findings) console.log(`${f.severity.toUpperCase().padEnd(6)} ${f.ruleId}  ${f.selector} [${f.lang || "-"}]  ${f.message}`);
  console.log(`${result.summary.total} finding(s): ${result.summary.must} must, ${result.summary.should} should, ${result.summary.may} may -> ${parsed.out}`);
  process.exitCode = result.summary.must > 0 ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exitCode = 2;
  });
}
