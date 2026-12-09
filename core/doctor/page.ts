import type { ManifestLocales } from "../layer/types.js";

export interface PageFacts {
  url: string;
  htmlLang: string | null;
  /** Japanese text outside any element declared as Japanese. */
  unlabeledJa: Array<{ selector: string; text: string }>;
  /** Language-switcher and current-page links. */
  stateful: Array<{ kind: "switcher" | "current"; selector: string; text: string; marked: boolean }>;
}

/**
 * Script evaluated in the page (Playwright `page.evaluate(script)`). A plain string, because a compiled
 * function would carry the bundler's helper calls into the page.
 */
export const PAGE_FACTS_SCRIPT = String.raw`(() => {
  const JA = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;
  const describe = (el) => {
    const id = el.id ? "#" + el.id : "";
    const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
    return el.tagName.toLowerCase() + id + cls;
  };
  const root = document.documentElement;
  const unlabeledJa = [];
  const walker = document.createTreeWalker(document.body || root, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const text = (n.textContent || "").trim();
    const el = n.parentElement;
    if (!text || !el || !JA.test(text)) continue;
    if (/^(script|style|noscript|template)$/i.test(el.tagName) || el.closest("[data-enja-ignore]")) continue;
    const langEl = el.closest("[lang]");
    const lang = langEl ? langEl.getAttribute("lang") || "" : "";
    if (/^ja/i.test(lang)) continue;
    if (/^ja/i.test(root.getAttribute("lang") || "") && !langEl) continue;
    unlabeledJa.push({ selector: describe(el), text: text.slice(0, 24) });
    if (unlabeledJa.length >= 10) break;
  }
  const here = new URL(location.href);
  const stateful = [];
  const seen = new Set();
  for (const a of Array.from(document.querySelectorAll("a[href]"))) {
    const text = (a.textContent || "").trim();
    const isSwitcher = a.hasAttribute("hreflang") || /^(日本語|english|ja|en|japanese)$/i.test(text) || a.hasAttribute("data-lang-switch");
    let isCurrent = false;
    if (!isSwitcher && a.closest("nav, header, [role=navigation]")) {
      try {
        const u = new URL(a.getAttribute("href") || "", location.href);
        isCurrent = u.origin === here.origin && u.pathname === here.pathname && u.search === here.search;
      } catch (e) {}
    }
    if (!isSwitcher && !isCurrent) continue;
    if (seen.has(a)) continue;
    seen.add(a);
    stateful.push({
      kind: isSwitcher ? "switcher" : "current",
      selector: describe(a),
      text: text.slice(0, 24),
      marked: a.hasAttribute("aria-current") || !!a.closest("[data-enja-ignore]"),
    });
  }
  return { htmlLang: root.getAttribute("lang"), unlabeledJa, stateful };
})()`;

/** The Japanese URL for an English URL under the declared rule. Throws on a URL that cannot be mapped. */
export function deriveJaUrl(enUrl: string, routes: NonNullable<ManifestLocales["routes"]>): string {
  const u = new URL(enUrl);
  if (routes.kind === "path-prefix") {
    const prefix = "/" + routes.ja.replace(/^\/+|\/+$/g, "");
    if (u.pathname === prefix || u.pathname.startsWith(prefix + "/")) return u.href;
    u.pathname = prefix + (u.pathname === "/" ? "/" : u.pathname);
  } else if (routes.kind === "query") {
    u.searchParams.set(routes.ja, "ja");
  } else {
    const label = routes.ja.replace(/\.$/, "");
    if (!u.hostname.includes(".") || /^[\d.]+$/.test(u.hostname) || u.hostname === "localhost") throw new Error(`cannot add a "${label}." subdomain to ${u.hostname}`);
    u.hostname = `${label}.${u.hostname.replace(/^www\./, "")}`;
  }
  return u.href;
}

