/**
 * Dispatch rule-pack rules to a check engine by `check.kind`, per locale, against
 * one already-loaded Playwright page. Kinds: snapshot, axe, interaction, dom, text, manual.
 */
import type { Page } from "playwright";
import type { PackRule } from "../rules/load.js";
import type { StyleSnapshot } from "./snapshot.js";
import type { Thresholds } from "./thresholds.js";
import { ALL_RULES } from "./rules/all.js";
import { groupByCause, type Finding, type Severity } from "./rules/index.js";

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
  /** Reloads the snapshot page (same URL, same forced lang) so interaction rules never leave state behind. */
  reload?: () => Promise<void>;
  /**
   * Imports an optional peer (textlint, @axe-core/playwright). The CLI passes one that resolves from the
   * user's project first; the default is a plain import from this module's location.
   */
  importPeer?: (pkg: string) => Promise<any>;
}

const defaultImportPeer = (pkg: string) => import(/* @vite-ignore */ pkg);

const isModuleNotFound = (e: unknown) =>
  (e as NodeJS.ErrnoException)?.code === "ERR_MODULE_NOT_FOUND" || /Cannot find (module|package)/.test(String((e as Error)?.message));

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
    const all = Array.from(document.querySelectorAll(sel));
    // a match nested in another match would have its text read twice
    const roots = all.filter((r) => !all.some((o) => o !== r && o.contains(r)));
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

/** Compiles a rule-author regex; returns undefined when it is invalid under every tried flag set. */
function compileRegex(src: string, flags?: string): RegExp | undefined {
  // g/y make exec() stateful across chunks, so they are never wanted here
  const given = flags?.replace(/[gy]/g, "");
  for (const f of given !== undefined ? [given] : ["u", "v"]) {
    try {
      return new RegExp(src, f);
    } catch {
      /* try the next flag set */
    }
  }
  return undefined;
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
    requiresInForm: param<string>(rule, "requires_scope") === "form",
    orText: param<string>(rule, "or_text"),
    forbidden: param<boolean>(rule, "forbidden") ?? false,
  };
  const flagsFor = (src?: string) => (src === undefined ? "u" : compileRegex(src)?.flags);
  const textFlags = flagsFor(args.textMatches);
  const orFlags = flagsFor(args.orText);
  for (const [what, src, flags] of [["text_matches", args.textMatches, textFlags], ["or_text", args.orText, orFlags]] as const) {
    if (flags === undefined) return [finding(rule, ctx, args.selector, `${rule.title}: invalid ${what} /${src}/`)];
  }
  const pageArgs = { ...args, textFlags, orFlags };
  const problems = await ctx.page.evaluate((a) => {
    const out: Array<{ selector: string; problem: string }> = [];
    const els = Array.from(document.querySelectorAll(a.selector));
    if (!els.length) {
      const bare = !a.attribute && !a.samples && !a.requires && !a.forbidden && !a.textMatches;
      return bare ? [{ selector: a.selector, problem: 'no element matches "' + a.selector + '"' }] : out;
    }
    for (const el of els) {
      const name = el.tagName.toLowerCase() + (el.id ? "#" + el.id : el.getAttribute("name") ? '[name="' + el.getAttribute("name") + '"]' : "");
      if (a.forbidden) out.push({ selector: name, problem: 'must not appear' });
      if (a.attribute) {
        const v = (el.getAttribute(a.attribute) ?? "").trim();
        if (v === "") out.push({ selector: name, problem: "missing " + a.attribute });
        else if (a.equals !== undefined && v !== a.equals) out.push({ selector: name, problem: a.attribute + '="' + v + '", expected "' + a.equals + '"' });
      }
      if (a.textMatches && !new RegExp(a.textMatches, a.textFlags).test((el.textContent ?? "").trim())) {
        out.push({ selector: name, problem: 'text "' + (el.textContent ?? "").trim() + '" does not match /' + a.textMatches + "/" });
      }
      if (a.samples) {
        const pat = el.getAttribute("pattern");
        // no pattern means no constraint to test: the field accepts any input
        if (pat) {
          // HTML compiles pattern with the v flag; u is a lenient fallback
          let re: RegExp | undefined;
          try {
            re = new RegExp("^(?:" + pat + ")$", "v");
          } catch {
            try {
              re = new RegExp("^(?:" + pat + ")$", "u");
            } catch {
              re = undefined;
            }
          }
          if (!re) out.push({ selector: name, problem: "invalid pattern " + pat });
          else {
            const rx = re;
            const rejected = a.samples.filter((x) => !rx.test(x));
            if (rejected.length) out.push({ selector: name, problem: "pattern rejects " + rejected.join(", ") });
          }
        }
      }
      const required = a.requires ? (a.requiresInForm ? el.closest("form") ?? document : document).querySelector(a.requires) : null;
      if (a.requires && !required) {
        const scope = el.closest("fieldset") ?? el.closest("form") ?? document.body;
        const textOk = a.orText ? new RegExp(a.orText, a.orFlags).test(scope.textContent ?? "") : false;
        if (!textOk) out.push({ selector: name, problem: 'needs "' + a.requires + '"' + (a.orText ? " or text /" + a.orText + "/" : "") });
      }
    }
    return out;
  }, pageArgs);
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
      // a variant that continues into more katakana is a different word (ユーザビリティ is not ユーザ)
      const re = new RegExp(variant.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![ァ-ヶー])", "u");
      if (re.test(masked)) hits.push({ variant, preferred: entry.preferred });
    }
  }
  return hits;
}

