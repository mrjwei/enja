/**
 * StyleSnapshot: the computed-style data every `enja check` rule runs on.
 * Pure types + a runtime validator; no DOM dependency, so rules and tests can
 * consume snapshots captured elsewhere (page.evaluate, saved JSON fixtures).
 */

export const TEXT_ROLES = ["heading", "body", "control", "table-cell"] as const;
export type TextRole = (typeof TEXT_ROLES)[number];

/** Inherited properties whose value origin the collector records (see `valueOrigin`). */
export const INHERITED_PROPS = ["lineBreak", "wordBreak", "letterSpacing", "fontFamily", "fontStyle", "fontFeatureSettings", "lineHeight"] as const;
export type InheritedProp = (typeof INHERITED_PROPS)[number];

export interface SnapshotBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Non-type computed values compared across locales by paired rules. */
export interface PaintSnapshot {
  color: string;
  backgroundColor: string;
  borderRadiusPx: number;
  /** [top, right, bottom, left] in px. */
  paddingPx: [number, number, number, number];
}

/** Own `aria-current`, `aria-pressed`, `aria-selected`, `hreflang`, and whether the element sits in a `data-enja-ignore` subtree. */
export interface ElementState {
  ariaCurrent?: string;
  ariaPressed?: string;
  ariaSelected?: string;
  hreflang?: string;
  ignore?: boolean;
}

export interface TextElementSnapshot {
  /** Short CSS-like locator, e.g. `main > p:nth-of-type(2)`. */
  selector: string;
  tag: string;
  /** Closest `[lang]` ancestor value, or "" when the document declares none. */
  lang: string;
  role: TextRole;
  /** The element's own `data-testid`; used to pair locales. */
  testId?: string;
  /** Computed non-type values; optional so older snapshots stay valid. */
  paint?: PaintSnapshot;
  /** State attributes that legitimately differ between locales; optional so older snapshots stay valid. */
  state?: ElementState;
  /** First 80 characters of the element's own text. */
  text: string;
  /**
   * True when the element's own text (all of it, not just `text`) contains kana or kanji.
   * Optional so older snapshots stay valid; rules fall back to testing `text`.
   */
  hasKanaKanji?: boolean;
  fontSizePx: number;
  /** Computed line-height in px; null when the computed value is `normal`. */
  lineHeightPx: number | null;
  /** line-height / font-size; null when `normal`. */
  lineHeightRatio: number | null;
  /** Computed letter-spacing in px; 0 when `normal`. */
  letterSpacingPx: number;
  /** Computed `font-family` string. */
  fontFamily: string;
  /** Parsed, unquoted entries of `fontFamily`, in cascade order. */
  fontFamilies: string[];
  fontWeight: number;
  fontStyle: string;
  fontFeatureSettings: string;
  fontVariantNumeric: string;
  fontKerning: string;
  lineBreak: string;
  wordBreak: string;
  overflowWrap: string;
  textAlign: string;
  /**
   * For each inherited property, the selector of the nearest ancestor (or `html`) from which this
   * element's value comes, i.e. the first element up the chain whose value differs from its parent's.
   * Absent for a property the element sets itself, and in snapshots captured before this field existed.
   */
  valueOrigin?: Partial<Record<InheritedProp, string>>;
  /** Content-box inline size expressed in em and in ch of the element's font. */
  inlineSize: { px: number; em: number; ch: number };
  scrollWidth: number;
  clientWidth: number;
  box: SnapshotBox;
}

export interface StyleSnapshot {
  version: 1;
  url: string;
  viewport: { width: number; height: number };
  /** `<html lang>` value, or "". */
  documentLang: string;
  elements: TextElementSnapshot[];
}

const NUMBER_FIELDS = ["fontSizePx", "letterSpacingPx", "fontWeight", "scrollWidth", "clientWidth"] as const;
const STRING_FIELDS = [
  "selector",
  "tag",
  "lang",
  "text",
  "fontFamily",
  "fontStyle",
  "fontFeatureSettings",
  "fontVariantNumeric",
  "fontKerning",
  "lineBreak",
  "wordBreak",
  "overflowWrap",
  "textAlign",
] as const;

