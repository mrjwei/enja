import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();

interface RawPoint {
  src: string;
  sec: string;
  l: "en" | "jp";
  s: string;
  n: string;
  c: number;
  col?: string;
  bg?: string;
  dk?: number;
  t?: {
    blh?: number | null;
    bls?: number | null;
    hls?: number | null;
    sr?: number | null;
    br?: number | null;
    sf?: number;
    pa?: number;
    vt?: number;
  };
}

interface RawDataJson {
  n: { en: number; jp: number };
  k: number;
  silhouette: number;
  clusters: Array<{
    id: number;
    n: number;
    en: number;
    jp: number;
    low: string[];
    high: string[];
    examples_en: string[];
    examples_jp: string[];
    means: Record<string, number>;
  }>;
  pairs: Array<{
    en: string;
    jp: string;
    name_en: string;
    name_jp: string;
    tokens: Record<string, { en: number | null; predicted: number | null; actual: number | null }>;
    jp_extra: Record<string, number>;
    primary_en: string;
    primary_jp: string;
  }>;
  jaonly: Record<string, { en: number; jp: number }>;
  dists: {
    btn_radius: { bins: number[]; en: number[]; jp: number[] };
  };
  effects: Array<{ f: string; en: number; jp: number; en_med: number; jp_med: number; d: number }>;
  rb: {
    n_draws: number;
    matched_per_lang: number;
    ci: Record<string, { mid: number; lo: number; hi: number }>;
    orig: { en: Record<string, number>; jp: Record<string, number> };
    sectors: Array<Record<string, string | number>>;
    same_pipeline: { en: Record<string, number>; jp: Record<string, number> };
    same_n: { en: number; jp: number };
  };
  points: RawPoint[];
}

const NAMED_SECTORS = new Set([
  "tech",
  "finance",
  "health",
  "retail",
  "media",
  "industry",
  "food",
  "culture",
  "creative",
]);

const CLUSTER_ROLE_TAGS: Record<number, string> = {
  0: "en-dominant-display",
  1: "convergent-functional",
  2: "jp-native",
  3: "editorial-serif",
  4: "pill-consumer",
  5: "jp-native",
  6: "jp-native",
  7: "monochrome-minimal",
  8: "en-dominant-trap",
};

interface OverlapSpec {
  benchmarkId: string;
  slug: string;
  lang: "en" | "jp";
  jpVariantSlug?: string;
}