type TextlintFn = (text: string, ruleIds: string[]) => Promise<Array<{ ruleId: string; message: string; line: number }>>;

/** Loads textlint lazily: it is an optional peer dependency, so a missing install returns undefined. */
async function loadTextlint(importPeer: (pkg: string) => Promise<any>): Promise<TextlintFn | undefined> {
  try {
    const { TextlintKernel } = (await importPeer("@textlint/kernel")) as any;
    const plugin = (await importPeer("@textlint/textlint-plugin-text")) as any;
    const unwrap = (m: any) => m?.default?.default ?? m?.default ?? m;
    const kernel = new TextlintKernel();
    return async (text, ruleIds) => {
      const rules = [];
      for (const id of ruleIds) rules.push({ ruleId: id, rule: unwrap(await importPeer(`textlint-rule-${id}`)) });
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
 *    document (so です・ます consistency is judged across the whole page). When textlint or a rule
 *    package is not installed the rule is reported as needs-review, never as passed.
 * glossary may set mixed_only: a variant is reported only when the page also uses the preferred form.
 */
async function runText(rule: PackRule, ctx: DispatchContext, manual: ManualItem[]): Promise<Finding[]> {
  const chunks = (await extractText(ctx.page, param<string>(rule, "scope") ?? "body")).filter((c) => langMatches(c.lang, ctx.locale));
  const out: Finding[] = [];

  if (param<string>(rule, "engine") === "textlint") {
    const lint = await loadTextlint(ctx.importPeer ?? defaultImportPeer);
    if (!lint) {
      manual.push({ ruleId: rule.id, title: `${rule.title} (textlint not installed; run npm i -D @textlint/kernel @textlint/textlint-plugin-text ${(param<string[]>(rule, "textlint_rules") ?? []).map((r) => `textlint-rule-${r}`).join(" ")})`, title_ja: rule.title_ja, severity: sev(rule.severity), lang: ctx.locale });
      return out;
    }
    const doc = chunks.map((c) => c.text.replace(/\s+/g, " ")).join("\n\n");
    let messages: Awaited<ReturnType<TextlintFn>>;
    try {
      messages = await lint(doc, requireParam<string[]>(rule, "textlint_rules"));
    } catch (e) {
      manual.push({ ruleId: rule.id, title: `${rule.title} (textlint could not run: ${e instanceof Error ? e.message.split("\n")[0] : String(e)})`, title_ja: rule.title_ja, severity: sev(rule.severity), lang: ctx.locale });
      return out;
    }
    for (const m of messages) {
      const chunk = chunks[Math.min(chunks.length - 1, Math.floor((m.line - 1) / 2))];
      out.push(finding(rule, ctx, chunk?.selector ?? "body", `${rule.title}: ${m.message.split("\n")[0]}`, { observed: m.ruleId }));
    }
    return out;
  }

  const fullGlossary = param<GlossaryEntry[]>(rule, "glossary");
  if (fullGlossary) {
    const glossary = param<boolean>(rule, "mixed_only")
      ? fullGlossary.filter((e) => chunks.some((c) => c.text.includes(e.preferred)))
      : fullGlossary;
    for (const c of chunks) {
      for (const h of glossaryHits(c.text, glossary)) {
        out.push(finding(rule, ctx, c.selector, `${rule.title}: "${h.variant}" should be "${h.preferred}"`, { observed: h.variant, expected: h.preferred }));
      }
    }
    return out;
  }

  const src = requireParam<string>(rule, "pattern");
  const re = compileRegex(src, param<string>(rule, "flags"));
  if (!re) return [finding(rule, ctx, param<string>(rule, "scope") ?? "body", `${rule.title}: invalid pattern /${src}/`)];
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
async function runInteraction(rule: PackRule, ctx: DispatchContext, manual: ManualItem[]): Promise<Finding[]> {
  const selector = requireParam<string>(rule, "selector");
  const action = param<string>(rule, "action") ?? "focus";
  const review = (why: string) =>
    manual.push({ ruleId: rule.id, title: `${rule.title} (could not be tested: ${why.split("\n")[0]})`, title_ja: rule.title_ja, severity: sev(rule.severity), lang: ctx.locale });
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
    let navigated = false;
    let submits = 0;
    try {
      await target.focus();
      await target.dispatchEvent("compositionstart");
      // The Enter that confirms a conversion reaches the page as keydown with isComposing=true and keyCode 229;
      // a form is correct when it ignores that event under either guard style.
      await target.evaluate((el) => {
        const init = { key: "Enter", code: "Enter", isComposing: true, bubbles: true, cancelable: true, composed: true } as KeyboardEventInit;
        for (const type of ["keydown", "keyup"]) {
          const ev = new KeyboardEvent(type, init);
          Object.defineProperty(ev, "keyCode", { value: 229 });
          Object.defineProperty(ev, "which", { value: 229 });
          el.dispatchEvent(ev);
        }
      });
      await target.dispatchEvent("compositionend");
      // a submit may navigate; let it settle before reading state
      await ctx.page.waitForLoadState("load", { timeout: 1500 }).catch(() => undefined);
      await ctx.page.waitForTimeout(100);
      navigated = ctx.page.url() !== before;
      submits = await ctx.page.evaluate(() => (window as unknown as { __dsbSubmits?: number }).__dsbSubmits ?? 0);
    } catch (e) {
      // the execution context is destroyed when the page navigated away
      if (/context was destroyed|navigation/i.test(String(e))) navigated = true;
      else {
        review(e instanceof Error ? e.message : String(e));
        return [];
      }
    }
    return submits > 0 || navigated
      ? [finding(rule, ctx, selector, `${rule.title}: Enter during IME composition ${navigated ? "navigated" : "submitted the form"}`, { observed: navigated ? "navigation" : `${submits} submit(s)`, expected: "no submit" })]
      : [];
  }

  if (action === "normalize") {
    const input = requireParam<string>(rule, "input");
    const rejectSrc = requireParam<string>(rule, "reject_pattern");
    const reject = compileRegex(rejectSrc);
    if (!reject) return [finding(rule, ctx, selector, `${rule.title}: invalid reject_pattern /${rejectSrc}/`)];
    const out: Finding[] = [];
    for (let i = 0; i < count; i++) {
      const el = targets.nth(i);
      try {
        // hidden, readonly and disabled inputs cannot be typed into; there is nothing to test
        if (!(await el.isVisible()) || !(await el.isEditable())) continue;
        await el.fill(input, { timeout: 2000 });
        await el.blur();
        const value = await el.inputValue();
        if (reject.test(value)) {
          out.push(finding(rule, ctx, `${selector} [${i}]`, `${rule.title}: full-width input was not normalised`, { observed: value, expected: "half-width value" }));
        }
      } catch (e) {
        review(`${selector} [${i}]: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
    return out;
  }

  const expect = requireParam<string>(rule, "expect_selector");
  try {
    const target = targets.first();
    if (action === "click") await target.click({ timeout: 3000 });
    else if (action === "hover") await target.hover({ timeout: 3000 });
    else await target.focus({ timeout: 3000 });
    await ctx.page.waitForLoadState("load", { timeout: 1500 }).catch(() => undefined);
    const visible = await ctx.page.locator(expect).first().isVisible();
    return visible ? [] : [finding(rule, ctx, selector, `${rule.title}: after ${action}, "${expect}" is not visible`, { expected: `${expect} visible` })];
  } catch (e) {
    review(e instanceof Error ? e.message : String(e));
    return [];
  }
}

async function runAxe(rule: PackRule, ctx: DispatchContext, manual: ManualItem[]): Promise<Finding[]> {
  const rules = requireParam<string[]>(rule, "rules");
  let AxeBuilder: typeof import("@axe-core/playwright").default;
  try {
    AxeBuilder = (await (ctx.importPeer ?? defaultImportPeer)("@axe-core/playwright")).default;
  } catch (e) {
    if (!isModuleNotFound(e)) throw e;
    // Optional peer: report the rule as needs-review with the install command, never as passed.
    manual.push({ ruleId: rule.id, title: `${rule.title} (@axe-core/playwright not installed; run npm i -D @axe-core/playwright)`, title_ja: rule.title_ja, severity: sev(rule.severity), lang: ctx.locale });
    return [];
  }
  const { violations } = await new AxeBuilder({ page: ctx.page }).withRules(rules).analyze();
  return violations.flatMap((v) =>
    v.nodes.slice(0, 5).map((n) => finding(rule, ctx, n.target.map(String).join(" "), v.help, { observed: v.id })),
  );
}

function runSnapshot(rule: PackRule, ctx: DispatchContext): Finding[] {
  const id = requireParam<string>(rule, "rule");
  const impl = ALL_RULES.find((r) => r.id === id);
  if (!impl) throw new Error(`Rule ${rule.id}: unknown snapshot rule "${id}"`);
  return groupByCause(impl, impl.run(ctx.snapshot, { thresholds: ctx.thresholds })).map((raw) =>
    finding(rule, ctx, raw.selector ?? raw.element.selector, raw.message, {
      lang: raw.element.lang,
      observed: raw.observed,
      expected: raw.expected,
      ...(raw.affected !== undefined ? { affected: raw.affected, samples: raw.samples } : {}),
    }),
  );
}

/**
 * Run every rule that applies to ctx.locale; manual rules go to the checklist, never to findings.
 * Interaction rules mutate the page (focus, clicks, typing, submits), so they run last and the page
 * is reloaded before each one and after the last one.
 */
export async function dispatchRules(rules: PackRule[], ctx: DispatchContext): Promise<DispatchResult> {
  const result: DispatchResult = { findings: [], manual: [] };
  const applicable = rules.filter((r) => ruleAppliesTo(r, ctx.locale));
  const ordered = [...applicable.filter((r) => r.check.kind !== "interaction"), ...applicable.filter((r) => r.check.kind === "interaction")];
  let interacted = false;
  for (const rule of ordered) {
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
        if (interacted) await ctx.reload?.();
        interacted = true;
        result.findings.push(...(await runInteraction(rule, ctx, result.manual)));
        break;
      case "axe":
        result.findings.push(...(await runAxe(rule, ctx, result.manual)));
        break;
      case "snapshot":
        result.findings.push(...runSnapshot(rule, ctx));
        break;
    }
  }
  if (interacted) await ctx.reload?.();
  return result;
}
