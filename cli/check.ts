/**
 * enja check <url> [--ja-url <url> | --lang-param <name> | --set-lang] [--out <file>]
 *
 * Loads a page in Chromium, collects style snapshots per locale, runs the rules
 * and writes enja-report.json. Exits 1 when any `must` finding is reported.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Page } from "playwright";
import { importOptional, importPeer } from "./io/optional.js";
import { axeFindings, WCAG_TAGS } from "../core/check/axe.js";
import { countElements, per100Ja, type ElementCounts } from "../core/check/denominators.js";
import { collectorScript } from "../core/check/collect.js";
import { renderHtmlReport, type GuardrailDetail } from "../core/check/report-html.js";
import type { StyleSnapshot } from "../core/check/snapshot.js";
import { thresholdsFromPriors, type PriorsForChecks } from "../core/check/thresholds.js";
import { ALL_PAIR_RULES, ALL_RULES } from "../core/check/rules/all.js";
import { dispatchRules, ruleAppliesTo, type ManualItem } from "../core/check/dispatch.js";
import { loadPacks, loadManifestRuleConfig } from "./io/rules.js";
import type { PackRule } from "../core/rules/load.js";
import type { ManifestException } from "../core/rules/manifest.js";
import { readAssetJson, REPO_BLOB_URL } from "./io/assets.js";
import { activeWaiverFor, buildCompliance, renderComplianceHtml, expiredWaiverFindings, toWaivers, type Compliance } from "../core/check/compliance.js";
import { anthropicClient, JUDGE_MAX_HEIGHT, runJudge, type JudgeClient, type Judgment } from "../core/check/judge.js";
import { parseViewport, type Viewport } from "../core/check/site.js";
import { runPairRules, runRules, type Finding, type GuardrailRef } from "../core/check/rules/index.js";


export type LocaleMode =
  | { kind: "single" }
  | { kind: "ja-url"; jaUrl: string }
  | { kind: "lang-param"; param: string }
  | { kind: "set-lang" };

export interface CheckOptions {
  url: string;
  mode: LocaleMode;
  viewport?: { width: number; height: number };
  /** Capture full-page PNG screenshots per locale (data URIs). */
  screenshots?: boolean;
  /** Run axe-core (WCAG 2.2 AA) in the same session and merge its violations. */
  a11y?: boolean;
  /** Rule packs (built-in ids or file paths) whose rules run per locale in the same session. */
  rulePacks?: string[];
  /** project-guardrails.yaml whose `rule_packs` are added; local pack paths resolve relative to it. */
  manifest?: string;
  /** ISO date used to judge waiver expiry; defaults to today. Set it for reproducible reports. */
  today?: string;
  /** Advisory LLM-judge of visual-review rules from the screenshots. Never affects findings or the exit code. */
  judge?: boolean;
  /** Test seam: replaces the Anthropic client. */
  judgeClient?: JudgeClient;
}