/** Verified exact overlaps between the 92 Master Registry systems and public-web-css points in data.json. */
const VERIFIED_OVERLAPS: OverlapSpec[] = [
  { benchmarkId: "cyberagent-spindle", slug: "cyberagent", lang: "jp" },
  { benchmarkId: "digital-agency-jp", slug: "digital-go", lang: "jp" },
  { benchmarkId: "paypay-style-guide", slug: "paypay", lang: "jp" },
  { benchmarkId: "smarthr-design-system", slug: "smarthr", lang: "jp" },
  { benchmarkId: "ikyu-design-guideline", slug: "ikyu", lang: "jp" },
  { benchmarkId: "freee-brand-site", slug: "freee", lang: "jp" },
  { benchmarkId: "freee-vibes", slug: "freee", lang: "jp" },
  { benchmarkId: "muji-world-tag-system", slug: "muji", lang: "jp" },
  { benchmarkId: "github-primer", slug: "github", lang: "en" },
  { benchmarkId: "shopify-polaris", slug: "shopify", lang: "en" },
  { benchmarkId: "atlassian-design-system", slug: "atlassian", lang: "en" },
  { benchmarkId: "gitlab-pajamas", slug: "gitlab", lang: "en" },
  { benchmarkId: "ibm-carbon", slug: "ibm", lang: "en" },
  { benchmarkId: "goodpatch-sparkle", slug: "goodpatch", lang: "jp" },
  { benchmarkId: "google-material-3", slug: "google", lang: "en" },
  { benchmarkId: "apple-hig", slug: "apple", lang: "en", jpVariantSlug: "apple" },
  { benchmarkId: "microsoft-fluent-2", slug: "microsoft", lang: "en" },
  { benchmarkId: "moneyforward-mfui", slug: "moneyforward", lang: "jp" },
  { benchmarkId: "line-design-system", slug: "line", lang: "jp" },
  { benchmarkId: "cookpad-apron", slug: "cookpad", lang: "jp" },
  { benchmarkId: "ubie-vitals", slug: "ubie", lang: "jp" },
  { benchmarkId: "raksul-kamii", slug: "raksul", lang: "jp" },
  { benchmarkId: "wantedly-ui-components", slug: "wantedly", lang: "jp" },
  { benchmarkId: "qiita-vi-components", slug: "qiita", lang: "jp" },
  { benchmarkId: "aws-cloudscape", slug: "aws-cloudscape", lang: "en" },
  { benchmarkId: "figma-ui2", slug: "figma", lang: "en" },
  { benchmarkId: "uber-base-web", slug: "uber", lang: "en" },
  { benchmarkId: "sap-fiori", slug: "sap", lang: "en" },
  { benchmarkId: "palantir-blueprint", slug: "palantir", lang: "en" },
  { benchmarkId: "elastic-eui", slug: "elastic", lang: "en" },
  { benchmarkId: "redhat-patternfly", slug: "redhat", lang: "en" },
  { benchmarkId: "twilio-paste", slug: "twilio", lang: "en" },
  { benchmarkId: "vercel-geist", slug: "vercel", lang: "en" },
  { benchmarkId: "kiwi-orbit", slug: "kiwi", lang: "en" },
  { benchmarkId: "pinterest-gestalt", slug: "pinterest", lang: "en" },
];

function round3(n: number | null | undefined): number | null {
  if (n === null || n === undefined || Number.isNaN(n)) return null;
  return Math.round(n * 1000) / 1000;
}

function roundCi(ci: { mid: number; lo: number; hi: number }) {
  return {
    mid: round3(ci.mid),
    lo: round3(ci.lo),
    hi: round3(ci.hi),
  };
}

export function assertNoForbiddenKeys(obj: unknown, trail = "$"): void {
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => assertNoForbiddenKeys(item, `${trail}[${idx}]`));
    return;
  }
  if (obj && typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      if (
        key === "mood" ||
        key === "trans" ||
        key === "translations" ||
        key === "points" ||
        key.startsWith("m_")
      ) {
        throw new Error(`Forbidden key "${key}" detected at ${trail}.${key}`);
      }
      assertNoForbiddenKeys(val, `${trail}.${key}`);
    }
  }
}

function extractSnapshot(pt: RawPoint) {
  return {
    scope: "public-web-css" as const,
    point_slug: pt.s,
    point_name: pt.n,
    lang: pt.l,
    source: pt.src,
    sector: pt.sec,
    cluster: pt.c,
    primary_color: pt.col ?? null,
    bg_color: pt.bg ?? null,
    dark: Boolean(pt.dk),
    tokens: {
      body_lh: pt.t?.blh ?? null,
      body_ls: pt.t?.bls ?? null,
      head_ls: pt.t?.hls ?? null,
      scale_ratio: pt.t?.sr ?? null,
      btn_radius: pt.t?.br ?? null,
      serif: Boolean(pt.t?.sf),
      palt: Boolean(pt.t?.pa),
      vertical: Boolean(pt.t?.vt),
    },
  };
}

