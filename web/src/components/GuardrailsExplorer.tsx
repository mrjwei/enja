"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FilterX,
  Search,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { CopyButton } from "./CopyButton";
import { MarkdownArticle } from "./MarkdownArticle";
import { getEnumLabel, UI_COPY } from "@/lib/i18n";
import type { GuardrailCardData, JaLocaleDict } from "@/lib/types";

interface GuardrailsExplorerProps {
  guardrails: GuardrailCardData[];
  jaLocale: JaLocaleDict;
}

const SEVERITY_BADGE_STYLES: Record<GuardrailCardData["severity"], string> = {
  must: "border-rose-200 bg-rose-50 text-rose-900",
  should: "border-amber-200 bg-amber-50 text-amber-900",
  avoid: "border-stone-300 bg-stone-100 text-stone-800",
};

function buildCopyableRuleMarkdown(g: GuardrailCardData): string {
  const sourcesBlock = g.sources
    .map((s) => (s.url ? `- [${s.title}](${s.url}) (${s.type})` : `- ${s.title} (${s.type})`))
    .join("\n");
  const wcag = g.automation.wcag_sc?.length
    ? ` | WCAG SC: ${g.automation.wcag_sc.join(", ")}`
    : "";
  const ruleId = g.automation.rule_id ? ` (${g.automation.rule_id})` : "";

  return [
    `# ${g.title}`,
    `> ID: \`${g.id}\` | Category: \`${g.category}\` | Severity: \`${g.severity}\` | Surface: \`${g.surface_scope}\` | CJK Override: \`${g.cjk_override}\``,
    `> Automation: \`${g.automation.tool}\`${ruleId}${wcag}`,
    "",
    `- **Summary (EN):** ${g.summary_en}`,
    `- **Summary (JA):** ${g.summary_ja}`,
    "",
    g.body,
    "",
    "## Sources",
    sourcesBlock,
  ].join("\n");
}

