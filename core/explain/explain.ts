import type { PackRule } from "../rules/types.js";
import { classifyTokenPath, type TokenClass } from "../model/token-classes.js";
import scriptDependence from "../../locales/script-dependence.json" with { type: "json" };

export type Lang = "en" | "ja";

export interface Range {
  mid: number;
  lo?: number;
  hi?: number;
}

interface Bilingual {
  en: string;
  ja: string;
}

interface GuardrailRef {
  id: string;
  severity?: string;
  title: string;
  title_ja: string;
  summary_en: string;
  summary_ja: string;
  path: string;
}

/** The slice of en-ja-token-priors.json this module reads. */
export interface PriorsInput {
  meta: { scope: string; n_en: number; n_jp: number };
  tier1_invariant_shifts: Record<string, any>;
}

export interface ExplainData {
  priors: PriorsInput;
  guardrails: GuardrailRef[];
  /** Every built-in pack, so rule ids resolve to their source. */
  packs: Array<{ name: string; rules: PackRule[] }>;
  /** Base URL guardrail card paths are appended to. */
  blobBase: string;
}

interface Stat {
  label: Bilingual;
  unit: string;
  en: Range | number;
  ja: Range | number;
  guidanceKey: string;
}

interface TokenEntry {
  /** Only set where a guardrail card actually covers the token. */
  guardrail?: string;
  stats: (t: PriorsInput["tier1_invariant_shifts"]) => Stat[];
}

const T: Record<string, TokenEntry> = {
  "font.lineHeight.heading": {
    guardrail: "cjk-heading-leading-and-zero-negative-tracking",
    stats: (t) => [{ label: { en: "Heading line-height", ja: "見出しの行間" }, unit: "", en: t.head_lh.en_ci, ja: t.head_lh.jp_ci, guidanceKey: "head_lh" }],
  },
  "font.lineHeight.body": {
    guardrail: "readable-measure-and-body-line-height",
    stats: (t) => [{ label: { en: "Body line-height", ja: "本文の行間" }, unit: "", en: t.blh_ge16_and_body_lh.body_lh_en_ci, ja: t.blh_ge16_and_body_lh.body_lh_jp_ci, guidanceKey: "blh_ge16_and_body_lh" }],
  },
  "font.letterSpacing.heading": {
    guardrail: "cjk-heading-leading-and-zero-negative-tracking",
    stats: (t) => [
      { label: { en: "Share of headings with negative tracking", ja: "見出しで負のトラッキングを使う割合" }, unit: "share", en: t.head_ls_polarity.head_ls_neg_share.en_ci, ja: t.head_ls_polarity.head_ls_neg_share.jp_ci, guidanceKey: "head_ls_polarity" },
      { label: { en: "Share of headings with positive tracking", ja: "見出しで正のトラッキングを使う割合" }, unit: "share", en: t.head_ls_polarity.head_ls_pos_share.en_ci, ja: t.head_ls_polarity.head_ls_pos_share.jp_ci, guidanceKey: "head_ls_polarity" },
    ],
  },
  "font.size.heading": {
    stats: (t) => [{ label: { en: "Largest display size", ja: "最大の見出しサイズ" }, unit: "px", en: t.head_max_px.en_ci, ja: t.head_max_px.jp_ci, guidanceKey: "head_max_px" }],
  },
  "font.scaleRatio": {
    stats: (t) => [{ label: { en: "Display-to-body scale ratio", ja: "見出しと本文のサイズ比" }, unit: "x", en: t.scale_ratio.en_ci, ja: t.scale_ratio.jp_ci, guidanceKey: "scale_ratio" }],
  },
  "radius.control": {
    stats: (t) => [{ label: { en: "Button radius", ja: "ボタンの角丸" }, unit: "px", en: t.btn_radius_px.en_median_ci, ja: t.btn_radius_px.jp_median_ci, guidanceKey: "btn_radius_px" }],
  },
  "font.weight": {
    guardrail: "cjk-two-weight-ceiling-and-no-faux-italic",
    stats: (t) => [{ label: { en: "Distinct font weights per site", ja: "サイトごとのウェイト数" }, unit: "", en: t.n_weights.en_median, ja: t.n_weights.jp_median, guidanceKey: "n_weights" }],
  },
};

