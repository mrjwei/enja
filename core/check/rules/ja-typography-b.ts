import { isJa, isJaScript, type Rule } from "./index.js";

/** break-all splits embedded Latin words and ignores kinsoku. */
export const jaBreakAll: Rule = {
  id: "ja-break-all",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "JA text must not use word-break: break-all.",
  inherits: "wordBreak",
  run: (snap) =>
    snap.elements
      .filter((e) => isJa(e) && e.wordBreak === "break-all")
      .map((element) => ({
        element,
        message: "word-break: break-all on Japanese text splits Latin words and bypasses kinsoku.",
        observed: element.wordBreak,
        expected: "normal",
      })),
};

export const jaMissingStrictLineBreak: Rule = {
  id: "ja-missing-strict-line-break",
  // The guardrail wording is "should"; the card's must covers the rules that break text outright.
  severity: "should",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "JA headings and prose should set line-break: strict.",
  inherits: "lineBreak",
  run: (snap) =>
    snap.elements
      .filter((e) => isJaScript(e) && (e.role === "body" || e.role === "heading") && e.lineBreak !== "strict")
      .map((element) => ({
        element,
        message: "Japanese text does not set line-break: strict.",
        observed: element.lineBreak,
        expected: "strict",
      })),
};

/** Parses a computed font-feature-settings value into tag -> value; a bare tag means 1. */
export function parseFeatureSettings(value: string): Map<string, number> {
  const out = new Map<string, number>();
  for (const part of value.split(",")) {
    const m = part.trim().match(/^["']([^"']{4})["']\s*(.*)$/);
    if (!m) continue;
    const v = m[2].trim().toLowerCase();
    out.set(m[1], v === "" || v === "on" ? 1 : v === "off" ? 0 : Number.isFinite(Number(v)) ? Number(v) : 1);
  }
  return out;
}

const featureOn = (settings: string, tag: string): boolean => (parseFeatureSettings(settings).get(tag) ?? 0) !== 0;

/** Proportional metrics belong on headings and compact UI, not prose or tables. */
export const jaPaltOnProse: Rule = {
  id: "ja-palt-on-prose",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "palt must not be applied to JA prose or table cells.",
  inherits: "fontFeatureSettings",
  run: (snap) =>
    snap.elements
      .filter((e) => isJaScript(e) && (e.role === "body" || e.role === "table-cell") && featureOn(e.fontFeatureSettings, "palt"))
      .map((element) => ({
        element,
        message: "palt is enabled on Japanese prose or a table cell.",
        observed: element.fontFeatureSettings,
        expected: "palt only on headings and compact UI",
      })),
};

/** Known Japanese-capable families, anchored at the start of the family name (case-insensitive). */
const JA_FAMILY = new RegExp(
  [
    "^hiragino",
    "^ヒラギノ",
    "^yu ?gothic",
    "^yu ?mincho",
    "^游",
    "^meiryo",
    "^メイリオ",
    "^biz ?ud",
    "^zen (kaku|maru|old|antique|kurenaido)",
    "^m ?plus ?(1|2|rounded)",
    "^kosugi",
    "^sawarabi",
    "^ipa(ex|p)?(gothic|mincho|ui)",
    "^source han (sans|serif)",
    "^noto (sans|serif) (cjk )?jp",
    "^noto (sans|serif) cjk",
    "^osaka",
    "^(ms|ＭＳ) ?p?(gothic|mincho|ゴシック|明朝|Ｐゴシック|Ｐ明朝)",
    "^takao",
    "^shippori",
    "^kaisei",
    "^klee",
    "^dela gothic",
    "^murecho",
    "^migu",
    "^ricty",
    "^vl ?p?gothic",
    "^源ノ",
    "^ibm plex sans (jp|japanese)",
    "(^| )jp$",
    "japanese$",
    "^游",
  ].join("|"),
  "i",
);

/** True when a font-family list names at least one known Japanese-capable family. */
export const hasJapaneseFamily = (families: readonly string[]): boolean => families.some((f) => JA_FAMILY.test(f.trim().replace(/^["']|["']$/g, "")));

export const jaLatinOnlyFontStack: Rule = {
  id: "ja-latin-only-font-stack",
  severity: "must",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "JA text needs a Japanese family in its font stack.",
  inherits: "fontFamily",
  run: (snap) =>
    snap.elements
      .filter((e) => isJaScript(e) && !e.fontFamilies.some((f) => JA_FAMILY.test(f)))
      .map((element) => ({
        element,
        message: "No Japanese family in the font stack; the browser falls back to an arbitrary CJK font.",
        observed: element.fontFamily,
        expected: "a Japanese family such as Noto Sans JP",
      })),
};

export const jaMeasureTooLong: Rule = {
  id: "ja-measure-too-long",
  guardrailId: "readable-measure-and-body-line-height",
  description: "JA prose measure must stay under the JA cap (em, so one em is one full-width character).",
  run: (snap, ctx) =>
    snap.elements
      .filter((e) => isJaScript(e) && e.role === "body" && e.inlineSize.em > ctx.thresholds.jaMeasureMaxEm)
      .map((element) => ({
        element,
        message: "Japanese prose line is wider than the readable measure.",
        observed: `${element.inlineSize.em}em`,
        expected: `<= ${ctx.thresholds.jaMeasureMaxEm}em`,
      })),
};

const NUMERIC_TEXT = /^[\s¥$€£+\-−△▲(]*\d[\d,.\s]*[%％円)]?$/;

export const tabularNumsMissing: Rule = {
  id: "tabular-nums-missing",
  guardrailId: "tabular-nums-for-numeric-data",
  description: "Numeric table cells need tabular numerals.",
  run: (snap) =>
    snap.elements
      .filter(
        (e) =>
          e.role === "table-cell" &&
          NUMERIC_TEXT.test(e.text) &&
          !/tabular-nums/.test(e.fontVariantNumeric) &&
          !featureOn(e.fontFeatureSettings, "tnum"),
      )
      .map((element) => ({
        element,
        message: "Numeric table cell does not use tabular numerals.",
        observed: element.fontVariantNumeric,
        expected: "tabular-nums",
      })),
};