export interface CheckResult {
  url: string;
  mode: LocaleMode["kind"];
  locales: Array<"en" | "ja">;
  snapshots: Partial<Record<"en" | "ja", StyleSnapshot>>;
  screenshots: Partial<Record<"en" | "ja", string>>;
  findings: Finding[];
  /** Manual-kind rules to review by hand; never counted as findings or passes. */
  manual: ManualItem[];
  /** Advisory judge output (only with `judge`); excluded from findings, summary and exit code. */
  advisory?: Judgment[];
  /** Present when rule packs or a manifest were used. */
  compliance?: Compliance;
  /** Element counts per locale: the denominators for comparing pages of different sizes. */
  elements: Partial<Record<"en" | "ja", ElementCounts>>;
  /** Inherited-typography snapshot findings are grouped by cause, so `total` counts each such cause once; other kinds (dom, text, axe, interaction) count per element. `per_100_ja` is JA findings per 100 JA elements. */
  summary: { must: number; should: number; may: number; total: number; per_100_ja: number | null };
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

const axeBuilder = async () =>
  ((await importOptional("@axe-core/playwright", "--a11y")) as typeof import("@axe-core/playwright")).default;

async function snapshotAt(page: Page, url: string, shoot: boolean, a11y: boolean, judge: boolean, forceLang?: string) {
  await page.goto(url, { waitUntil: "load" });
  if (forceLang) await page.evaluate((l) => document.documentElement.setAttribute("lang", l), forceLang);
  // Web fonts change glyph metrics, so measure after they have loaded.
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const snapshot = (await page.evaluate(collectorScript())) as StyleSnapshot;
  const screenshot = shoot ? `data:image/png;base64,${(await page.screenshot({ fullPage: true })).toString("base64")}` : undefined;
  // The judge gets its own top-of-page JPEG: a full-page PNG of a long page exceeds the API image limits.
  let judgeShot: string | undefined;
  if (judge) {
    const { w, h } = await page.evaluate(() => ({ w: document.documentElement.clientWidth, h: document.documentElement.scrollHeight }));
    const clip = { x: 0, y: 0, width: Math.max(1, w), height: Math.max(1, Math.min(h, JUDGE_MAX_HEIGHT)) };
    judgeShot = `data:image/jpeg;base64,${(await page.screenshot({ fullPage: true, clip, type: "jpeg", quality: 80 })).toString("base64")}`;
  }
  const axe = a11y ? (await new (await axeBuilder())({ page }).withTags(WCAG_TAGS).analyze()).violations : undefined;
  return { snapshot, screenshot, judgeShot, axe };
}

export async function runCheck(options: CheckOptions): Promise<CheckResult> {
  const { result, judgeInput } = await collect(options);
  if (!judgeInput) return result;
  // Runs after Chromium has closed, so a slow judge never holds the browser open.
  const advisory = await runJudge({ ...judgeInput, client: options.judgeClient ?? anthropicClient() });
  const { compliance, summary, ...rest } = result;
  return { ...rest, advisory, ...(compliance ? { compliance } : {}), summary };
}

async function collect(options: CheckOptions): Promise<{ result: CheckResult; judgeInput?: Omit<Parameters<typeof runJudge>[0], "client"> }> {
  const readJson = (...p: string[]) => readAssetJson(...p) as any;
  const guardrails = readJson("guardrails.json").guardrails as GuardrailRef[];
  const thresholds = thresholdsFromPriors(readJson("locales", "en-ja-token-priors.json") as PriorsForChecks);
  const url = normalizeUrl(options.url);

  const { chromium } = (await importOptional<typeof import("playwright")>("playwright", "enja check"));
  const browser = await chromium.launch();
  try {
    // axe-core requires a page created from an explicit context
    const context = await browser.newContext({ viewport: options.viewport ?? { width: 1280, height: 800 } });
    const page = await context.newPage();
    const snapshots: CheckResult["snapshots"] = {};
    const screenshots: CheckResult["screenshots"] = {};
    const shoot = options.screenshots ?? false;
    const judgeShots: Partial<Record<"en" | "ja", string>> = {};
    const a11y = options.a11y ?? false;
    const packRules: PackRule[] = [];
    let exceptions: ManifestException[] = [];
    if (options.manifest) {
      const cfg = loadManifestRuleConfig(options.manifest);
      exceptions = cfg.exceptions;
      packRules.push(...loadPacks(cfg.rulePacks, cfg.baseDir));
    }
    if (options.rulePacks?.length) {
      const have = new Map(packRules.map((r) => [r.id, r]));
      for (const r of loadPacks([...new Set(options.rulePacks)])) {
        const prev = have.get(r.id);
        if (!prev) {
          have.set(r.id, r);
          packRules.push(r);
        } else if (JSON.stringify(prev) !== JSON.stringify(r)) {
          throw new Error(`Rule id "${r.id}" from --rule-pack differs from the rule with the same id loaded from the manifest`);
        } // an identical rule (same pack named in both places) is loaded once
      }
    }
    const packFindings: Finding[] = [];
    const manual: ManualItem[] = [];
    const axeByLocale: Partial<Record<"en" | "ja", ReturnType<typeof axeFindings>>> = {};
    // Selector-scoped waivers: per exception selector, the finding selectors (snapshot paths, pack and axe selectors) it covers,
    // recorded per locale page so a path that is in scope on one page does not waive the same path on the other.
    const scopeSelectors = [...new Set(exceptions.flatMap((e) => (e.selector ? [e.selector] : [])))];
    const scopeMatches = new Map<string, Set<string>>(scopeSelectors.map((sel) => [sel, new Set<string>()]));
    const scopeKey = (locale: "en" | "ja", path: string) => `${locale}\u0000${path}`;
    const localeOf = new Map<Finding, "en" | "ja">();
    const recordScope = async (locale: "en" | "ja", paths: string[]) => {
      if (!scopeSelectors.length || !paths.length) return;
      const { invalid, hits } = await page.evaluate(
        ({ sels, paths }) => {
          const invalid = sels.filter((sel) => {
            try {
              document.querySelector(sel);
              return false;
            } catch {
              return true;
            }
          });
          const hits = sels.map((sel) =>
            invalid.includes(sel)
              ? []
              : paths.filter((p) => {
                  try {
                    const el = document.querySelector(p);
                    return !!el && !!el.closest(sel);
                  } catch {
                    return false;
                  }
                }),
          );
          return { invalid, hits };
        },
        { sels: scopeSelectors, paths: [...new Set(paths)] },
      );
      if (invalid.length) throw new Error(`exceptions[].selector is not a valid CSS selector: ${invalid.map((s) => JSON.stringify(s)).join(", ")}`);
      scopeSelectors.forEach((sel, i) => hits[i].forEach((p) => scopeMatches.get(sel)!.add(scopeKey(locale, p))));
    };
    const take = async (localeOrAuto: "en" | "ja" | "auto", u: string, forceLang?: string) => {
      const r = await snapshotAt(page, u, shoot, a11y, options.judge ?? false, forceLang);
      const locale = localeOrAuto === "auto" ? (r.snapshot.documentLang.toLowerCase().startsWith("ja") ? "ja" : "en") : localeOrAuto;
      snapshots[locale] = r.snapshot;
      if (r.screenshot) screenshots[locale] = r.screenshot;
      if (r.judgeShot) judgeShots[locale] = r.judgeShot;
      const scopedExtra: string[] = [];
      const axeNative = r.axe ? axeFindings(r.axe, r.snapshot.documentLang || locale, guardrails) : undefined;
      if (packRules.length) {
        const reload = async () => {
          await page.goto(u, { waitUntil: "load" });
          if (forceLang) await page.evaluate((l) => document.documentElement.setAttribute("lang", l), forceLang);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
        };
        const d = await dispatchRules(packRules, { page, locale, snapshot: r.snapshot, thresholds, reload, importPeer });
        // with --a11y the full axe run already reports these violations; keep one finding per axe rule + element
        const seen = new Set((axeNative ?? []).map((f) => `${f.ruleId.slice(4)}|${f.selector}`));
        const kindOf = new Map(packRules.map((x) => [x.id, x.check.kind]));
        const kept = d.findings.filter((f) => !(kindOf.get(f.ruleId) === "axe" && seen.has(`${f.observed}|${f.selector}`)));
        kept.forEach((f) => localeOf.set(f, locale));
        packFindings.push(...kept);
        manual.push(...d.manual);
        scopedExtra.push(...d.findings.map((f) => f.selector));
      }
      if (axeNative) {
        axeByLocale[locale] = axeNative;
        axeNative.forEach((f) => localeOf.set(f, locale));
        scopedExtra.push(...axeNative.map((f) => f.selector));
      }
      await recordScope(locale, [...r.snapshot.elements.map((e) => e.selector), ...scopedExtra]);
    };
    const mode = options.mode;
    if (mode.kind === "single") {
      await take("auto", url);
    } else if (mode.kind === "ja-url") {
      await take("en", url);
      await take("ja", normalizeUrl(mode.jaUrl));
    } else if (mode.kind === "lang-param") {
      await take("en", withParam(url, mode.param, "en"));
      await take("ja", withParam(url, mode.param, "ja"));
    } else {
      await take("en", url, "en");
      await take("ja", url, "ja");
    }

    const findings: Finding[] = [];
    // Snapshot rules a loaded pack already selects run through the pack, so they are not reported twice.
    // Only for the locales the pack rule covers: a pack copy limited to ja does not run on an en page that holds a lang=ja section.
    for (const [loc, snap] of Object.entries(snapshots) as Array<["en" | "ja", StyleSnapshot]>) {
      const covered = new Set(packRules.filter((r) => r.check.kind === "snapshot" && ruleAppliesTo(r, loc)).map((r) => r.check.params?.rule));
      const own = runRules(snap, { guardrails, thresholds, rules: ALL_RULES.filter((r) => !covered.has(r.id)) });
      own.forEach((f) => localeOf.set(f, loc));
      findings.push(...own);
    }
    if (snapshots.en && snapshots.ja) {
      findings.push(...runPairRules(snapshots.en, snapshots.ja, { guardrails, thresholds, rules: ALL_PAIR_RULES }));
    }
    for (const f of Object.values(axeByLocale)) if (f) findings.push(...f);
    findings.push(...packFindings);
    const judgeInput = options.judge
      ? {
          rules: packRules.length ? packRules : loadPacks(["core"]),
          rubrics: Object.fromEntries(guardrails.map((g) => [g.id, (g as unknown as { summary_en?: string }).summary_en ?? g.id])),
          screenshots: judgeShots,
        }
      : undefined;
    const today = options.today ?? new Date().toISOString().slice(0, 10);
    const waivers = toWaivers(exceptions, today);
    for (const f of findings) {
      // A pair finding concerns both pages, so it is in scope when its element is in scope on either.
      const locs = localeOf.has(f) ? [localeOf.get(f)!] : (["en", "ja"] as const);
      const w = activeWaiverFor(f, waivers, (wv, fi) => locs.some((l) => scopeMatches.get(wv.selector!)?.has(scopeKey(l, fi.selector)) ?? false));
      if (w) f.waived = { owner: w.owner, expires: w.expires, reason: w.reason };
    }
    const compliance = packRules.length || waivers.length
      ? buildCompliance({ rules: packRules, locales: (Object.keys(snapshots) as Array<"en" | "ja">).sort(), findings, manual, waivers, pairRules: ALL_PAIR_RULES, today })
      : undefined;
    findings.push(...expiredWaiverFindings(waivers));
    const elements: CheckResult["elements"] = {};
    for (const [loc, snap] of Object.entries(snapshots) as Array<["en" | "ja", StyleSnapshot]>) elements[loc] = countElements(snap);
    const counted = findings.filter((f) => !f.waived);
    const count = (s: string) => counted.filter((f) => f.severity === s).length;
    const result: CheckResult = {
      url,
      mode: mode.kind,
      locales: (Object.keys(snapshots) as Array<"en" | "ja">).sort(),
      snapshots,
      screenshots,
      findings,
      manual,
      ...(compliance ? { compliance } : {}),
      elements,
      summary: { must: count("must"), should: count("should"), may: count("may"), total: counted.length, per_100_ja: per100Ja(findings, elements) },
    };
    return { result, judgeInput };
  } finally {
    await browser.close();
  }
}

export interface SiteArgs {
  pagesFile: string;
  viewports: Viewport[];
  jaPattern?: string;
}

export function parseArgs(argv: string[]): { options: CheckOptions; out: string; site?: SiteArgs } | { help: true } {
  let url: string | undefined;
  let mode: LocaleMode = { kind: "single" };
  let out = "enja-report.json";
  let screenshots = true;
  let a11y = false;
  let judge = false;
  const rulePacks: string[] = [];
  let manifest: string | undefined;
  let today: string | undefined;
  let pagesFile: string | undefined;
  let jaPattern: string | undefined;
  const viewports: Viewport[] = [];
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
    else if (a === "--no-screenshots") screenshots = false;
    else if (a === "--a11y") a11y = true;
    else if (a === "--judge") judge = true;
    else if (a === "--rule-pack") rulePacks.push(next());
    else if (a === "--manifest") manifest = next();
    else if (a === "--today") today = next();
    else if (a === "--pages") pagesFile = next();
    else if (a === "--viewport") viewports.push(parseViewport(next()));
    else if (a === "--ja-pattern") jaPattern = next();
    else if (a.startsWith("-")) throw new Error(`Unknown option ${a}`);
    else if (!url) url = a;
    else throw new Error(`Unexpected argument ${a}`);
  }
  if (!url) throw new Error("Missing <url>");
  if (jaPattern && !pagesFile) throw new Error("--ja-pattern needs --pages");
  if (pagesFile && mode.kind === "ja-url") throw new Error("--ja-url is for one page; with --pages use --ja-pattern, locales.routes in the manifest, --lang-param or --set-lang");
  if (viewports.length > 1 && !pagesFile) throw new Error("More than one --viewport needs --pages");
  const options: CheckOptions = { url, mode, screenshots, a11y, rulePacks, manifest, today, judge, ...(!pagesFile && viewports.length === 1 ? { viewport: viewports[0] } : {}) };
  return { options, out, ...(pagesFile ? { site: { pagesFile, viewports, jaPattern } } : {}) };
}