const CLASS_LABEL: Record<TokenClass, Bilingual> = {
  "script-dependent": { en: "script-dependent (may differ between EN and JA)", ja: "言語依存（EN と JA で値を変えてよい）" },
  invariant: { en: "invariant (shared by EN and JA)", ja: "共通（EN と JA で同じ値）" },
  review: { en: "review (check text expansion)", ja: "要確認（文字数の違いで崩れないか確認）" },
};

const L = {
  token: { en: "token", ja: "トークン" },
  rule: { en: "rule", ja: "ルール" },
  cls: { en: "Token class", ja: "トークン分類" },
  evidence: { en: "Evidence", ja: "実測データ" },
  median: { en: "median", ja: "中央値" },
  range: { en: "range", ja: "範囲" },
  scope: {
    en: "Measured on public marketing/web CSS, not authenticated product-app UX.",
    ja: "公開されたマーケティング/Web の CSS を計測した値で、ログイン後のプロダクト画面の実測ではありません。",
  },
  guardrail: { en: "Guardrail", ja: "ガードレール" },
  enforcedBy: { en: "Enforced by rules", ja: "このトークンを検査するルール" },
  guidance: { en: "Guidance", ja: "指針" },
  severity: { en: "Severity", ja: "重要度" },
  ruleSeverity: { en: "Rule severity differs from the guardrail", ja: "ルール固有の重要度（ガードレールとは異なる）" },
  exit: { en: "Only must findings fail the run (exit 1).", ja: "must の検出のみが失敗（終了コード 1）になります。" },
  locales: { en: "Locales", ja: "対象ロケール" },
  surface: { en: "Surface", ja: "対象サーフェス" },
  check: { en: "Check", ja: "検査方法" },
  pack: { en: "Pack", ja: "ルールパック" },
  sources: { en: "Sources", ja: "出典" },
  builtin: { en: "built-in", ja: "組み込み" },
} satisfies Record<string, Bilingual>;

const num = (n: number) => String(Math.round(n * 1000) / 1000);
const range = (r: Range | number, unit: string, lang: Lang) => {
  const u = unit === "px" || unit === "x" || unit === "%" ? unit : "";
  if (typeof r === "number") return `${L.median[lang]} ${num(r)}${u}`;
  const rng = r.lo !== undefined && r.hi !== undefined ? ` (${L.range[lang]} ${num(r.lo)}–${num(r.hi)}${u})` : "";
  return `${L.median[lang]} ${num(r.mid)}${u}${rng}`;
};
const pct = (r: Range | number, unit: string) => (unit === "share" ? (typeof r === "number" ? r * 100 : { mid: r.mid * 100, lo: r.lo === undefined ? undefined : r.lo * 100, hi: r.hi === undefined ? undefined : r.hi * 100 }) : r);

/** Token paths this module can explain (each has an empirical prior). Sub-paths of `font.weight` also resolve. */
export const EXPLAINABLE_TOKENS = Object.keys(T);

function resolveToken(id: string): string | undefined {
  if (T[id]) return id;
  if (id.startsWith("font.weight.")) return "font.weight";
  return undefined;
}

const lines = (...xs: Array<string | undefined>) => xs.filter((x): x is string => x !== undefined).join("\n") + "\n";

function guardrailLine(g: GuardrailRef | undefined, lang: Lang, base: string): string | undefined {
  return g ? `${L.guardrail[lang]}: ${lang === "ja" ? g.title_ja : g.title}\n  ${base}${g.path}` : undefined;
}

export type ExplainResult = { kind: "token" | "rule"; text: string; json: unknown } | undefined;

/** Pure: resolve a token path or rule id and render it in `lang`. Returns undefined for an unknown id. */
export function explain(id: string, data: ExplainData, lang: Lang): ExplainResult {
  const tokenKey = resolveToken(id);
  if (tokenKey) return explainToken(id, tokenKey, data, lang);
  for (const pack of data.packs) {
    const rule = pack.rules.find((r) => r.id === id);
    if (rule) return explainRule(rule, pack.name, data, lang);
  }
  return undefined;
}

