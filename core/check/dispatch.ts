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
    const roots = Array.from(document.querySelectorAll(sel));
    const out: Array<{ lang: string; text: string; selector: string }> = [];
    for (const root of roots) {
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
    }
    return out;
  }, scope);
}

const langMatches = (chunkLang: string, locale: "en" | "ja") => {
  const l = chunkLang.toLowerCase().split("-")[0];
  return l === "" ? true : l === locale;
};

interface DomProblem {
  selector: string;
  problem: string;
}

/**
 * dom params: selector (required) plus any of
 *  - attribute: each match must have it non-empty (attribute_equals: and it must equal this value)
 *  - pattern_accepts: each match's `pattern` attribute must fully match every sample string
 *  - text_matches: each match's text must match this regex
 *  - requires: when something matches, this selector must also exist in the document
 *    (or_text: regex alternatively satisfied by the text of the match's fieldset/form)
 *  - forbidden: any match is a finding
 * With none of these, at least one element must match.
 */
async function runDom(rule: PackRule, ctx: DispatchContext): Promise<Finding[]> {
  const args = {
    selector: requireParam<string>(rule, "selector"),
    attribute: param<string>(rule, "attribute"),
    equals: param<string>(rule, "attribute_equals"),
    samples: param<string[]>(rule, "pattern_accepts"),
    textMatches: param<string>(rule, "text_matches"),
    requires: param<string>(rule, "requires"),
    orText: param<string>(rule, "or_text"),
    forbidden: param<boolean>(rule, "forbidden") ?? false,
  };
  const problems = await ctx.page.evaluate((a) => {
    const out: Array<{ selector: string; problem: string }> = [];
    const els = Array.from(document.querySelectorAll(a.selector));
    if (!els.length) {
      const bare = !a.attribute && !a.samples && !a.requires && !a.forbidden && !a.textMatches;
      return bare ? [{ selector: a.selector, problem: 'no element matches "' + a.selector + '"' }] : out;
    }
    const required = a.requires ? document.querySelector(a.requires) : null;
    for (const el of els) {
      const name = el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.getAttribute("name") ? '[name="' + el.getAttribute("name") + '"]' : "");
      if (a.forbidden) out.push({ selector: name, problem: 'must not appear' });
      if (a.attribute) {
        const v = (el.getAttribute(a.attribute) ?? "").trim();
        if (v === "") out.push({ selector: name, problem: "missing " + a.attribute });
        else if (a.equals !== undefined && v !== a.equals) out.push({ selector: name, problem: a.attribute + '="' + v + '", expected "' + a.equals + '"' });
      }
      if (a.textMatches && !new RegExp(a.textMatches, "u").test((el.textContent ?? "").trim())) {
        out.push({ selector: name, problem: 'text "' + (el.textContent ?? "").trim() + '" does not match /' + a.textMatches + "/" });
      }
      if (a.samples) {
        const pat = el.getAttribute("pattern");
        if (!pat) out.push({ selector: name, problem: "missing pattern" });
        else {
          const re = new RegExp("^(?:" + pat + ")$", "u");
          const rejected = a.samples.filter((x) => !re.test(x));
          if (rejected.length) out.push({ selector: name, problem: "pattern rejects " + rejected.join(", ") });
        }
      }
      if (a.requires && !required) {
        const scope = el.closest("fieldset") ?? el.closest("form") ?? document.body;
        const textOk = a.orText ? new RegExp(a.orText, "u").test(scope.textContent ?? "") : false;
        if (!textOk) out.push({ selector: name, problem: 'needs "' + a.requires + '"' + (a.orText ? " or text /" + a.orText + "/" : "") });
      }
    }
    return out;
  }, args);
  return (problems as DomProblem[]).map((p) => finding(rule, ctx, p.selector, `${rule.title}: ${p.problem}`));
}

export interface GlossaryEntry {
  preferred: string;
  variants: string[];
}

/** Variant spellings found in text, ignoring spans that are already the preferred spelling (ユーザ inside ユーザー). */
export function glossaryHits(text: string, glossary: GlossaryEntry[]): Array<{ variant: string; preferred: string }> {
  const hits: Array<{ variant: string; preferred: string }> = [];
  for (const entry of glossary) {
    const masked = text.split(entry.preferred).join("\u0000");
    for (const variant of entry.variants) {
      if (masked.includes(variant)) hits.push({ variant, preferred: entry.preferred });
    }
  }
  return hits;
}

type TextlintFn = (text: string, ruleIds: string[]) => Promise<Array<{ ruleId: string; message: string; line: number }>>;

/** Loads textlint lazily: it is an optional peer dependency, so a missing install returns undefined. */
async function loadTextlint(): Promise<TextlintFn | undefined> {
  try {
    const { TextlintKernel } = (await import("@textlint/kernel")) as any;
    const plugin = (await import("@textlint/textlint-plugin-text")) as any;
    const unwrap = (m: any) => m?.default?.default ?? m?.default ?? m;
    const kernel = new TextlintKernel();
    return async (text, ruleIds) => {
      const rules = [];
      for (const id of ruleIds) rules.push({ ruleId: id, rule: unwrap(await import(`textlint-rule-${id}`)) });
      const res = await kernel.lintText(text, { ext: ".txt", filePath: "microcopy.txt", plugins: [{ pluginId: "text", plugin: unwrap(plugin) }], rules });
      return res.messages;
    };
  } catch {
    return undefined;
  }
}