const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/** Returns a list of problems; empty means the value matches `StyleSnapshot`. */
export function validateStyleSnapshot(value: unknown): string[] {
  const errors: string[] = [];
  const s = value as Partial<StyleSnapshot> | null;
  if (!s || typeof s !== "object") return ["snapshot must be an object"];
  if (s.version !== 1) errors.push("version must be 1");
  if (typeof s.url !== "string") errors.push("url must be a string");
  if (typeof s.documentLang !== "string") errors.push("documentLang must be a string");
  if (!s.viewport || !isNum(s.viewport.width) || !isNum(s.viewport.height)) errors.push("viewport must be {width,height}");
  if (!Array.isArray(s.elements)) return [...errors, "elements must be an array"];
  s.elements.forEach((el, i) => {
    const at = `elements[${i}]`;
    const e = el as unknown as Record<string, unknown>;
    if (!e || typeof e !== "object") return void errors.push(`${at} must be an object`);
    for (const f of STRING_FIELDS) if (typeof e[f] !== "string") errors.push(`${at}.${f} must be a string`);
    for (const f of NUMBER_FIELDS) if (!isNum(e[f])) errors.push(`${at}.${f} must be a finite number`);
    if (!(TEXT_ROLES as readonly unknown[]).includes(e.role)) errors.push(`${at}.role must be one of ${TEXT_ROLES.join(", ")}`);
    for (const f of ["lineHeightPx", "lineHeightRatio"]) if (e[f] !== null && !isNum(e[f])) errors.push(`${at}.${f} must be number|null`);
    if (!Array.isArray(e.fontFamilies) || e.fontFamilies.some((x) => typeof x !== "string")) errors.push(`${at}.fontFamilies must be string[]`);
    const inl = e.inlineSize as Record<string, unknown> | undefined;
    if (!inl || !isNum(inl.px) || !isNum(inl.em) || !isNum(inl.ch)) errors.push(`${at}.inlineSize must be {px,em,ch}`);
    if (e.hasKanaKanji !== undefined && typeof e.hasKanaKanji !== "boolean") errors.push(`${at}.hasKanaKanji must be a boolean`);
    if (e.testId !== undefined && typeof e.testId !== "string") errors.push(`${at}.testId must be a string`);
    if (e.state !== undefined) {
      const st = e.state as Record<string, unknown>;
      const bad = !st || typeof st !== "object" || ["ariaCurrent", "ariaPressed", "ariaSelected", "hreflang"].some((k) => st[k] !== undefined && typeof st[k] !== "string") || (st.ignore !== undefined && typeof st.ignore !== "boolean");
      if (bad) errors.push(`${at}.state must be {ariaCurrent?,ariaPressed?,ariaSelected?,hreflang?: string, ignore?: boolean}`);
    }
    if (e.paint !== undefined) {
      const pt = e.paint as Record<string, unknown>;
      const okPad = Array.isArray(pt.paddingPx) && pt.paddingPx.length === 4 && pt.paddingPx.every(isNum);
      if (typeof pt.color !== "string" || typeof pt.backgroundColor !== "string" || !isNum(pt.borderRadiusPx) || !okPad) {
        errors.push(`${at}.paint must be {color,backgroundColor,borderRadiusPx,paddingPx[4]}`);
      }
    }
    if (e.valueOrigin !== undefined) {
      const vo = e.valueOrigin as Record<string, unknown> | null;
      const ok = vo && typeof vo === "object" && Object.entries(vo).every(([k, v]) => (INHERITED_PROPS as readonly string[]).includes(k) && typeof v === "string");
      if (!ok) errors.push(`${at}.valueOrigin must map inherited property names to selectors`);
    }
    const b = e.box as Record<string, unknown> | undefined;
    if (!b || !["x", "y", "width", "height"].every((k) => isNum(b[k]))) errors.push(`${at}.box must be {x,y,width,height}`);
  });
  return errors;
}