function explainToken(id: string, key: string, data: ExplainData, lang: Lang): ExplainResult {
  const { priors, guardrails, packs, blobBase } = data;
  const entry = T[key];
  const cls = classifyTokenPath(id);
  const note = (scriptDependence.rules as Array<{ pattern: string; note?: string }>).filter((r) => id === r.pattern || id.startsWith(r.pattern + ".")).sort((a, b) => b.pattern.length - a.pattern.length)[0]?.note;
  const stats = entry.stats(priors.tier1_invariant_shifts);
  const g = entry.guardrail ? guardrails.find((x) => x.id === entry.guardrail) : undefined;
  const enforcing = !entry.guardrail ? [] : packs.flatMap((p) => p.rules.filter((r) => r.guardrail_id === entry.guardrail).map((r) => ({ pack: p.name, rule: r })));
  const guidance = priors.tier1_invariant_shifts[stats[0].guidanceKey]?.guidance as string | undefined;
  const text = lines(
    `${id}  (${L.token[lang]})`,
    `${L.cls[lang]}: ${CLASS_LABEL[cls][lang]}${note && lang === "en" ? ` — ${note}` : ""}`,
    `${L.evidence[lang]} (${priors.meta.scope}, n = ${priors.meta.n_en} EN / ${priors.meta.n_jp} JA):`,
    ...stats.map((s) => `  ${s.label[lang]}: EN ${range(pct(s.en, s.unit), s.unit === "share" ? "%" : s.unit, lang)} / JA ${range(pct(s.ja, s.unit), s.unit === "share" ? "%" : s.unit, lang)}`),
    `  ${L.scope[lang]}`,
    guardrailLine(g, lang, blobBase),
    enforcing.length ? `${L.enforcedBy[lang]}: ${enforcing.map((e) => `${e.pack}/${e.rule.id}`).join(", ")}` : undefined,
    lang === "ja" ? (g ? `${L.guidance[lang]}: ${g.summary_ja}` : undefined) : guidance ? `${L.guidance[lang]}: ${guidance}` : undefined,
  );
  return {
    kind: "token",
    text,
    json: { id, kind: "token", class: cls, n: { en: priors.meta.n_en, ja: priors.meta.n_jp }, scope: priors.meta.scope, stats: stats.map((s) => ({ label: s.label.en, unit: s.unit, en: s.en, ja: s.ja })), guardrail: g?.id, rules: enforcing.map((e) => `${e.pack}/${e.rule.id}`) },
  };
}

function explainRule(rule: PackRule, packName: string, data: ExplainData, lang: Lang): ExplainResult {
  const g = rule.guardrail_id ? data.guardrails.find((x) => x.id === rule.guardrail_id) : undefined;
  const text = lines(
    `${rule.id}  (${L.rule[lang]})`,
    lang === "ja" ? rule.title_ja : rule.title,
    `${L.severity[lang]}: ${rule.severity}   ${L.locales[lang]}: ${rule.locales.join(", ")}   ${L.surface[lang]}: ${rule.surface_scope}`,
    g?.severity && g.severity !== rule.severity ? `${L.ruleSeverity[lang]}: ${rule.severity} / ${g.severity}` : undefined,
    rule.severity === "must" ? undefined : L.exit[lang],
    `${L.check[lang]}: ${rule.check.kind}`,
    `${L.pack[lang]}: ${packName} (${L.builtin[lang]}, rules/packs/${packName}.yaml)`,
    guardrailLine(g, lang, data.blobBase),
    rule.sources.length ? `${L.sources[lang]}: ${rule.sources.map((s) => (s.url ? `${s.title} <${s.url}>` : s.title)).join("; ")}` : undefined,
  );
  return { kind: "rule", text, json: { id: rule.id, kind: "rule", pack: packName, severity: rule.severity, guardrail_severity: g?.severity, check: rule.check.kind, guardrail: g?.id, sources: rule.sources } };
}