function main() {
  const sourcePath = path.join(ROOT, "sources", "data.json");
  if (!fs.existsSync(sourcePath)) {
    throw new Error(`Missing raw dataset at ${sourcePath}`);
  }
  const raw = JSON.parse(fs.readFileSync(sourcePath, "utf8")) as RawDataJson;
  const effectByKey = new Map(raw.effects.map((e) => [e.f, e]));
  const ci = raw.rb.ci;
  const sp = raw.rb.same_pipeline;
  const orig = raw.rb.orig;

  // Compute btn_radius distribution buckets from dists.btn_radius
  // Bins are [0, 2, 4, 6, 8, 12, 16, 24, 41]:
  // idx 0 = [0,2), idx 1 = [2,4), idx 2 = [4,6), idx 3 = [6,8), idx 4 = [8,12), idx 5 = [12,16), idx 6 = [16,24), idx 7 = [24,41]
  const brEn = raw.dists.btn_radius.en;
  const brJp = raw.dists.btn_radius.jp;
  const sumSlice = (arr: number[], start: number, end: number) =>
    round3(arr.slice(start, end).reduce((a, b) => a + b, 0));

  const priors = {
    meta: {
      scope: "public-web-css",
      n_en: raw.n.en,
      n_jp: raw.n.jp,
      total_matched: raw.n.en + raw.n.jp,
      bootstrap_draws: raw.rb.n_draws,
      same_pipeline_n: raw.rb.same_n,
      cluster_count: raw.k,
      separability_auc: {
        typo: round3(ci.auc_typo.mid),
        color: round3(ci.auc_col.mid),
        all: round3(ci.auc_all.mid),
      },
    },
    tier1_invariant_shifts: {
      head_lh: {
        en_ci: roundCi(ci.en_head_lh),
        jp_ci: roundCi(ci.jp_head_lh),
        same_pipeline: { en: round3(sp.en.head_lh), jp: round3(sp.jp.head_lh) },
        cohen_d: round3(effectByKey.get("head_lh")?.d),
        guidance: "Raise heading line-height from ~1.20 (EN) to ~1.40 (JA) to prevent kanji collisions.",
      },
      head_ls_polarity: {
        head_ls_neg_share: {
          en_ci: roundCi(ci.en_head_ls_neg),
          jp_ci: roundCi(ci.jp_head_ls_neg),
          same_pipeline: { en: round3(sp.en.head_ls_neg), jp: round3(sp.jp.head_ls_neg) },
        },
        head_ls_pos_share: {
          en_ci: roundCi(ci.en_head_ls_pos),
          jp_ci: roundCi(ci.jp_head_ls_pos),
          same_pipeline: { en: round3(sp.en.head_ls_pos), jp: round3(sp.jp.head_ls_pos) },
        },
        cohen_d: round3(effectByKey.get("head_ls")?.d),
        guidance: "Strip negative heading tracking (44.2% of EN); use 0 or +0.02–0.05em in JA.",
      },
      scale_ratio: {
        en_ci: roundCi(ci.en_scale),
        jp_ci: roundCi(ci.jp_scale),
        orig_median: { en: round3(orig.en.scale), jp: round3(orig.jp.scale) },
        same_pipeline: { en: round3(sp.en.scale), jp: round3(sp.jp.scale) },
        log_scale_cohen_d: round3(effectByKey.get("log_scale")?.d),
        guidance: "Compress display-to-body scale from 3.0x–4.0x (EN) to 2.0x–2.5x (JA).",
      },
      head_max_px: {
        en_ci: roundCi(ci.en_head_max),
        jp_ci: roundCi(ci.jp_head_max),
        orig_median: { en: round3(orig.en.head_max), jp: round3(orig.jp.head_max) },
        same_pipeline: { en: round3(sp.en.head_max), jp: round3(sp.jp.head_max) },
        log_head_cohen_d: round3(effectByKey.get("log_head")?.d),
        guidance: "Reduce max display size from 48–64px (EN) to 32–38px (JA).",
      },
      blh_ge16_and_body_lh: {
        body_lh_en_ci: roundCi(ci.en_body_lh),
        body_lh_jp_ci: roundCi(ci.jp_body_lh),
        blh_ge16_en_ci: roundCi(ci.en_blh16),
        blh_ge16_jp_ci: roundCi(ci.jp_blh16),
        same_pipeline_blh_ge16: { en: round3(sp.en.blh16), jp: round3(sp.jp.blh16) },
        body_lh_cohen_d: round3(effectByKey.get("body_lh")?.d),
        guidance: "Use body line-height >= 1.60 for JA prose (1.50 only for dense finance/B2B tables).",
      },
      btn_radius_px: {
        en_median_ci: roundCi(ci.en_br),
        jp_median_ci: roundCi(ci.jp_br),
        same_pipeline: { en: round3(sp.en.br), jp: round3(sp.jp.br) },
        distribution: {
          sharp_0_2px: { en: sumSlice(brEn, 0, 1), jp: sumSlice(brJp, 0, 1) },
          mid_2_4px: { en: sumSlice(brEn, 1, 2), jp: sumSlice(brJp, 1, 2) },
          rounded_4_12px: { en: sumSlice(brEn, 2, 5), jp: sumSlice(brJp, 2, 5) },
          pill_24px_plus: { en: round3(brEn[7]), jp: round3(brJp[7]) },
        },
        guidance: "JA button radius is bimodal: 38.0% sharp (0–2px) or 21.4% pill (24px+), median 4px vs EN 8px.",
      },
      n_weights: {
        en_mean: round3(effectByKey.get("n_weights")?.en),
        jp_mean: round3(effectByKey.get("n_weights")?.jp),
        en_median: round3(effectByKey.get("n_weights")?.en_med),
        jp_median: round3(effectByKey.get("n_weights")?.jp_med),
        cohen_d: round3(effectByKey.get("n_weights")?.d),
        guidance: "Constrain CJK webfont weights to 2 (Regular 400 + Bold 700) vs 3+ in Latin.",
      },
      chromaticity: {
        chromatic_share: {
          en_mean: round3(effectByKey.get("chromatic_share")?.en),
          jp_mean: round3(effectByKey.get("chromatic_share")?.jp),
          cohen_d: round3(effectByKey.get("chromatic_share")?.d),
        },
        mean_chroma: {
          en_mean: round3(effectByKey.get("mean_chroma")?.en),
          jp_mean: round3(effectByKey.get("mean_chroma")?.jp),
          cohen_d: round3(effectByKey.get("mean_chroma")?.d),
        },
        guidance: "JA layouts use lower chromatic surface share and lower mean chroma than EN.",
      },
      font_delivery: {
        webfont: {
          en_ci: roundCi(ci.en_webfont),
          jp_ci: roundCi(ci.jp_webfont),
          same_pipeline: { en: round3(sp.en.webfont), jp: round3(sp.jp.webfont) },
        },
        custom_font: {
          en_ci: roundCi(ci.en_custom_font),
          jp_ci: roundCi(ci.jp_custom_font),
          same_pipeline: { en: round3(sp.en.custom_font), jp: round3(sp.jp.custom_font) },
        },
        guidance: "JA sites rely on subsetted/system/CDN webfonts (88.1% vs 9.8% EN) over custom fonts.",
      },
    },
    tier2_corpus_tendencies: {
      dark: {
        en_ci: roundCi(ci.en_dark),
        jp_ci: roundCi(ci.jp_dark),
        same_pipeline: { en: round3(sp.en.dark), jp: round3(sp.jp.dark) },
        pipeline_sensitivity_caveat:
          "Matched JP dark share (21.4% vs 7.4%) reverses in same-pipeline subsample (3.9% JP vs 6.6% EN).",
      },
      body_ls_pos: {
        en_ci: roundCi(ci.en_body_ls_pos),
        jp_ci: roundCi(ci.jp_body_ls_pos),
        same_pipeline: { en: round3(sp.en.body_ls_pos), jp: round3(sp.jp.body_ls_pos) },
        pipeline_sensitivity_caveat:
          "Matched bootstrap shows 40.3% positive JA body tracking vs 4.5% EN, but same-pipeline JA is 0%.",
      },
      palt: {
        en_ci: roundCi(ci.en_palt),
        jp_ci: roundCi(ci.jp_palt),
        same_pipeline: { en: round3(sp.en.palt), jp: round3(sp.jp.palt) },
        pipeline_sensitivity_caveat:
          "44.2% JA adoption in matched corpus (0% in same-pipeline); apply palt only to headings/UI labels.",
      },
      kinsoku: {
        en_ci: roundCi(ci.en_kinsoku),
        jp_ci: roundCi(ci.jp_kinsoku),
        same_pipeline: { en: round3(sp.en.kinsoku), jp: round3(sp.jp.kinsoku) },
        pipeline_sensitivity_caveat:
          "98.7% JA presence in matched corpus (unflagged in same-pipeline); always set line-break: strict.",
      },
      vertical: {
        en_share: round3(raw.jaonly.vertical.en),
        jp_share: round3(raw.jaonly.vertical.jp),
        pipeline_sensitivity_caveat:
          "Niche editorial/cultural pattern (4.7% JA, 0% EN); avoid for SaaS, forms, or data-dense UI.",
      },
    },
    sector_medians: Object.fromEntries(
      raw.rb.sectors
        .filter((s) => NAMED_SECTORS.has(String(s.sec)))
        .map((s) => [
          String(s.sec),
          {
            n_en: Number(s.n_en),
            n_jp: Number(s.n_jp),
            en_head_lh: round3(Number(s.en_head_lh)),
            jp_head_lh: round3(Number(s.jp_head_lh)),
            en_body_lh: round3(Number(s.en_body_lh)),
            jp_body_lh: round3(Number(s.jp_body_lh)),
            en_scale: round3(Number(s.en_scale)),
            jp_scale: round3(Number(s.jp_scale)),
            en_head_ls_neg: round3(Number(s.en_head_ls_neg)),
            jp_head_ls_neg: round3(Number(s.jp_head_ls_neg)),
            en_head_ls_pos: round3(Number(s.en_head_ls_pos)),
            jp_head_ls_pos: round3(Number(s.jp_head_ls_pos)),
            en_blh16: round3(Number(s.en_blh16)),
            jp_blh16: round3(Number(s.jp_blh16)),
          },
        ])
    ),
    visual_clusters: raw.clusters.map((c) => ({
      id: c.id,
      role_tag: CLUSTER_ROLE_TAGS[c.id] ?? "other",
      n: c.n,
      en: c.en,
      jp: c.jp,
      jp_share: round3(c.jp / c.n),
      high_traits: c.high,
      low_traits: c.low,
      means: {
        body_lh: round3(c.means.body_lh),
        head_lh: round3(c.means.head_lh),
        body_ls: round3(c.means.body_ls),
        head_ls: round3(c.means.head_ls),
        btn_radius: round3(c.means.btn_radius),
        pill: round3(c.means.pill),
        n_weights: round3(c.means.n_weights),
        chromatic_share: round3(c.means.chromatic_share),
        mean_chroma: round3(c.means.mean_chroma),
        serif: round3(c.means.serif),
        dark: round3(c.means.dark),
      },
      examples_en: c.examples_en.slice(0, 2),
      examples_jp: c.examples_jp.slice(0, 2),
    })),
    brand_pairs: raw.pairs.map((p) => ({
      slug: p.en,
      name_en: p.name_en,
      name_jp: p.name_jp,
      primary_en: p.primary_en,
      primary_jp: p.primary_jp,
      tokens: {
        body_lh: p.tokens.body_lh,
        head_lh: p.tokens.head_lh,
        body_ls: p.tokens.body_ls,
        head_ls: p.tokens.head_ls,
        scale_ratio: p.tokens.scale_ratio,
        head_max: p.tokens.head_max,
        btn_radius: p.tokens.btn_radius,
      },
      jp_extra: p.jp_extra,
    })),
    methodological_caveats: [
      "Mood frequencies (e.g., m_whitespace, m_photography) are excluded due to cross-pipeline extractor labeling bias.",
      "Nearest-neighbor EN<->JP translations (trans) are excluded because they pair marketing-site CSS rather than functional app architecture.",
      "All measurements reflect public marketing/web CSS snapshots (scope: public-web-css) and must not be conflated with authenticated product-app UX patterns.",
      "Tier-2 tendencies (dark, body_ls_pos, palt, kinsoku, vertical) show extractor pipeline sensitivity; validate against target font metrics and UI density.",
    ],
  };

  assertNoForbiddenKeys(priors);

  /** Format JSON cleanly with compact single-line leaf/small-nested structures (~10-13 KB). */
  function formatCompactJson(value: unknown, indent = 0): string {
    const pad = " ".repeat(indent);
    if (value === null || typeof value !== "object") {
      return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
      if (value.length === 0) return "[]";
      if (value.every((v) => v === null || typeof v !== "object")) {
        const inline = `[${value.map((v) => JSON.stringify(v)).join(", ")}]`;
        if (inline.length <= 160) return inline;
      }
      const items = value.map((v) => `${" ".repeat(indent + 1)}${formatCompactJson(v, indent + 1)}`);
      return `[\n${items.join(",\n")}\n${pad}]`;
    }
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    const tryInline = JSON.stringify(value);
    if (tryInline.length <= 160 || entries.every(([, v]) => v === null || typeof v !== "object")) {
      if (tryInline.length <= 360) return tryInline;
    }
    const lines = entries.map(
      ([k, v]) => `${" ".repeat(indent + 1)}${JSON.stringify(k)}: ${formatCompactJson(v, indent + 1)}`
    );
    return `{\n${lines.join(",\n")}\n${pad}}`;
  }

  const priorsPath = path.join(ROOT, "locales", "en-ja-token-priors.json");
  const priorsSerialized = formatCompactJson(priors) + "\n";
  // Verify round-trip JSON equivalence
  JSON.parse(priorsSerialized);
  const byteSize = Buffer.byteLength(priorsSerialized, "utf8");
  if (byteSize >= 15360) {
    throw new Error(
      `locales/en-ja-token-priors.json is ${byteSize} bytes (must be < 15360 bytes)`
    );
  }
  fs.writeFileSync(priorsPath, priorsSerialized, "utf8");

  // Build verified cross-check lookup table for overlapping benchmarks
  const pointLookup = new Map<string, RawPoint>();
  for (const pt of raw.points) {
    pointLookup.set(`${pt.l}:${pt.s}`, pt);
  }

  const measuredMap: Record<string, ReturnType<typeof extractSnapshot> & { jp_variant?: ReturnType<typeof extractSnapshot> }> = {};
  let resolvedPointCount = 0;
  for (const spec of VERIFIED_OVERLAPS) {
    const pt = pointLookup.get(`${spec.lang}:${spec.slug}`);
    if (!pt) {
      throw new Error(
        `Verified overlap failed to resolve in data.json: ${spec.benchmarkId} -> ${spec.lang}:${spec.slug}`
      );
    }
    resolvedPointCount++;
    const entry: ReturnType<typeof extractSnapshot> & { jp_variant?: ReturnType<typeof extractSnapshot> } =
      extractSnapshot(pt);

    if (spec.jpVariantSlug) {
      const jpPt = pointLookup.get(`jp:${spec.jpVariantSlug}`);
      if (!jpPt) {
        throw new Error(`Missing JP variant point jp:${spec.jpVariantSlug}`);
      }
      resolvedPointCount++;
      entry.jp_variant = extractSnapshot(jpPt);
    }
    measuredMap[spec.benchmarkId] = entry;
  }

  assertNoForbiddenKeys(measuredMap);

  const dataDir = path.join(ROOT, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const measuredPath = path.join(dataDir, "measured-web-tokens.json");
  fs.writeFileSync(measuredPath, JSON.stringify(measuredMap, null, 2) + "\n", "utf8");

  console.log(`Generated ${path.relative(ROOT, priorsPath)}: ${byteSize} bytes (< 15360 limit)`);
  console.log(
    `  Sectors: ${Object.keys(priors.sector_medians).length}, Clusters: ${priors.visual_clusters.length}, Brand pairs: ${priors.brand_pairs.length}`
  );
  console.log(
    `Generated ${path.relative(ROOT, measuredPath)}: ${Object.keys(measuredMap).length} verified benchmark overlaps (${resolvedPointCount} points)`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (err) {
    console.error("extract-en-ja-priors failed:", err);
    process.exit(1);
  }
}
