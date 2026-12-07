import { isJa, type Rule } from "./index.js";

/** break-all splits embedded Latin words and ignores kinsoku. */
export const jaBreakAll: Rule = {
  id: "ja-break-all",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "JA text must not use word-break: break-all.",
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
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "JA headings and prose should set line-break: strict.",
  run: (snap) =>
    snap.elements
      .filter((e) => isJa(e) && (e.role === "body" || e.role === "heading") && e.lineBreak !== "strict")
      .map((element) => ({
        element,
        message: "Japanese text does not set line-break: strict.",
        observed: element.lineBreak,
        expected: "strict",
      })),
};

/** Proportional metrics belong on headings and compact UI, not prose or tables. */
export const jaPaltOnProse: Rule = {
  id: "ja-palt-on-prose",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "palt must not be applied to JA prose or table cells.",
  run: (snap) =>
    snap.elements
      .filter((e) => isJa(e) && (e.role === "body" || e.role === "table-cell") && /["']palt["']/.test(e.fontFeatureSettings))
      .map((element) => ({
        element,
        message: "palt is enabled on Japanese prose or a table cell.",
        observed: element.fontFeatureSettings,
        expected: "palt only on headings and compact UI",
      })),
};

/** Common Japanese-capable families; matched case-insensitively against the resolved stack. */
const JA_FAMILY = new RegExp(
  [
    "jp\\b",
    "japan",
    "hiragino",
    "ヒラギノ",
    "yu ?gothic",
    "yu ?mincho",
    "游",
    "meiryo",
    "メイリオ",
    "biz ?ud",
    "zen ",
    "m ?plus",
    "kosugi",
    "sawarabi",
    "ipa",
    "source han",
    "osaka",
    "ms p?(gothic|mincho)",
    "takao",
    "shippori",
    "kaisei",
    "mincho",
    "gothic",
  ].join("|"),
  "i",
);

export const jaLatinOnlyFontStack: Rule = {
  id: "ja-latin-only-font-stack",
  guardrailId: "cjk-kinsoku-line-breaking-and-scoped-palt",
  description: "JA text needs a Japanese family in its font stack.",
  run: (snap) =>
    snap.elements
      .filter((e) => isJa(e) && !e.fontFamilies.some((f) => JA_FAMILY.test(f)))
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
      .filter((e) => isJa(e) && e.role === "body" && e.inlineSize.em > ctx.thresholds.jaMeasureMaxEm)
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
          !/["']tnum["']/.test(e.fontFeatureSettings),
      )
      .map((element) => ({
        element,
        message: "Numeric table cell does not use tabular numerals.",
        observed: element.fontVariantNumeric,
        expected: "tabular-nums",
      })),
};
