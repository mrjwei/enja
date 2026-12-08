/**
 * Dispatch rule-pack rules to a check engine by `check.kind`, per locale, against
 * one already-loaded Playwright page. Kinds: snapshot, axe, interaction, dom, text, manual.
 */
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "playwright";
import type { PackRule } from "../rules/load.js";
import type { StyleSnapshot } from "./snapshot.js";
import type { Thresholds } from "./thresholds.js";
import { ALL_RULES } from "./rules/all.js";
import type { Finding, Severity } from "./rules/index.js";

export interface ManualItem {
  ruleId: string;
  title: string;
  title_ja: string;
  severity: Severity;
  lang: string;
}

export interface DispatchContext {
  page: Page;
  locale: "en" | "ja";
  snapshot: StyleSnapshot;
  thresholds: Thresholds;
}

export interface DispatchResult {
  findings: Finding[];
  manual: ManualItem[];
}

export interface TextChunk {
  lang: string;
  text: string;
  selector: string;
}

const sev = (s: PackRule["severity"]): Severity => (s === "avoid" ? "should" : s);

export function ruleAppliesTo(rule: PackRule, locale: "en" | "ja"): boolean {
  return rule.locales.includes("both") || rule.locales.includes(locale);
}

function finding(rule: PackRule, ctx: DispatchContext, selector: string, message: string, extra: Partial<Finding> = {}): Finding {
  return {
    ruleId: rule.id,
    guardrailId: rule.guardrail_id ?? "",
    severity: sev(rule.severity),
    selector,
    lang: ctx.locale,
    message,
    ...extra,
  };
}

function param<T>(rule: PackRule, key: string): T | undefined {
  return rule.check.params?.[key] as T | undefined;
}

function requireParam<T>(rule: PackRule, key: string): T {
  const v = param<T>(rule, key);
  if (v === undefined) throw new Error(`Rule ${rule.id}: check.params.${key} is required for kind "${rule.check.kind}"`);
  return v;
}

/** Text of every text node grouped by its nearest lang, so text rules can be applied per language. */
export async function extractText(page: Page, scope = "body"): Promise<TextChunk[]> {
  return page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return [];
    const out: Array<{ lang: string; text: string; selector: string }> = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const text = (n.textContent ?? "").trim();
      const el = n.parentElement;
      if (!text || !el || ["SCRIPT", "STYLE", "NOSCRIPT"].includes(el.tagName)) continue;
      // inline path building: a named inner helper would pull tsx's __name into the page context
      const parts: string[] = [];
      for (let e: Element | null = el; e && e !== document.documentElement; e = e.parentElement) {
        const same = e.parentElement ? Array.from(e.parentElement.children).filter((c) => c.tagName === e!.tagName) : [e];
        parts.unshift(e.tagName.toLowerCase() + (same.length > 1 ? ":nth-of-type(" + (same.indexOf(e) + 1) + ")" : ""));
      }
      out.push({ lang: el.closest("[lang]")?.getAttribute("lang") ?? document.documentElement.lang ?? "", text, selector: parts.join(" > ") });
    }
    return out;
  }, scope);
}

const langMatches = (chunkLang: string, locale: "en" | "ja") => {
  const l = chunkLang.toLowerCase().split("-")[0];
  return l === "" ? true : l === locale;
};

async function runDom(rule: PackRule, ctx: DispatchContext): Promise<Finding[]> {
  const selector = requireParam<string>(rule, "selector");
  const attribute = param<string>(rule, "attribute");
  const forbidden = param<boolean>(rule, "forbidden") ?? false;
  const matches = await ctx.page.evaluate(
    ({ selector, attribute }) =>
      Array.from(document.querySelectorAll(selector)).map((el, i) => ({
        selector: `${selector} [${i}]`,
        value: attribute ? (el.getAttribute(attribute) ?? "").trim() : "",
      })),
    { selector, attribute },
  );
  if (forbidden) return matches.map((m) => finding(rule, ctx, m.selector, `${rule.title}: "${selector}" must not appear`));
  if (attribute) {
    return matches.filter((m) => m.value === "").map((m) => finding(rule, ctx, m.selector, `${rule.title}: missing ${attribute}`, { expected: `${attribute} set` }));
  }
  return matches.length ? [] : [finding(rule, ctx, selector, `${rule.title}: no element matches "${selector}"`)];
}

