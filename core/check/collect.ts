/**
 * In-page collector. `collectStyleSnapshot` is SELF-CONTAINED: it references no
 * module-scope identifiers, so `page.evaluate(collectStyleSnapshot)` (which
 * serialises the function source) works. Do not add imports of runtime values.
 */
import type { StyleSnapshot } from "./snapshot.js";

export function collectStyleSnapshot(): StyleSnapshot {
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "HEAD", "TITLE", "META", "LINK", "SVG", "CANVAS"]);
  const CONTROL_TAGS = new Set(["BUTTON", "INPUT", "SELECT", "TEXTAREA", "LABEL", "SUMMARY", "OPTION"]);
  const CONTROL_ROLES = new Set(["button", "link", "tab", "menuitem", "checkbox", "radio", "switch", "textbox", "combobox"]);
  const ctx = document.createElement("canvas").getContext("2d");
  const px = (v: string, fallback: number | null): number | null => {
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const roleSelector = [
    "h1,h2,h3,h4,h5,h6,[role=heading]",
    ...Array.from(CONTROL_TAGS).map((t) => t.toLowerCase()),
    "a",
    ...Array.from(CONTROL_ROLES).map((r) => `[role=${r}]`),
    "td,th,[role=cell],[role=gridcell],[role=columnheader]",
  ].join(",");
  /** Role of the closest heading / control / cell (self or ancestor), else "body". */
  const roleOf = (el: Element): "heading" | "body" | "control" | "table-cell" => {
    const host = el.closest(roleSelector);
    if (!host) return "body";
    const aria = host.getAttribute("role");
    if (/^H[1-6]$/.test(host.tagName) || aria === "heading") return "heading";
    if (host.tagName === "TD" || host.tagName === "TH" || aria === "cell" || aria === "gridcell" || aria === "columnheader") return "table-cell";
    return "control";
  };
  /** Unique path: up to the nearest unique id (escaped) or the root. */
  const selectorOf = (el: Element): string => {
    const parts: string[] = [];
    let cur: Element | null = el;
    while (cur && cur !== document.documentElement) {
      if (cur.id && document.getElementById(cur.id) === cur) {
        parts.unshift(`#${CSS.escape(cur.id)}`);
        break;
      }
      const tag = cur.tagName.toLowerCase();
      const parent: Element | null = cur.parentElement;
      const same = parent ? Array.from(parent.children).filter((c) => c.tagName === cur!.tagName) : [];
      parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(cur) + 1})` : tag);
      cur = parent;
    }
    return parts.join(" > ");
  };
  /** State attributes that may differ by locale; omitted when the element has none. */
  const stateOf = (el: Element): { state?: NonNullable<StyleSnapshot["elements"][number]["state"]> } => {
    const state: NonNullable<StyleSnapshot["elements"][number]["state"]> = {};
    const ac = el.getAttribute("aria-current");
    if (ac !== null) state.ariaCurrent = ac;
    const ap = el.getAttribute("aria-pressed");
    if (ap !== null) state.ariaPressed = ap;
    const as = el.getAttribute("aria-selected");
    if (as !== null) state.ariaSelected = as;
    const hl = el.getAttribute("hreflang");
    if (hl !== null) state.hreflang = hl;
    if (el.closest("[data-enja-ignore]")) state.ignore = true;
    return Object.keys(state).length ? { state } : {};
  };
  const ownText = (el: Element): string => {
    let t = "";
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) t += n.textContent ?? "";
    });
    return t.replace(/\s+/g, " ").trim();
  };
  const families = (v: string): string[] =>
    v
      .split(",")
      .map((f) => f.trim().replace(/^["']|["']$/g, ""))
      .filter(Boolean);

  // Where an inherited value comes from: the first element up the chain whose value differs from its parent's.
  const styleCache = new Map<Element, CSSStyleDeclaration>();
  const styleOf = (el: Element) => {
    let c = styleCache.get(el);
    if (!c) styleCache.set(el, (c = getComputedStyle(el)));
    return c;
  };
  const originValue = (el: Element, prop: string): string => {
    const c = styleOf(el);
    if (prop === "lineHeight") {
      const fs = parseFloat(c.fontSize);
      const lh = parseFloat(c.lineHeight);
      return c.lineHeight === "normal" || !fs || !Number.isFinite(lh) ? "normal" : String(Math.round((lh / fs) * 1000) / 1000);
    }
    return String((c as unknown as Record<string, string>)[prop]);
  };
  // A fixed line-height (px) inherits as the same px, a unitless one as the same ratio: either match means inherited.
  const sameValue = (a: Element, b: Element, prop: string): boolean =>
    originValue(a, prop) === originValue(b, prop) || (prop === "lineHeight" && styleOf(a).lineHeight === styleOf(b).lineHeight);
  const originOf = (el: Element, prop: string): Element => {
    let cur = el;
    for (let p = cur.parentElement; p; p = cur.parentElement) {
      if (!sameValue(p, cur, prop)) break;
      cur = p;
    }
    return cur;
  };
  const originSelector = (el: Element): string => (el === document.documentElement ? "html" : selectorOf(el));
  const valueOriginOf = (el: Element): StyleSnapshot["elements"][number]["valueOrigin"] => {
    const out: Record<string, string> = {};
    for (const prop of ["lineBreak", "wordBreak", "letterSpacing", "fontFamily", "fontStyle", "fontFeatureSettings", "lineHeight"]) {
      const o = originOf(el, prop);
      if (o !== el) out[prop] = originSelector(o);
    }
    return Object.keys(out).length ? (out as StyleSnapshot["elements"][number]["valueOrigin"]) : undefined;
  };

  const normalLineHeights = new Map<string, number>();
  const elements: StyleSnapshot["elements"] = [];
  for (const el of Array.from(document.body.querySelectorAll("*"))) {
    if (SKIP.has(el.tagName.toUpperCase())) continue;
    const text = ownText(el);
    const isField = el.tagName === "INPUT" || el.tagName === "TEXTAREA";
    const fieldText = isField ? (el.getAttribute("placeholder") ?? "") || (el as HTMLInputElement).value : "";
    if (!text && !fieldText) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") continue;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;

    const fontSizePx = px(cs.fontSize, 16) as number;
    // `normal` is measured with a hidden single-line probe (cached per font key) so the ratio is a real number.
    let lineHeightPx: number | null;
    if (cs.lineHeight === "normal") {
      const key = `${cs.fontStyle}|${cs.fontWeight}|${cs.fontSize}|${cs.fontFamily}|${el.closest("[lang]")?.getAttribute("lang") ?? ""}`;
      let h = normalLineHeights.get(key);
      if (h === undefined) {
        const probe = document.createElement("span");
        probe.setAttribute("lang", el.closest("[lang]")?.getAttribute("lang") ?? "");
        probe.textContent = "Agあ漢";
        probe.style.cssText = `position:absolute;visibility:hidden;display:block;white-space:nowrap;line-height:normal;letter-spacing:normal;font-style:${cs.fontStyle};font-weight:${cs.fontWeight};font-size:${cs.fontSize};font-family:${cs.fontFamily}`;
        document.body.appendChild(probe);
        h = probe.getBoundingClientRect().height;
        probe.remove();
        normalLineHeights.set(key, h);
      }
      lineHeightPx = h > 0 ? h : null;
    } else {
      lineHeightPx = px(cs.lineHeight, null);
    }
    let chPx = fontSizePx * 0.5;
    if (ctx) {
      ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const w = ctx.measureText("0").width;
      if (w > 0) chPx = w;
    }
    const padX = (px(cs.paddingLeft, 0) as number) + (px(cs.paddingRight, 0) as number);
    const borderX = (px(cs.borderLeftWidth, 0) as number) + (px(cs.borderRightWidth, 0) as number);
    const inlinePx = Math.max(0, rect.width - padX - borderX);
    const round = (n: number, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

    elements.push({
      selector: selectorOf(el),
      tag: el.tagName.toLowerCase(),
      lang: el.closest("[lang]")?.getAttribute("lang") ?? "",
      role: roleOf(el),
      testId: el.getAttribute("data-testid") ?? undefined,
      ...stateOf(el),
      paint: {
        color: cs.color,
        backgroundColor: cs.backgroundColor,
        borderRadiusPx: px(cs.borderTopLeftRadius, 0) as number,
        paddingPx: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map((v) => px(v, 0) as number) as [number, number, number, number],
      },
      text: (text || fieldText).slice(0, 80),
      hasKanaKanji: /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff66-\uff9f]/.test(text || fieldText),
      fontSizePx,
      lineHeightPx: lineHeightPx === null ? null : round(lineHeightPx),
      lineHeightRatio: lineHeightPx === null ? null : round(lineHeightPx / fontSizePx),
      letterSpacingPx: cs.letterSpacing === "normal" ? 0 : (px(cs.letterSpacing, 0) as number),
      fontFamily: cs.fontFamily,
      fontFamilies: families(cs.fontFamily),
      fontWeight: px(cs.fontWeight, 400) as number,
      fontStyle: cs.fontStyle,
      fontFeatureSettings: cs.fontFeatureSettings,
      fontVariantNumeric: cs.fontVariantNumeric,
      fontKerning: cs.fontKerning,
      lineBreak: cs.lineBreak,
      wordBreak: cs.wordBreak,
      overflowWrap: cs.overflowWrap,
      textAlign: cs.textAlign,
      valueOrigin: valueOriginOf(el),
      inlineSize: { px: round(inlinePx), em: round(inlinePx / fontSizePx), ch: round(inlinePx / chPx) },
      scrollWidth: (el as HTMLElement).scrollWidth,
      clientWidth: (el as HTMLElement).clientWidth,
      box: { x: round(rect.x), y: round(rect.y), width: round(rect.width), height: round(rect.height) },
    });
  }
  return {
    version: 1,
    url: location.href,
    viewport: { width: window.innerWidth, height: window.innerHeight },
    documentLang: document.documentElement.getAttribute("lang") ?? "",
    elements,
  };
}

/**
 * Evaluate-ready source: `await page.evaluate(collectorScript())`. Transpilers
 * (tsx/esbuild) may wrap named functions in a `__name` helper that does not
 * exist in the page, so the script defines a no-op shim first.
 */
export function collectorScript(): string {
  return `(() => { const __name = (f) => f; return (${collectStyleSnapshot.toString()})(); })()`;
}
