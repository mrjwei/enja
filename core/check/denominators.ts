/**
 * Denominators for comparing pages of different sizes: how many text elements a snapshot holds,
 * how many are Japanese, and how many of those contain kana or kanji.
 */
import type { StyleSnapshot } from "./snapshot.js";
import { isJa, type Finding } from "./rules/index.js";

export interface ElementCounts {
  /** Text elements in the snapshot. */
  total: number;
  /** Elements whose effective language is Japanese. */
  ja: number;
  /** Japanese-language elements whose own text contains kana or kanji. */
  ja_text: number;
}

const KANA_KANJI = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uff66-\uff9f]/;

export function countElements(snapshot: StyleSnapshot): ElementCounts {
  return {
    total: snapshot.elements.length,
    ja: snapshot.elements.filter(isJa).length,
    ja_text: snapshot.elements.filter((e) => isJa(e) && KANA_KANJI.test(e.text)).length,
  };
}

/**
 * Findings (causes, not affected elements) in Japanese text per 100 Japanese elements, two decimals.
 * Waived findings are excluded; null when the page has no Japanese elements.
 */
export function per100Ja(findings: Finding[], counts: Partial<Record<"en" | "ja", ElementCounts>>): number | null {
  const ja = Object.values(counts).reduce((n, c) => n + (c?.ja ?? 0), 0);
  if (ja === 0) return null;
  const jaFindings = findings.filter((f) => !f.waived && f.lang.toLowerCase().split("-")[0] === "ja").length;
  return Math.round((jaFindings / ja) * 10000) / 100;
}