async function runText(rule: PackRule, ctx: DispatchContext): Promise<Finding[]> {
  const re = new RegExp(requireParam<string>(rule, "pattern"), param<string>(rule, "flags") ?? "u");
  const chunks = await extractText(ctx.page, param<string>(rule, "scope") ?? "body");
  const out: Finding[] = [];
  for (const c of chunks) {
    if (!langMatches(c.lang, ctx.locale)) continue;
    const m = re.exec(c.text);
    if (m) out.push(finding(rule, ctx, c.selector, `${rule.title}: found "${m[0]}"`, { observed: m[0] }));
  }
  return out;
}

async function runInteraction(rule: PackRule, ctx: DispatchContext): Promise<Finding[]> {
  const selector = requireParam<string>(rule, "selector");
  const action = param<string>(rule, "action") ?? "focus";
  const expect = requireParam<string>(rule, "expect_selector");
  const target = ctx.page.locator(selector).first();
  if ((await target.count()) === 0) return [finding(rule, ctx, selector, `${rule.title}: no element matches "${selector}"`)];
  if (action === "click") await target.click();
  else if (action === "hover") await target.hover();
  else await target.focus();
  const visible = await ctx.page.locator(expect).first().isVisible();
  return visible ? [] : [finding(rule, ctx, selector, `${rule.title}: after ${action}, "${expect}" is not visible`, { expected: `${expect} visible` })];
}

async function runAxe(rule: PackRule, ctx: DispatchContext): Promise<Finding[]> {
  const rules = requireParam<string[]>(rule, "rules");
  const { violations } = await new AxeBuilder({ page: ctx.page }).withRules(rules).analyze();
  return violations.flatMap((v) =>
    v.nodes.slice(0, 5).map((n) => finding(rule, ctx, n.target.map(String).join(" "), v.help, { observed: v.id })),
  );
}

function runSnapshot(rule: PackRule, ctx: DispatchContext): Finding[] {
  const id = requireParam<string>(rule, "rule");
  const impl = ALL_RULES.find((r) => r.id === id);
  if (!impl) throw new Error(`Rule ${rule.id}: unknown snapshot rule "${id}"`);
  return impl.run(ctx.snapshot, { thresholds: ctx.thresholds }).map((raw) =>
    finding(rule, ctx, raw.element.selector, raw.message, { lang: raw.element.lang, observed: raw.observed, expected: raw.expected }),
  );
}

/** Run every rule that applies to ctx.locale; manual rules go to the checklist, never to findings. */
export async function dispatchRules(rules: PackRule[], ctx: DispatchContext): Promise<DispatchResult> {
  const result: DispatchResult = { findings: [], manual: [] };
  for (const rule of rules) {
    if (!ruleAppliesTo(rule, ctx.locale)) continue;
    switch (rule.check.kind) {
      case "manual":
        result.manual.push({ ruleId: rule.id, title: rule.title, title_ja: rule.title_ja, severity: sev(rule.severity), lang: ctx.locale });
        break;
      case "dom":
        result.findings.push(...(await runDom(rule, ctx)));
        break;
      case "text":
        result.findings.push(...(await runText(rule, ctx)));
        break;
      case "interaction":
        result.findings.push(...(await runInteraction(rule, ctx)));
        break;
      case "axe":
        result.findings.push(...(await runAxe(rule, ctx)));
        break;
      case "snapshot":
        result.findings.push(...runSnapshot(rule, ctx));
        break;
    }
  }
  return result;
}
