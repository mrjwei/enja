/**
 * Multi-page, multi-viewport checks: pure helpers for reading a pages file, mapping EN paths to JA URLs,
 * and combining per-page results into one report. No I/O, no browser.
 */
import { deriveJaUrl } from "../doctor/page.js";
import type { ManifestLocales } from "../layer/types.js";
import type { Judgment } from "./judge.js";
import type { Finding } from "./rules/index.js";

export const DEFAULT_VIEWPORT = { width: 1280, height: 800 } as const;

export interface Viewport {
  width: number;
  height: number;
}

/** `1280x800` -> {width, height}. Throws on anything else. */
export function parseViewport(spec: string): Viewport {
  const m = /^(\d{2,5})x(\d{2,5})$/i.exec(spec.trim());
  if (!m) throw new Error(`Invalid --viewport "${spec}"; expected WIDTHxHEIGHT such as 1280x800`);
  const width = Number(m[1]);
  const height = Number(m[2]);
  if (width < 200 || height < 200) throw new Error(`Invalid --viewport "${spec}"; both sides must be at least 200`);
  return { width, height };
}

export const viewportLabel = (v: Viewport): string => `${v.width}x${v.height}`;

/** One EN path per line; blank lines and `#` comments are ignored; duplicates are dropped, order kept. */
export function parsePagesFile(text: string): string[] {
  const out: string[] = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/\s+#.*$/, "").trim();
    if (!line || line.startsWith("#")) return;
    if (!line.startsWith("/")) throw new Error(`Pages file line ${i + 1}: "${line}" is not an absolute path (start it with "/")`);
    if (!out.includes(line)) out.push(line);
  });
  if (!out.length) throw new Error("Pages file lists no pages");
  return out;
}

/** `--ja-pattern '/ja{path}'`: substitute the EN path, then resolve against the base URL. */
export function applyJaPattern(pattern: string, enPath: string, base: string): string {
  if (!pattern.includes("{path}")) throw new Error(`--ja-pattern "${pattern}" must contain {path}`);
  const [pathPart, ...rest] = enPath.split(/(?=[?#])/);
  const jaPath = pattern.replace("{path}", pathPart) + rest.join("");
  return new URL(jaPath, base).href;
}

export type JaMapper = (enPath: string, enUrl: string) => string;

/** Pick how EN pages map to JA URLs: an explicit pattern wins, then `locales.routes`; otherwise none. */
export function jaMapper(base: string, jaPattern: string | undefined, locales: ManifestLocales | undefined): JaMapper | undefined {
  if (jaPattern) return (p) => applyJaPattern(jaPattern, p, base);
  const routes = locales?.routes;
  if (routes) return (_p, enUrl) => deriveJaUrl(enUrl, routes);
  return undefined;
}

export interface SiteEntry {
  page: string;
  viewport: string;
  url: string;
  jaUrl?: string;
  mode: string;
  locales: Array<"en" | "ja">;
  summary: { must: number; should: number; may: number; total: number; per_100_ja?: number | null };
  /** Element counts per locale: the denominators for per-100-JA-element rates. */
  elements?: Partial<Record<"en" | "ja", { total: number; ja: number; ja_text: number }>>;
  findings: Finding[];
  manual: unknown[];
  /** Judge verdicts (`--judge`); advisory only, never counted. */
  advisory?: Judgment[];
  compliance?: unknown;
}

export interface SiteSummary {
  pages: number;
  viewports: number;
  /** page x viewport results. */
  results: number;
  must: number;
  should: number;
  may: number;
  total: number;
  /** Results with at least one counted `must` finding. */
  failing: number;
}

/** Totals over all entries; waived findings are already excluded from each entry's summary. */
export function summarizeSite(entries: SiteEntry[]): SiteSummary {
  const sum = (k: "must" | "should" | "may" | "total") => entries.reduce((n, e) => n + e.summary[k], 0);
  return {
    pages: new Set(entries.map((e) => e.page)).size,
    viewports: new Set(entries.map((e) => e.viewport)).size,
    results: entries.length,
    must: sum("must"),
    should: sum("should"),
    may: sum("may"),
    total: sum("total"),
    failing: entries.filter((e) => e.summary.must > 0).length,
  };
}