export function GuardrailsExplorer({
  guardrails,
  jaLocale,
}: GuardrailsExplorerProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [severity, setSeverity] = useState("all");
  const [surface, setSurface] = useState("all");
  const [tool, setTool] = useState("all");
  const [cjkOnly, setCjkOnly] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Deep link: /guardrails/#<id> opens and scrolls to that card (used by the /try override table).
  useEffect(() => {
    const open = () => {
      let id = "";
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return; // malformed percent sequence: ignore the hash
      }
      if (!id || !guardrails.some((g) => g.id === id)) return;
      // Clear filters so the target card is rendered.
      setQuery("");
      setCategory("all");
      setSeverity("all");
      setSurface("all");
      setTool("all");
      setCjkOnly(false);
      setExpandedIds((prev) => ({ ...prev, [id]: true }));
      requestAnimationFrame(() => document.getElementById(`guardrail-${id}`)?.scrollIntoView({ block: "start" }));
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [guardrails]);

  const mustCount = useMemo(
    () => guardrails.filter((g) => g.severity === "must").length,
    [guardrails]
  );
  const cjkCount = useMemo(
    () => guardrails.filter((g) => g.cjk_override).length,
    [guardrails]
  );

  const facetOptions = useMemo(() => {
    const countBy = (getter: (g: GuardrailCardData) => string) => {
      const map = new Map<string, number>();
      for (const g of guardrails) {
        const key = getter(g);
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
    };

    return {
      category: countBy((g) => g.category),
      severity: countBy((g) => g.severity),
      surface: countBy((g) => g.surface_scope),
      tool: countBy((g) => g.automation.tool),
    };
  }, [guardrails]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return guardrails.filter((g) => {
      if (category !== "all" && g.category !== category) return false;
      if (severity !== "all" && g.severity !== severity) return false;
      if (surface !== "all" && g.surface_scope !== surface) return false;
      if (tool !== "all" && g.automation.tool !== tool) return false;
      if (cjkOnly && !g.cjk_override) return false;

      if (!q) return true;

      const haystackParts = [
        g.id,
        g.title,
        g.title_ja,
        g.summary_en,
        g.summary_ja,
        g.category,
        jaLocale.guardrail_category[g.category] ?? "",
        g.severity,
        jaLocale.guardrail_severity[g.severity] ?? "",
        g.surface_scope,
        jaLocale.guardrail_surface_scope[g.surface_scope] ?? "",
        g.check_type,
        jaLocale.guardrail_check_type[g.check_type] ?? "",
        g.automation.tool,
        jaLocale.guardrail_automation_tool[g.automation.tool] ?? "",
        g.automation.rule_id ?? "",
        ...(g.automation.wcag_sc ?? []),
        ...g.keywords_ja,
        ...g.sources.map((s) => `${s.title} ${s.type}`),
      ];

      return haystackParts.some((part) => part.toLowerCase().includes(q));
    });
  }, [guardrails, jaLocale, query, category, severity, surface, tool, cjkOnly]);

  const cliCommand = useMemo(() => {
    const args: string[] = [];
    if (category !== "all") args.push(`--category ${category}`);
    if (severity !== "all") args.push(`--severity ${severity}`);
    if (surface !== "all") args.push(`--surface ${surface}`);
    if (cjkOnly) args.push("--cjk-only");
    args.push("--json");
    return `npm run query:guardrails -- ${args.join(" ")}`;
  }, [category, severity, surface, cjkOnly]);

  const hasActiveFilters =
    query.trim() !== "" ||
    category !== "all" ||
    severity !== "all" ||
    surface !== "all" ||
    tool !== "all" ||
    cjkOnly;

  const resetFilters = () => {
    setQuery("");
    setCategory("all");
    setSeverity("all");
    setSurface("all");
    setTool("all");
    setCjkOnly(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.backToGallery}</span>
      </Link>

      {/* Header */}
      <section className="space-y-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.guardrailsBadge}</span>
          </span>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {copy.guardrailsTitle}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">
            {copy.guardrailsSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-700 tabular-nums">
          <span className="rounded-md border border-stone-200 bg-white px-2.5 py-1">
            {guardrails.length} total
          </span>
          <span className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-rose-900">
            {mustCount} must
          </span>
          <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-indigo-900">
            {cjkCount} :lang(ja) cjk_override
          </span>
        </div>

        {/* Equivalent CLI bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-900 px-3.5 py-2.5 text-xs text-stone-100">
          <div className="flex min-w-0 items-center gap-2 overflow-x-auto">
            <Terminal className="h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden="true" />
            <span className="shrink-0 font-semibold text-stone-400">
              {copy.guardrailsCliLabel}:
            </span>
            <code className="font-mono text-stone-100">{cliCommand}</code>
          </div>
          <CopyButton
            text={cliCommand}
            label={copy.guardrailsCopyCli}
            copiedLabel={copy.copied}
            className="shrink-0"
          />
        </div>
      </section>

      {/* Filter Panel */}
      <section
        aria-label="Guardrail filters"
        className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5"
      >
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
              placeholder={copy.guardrailsSearchPlaceholder}
              aria-label={copy.guardrailsSearchPlaceholder}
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
              onClick={() => setCjkOnly(!cjkOnly)}
              aria-pressed={cjkOnly}
              className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                cjkOnly
                  ? "border-indigo-700 bg-indigo-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {copy.guardrailsQuickCjkOnly}
            </button>
            <button
              type="button"
              onClick={() => setSeverity(severity === "must" ? "all" : "must")}
              aria-pressed={severity === "must"}
              className={`cursor-pointer rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                severity === "must"
                  ? "border-rose-700 bg-rose-700 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {copy.guardrailsQuickMustOnly}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <FacetSelect
            label={copy.guardrailsFilterCategory}
            value={category}
            onChange={setCategory}
            allLabel={copy.allOption}
            options={facetOptions.category.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("guardrail_category", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={copy.guardrailsFilterSeverity}
            value={severity}
            onChange={setSeverity}
            allLabel={copy.allOption}
            options={facetOptions.severity.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("guardrail_severity", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={copy.guardrailsFilterSurface}
            value={surface}
            onChange={setSurface}
            allLabel={copy.allOption}
            options={facetOptions.surface.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("guardrail_surface_scope", slug, lang, jaLocale)} (${count})`,
            }))}
          />
          <FacetSelect
            label={copy.guardrailsFilterTool}
            value={tool}
            onChange={setTool}
            allLabel={copy.allOption}
            options={facetOptions.tool.map(([slug, count]) => ({
              value: slug,
              label: `${getEnumLabel("guardrail_automation_tool", slug, lang, jaLocale)} (${count})`,
            }))}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-xs">
          <p className="font-medium text-stone-700 tabular-nums">
            {copy.guardrailsShowingCount(filtered.length, guardrails.length)}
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
      </section>

      {/* Guardrail Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
          <p className="text-base font-semibold text-stone-900">
            {copy.guardrailsEmptyTitle}
          </p>
          <p className="mt-1 text-sm text-stone-600">{copy.guardrailsEmptyBody}</p>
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
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((g) => {
            const primaryTitle = lang === "ja" ? g.title_ja : g.title;
            const secondaryTitle = lang === "ja" ? g.title : g.title_ja;
            const isExpanded = Boolean(expandedIds[g.id]);
            const bodyPanelId = `guardrail-body-${g.id}`;

            return (
              <article
                key={g.id}
                id={`guardrail-${g.id}`}
                className="scroll-mt-24 flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
              >
                <div>
                  {/* Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          SEVERITY_BADGE_STYLES[g.severity]
                        }`}
                      >
                        {getEnumLabel("guardrail_severity", g.severity, lang, jaLocale)}
                      </span>
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                        {getEnumLabel("guardrail_category", g.category, lang, jaLocale)}
                      </span>
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                        {getEnumLabel(
                          "guardrail_surface_scope",
                          g.surface_scope,
                          lang,
                          jaLocale
                        )}
                      </span>
                    </div>

                    {g.cjk_override && (
                      <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-800">
                        {copy.guardrailsCjkBadge}
                      </span>
                    )}
                  </div>

                  {/* Titles */}
                  <div className="mt-3">
                    <h2 className="text-base font-bold text-stone-900">
                      {primaryTitle}
                    </h2>
                    <p
                      lang={lang === "ja" ? "en" : "ja"}
                      className="mt-0.5 text-xs text-stone-500"
                    >
                      {secondaryTitle}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-stone-500">
                      {g.id}
                    </p>
                  </div>

                  {/* Bilingual Summaries */}
                  <div className="mt-3 space-y-2 rounded-lg bg-stone-50 p-3 text-xs leading-relaxed">
                    <p className="text-stone-900">
                      <span className="mr-1.5 inline-block rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stone-600">
                        {lang === "ja"
                          ? copy.guardrailsJaSummaryLabel
                          : copy.guardrailsEnSummaryLabel}
                      </span>
                      {lang === "ja" ? g.summary_ja : g.summary_en}
                    </p>
                    <p
                      lang={lang === "ja" ? "en" : "ja"}
                      className="text-stone-600"
                    >
                      <span className="mr-1.5 inline-block rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-stone-500">
                        {lang === "ja"
                          ? copy.guardrailsEnSummaryLabel
                          : copy.guardrailsJaSummaryLabel}
                      </span>
                      {lang === "ja" ? g.summary_en : g.summary_ja}
                    </p>
                  </div>

                  {/* Automation & WCAG Metadata */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="rounded border border-stone-200 bg-white px-2 py-0.5 font-medium text-stone-700">
                      {copy.guardrailsAutomationLabel}:{" "}
                      <strong className="font-mono">
                        {getEnumLabel(
                          "guardrail_automation_tool",
                          g.automation.tool,
                          lang,
                          jaLocale
                        )}
                      </strong>
                      {g.automation.rule_id ? ` (${g.automation.rule_id})` : ""}
                    </span>
                    <span className="rounded bg-stone-100 px-2 py-0.5 text-stone-600">
                      {copy.guardrailsCheckTypeLabel}:{" "}
                      {getEnumLabel(
                        "guardrail_check_type",
                        g.check_type,
                        lang,
                        jaLocale
                      )}
                    </span>
                    {g.automation.wcag_sc?.map((sc) => (
                      <span
                        key={sc}
                        className="rounded bg-emerald-50 px-2 py-0.5 font-mono font-semibold text-emerald-900"
                      >
                        WCAG {sc}
                      </span>
                    ))}
                  </div>

                  {/* Sources */}
                  <div className="mt-3 border-t border-stone-100 pt-2.5 text-[11px]">
                    <p className="font-semibold text-stone-600">
                      {copy.guardrailsSourcesLabel}
                    </p>
                    <ul className="mt-1 space-y-1">
                      {g.sources.map((src, idx) => (
                        <li
                          key={`${g.id}-src-${idx}`}
                          className="flex flex-wrap items-center gap-1.5 text-stone-700"
                        >
                          <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                            {getEnumLabel(
                              "guardrail_source_type",
                              src.type,
                              lang,
                              jaLocale
                            )}
                          </span>
                          {src.url ? (
                            <a
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                            >
                              <span>{src.title}</span>
                              <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                            </a>
                          ) : (
                            <span>{src.title}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Actions + Collapsible Full Markdown Body */}
                <div className="mt-4 border-t border-stone-100 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <CopyButton
                      text={buildCopyableRuleMarkdown(g)}
                      label={copy.guardrailsCopyRule}
                      copiedLabel={copy.copied}
                    />
                    <button
                      type="button"
                      onClick={() => toggleExpand(g.id)}
                      aria-expanded={isExpanded}
                      aria-controls={bodyPanelId}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50"
                    >
                      <span>
                        {isExpanded
                          ? copy.guardrailsCollapseRule
                          : copy.guardrailsExpandRule}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div
                      id={bodyPanelId}
                      className="mt-4 rounded-lg border border-stone-200 bg-stone-50/60 p-4"
                    >
                      <MarkdownArticle content={g.body} />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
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
