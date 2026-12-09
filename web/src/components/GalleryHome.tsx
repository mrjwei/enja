"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { BenchmarkExplorer } from "./BenchmarkExplorer";
import { TokenCalibrationPanel } from "./TokenCalibrationPanel";
import { PlaybooksSection } from "./PlaybooksSection";
import { ExternalResourcesSection } from "./ExternalResourcesSection";
import { UI_COPY } from "@/lib/i18n";
import type {
  GuardrailsIndexData,
  JaLocaleDict,
  PlaybookData,
  RegistryData,
  TokenPriorsData,
} from "@/lib/types";

interface GalleryHomeProps {
  registry: RegistryData;
  guardrails: GuardrailsIndexData;
  jaLocale: JaLocaleDict;
  priors: TokenPriorsData;
  playbooks: PlaybookData[];
}

export function GalleryHome({
  registry,
  guardrails,
  jaLocale,
  priors,
  playbooks,
}: GalleryHomeProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  const cjkJaCount = useMemo(
    () =>
      registry.benchmarks.filter((b) => b.scripts.includes("cjk-ja")).length,
    [registry]
  );

  const statusCounts = useMemo(() => {
    const counts = { active: 0, figma: 0, restricted: 0, archived: 0 };
    for (const b of registry.benchmarks) {
      if (b.status === "active") counts.active++;
      else if (b.status === "figma-only") counts.figma++;
      else if (b.status === "restricted") counts.restricted++;
      else if (b.status === "archived") counts.archived++;
    }
    return counts;
  }, [registry]);

  const guardrailCjkCount = useMemo(
    () => guardrails.guardrails.filter((g) => g.cjk_override).length,
    [guardrails]
  );

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 sm:py-10">
      {/* Hero & Verified Metrics Strip */}
      <section className="space-y-6">
        <div className="space-y-2.5">
          <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">
            {copy.heroBadge}
          </span>
          <h1 className="max-w-4xl text-2xl font-bold text-stone-900 sm:text-4xl">
            {copy.siteTitle}
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-stone-600 sm:text-base">
            {copy.siteSubtitle}
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h2 className="text-base font-semibold text-stone-900">
              {copy.tryCtaTitle}
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-stone-700">
              {copy.tryCtaBody}
            </p>
          </div>
          <Link
            href="/try/"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
          >
            {copy.tryCtaButton}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <MetricTile
            value={String(registry.benchmark_count)}
            label={copy.metricBenchmarks}
            sub={copy.metricActiveSub(
              statusCounts.active,
              statusCounts.figma,
              statusCounts.restricted,
              statusCounts.archived
            )}
          />
          <Link
            href="/guardrails/"
            className="block rounded-xl border border-blue-200 bg-blue-50/40 p-4 shadow-xs transition-colors hover:border-blue-400 hover:bg-blue-50"
          >
            <p className="text-2xl font-bold text-blue-900 tabular-nums">
              {String(guardrails.guardrail_count)}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-blue-900">
              {copy.metricGuardrails}
            </p>
            <p className="mt-1 text-[11px] font-medium text-blue-800">
              {copy.metricGuardrailsSub(guardrailCjkCount)}
            </p>
          </Link>
          <MetricTile
            value={String(cjkJaCount)}
            label={copy.metricCjkJa}
            sub={copy.metricCjkJaSub}
          />
          <MetricTile
            value={String(priors.meta.total_matched)}
            label={copy.metricSnapshots}
            sub={copy.metricSnapshotsSub}
          />
          <MetricTile
            value={String(playbooks.length)}
            label={copy.metricPlaybooks}
            sub={copy.metricPlaybooksSub}
          />
        </div>
      </section>

      <BenchmarkExplorer
        benchmarks={registry.benchmarks}
        jaLocale={jaLocale}
      />

      <TokenCalibrationPanel priors={priors} jaLocale={jaLocale} />

      <PlaybooksSection playbooks={playbooks} jaLocale={jaLocale} />

      <ExternalResourcesSection
        resources={registry.external_resources}
        jaLocale={jaLocale}
      />
    </div>
  );
}

function MetricTile({
  value,
  label,
  sub,
}: {
  value: string;
  label: string;
  sub: string;
}) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-xs">
      <p className="text-2xl font-bold text-stone-900 tabular-nums">{value}</p>
      <p className="mt-0.5 text-xs font-semibold text-stone-800">{label}</p>
      <p className="mt-1 text-[11px] text-stone-500">{sub}</p>
    </div>
  );
}