/**
 * text params: scope (CSS, default body) and one of
 *  - pattern (+ flags): a chunk that matches is a finding
 *  - glossary: [{preferred, variants[]}]: a variant spelling is a finding (表記ゆれ)
 *  - engine "textlint" + textlint_rules: the named textlint rules lint all text of the locale as one
 *    document (so です・ます consistency is judged across the whole page). When textlint is not
 *    installed the rule is reported as needs-review, never as passed.
 */
async function runText(rule: PackRule, ctx: DispatchContext, manual: ManualItem[]): Promise<Finding[]> {
  const chunks = (await extractText(ctx.page, param<string>(rule, "scope") ?? "body")).filter((c) => langMatches(c.lang, ctx.locale));
  const out: Finding[] = [];

  if (param<string>(rule, "engine") === "textlint") {
    const lint = await loadTextlint();
    if (!lint) {
      manual.push({ ruleId: rule.id, title: `${rule.title} (textlint not installed; run npm i -D @textlint/kernel @textlint/textlint-plugin-text ${(param<string[]>(rule, "textlint_rules") ?? []).map((r) => `textlint-rule-${r}`).join(" ")})`, title_ja: rule.title_ja, severity: sev(rule.severity), lang: ctx.locale });
      return out;
    }
    const doc = chunks.map((c) => c.text.replace(/\s+/g, " ")).join("\n\n");
    for (const m of await lint(doc, requireParam<string[]>(rule, "textlint_rules"))) {
      const chunk = chunks[Math.min(chunks.length - 1, Math.floor((m.line - 1) / 2))];
      out.push(finding(rule, ctx, chunk?.selector ?? "body", `${rule.title}: ${m.message.split("\n")[0]}`, { observed: m.ruleId }));
    }
    return out;
  }

  const glossary = param<GlossaryEntry[]>(rule, "glossary");
  if (glossary) {
    for (const c of chunks) {
      for (const h of glossaryHits(c.text, glossary)) {
        out.push(finding(rule, ctx, c.selector, `${rule.title}: "${h.variant}" should be "${h.preferred}"`, { observed: h.variant, expected: h.preferred }));
      }
    }
    return out;
  }

  const re = new RegExp(requireParam<string>(rule, "pattern"), param<string>(rule, "flags") ?? "u");
  for (const c of chunks) {
    const m = re.exec(c.text);
    if (m) out.push(finding(rule, ctx, c.selector, `${rule.title}: found "${m[0]}"`, { observed: m[0] }));
  }
  return out;
}

/**
 * interaction params: selector (required) and action:
 *  - focus | click | hover (default focus): then expect_selector must be visible
 *  - ime-enter: dispatch compositionstart on the match, press Enter, and require that no
 *    submit event fired and the URL did not change
 *  - normalize: type `input` into every match, blur, and require the value not to match
 *    `reject_pattern` (e.g. full-width digits)
 */
async function runInteraction(rule: PackRule, ctx: DispatchContext): Promise<Finding[]> {
  const selector = requireParam<string>(rule, "selector");
  const action = param<string>(rule, "action") ?? "focus";
  const targets = ctx.page.locator(selector);
  const count = await targets.count();
  if (count === 0) return [finding(rule, ctx, selector, `${rule.title}: no element matches "${selector}"`)];

  if (action === "ime-enter") {
    const target = targets.first();
    await ctx.page.evaluate(() => {
      const w = window as unknown as { __dsbSubmits?: number };
      w.__dsbSubmits = 0;
      document.addEventListener("submit", () => { w.__dsbSubmits = (w.__dsbSubmits ?? 0) + 1; }, true);
    });
    const before = ctx.page.url();
    await target.focus();
    await target.dispatchEvent("compositionstart");
    await ctx.page.keyboard.press("Enter");
    await target.dispatchEvent("compositionend");
    const submits = await ctx.page.evaluate(() => (window as unknown as { __dsbSubmits?: number }).__dsbSubmits ?? 0);
    const navigated = ctx.page.url() !== before;
    return submits > 0 || navigated
      ? [finding(rule, ctx, selector, `${rule.title}: Enter during IME composition ${navigated ? "navigated" : "submitted the form"}`, { observed: navigated ? "navigation" : `${submits} submit(s)`, expected: "no submit" })]
      : [];
  }

  if (action === "normalize") {
    const input = requireParam<string>(rule, "input");
    const reject = new RegExp(requireParam<string>(rule, "reject_pattern"), "u");
    const out: Finding[] = [];
    for (let i = 0; i < count; i++) {
      const el = targets.nth(i);
      await el.fill(input);
      await el.blur();
      const value = await el.inputValue();
      if (reject.test(value)) {
        out.push(finding(rule, ctx, `${selector} [${i}]`, `${rule.title}: full-width input was not normalised`, { observed: value, expected: "half-width value" }));
      }
    }
    return out;
  }

  const expect = requireParam<string>(rule, "expect_selector");
  const target = targets.first();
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
        result.findings.push(...(await runText(rule, ctx, result.manual)));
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