const HELP = `Usage: enja check <url|file> [--ja-url <url> | --lang-param <name> | --set-lang] [--out <file>]

  --ja-url <url>       Page in Japanese; <url> is the English page
  --lang-param <name>  Load <url> with ?<name>=en and ?<name>=ja
  --set-lang           Load <url> twice and force <html lang> to en / ja
  --out <file>         JSON report path (default: enja-report.json); the HTML report is written beside it
  --a11y               Also run axe-core (WCAG 2.2 AA) per locale; violations join the findings as axe:<rule>
  --judge              Advisory LLM judge of visual-review rules from the screenshots (needs ANTHROPIC_API_KEY); never changes the exit code
  --rule-pack <ref>    Also run a rule pack (built-in id or .yaml/.json path); repeatable. manual rules are listed, not judged
  --manifest <file>    Use rule_packs from a project-guardrails.yaml (built-in ids or ./local.yaml paths relative to it)
  --today <YYYY-MM-DD> Date used to judge waiver expiry (default: today); expired waivers fail the run
  --pages <file>       Check many pages: <url> is the site's base URL, the file lists one EN path per line (# comments allowed).
                       JA URLs come from --ja-pattern, else locales.routes in --manifest, else --lang-param / --set-lang.
                       Writes one combined JSON + HTML report with per-page sections and totals
  --ja-pattern <p>     With --pages: JA path pattern, e.g. '/ja{path}'
  --viewport <WxH>     Viewport size, repeatable (default 1280x800); with --pages every page runs at every viewport
  --no-screenshots     Skip screenshots (HTML report has the findings table only)
Without a locale option only the page as served is checked (no EN/JA pair rules).
Exits 1 when any must finding is reported.`;

