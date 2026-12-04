"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  ExternalLink,
  FilterX,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { getAiReadinessBadges, getEnumLabel, UI_COPY } from "@/lib/i18n";
import type { BenchmarkEntry, JaLocaleDict } from "@/lib/types";

interface BenchmarkExplorerProps {
  benchmarks: BenchmarkEntry[];
  jaLocale: JaLocaleDict;
}

const STATUS_BADGE_STYLES: Record<BenchmarkEntry["status"], string> = {
  active: "bg-emerald-50 text-emerald-800 border-emerald-200",
  "figma-only": "bg-violet-50 text-violet-800 border-violet-200",
  restricted: "bg-amber-50 text-amber-800 border-amber-200",
  archived: "bg-stone-100 text-stone-600 border-stone-200",
};

export function BenchmarkExplorer({
  benchmarks,
  jaLocale,
}: BenchmarkExplorerProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("all");
  const [archetype, setArchetype] = useState("all");
  const [layer, setLayer] = useState("all");
  const [script, setScript] = useState("all");
  const [a11y, setA11y] = useState("all");
  const [status, setStatus] = useState("all");
  const [onlyMeasured, setOnlyMeasured] = useState(false);
  const [onlyAiReady, setOnlyAiReady] = useState(false);

  const facetOptions = useMemo(() => {
    const countMap = (getter: (b: BenchmarkEntry) => string[]) => {
      const map = new Map<string, number>();
      for (const b of benchmarks) {
        for (const val of getter(b)) {
          map.set(val, (map.get(val) ?? 0) + 1);
        }
      }
      return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    };

    return {
      industry: countMap((b) => b.industry),
      ui_archetypes: countMap((b) => b.ui_archetypes),
      layers_covered: countMap((b) => b.layers_covered),
      scripts: countMap((b) => b.scripts),
      a11y_bar: countMap((b) => [b.a11y_bar]),
      status: countMap((b) => [b.status]),
    };
  }, [benchmarks]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return benchmarks.filter((b) => {
      if (industry !== "all" && !b.industry.includes(industry)) return false;
      if (archetype !== "all" && !b.ui_archetypes.includes(archetype)) return false;
      if (layer !== "all" && !b.layers_covered.includes(layer)) return false;
      if (script !== "all" && !b.scripts.includes(script)) return false;
      if (a11y !== "all" && b.a11y_bar !== a11y) return false;
      if (status !== "all" && b.status !== status) return false;
      if (onlyMeasured && !b.measured_web_tokens) return false;
      const aiBadges = getAiReadinessBadges(b.ai_readiness);
      if (onlyAiReady && aiBadges.length === 0) return false;

      if (!q) return true;

      const haystackParts = [
        b.id,
        b.name,
        b.name_ja,
        b.organization,
        b.organization_ja,
        b.sub_sector,
        b.summary_en,
        b.summary_ja,
        ...b.keywords_ja,
        ...b.industry.map((s) => `${s} ${jaLocale.industry[s] ?? ""}`),
        ...b.ui_archetypes.map((s) => `${s} ${jaLocale.ui_archetypes[s] ?? ""}`),
        ...b.layers_covered.map((s) => `${s} ${jaLocale.layers_covered[s] ?? ""}`),
        ...b.scripts.map((s) => `${s} ${jaLocale.scripts[s] ?? ""}`),
        ...aiBadges.map(
          ({ key, shortLabel }) =>
            `${shortLabel} ${getEnumLabel("ai_readiness", key, "en", jaLocale)} ${jaLocale.ai_readiness[key] ?? ""}`
        ),
        b.a11y_bar,
        jaLocale.a11y_bar[b.a11y_bar] ?? "",
        b.status,
        jaLocale.status[b.status] ?? "",
      ];

      return haystackParts.some((part) => part.toLowerCase().includes(q));
    });
  }, [
    benchmarks,
    jaLocale,
    query,
    industry,
    archetype,
    layer,
    script,
    a11y,
    status,
    onlyMeasured,
    onlyAiReady,
  ]);

  const hasActiveFilters =
    query.trim() !== "" ||
    industry !== "all" ||
    archetype !== "all" ||
    layer !== "all" ||
    script !== "all" ||
    a11y !== "all" ||
    status !== "all" ||
    onlyMeasured ||
    onlyAiReady;

  const resetFilters = () => {
    setQuery("");
    setIndustry("all");
    setArchetype("all");
    setLayer("all");
    setScript("all");
    setA11y("all");
    setStatus("all");
    setOnlyMeasured(false);
    setOnlyAiReady(false);
  };

  return (
    <section id="registry" className="scroll-mt-20 space-y-5">
      <h2 className="sr-only">{copy.navRegistry}</h2>
      {/* Search + Quick Chips */}
      <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchPlaceholder}
              className="w-full rounded-lg border border-stone-300 bg-stone-50 py-2.5 pr-9 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStatus(status === "active" ? "all" : "active")}
              aria-pressed={status === "active"}
              className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                status === "active"
                  ? "border-emerald-700 bg-emerald-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {copy.quickActiveOnly}
            </button>
            <button
              type="button"
              onClick={() => setScript(script === "cjk-ja" ? "all" : "cjk-ja")}
              aria-pressed={script === "cjk-ja"}
              className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                script === "cjk-ja"
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {copy.quickCjkJa}
            </button>
            <button
              type="button"
              onClick={() => setOnlyMeasured(!onlyMeasured)}
              aria-pressed={onlyMeasured}
              className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                onlyMeasured
                  ? "border-indigo-700 bg-indigo-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {copy.quickMeasuredCss}
            </button>
            <button
              type="button"
              onClick={() => setOnlyAiReady(!onlyAiReady)}
              aria-pressed={onlyAiReady}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                onlyAiReady
                  ? "border-teal-700 bg-teal-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.quickAiReady}</span>
            </button>
          </div>
        </div>

        {/* 6 Orthogonal Facet Selects */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <FacetSelect
            label={lang === "ja" ? jaLocale.ui.filter_industry : "Industry"}
            value={industry}
            onChange={setIndustry}
            allLabel={copy.allOption}
            options={facetOptions.industry.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("industry", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={lang === "ja" ? jaLocale.ui.filter_archetype : "UI Archetype"}
            value={archetype}
            onChange={setArchetype}
            allLabel={copy.allOption}
            options={facetOptions.ui_archetypes.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("ui_archetypes", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={lang === "ja" ? jaLocale.ui.filter_layer : "Artifact Layer"}
            value={layer}
            onChange={setLayer}
            allLabel={copy.allOption}
            options={facetOptions.layers_covered.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("layers_covered", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={lang === "ja" ? jaLocale.ui.filter_script : "Script / Locale"}
            value={script}
            onChange={setScript}
            allLabel={copy.allOption}
            options={facetOptions.scripts.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("scripts", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={lang === "ja" ? jaLocale.ui.filter_a11y : "Accessibility"}
            value={a11y}
            onChange={setA11y}
            allLabel={copy.allOption}
            options={facetOptions.a11y_bar.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("a11y_bar", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={lang === "ja" ? jaLocale.ui.filter_status : "Status"}
            value={status}
            onChange={setStatus}
            allLabel={copy.allOption}
            options={facetOptions.status.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("status", slug, lang, jaLocale)} (${count})`,
            }))}
          />
        </div>

        {/* Results bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs">
          <p className="font-medium text-stone-700 tabular-nums">
            {copy.showingCount(filtered.length, benchmarks.length)}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-50"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{copy.clearFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-stone-900">
            {copy.noResultsTitle}
          </p>
          <p className="mt-1 text-sm text-stone-600">{copy.noResultsBody}</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
          >
            <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.clearFilters}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => {
            const primaryTitle = lang === "ja" ? item.name_ja : item.name;
            const secondaryTitle = lang === "ja" ? item.name : item.name_ja;
            const orgName =
              lang === "ja" ? item.organization_ja : item.organization;
            const summary = lang === "ja" ? item.summary_ja : item.summary_en;
            const aiBadges = getAiReadinessBadges(item.ai_readiness);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-xs transition-colors hover:border-stone-300 sm:p-5"
              >
                <div>
                  {/* Top status & badges row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                        STATUS_BADGE_STYLES[item.status]
                      }`}
                    >
                      {getEnumLabel("status", item.status, lang, jaLocale)}
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.measured_web_tokens && (
                        <span
                          title={copy.calibrationScopeBadge}
                          className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-800"
                        >
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {copy.badgeMeasuredCss} · C
                            {item.measured_web_tokens.cluster}
                          </span>
                        </span>
                      )}
                      {item.has_ja_full && (
                        <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                          {copy.badgeJaFull}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Org */}
                  <div className="mt-3">
                    <h3 className="text-base font-semibold text-stone-900">
                      <Link
                        href={`/benchmarks/${item.id}/`}
                        className="hover:text-blue-700 hover:underline"
                      >
                        {primaryTitle}
                      </Link>
                    </h3>
                    {secondaryTitle !== primaryTitle && (
                      <p className="mt-0.5 text-xs text-stone-500">
                        {secondaryTitle}
                      </p>
                    )}
                    <p className="mt-1 text-xs font-medium text-stone-600">
                      {orgName} ·{" "}
                      <span className="font-mono text-[11px] text-stone-500">
                        {item.sub_sector}
                      </span>
                    </p>
                  </div>

                  {/* Summary */}
                  <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-stone-700">
                    {summary}
                  </p>

                  {/* Taxonomy chips */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.industry.map((ind) => (
                      <span
                        key={ind}
                        className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700"
                      >
                        {getEnumLabel("industry", ind, lang, jaLocale)}
                      </span>
                    ))}
                    {item.scripts.map((scr) => (
                      <span
                        key={scr}
                        className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                          scr === "cjk-ja"
                            ? "bg-blue-50 text-blue-800"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {getEnumLabel("scripts", scr, lang, jaLocale)}
                      </span>
                    ))}
                    <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                      {getEnumLabel("a11y_bar", item.a11y_bar, lang, jaLocale)}
                    </span>
                  </div>

                  {aiBadges.length > 0 && (
                    <div
                      className="mt-2.5 flex flex-wrap items-center gap-1.5"
                      aria-label={copy.aiReadinessLabel}
                    >
                      {aiBadges.map(({ key, shortLabel }) => (
                        <span
                          key={key}
                          title={getEnumLabel("ai_readiness", key, lang, jaLocale)}
                          className="inline-flex items-center gap-1 rounded border border-teal-200 bg-teal-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-900"
                        >
                          <Bot className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{shortLabel}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer actions */}
                <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-3">
                  <Link
                    href={`/benchmarks/${item.id}/`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                  >
                    <span>{copy.inspectCard}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900"
                  >
                    <span>{copy.visitDocs}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

interface FacetSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  allLabel: string;
  options: Array<{ value: string; label: string }>;
}

function FacetSelect({
  label,
  value,
  onChange,
  allLabel,
  options,
}: FacetSelectProps) {
  return (
    <label className="flex flex-col gap-1 text-xs">
      <span className="font-medium text-stone-600">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 focus:outline-none"
      >
        <option value="all">{allLabel}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
