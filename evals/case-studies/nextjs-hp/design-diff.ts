/**
 * Design divergence between two builds (#200): computed styles of the key elements, EN and JA, and the CSS custom
 * property values each build ends up with. `diffStyles` is pure (tested); the CLI needs Playwright and two served builds.
 *
 *   npx tsx design-diff.ts AE1=http://localhost:3002 B1=http://localhost:3005 [--ja-pattern '/ja{path}'] [--out results/DESIGN-DIFF.md]
 */
import { writeFileSync } from "node:fs";

/** Elements compared, in a fixed order. */
export const KEY_SELECTORS = ["body", "h1", "h2", "h3", "nav", "nav a", "button", "main p", "[class*=card]"] as const;
/** Computed properties compared per element. */
export const STYLE_PROPS = ["font-family", "font-size", "font-weight", "line-height", "letter-spacing", "color", "background-color", "border-radius", "padding", "margin-top", "margin-bottom"] as const;

export type Snapshot = { styles: Record<string, Record<string, string> | null>; tokens: Record<string, string> };
export interface Difference { selector: string; property: string; a: string; b: string }

/** Differences between two snapshots; an element missing from one build is reported as one difference. */
export function diffStyles(a: Snapshot, b: Snapshot): { styles: Difference[]; tokens: Difference[]; compared: number } {
  const styles: Difference[] = [];
  let compared = 0;
  for (const sel of KEY_SELECTORS) {
    const x = a.styles[sel] ?? null, y = b.styles[sel] ?? null;
    if (!x && !y) continue;
    if (!x || !y) { compared++; styles.push({ selector: sel, property: "(element)", a: x ? "present" : "missing", b: y ? "present" : "missing" }); continue; }
    for (const p of STYLE_PROPS) { compared++; if (x[p] !== y[p]) styles.push({ selector: sel, property: p, a: x[p] ?? "", b: y[p] ?? "" }); }
  }
  const names = [...new Set([...Object.keys(a.tokens), ...Object.keys(b.tokens)])].sort();
  const tokens = names.filter((n) => a.tokens[n] !== b.tokens[n]).map((n) => ({ selector: ":root", property: n, a: a.tokens[n] ?? "(unset)", b: b.tokens[n] ?? "(unset)" }));
  return { styles, tokens, compared };
}

/** Markdown for one page: the share of compared values that differ, then the differences. */
export function diffMarkdown(title: string, d: ReturnType<typeof diffStyles>): string {
  const pct = d.compared ? Math.round((d.styles.length / d.compared) * 1000) / 10 : 0;
  const rows = (xs: Difference[]) => xs.map((x) => `| \`${x.selector}\` | \`${x.property}\` | \`${x.a}\` | \`${x.b}\` |`);
  return [`### ${title}`, "", `${d.styles.length} of ${d.compared} compared style values differ (${pct}%); ${d.tokens.length} custom property value(s) differ.`, "",
    ...(d.styles.length ? ["| Element | Property | A | B |", "|---|---|---|---|", ...rows(d.styles), ""] : []),
    ...(d.tokens.length ? ["Custom properties:", "", "| Element | Property | A | B |", "|---|---|---|---|", ...rows(d.tokens), ""] : [])].join("\n");
}

if (process.argv[1]?.endsWith("design-diff.ts")) {
  const { chromium } = await import("playwright");
  const { readFileSync } = await import("node:fs");
  const { dirname, join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const { applyJaPattern, parsePagesFile } = await import("../../../core/check/site.js");
  const here = dirname(fileURLToPath(import.meta.url));
  const args = process.argv.slice(2);
  const take = (f: string) => { const i = args.indexOf(f); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const ja = take("--ja-pattern") ?? "/ja{path}";
  const out = take("--out");
  const [A, B] = args.map((x) => x.split("=") as [string, string]);
  if (!A || !B) { console.error("usage: design-diff.ts A=url B=url [--ja-pattern p] [--out file]"); process.exit(2); }
  const pages = parsePagesFile(readFileSync(join(here, "pages.txt"), "utf8"));
  const browser = await chromium.launch();
  const snap = async (base: string, url: string): Promise<Snapshot> => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(url, { waitUntil: "networkidle" });
    const r = await page.evaluate(({ sels, props }) => {
      const styles: Record<string, Record<string, string> | null> = {};
      for (const sel of sels) {
        const el = document.querySelector(sel);
        if (!el) { styles[sel] = null; continue; }
        const cs = getComputedStyle(el);
        styles[sel] = Object.fromEntries(props.map((p) => [p, cs.getPropertyValue(p)]));
      }
      const tokens: Record<string, string> = {};
      const root = getComputedStyle(document.documentElement);
      for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRuleList; try { rules = sheet.cssRules; } catch { continue; }
        for (const rule of Array.from(rules)) if (rule instanceof CSSStyleRule && rule.selectorText === ":root") for (const n of Array.from(rule.style)) if (n.startsWith("--")) tokens[n] = root.getPropertyValue(n).trim();
      }
      return { styles, tokens };
    }, { sels: [...KEY_SELECTORS], props: [...STYLE_PROPS] });
    await page.close();
    void base;
    return r;
  };
  const md = [`## Design divergence ${A[0]} vs ${B[0]}`, ""];
  for (const [locale, mk] of [["EN", (p: string, b: string) => new URL(p, b).href], ["JA", (p: string, b: string) => applyJaPattern(ja, p, b)]] as const) {
    for (const p of pages) md.push(diffMarkdown(`${locale} ${p}`, diffStyles(await snap(A[1], mk(p, A[1])), await snap(B[1], mk(p, B[1])))));
  }
  await browser.close();
  if (out) writeFileSync(out, md.join("\n") + "\n"); else console.log(md.join("\n"));
}