/** `enja check` entry; returns the process exit code (0 clean, 1 must findings). Throws on usage errors. */
export async function checkMain(argv: string[]): Promise<number> {
  const parsed = parseArgs(argv);
  if ("help" in parsed) {
    console.log(HELP);
    return 0;
  }
  if (parsed.site) {
    const { siteMain } = await import("./check-site.js");
    return siteMain({ base: parsed.options, ...parsed.site }, parsed.out);
  }
  const result = await runCheck(parsed.options);
  const report = {
    url: result.url,
    mode: result.mode,
    locales: result.locales,
    elements: result.elements,
    summary: result.summary,
    findings: result.findings,
    manual: result.manual,
    ...(result.advisory ? { advisory: result.advisory } : {}),
    ...(result.compliance ? { compliance: result.compliance } : {}),
  };
  fs.writeFileSync(parsed.out, JSON.stringify(report, null, 2) + "\n");
  const htmlPath = parsed.out.replace(/\.json$/i, "") + ".html";
  const details = readAssetJson<any>("guardrails.json").guardrails as GuardrailDetail[];
  fs.writeFileSync(
    htmlPath,
    renderHtmlReport({
      url: result.url,
      findings: result.findings,
      summary: result.summary,
      elements: result.elements,
      screenshots: result.screenshots,
      guardrails: details,
      manual: result.manual,
      complianceHtml: result.compliance ? renderComplianceHtml(result.compliance) : undefined,
      guardrailBase: REPO_BLOB_URL,
    }),
  );
  for (const f of result.findings) console.log(`${f.waived ? "WAIVED" : f.severity.toUpperCase().padEnd(6)} ${f.ruleId}  ${f.selector} [${f.lang || "-"}]${f.affected && f.affected > 1 ? ` (${f.affected} elements)` : ""}  ${f.message}`);
  for (const j of result.advisory ?? []) console.log(`ADVISORY ${j.ruleId}  ${j.verdict}  ${j.rationale}`);
  console.log(`${result.summary.total} finding(s): ${result.summary.must} must, ${result.summary.should} should, ${result.summary.may} may -> ${parsed.out}, ${htmlPath}`);
  return result.summary.must > 0 ? 1 : 0;
}
