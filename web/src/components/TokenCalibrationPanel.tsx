"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, SlidersHorizontal } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { CopyButton } from "./CopyButton";
import { fmtEm, fmtNum, fmtPct, getEnumLabel, UI_COPY } from "@/lib/i18n";
import type { JaLocaleDict, TokenPriorsData } from "@/lib/types";

interface TokenCalibrationPanelProps {
  priors: TokenPriorsData;
  jaLocale: JaLocaleDict;
}

type DeepDiveTab = "tier1" | "clusters" | "tier2";
type SpecimenMode = "before-after" | "en-ja";

export function TokenCalibrationPanel({
  priors,
  jaLocale,
}: TokenCalibrationPanelProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  const sectorKeys = useMemo(
    () => Object.keys(priors.sector_medians),
    [priors]
  );
  const [selectedSector, setSelectedSector] = useState<string>(
    sectorKeys.includes("tech") ? "tech" : sectorKeys[0]
  );
  const [activeTab, setActiveTab] = useState<DeepDiveTab>("tier1");
  const [specimenMode, setSpecimenMode] = useState<SpecimenMode>("before-after");

  const sectorData = priors.sector_medians[selectedSector];
  const t1 = priors.tier1_invariant_shifts;

  const calibratedCssSnippet = useMemo(() => {
    if (!sectorData) return "";
    const sectorLabel = getEnumLabel("sectors", selectedSector, lang, jaLocale);
    const jaHeadLh = fmtNum(sectorData.jp_head_lh, 2);
    const jaBodyLh = fmtNum(sectorData.jp_body_lh, 2);
    const jaScale = fmtNum(sectorData.jp_scale, 2);
    const isDenseFinance = selectedSector === "finance";

    return `/* Calibrated :lang(ja) Override — ${selectedSector} (${sectorLabel}) | scope: public-web-css */
:root:lang(ja) {
  --font-sans-ja: "Hiragino Kaku Gothic ProN", "Hiragino Sans", "BIZ UDPGothic", "Noto Sans JP", sans-serif;
  --lh-heading-ja: ${jaHeadLh};
  --lh-body-ja: ${isDenseFinance ? "1.50 /* dense table floor */" : jaBodyLh};
  --ls-heading-ja: ${selectedSector === "culture" || selectedSector === "media" ? "0.02em" : "0em"}; /* strip negative EN tracking */
  --scale-ratio-web-ja: ${jaScale}; /* compress marketing jump; use 1.43-2.00 inside B2B apps */
  --btn-radius-ja: 6px; /* Cluster 1 functional baseline (median 4px vs EN 8px) */
}

:lang(ja) {
  font-family: var(--font-sans-ja);
  line-height: var(--lh-body-ja);
  line-break: strict; /* 禁則処理 */
}

:lang(ja) :is(h1, h2, h3, h4) {
  line-height: var(--lh-heading-ja);
  letter-spacing: var(--ls-heading-ja);
  font-feature-settings: "palt" 1; /* restrict palt to headings/tabs */
  font-weight: 700; /* constrain CJK weights to 400 + 700 */
}`;
  }, [sectorData, selectedSector, lang, jaLocale]);

  // Clamp specimen display sizes so preview cards stay readable without overflowing
  const enPreviewHeadingPx = sectorData
    ? Math.round(Math.min(Math.max(15 * sectorData.en_scale, 24), 38))
    : 30;
  const jaPreviewHeadingPx = sectorData
    ? Math.round(Math.min(Math.max(15 * sectorData.jp_scale, 22), 32))
    : 26;

  return (
    <section
      id="calibration"
      className="scroll-mt-20 rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-7"
    >
      {/* Header + Scope Guardrail */}
      <div className="flex flex-col gap-3 border-b border-stone-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal
              className="h-4 w-4 text-blue-700"
              aria-hidden="true"
            />
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-800">
              {copy.calibrationScopeBadge}
            </span>
            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 tabular-nums">
              n = {priors.meta.total_matched} ({priors.meta.n_en} EN +{" "}
              {priors.meta.n_jp} JP) · Typo AUC {priors.meta.separability_auc.typo}
            </span>
          </div>
          <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
            {copy.calibrationTitle}
          </h2>
          <p className="max-w-3xl text-sm text-stone-600">
            {copy.calibrationSubtitle}
          </p>
        </div>

        <CopyButton
          text={calibratedCssSnippet}
          label={copy.copyCssBtn}
          copiedLabel={copy.copied}
          variant="primary"
          className="shrink-0 self-start"
        />
      </div>

      {/* Mandatory Scope Caveat */}
      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-950">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
          aria-hidden="true"
        />
        <p className="leading-relaxed">{copy.calibrationCaveat}</p>
      </div>

      {/* Sector Selector + Live Specimen */}
      <div className="mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold tracking-wide text-stone-700 uppercase">
            {copy.calibrationSectorLabel}
          </span>
          {sectorData && (
            <span className="text-xs text-stone-500 tabular-nums">
              EN n={sectorData.n_en} · JP n={sectorData.n_jp}
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {sectorKeys.map((sec) => {
            const active = sec === selectedSector;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSector(sec)}
                aria-pressed={active}
                className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-blue-700 bg-blue-700 text-white"
                    : "border-stone-300 bg-stone-50 text-stone-700 hover:bg-stone-100"
                }`}
              >
                {getEnumLabel("sectors", sec, lang, jaLocale)}
              </button>
            );
          })}
        </div>

        {/* Selected Sector Metrics + Live Specimen */}
        {sectorData && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Metric Comparison Table */}
            <div className="rounded-lg border border-stone-200 bg-stone-50/60 p-4 lg:col-span-5">
              <h3 className="text-xs font-semibold tracking-wide text-stone-700 uppercase">
                {getEnumLabel("sectors", selectedSector, lang, jaLocale)} — EN vs.
                JA Medians
              </h3>
              <dl className="mt-3 space-y-2.5 text-xs">
                <SectorMetricRow
                  label="Heading line-height"
                  enVal={fmtNum(sectorData.en_head_lh, 2)}
                  jaVal={fmtNum(sectorData.jp_head_lh, 2)}
                />
                <SectorMetricRow
                  label="Body line-height"
                  enVal={fmtNum(sectorData.en_body_lh, 2)}
                  jaVal={fmtNum(sectorData.jp_body_lh, 2)}
                />
                <SectorMetricRow
                  label="Display/Body scale ratio"
                  enVal={`${fmtNum(sectorData.en_scale, 2)}x`}
                  jaVal={`${fmtNum(sectorData.jp_scale, 2)}x`}
                />
                <SectorMetricRow
                  label="Positive heading tracking"
                  enVal={fmtPct(sectorData.en_head_ls_pos)}
                  jaVal={fmtPct(sectorData.jp_head_ls_pos)}
                />
                <SectorMetricRow
                  label="Body line-height ≥ 1.60"
                  enVal={fmtPct(sectorData.en_blh16)}
                  jaVal={fmtPct(sectorData.jp_blh16)}
                />
              </dl>
            </div>

            {/* Live Side-by-Side Specimen */}
            <div className="rounded-lg border border-stone-200 bg-white p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold tracking-wide text-stone-700 uppercase">
                  {copy.specimenTitle}
                </p>
                <div
                  role="group"
                  aria-label="Specimen comparison mode"
                  className="inline-flex rounded-md border border-stone-300 bg-stone-50 p-0.5 text-[11px] font-medium"
                >
                  <button
                    type="button"
                    onClick={() => setSpecimenMode("before-after")}
                    aria-pressed={specimenMode === "before-after"}
                    className={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
                      specimenMode === "before-after"
                        ? "bg-blue-700 text-white shadow-xs"
                        : "text-stone-700 hover:bg-stone-200/70"
                    }`}
                  >
                    {copy.specimenModeBeforeAfter}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpecimenMode("en-ja")}
                    aria-pressed={specimenMode === "en-ja"}
                    className={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
                      specimenMode === "en-ja"
                        ? "bg-blue-700 text-white shadow-xs"
                        : "text-stone-700 hover:bg-stone-200/70"
                    }`}
                  >
                    {copy.specimenModeEnJa}
                  </button>
                </div>
              </div>

              {specimenMode === "before-after" ? (
                <>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Before: Unadapted Latin CSS applied to Japanese UI */}
                    <div className="rounded-md border border-rose-200 bg-rose-50/40 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-rose-900">
                        <span>{copy.specimenBeforeLabel}</span>
                        <span className="font-mono tabular-nums">
                          lh {fmtNum(sectorData.en_head_lh, 2)} /{" "}
                          {fmtNum(sectorData.en_body_lh, 2)} · ls -0.02em
                        </span>
                      </div>
                      <div
                        className="mt-2.5 font-bold text-stone-900"
                        style={{
                          fontSize: `${enPreviewHeadingPx}px`,
                          lineHeight: sectorData.en_head_lh,
                          letterSpacing: "-0.02em",
                          fontFeatureSettings: "normal",
                        }}
                      >
                        業務システムの高可読性設計
                      </div>
                      <p
                        className="mt-2 text-[14px] text-stone-800"
                        style={{
                          lineHeight: sectorData.en_body_lh,
                          lineBreak: "auto",
                        }}
                      >
                        漢字と仮名が混在する日本語UIでは、見出しのネガティブ字間を排除し、適切な行間と禁則処理（line-break:
                        strict）で視認性を確保します。
                      </p>
                      <p className="mt-2.5 text-[11px] font-medium text-rose-800">
                        {copy.specimenBeforeWarning}
                      </p>
                    </div>

                    {/* After: Calibrated :lang(ja) CSS */}
                    <div
                      lang="ja"
                      className="rounded-md border border-blue-200 bg-blue-50/40 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-blue-900">
                        <span>{copy.specimenAfterLabel}</span>
                        <span className="font-mono tabular-nums">
                          lh {fmtNum(sectorData.jp_head_lh, 2)} /{" "}
                          {fmtNum(sectorData.jp_body_lh, 2)} · ls{" "}
                          {selectedSector === "culture" ||
                          selectedSector === "media"
                            ? "+0.02em"
                            : "0em"}
                        </span>
                      </div>
                      <div
                        className="mt-2.5 font-bold text-stone-900"
                        style={{
                          fontSize: `${jaPreviewHeadingPx}px`,
                          lineHeight: sectorData.jp_head_lh,
                          letterSpacing:
                            selectedSector === "culture" ||
                            selectedSector === "media"
                              ? "0.02em"
                              : "0em",
                          fontFeatureSettings: '"palt" 1',
                        }}
                      >
                        業務システムの高可読性設計
                      </div>
                      <p
                        className="mt-2 text-[14px] text-stone-800"
                        style={{
                          lineHeight: sectorData.jp_body_lh,
                          lineBreak: "strict",
                        }}
                      >
                        漢字と仮名が混在する日本語UIでは、見出しのネガティブ字間を排除し、適切な行間と禁則処理（line-break:
                        strict）で視認性を確保します。
                      </p>
                      <p className="mt-2.5 text-[11px] font-medium text-blue-900">
                        {copy.specimenAfterNote}
                      </p>
                    </div>
                  </div>

                  {/* CSS Delta Strip */}
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-stone-200 bg-stone-50 px-3 py-2 font-mono text-[11px] text-stone-700 tabular-nums">
                    <span>
                      head_lh: {fmtNum(sectorData.en_head_lh, 2)} →{" "}
                      <strong className="text-blue-800">
                        {fmtNum(sectorData.jp_head_lh, 2)}
                      </strong>
                    </span>
                    <span>
                      head_ls: -0.02em →{" "}
                      <strong className="text-blue-800">
                        {selectedSector === "culture" ||
                        selectedSector === "media"
                          ? "+0.02em"
                          : "0em"}
                      </strong>
                    </span>
                    <span>
                      body_lh: {fmtNum(sectorData.en_body_lh, 2)} →{" "}
                      <strong className="text-blue-800">
                        {fmtNum(sectorData.jp_body_lh, 2)}
                      </strong>
                    </span>
                    <span>
                      scale: {fmtNum(sectorData.en_scale, 2)}x →{" "}
                      <strong className="text-blue-800">
                        {fmtNum(sectorData.jp_scale, 2)}x
                      </strong>
                    </span>
                    <span>
                      line-break: auto →{" "}
                      <strong className="text-blue-800">strict</strong>
                    </span>
                  </div>
                </>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* EN Specimen */}
                  <div className="rounded-md border border-stone-200 bg-stone-50 p-3.5">
                    <div className="flex items-center justify-between text-[11px] font-medium text-stone-500">
                      <span>{copy.specimenEnLabel}</span>
                      <span className="font-mono tabular-nums">
                        lh {fmtNum(sectorData.en_head_lh, 2)} /{" "}
                        {fmtNum(sectorData.en_body_lh, 2)}
                      </span>
                    </div>
                    <div
                      className="mt-2.5 font-bold text-stone-900"
                      style={{
                        fontSize: `${enPreviewHeadingPx}px`,
                        lineHeight: sectorData.en_head_lh,
                        letterSpacing: "-0.02em",
                      }}
                    >
                      Enterprise Workflow Clarity
                    </div>
                    <p
                      className="mt-2 text-[14px] text-stone-700"
                      style={{ lineHeight: sectorData.en_body_lh }}
                    >
                      Latin lowercase ascenders and word spaces tolerate tighter
                      leading and larger hero jumps across public web pages.
                    </p>
                  </div>

                  {/* JA Specimen */}
                  <div
                    lang="ja"
                    className="rounded-md border border-blue-200 bg-blue-50/40 p-3.5"
                  >
                    <div className="flex items-center justify-between text-[11px] font-medium text-blue-900">
                      <span>{copy.specimenJaLabel}</span>
                      <span className="font-mono tabular-nums">
                        lh {fmtNum(sectorData.jp_head_lh, 2)} /{" "}
                        {fmtNum(sectorData.jp_body_lh, 2)}
                      </span>
                    </div>
                    <div
                      className="mt-2.5 font-bold text-stone-900"
                      style={{
                        fontSize: `${jaPreviewHeadingPx}px`,
                        lineHeight: sectorData.jp_head_lh,
                        letterSpacing:
                          selectedSector === "culture" ||
                          selectedSector === "media"
                            ? "0.02em"
                            : "0em",
                        fontFeatureSettings: '"palt" 1',
                      }}
                    >
                      業務システムの高可読性設計
                    </div>
                    <p
                      className="mt-2 text-[14px] text-stone-800"
                      style={{
                        lineHeight: sectorData.jp_body_lh,
                        lineBreak: "strict",
                      }}
                    >
                      漢字と仮名が混在する日本語UIでは、見出しのネガティブ字間を排除し、適切な行間と禁則処理（line-break:
                      strict）で視認性を確保します。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Deep-Dive Tabs */}
      <div className="mt-7 border-t border-stone-200 pt-5">
        <div
          role="tablist"
          aria-label="Empirical token analysis tabs"
          className="flex flex-wrap gap-2"
        >
          <TabButton
            active={activeTab === "tier1"}
            onClick={() => setActiveTab("tier1")}
            label={copy.tabTier1}
          />
          <TabButton
            active={activeTab === "clusters"}
            onClick={() => setActiveTab("clusters")}
            label={copy.tabClusters}
          />
          <TabButton
            active={activeTab === "tier2"}
            onClick={() => setActiveTab("tier2")}
            label={copy.tabTier2Pairs}
          />
        </div>

        {/* Tab 1: Tier-1 Invariant Shifts */}
        {activeTab === "tier1" && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-700">
                  <th className="px-3 py-2.5 font-semibold">Parameter</th>
                  <th className="px-3 py-2.5 font-semibold">EN Baseline</th>
                  <th className="px-3 py-2.5 font-semibold">JA Target</th>
                  <th className="px-3 py-2.5 font-semibold">Same-Pipeline</th>
                  <th className="px-3 py-2.5 font-semibold">Cohen&apos;s d</th>
                  <th className="px-3 py-2.5 font-semibold">Mandatory Rule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-stone-800 tabular-nums">
                <tr>
                  <td className="px-3 py-2.5 font-semibold">head_lh</td>
                  <td className="px-3 py-2.5">{fmtNum(t1.head_lh.en_ci.mid)}</td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    {fmtNum(t1.head_lh.jp_ci.mid)}
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.head_lh.same_pipeline.en)} →{" "}
                    {fmtNum(t1.head_lh.same_pipeline.jp)}
                  </td>
                  <td className="px-3 py-2.5">{fmtNum(t1.head_lh.cohen_d, 3)}</td>
                  <td className="px-3 py-2.5">{t1.head_lh.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">head_ls_polarity</td>
                  <td className="px-3 py-2.5">
                    Neg {fmtPct(t1.head_ls_polarity.head_ls_neg_share.en_ci.mid)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    Pos {fmtPct(t1.head_ls_polarity.head_ls_pos_share.jp_ci.mid)} (Neg{" "}
                    {fmtPct(t1.head_ls_polarity.head_ls_neg_share.jp_ci.mid)})
                  </td>
                  <td className="px-3 py-2.5">
                    Pos{" "}
                    {fmtPct(
                      t1.head_ls_polarity.head_ls_pos_share.same_pipeline.en,
                      0
                    )}{" "}
                    →{" "}
                    {fmtPct(
                      t1.head_ls_polarity.head_ls_pos_share.same_pipeline.jp,
                      0
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.head_ls_polarity.cohen_d, 3)}
                  </td>
                  <td className="px-3 py-2.5">{t1.head_ls_polarity.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">scale_ratio</td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.scale_ratio.en_ci.mid)}x (orig{" "}
                    {fmtNum(t1.scale_ratio.orig_median.en)}x)
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    {fmtNum(t1.scale_ratio.jp_ci.mid)}x
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.scale_ratio.same_pipeline.en)}x →{" "}
                    {fmtNum(t1.scale_ratio.same_pipeline.jp)}x
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.scale_ratio.log_scale_cohen_d, 3)}
                  </td>
                  <td className="px-3 py-2.5">{t1.scale_ratio.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">head_max_px</td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.head_max_px.en_ci.mid, 0)}px (orig{" "}
                    {fmtNum(t1.head_max_px.orig_median.en, 0)}px)
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    {fmtNum(t1.head_max_px.jp_ci.mid, 0)}px
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.head_max_px.same_pipeline.en, 0)}px →{" "}
                    {fmtNum(t1.head_max_px.same_pipeline.jp, 0)}px
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.head_max_px.log_head_cohen_d, 3)}
                  </td>
                  <td className="px-3 py-2.5">{t1.head_max_px.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">body_lh (≥1.60)</td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.blh_ge16_and_body_lh.body_lh_en_ci.mid)} (
                    {fmtPct(t1.blh_ge16_and_body_lh.blh_ge16_en_ci.mid)})
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    {fmtNum(t1.blh_ge16_and_body_lh.body_lh_jp_ci.mid)} (
                    {fmtPct(t1.blh_ge16_and_body_lh.blh_ge16_jp_ci.mid)})
                  </td>
                  <td className="px-3 py-2.5">
                    ≥1.6:{" "}
                    {fmtPct(t1.blh_ge16_and_body_lh.same_pipeline_blh_ge16.en)} →{" "}
                    {fmtPct(t1.blh_ge16_and_body_lh.same_pipeline_blh_ge16.jp)}
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.blh_ge16_and_body_lh.body_lh_cohen_d, 3)}
                  </td>
                  <td className="px-3 py-2.5">
                    {t1.blh_ge16_and_body_lh.guidance}
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">btn_radius_px</td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.btn_radius_px.en_median_ci.mid, 0)}px
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    {fmtNum(t1.btn_radius_px.jp_median_ci.mid, 0)}px (bimodal)
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.btn_radius_px.same_pipeline.en, 0)}px →{" "}
                    {fmtNum(t1.btn_radius_px.same_pipeline.jp, 0)}px
                  </td>
                  <td className="px-3 py-2.5">—</td>
                  <td className="px-3 py-2.5">{t1.btn_radius_px.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">n_weights</td>
                  <td className="px-3 py-2.5">
                    mean {fmtNum(t1.n_weights.en_mean)} (med{" "}
                    {t1.n_weights.en_median})
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    mean {fmtNum(t1.n_weights.jp_mean)} (med{" "}
                    {t1.n_weights.jp_median})
                  </td>
                  <td className="px-3 py-2.5">—</td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.n_weights.cohen_d, 3)}
                  </td>
                  <td className="px-3 py-2.5">{t1.n_weights.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">chromaticity</td>
                  <td className="px-3 py-2.5">
                    share {fmtPct(t1.chromaticity.chromatic_share.en_mean)} /{" "}
                    {fmtNum(t1.chromaticity.mean_chroma.en_mean, 3)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    share {fmtPct(t1.chromaticity.chromatic_share.jp_mean)} /{" "}
                    {fmtNum(t1.chromaticity.mean_chroma.jp_mean, 3)}
                  </td>
                  <td className="px-3 py-2.5">—</td>
                  <td className="px-3 py-2.5">
                    {fmtNum(t1.chromaticity.chromatic_share.cohen_d, 3)}
                  </td>
                  <td className="px-3 py-2.5">{t1.chromaticity.guidance}</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-semibold">font_delivery</td>
                  <td className="px-3 py-2.5">
                    Webfont {fmtPct(t1.font_delivery.webfont.en_ci.mid)}
                  </td>
                  <td className="px-3 py-2.5 font-semibold text-blue-800">
                    Webfont {fmtPct(t1.font_delivery.webfont.jp_ci.mid)}
                  </td>
                  <td className="px-3 py-2.5">
                    {fmtPct(t1.font_delivery.webfont.same_pipeline.en)} →{" "}
                    {fmtPct(t1.font_delivery.webfont.same_pipeline.jp)}
                  </td>
                  <td className="px-3 py-2.5">—</td>
                  <td className="px-3 py-2.5">{t1.font_delivery.guidance}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Visual Clusters (0-8) */}
        {activeTab === "clusters" && (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {priors.visual_clusters.map((cluster) => {
              const isTarget = cluster.id === 1;
              const isTrap = cluster.id === 8;

              return (
                <div
                  key={cluster.id}
                  className={`rounded-lg border p-4 text-xs ${
                    isTarget
                      ? "border-emerald-300 bg-emerald-50/50"
                      : isTrap
                        ? "border-rose-300 bg-rose-50/50"
                        : "border-stone-200 bg-stone-50/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-stone-900">
                      Cluster {cluster.id} ·{" "}
                      {getEnumLabel(
                        "cluster_roles",
                        cluster.role_tag,
                        lang,
                        jaLocale
                      )}
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-800 tabular-nums">
                      JP {fmtPct(cluster.jp_share)} ({cluster.jp}/{cluster.n})
                    </span>
                  </div>

                  <dl className="mt-2.5 grid grid-cols-3 gap-2 rounded bg-white/80 p-2 text-[11px] tabular-nums">
                    <div>
                      <dt className="text-stone-500">head_lh</dt>
                      <dd className="font-semibold text-stone-900">
                        {fmtNum(cluster.means.head_lh, 2)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">body_lh</dt>
                      <dd className="font-semibold text-stone-900">
                        {fmtNum(cluster.means.body_lh, 2)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">head_ls</dt>
                      <dd className="font-semibold text-stone-900">
                        {fmtEm(cluster.means.head_ls)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">btn_radius</dt>
                      <dd className="font-semibold text-stone-900">
                        {fmtNum(cluster.means.btn_radius, 1)}px
                      </dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">n_weights</dt>
                      <dd className="font-semibold text-stone-900">
                        {fmtNum(cluster.means.n_weights, 2)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-stone-500">dark</dt>
                      <dd className="font-semibold text-stone-900">
                        {fmtPct(cluster.means.dark, 0)}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-2.5 space-y-1 text-[11px] text-stone-600">
                    {cluster.examples_en.length > 0 && (
                      <p>
                        <span className="font-semibold text-stone-700">EN:</span>{" "}
                        {cluster.examples_en.join(", ")}
                      </p>
                    )}
                    {cluster.examples_jp.length > 0 && (
                      <p>
                        <span className="font-semibold text-stone-700">JP:</span>{" "}
                        {cluster.examples_jp.join(", ")}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Tier-2 Tendencies & Brand Pairs */}
        {activeTab === "tier2" && (
          <div className="mt-4 space-y-6">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {Object.entries(priors.tier2_corpus_tendencies).map(
                ([key, item]) => (
                  <div
                    key={key}
                    className="rounded-lg border border-stone-200 bg-stone-50/70 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-stone-900">
                        {key}
                      </span>
                      <span className="text-stone-600 tabular-nums">
                        {item.en_ci && item.jp_ci
                          ? `EN ${fmtPct(item.en_ci.mid)} → JP ${fmtPct(item.jp_ci.mid)}`
                          : `EN ${fmtPct(item.en_share)} → JP ${fmtPct(item.jp_share)}`}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-stone-700">
                      {item.pipeline_sensitivity_caveat}
                    </p>
                  </div>
                )
              )}
            </div>

            {/* Brand Pairs */}
            <div>
              <h3 className="text-xs font-semibold tracking-wide text-stone-700 uppercase">
                Cross-Border Brand Pairs (EN → Predicted → Actual JP)
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
                {priors.brand_pairs.map((pair) => (
                  <div
                    key={pair.slug}
                    className="rounded-lg border border-stone-200 bg-white p-4 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-stone-900">
                          {pair.name_en} ↔ {pair.name_jp}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: pair.primary_en }}
                          title={`EN ${pair.primary_en}`}
                        />
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-stone-300"
                          style={{ backgroundColor: pair.primary_jp }}
                          title={`JP ${pair.primary_jp}`}
                        />
                      </div>
                    </div>

                    <table className="mt-3 w-full text-left text-[11px] tabular-nums">
                      <thead>
                        <tr className="border-b border-stone-200 text-stone-500">
                          <th className="py-1 font-medium">Token</th>
                          <th className="py-1 font-medium">EN</th>
                          <th className="py-1 font-medium">Pred</th>
                          <th className="py-1 font-medium">Actual JP</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {Object.entries(pair.tokens).map(([tokName, vals]) => (
                          <tr key={tokName}>
                            <td className="py-1 font-mono text-stone-700">
                              {tokName}
                            </td>
                            <td className="py-1">{fmtNum(vals.en, 2)}</td>
                            <td className="py-1 text-stone-500">
                              {fmtNum(vals.predicted, 2)}
                            </td>
                            <td className="py-1 font-semibold text-blue-800">
                              {fmtNum(vals.actual, 2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            </div>

            {/* Methodological Caveats */}
            <div className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs text-stone-700">
              <p className="font-semibold text-stone-900">
                Methodological Caveats
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                {priors.methodological_caveats.map((cav, idx) => (
                  <li key={idx}>{cav}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function SectorMetricRow({
  label,
  enVal,
  jaVal,
}: {
  label: string;
  enVal: string;
  jaVal: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-stone-200/70 pb-1.5 last:border-b-0 last:pb-0">
      <dt className="text-stone-600">{label}</dt>
      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
        <span className="text-stone-500">{enVal}</span> →{" "}
        <span className="text-blue-800">{jaVal}</span>
      </dd>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? "border-stone-900 bg-stone-900 text-white"
          : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
      }`}
    >
      {label}
    </button>
  );
}
