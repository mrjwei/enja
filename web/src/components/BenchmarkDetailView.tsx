"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Bot, ExternalLink, Sparkles } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { MarkdownArticle } from "./MarkdownArticle";
import {
  fmtEm,
  fmtNum,
  getAiReadinessBadges,
  getEnumLabel,
  UI_COPY,
} from "@/lib/i18n";
import type {
  BenchmarkDetail,
  JaLocaleDict,
  MeasuredWebTokenRecord,
} from "@/lib/types";

interface BenchmarkDetailViewProps {
  detail: BenchmarkDetail;
  jaLocale: JaLocaleDict;
}

export function BenchmarkDetailView({
  detail,
  jaLocale,
}: BenchmarkDetailViewProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];
  const { entry, bodyEn, bodyJa } = detail;

  const [cardBodyLang, setCardBodyLang] = useState<"en" | "ja">(
    bodyJa && lang === "ja" ? "ja" : "en"
  );

  const primaryTitle = lang === "ja" ? entry.name_ja : entry.name;
  const secondaryTitle = lang === "ja" ? entry.name : entry.name_ja;
  const orgName = lang === "ja" ? entry.organization_ja : entry.organization;
  const summary = lang === "ja" ? entry.summary_ja : entry.summary_en;

  const activeBody = cardBodyLang === "ja" && bodyJa ? bodyJa : bodyEn;
  const aiBadges = getAiReadinessBadges(entry.ai_readiness);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.backToGallery}</span>
      </Link>

      {/* Header Metadata Card */}
      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-stone-200 bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-800">
                {getEnumLabel("status", entry.status, lang, jaLocale)}
              </span>
              <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                {getEnumLabel("provenance", entry.provenance, lang, jaLocale)}
              </span>
              <span className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                {getEnumLabel("a11y_bar", entry.a11y_bar, lang, jaLocale)}
              </span>
              <span className="font-mono text-xs text-stone-500">
                {entry.id}
              </span>
            </div>

            <h1 className="pt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
              {primaryTitle}
            </h1>
            {secondaryTitle !== primaryTitle && (
              <p className="text-sm text-stone-500">{secondaryTitle}</p>
            )}
            <p className="text-sm font-medium text-stone-700">
              {orgName} · {copy.lastVerified}:{" "}
              <span className="font-mono tabular-nums">
                {entry.last_verified}
              </span>
            </p>
          </div>

          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <span>{copy.visitDocs}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="mt-4 rounded-lg bg-stone-50 p-4 text-sm leading-relaxed text-stone-800">
          {summary}
        </p>

        {/* Orthogonal Taxonomy Grid */}
        <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-stone-200 pt-5 text-xs sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="font-semibold text-stone-600">
              {lang === "ja" ? jaLocale.ui.filter_industry : "Industry"}
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.industry.map((ind) => (
                <span
                  key={ind}
                  className="rounded bg-stone-100 px-2 py-0.5 font-medium text-stone-800"
                >
                  {getEnumLabel("industry", ind, lang, jaLocale)}
                </span>
              ))}
            </dd>
          </div>

          <div>
            <dt className="font-semibold text-stone-600">
              {copy.subSectorLabel}
            </dt>
            <dd className="mt-1.5">
              <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-stone-800">
                {entry.sub_sector}
              </span>
            </dd>
          </div>

          <div>
            <dt className="font-semibold text-stone-600">
              {lang === "ja" ? jaLocale.ui.filter_archetype : "UI Archetypes"}
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.ui_archetypes.map((arch) => (
                <span
                  key={arch}
                  className="rounded bg-stone-100 px-2 py-0.5 font-medium text-stone-800"
                >
                  {getEnumLabel("ui_archetypes", arch, lang, jaLocale)}
                </span>
              ))}
            </dd>
          </div>

          <div>
            <dt className="font-semibold text-stone-600">
              {lang === "ja" ? jaLocale.ui.filter_layer : "Artifact Layers"}
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.layers_covered.map((lay) => (
                <span
                  key={lay}
                  className="rounded bg-stone-100 px-2 py-0.5 font-medium text-stone-800"
                >
                  {getEnumLabel("layers_covered", lay, lang, jaLocale)}
                </span>
              ))}
            </dd>
          </div>

          <div>
            <dt className="font-semibold text-stone-600">
              {lang === "ja" ? jaLocale.ui.filter_script : "Scripts"}
            </dt>
            <dd className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.scripts.map((scr) => (
                <span
                  key={scr}
                  className={`rounded px-2 py-0.5 font-medium ${
                    scr === "cjk-ja"
                      ? "bg-blue-50 text-blue-800"
                      : "bg-stone-100 text-stone-800"
                  }`}
                >
                  {getEnumLabel("scripts", scr, lang, jaLocale)}
                </span>
              ))}
            </dd>
          </div>

          <div>
            <dt className="font-semibold text-stone-600">
              {copy.keywordsJaLabel}
            </dt>
            <dd lang="ja" className="mt-1.5 flex flex-wrap gap-1.5">
              {entry.keywords_ja.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-stone-200 bg-white px-2 py-0.5 text-stone-700"
                >
                  {kw}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        {/* Optional AI & Agent Readiness */}
        {(aiBadges.length > 0 || entry.ai_readiness?.ai_docs_url) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-stone-700">
                <Bot className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                <span>{copy.aiReadinessLabel}:</span>
              </span>
              {aiBadges.map(({ key, shortLabel }) => (
                <span
                  key={key}
                  className="inline-flex items-center gap-1.5 rounded border border-teal-200 bg-teal-50 px-2.5 py-1 text-teal-950"
                >
                  <span className="font-mono font-semibold">{shortLabel}</span>
                  <span className="text-[11px] text-teal-800">
                    {getEnumLabel("ai_readiness", key, lang, jaLocale)}
                  </span>
                </span>
              ))}
            </div>
            {entry.ai_readiness?.ai_docs_url && (
              <a
                href={entry.ai_readiness.ai_docs_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-teal-300 bg-white px-2.5 py-1 font-medium text-teal-800 hover:bg-teal-50"
              >
                <span>{copy.aiDocsLink}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        )}

        {/* Optional External Refs */}
        {entry.external_refs && (
          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-stone-200 pt-4 text-xs">
            <span className="font-semibold text-stone-700">
              {copy.externalRefsLabel}:
            </span>
            {entry.external_refs.design_md_url && (
              <a
                href={entry.external_refs.design_md_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-stone-300 px-2.5 py-1 font-medium text-blue-700 hover:bg-stone-50"
              >
                <span>DESIGN.md</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {entry.external_refs.github_repo && (
              <a
                href={entry.external_refs.github_repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-stone-300 px-2.5 py-1 font-medium text-blue-700 hover:bg-stone-50"
              >
                <span>GitHub Repo</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
            {entry.external_refs.figma_url && (
              <a
                href={entry.external_refs.figma_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded border border-stone-300 px-2.5 py-1 font-medium text-blue-700 hover:bg-stone-50"
              >
                <span>Figma Kit</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </section>

      {/* Optional Measured Web CSS Panel */}
      {entry.measured_web_tokens && (
        <section className="rounded-xl border border-indigo-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles
                className="h-4 w-4 text-indigo-700"
                aria-hidden="true"
              />
              <h2 className="text-base font-bold text-stone-900">
                {copy.measuredPanelTitle}
              </h2>
            </div>
            <span className="rounded border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-800">
              scope: {entry.measured_web_tokens.scope}
            </span>
          </div>

          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950">
            <AlertTriangle
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700"
              aria-hidden="true"
            />
            <p>{copy.measuredScopeWarning}</p>
          </div>

          <div
            className={`mt-4 grid grid-cols-1 gap-4 ${
              entry.measured_web_tokens.jp_variant ? "md:grid-cols-2" : ""
            }`}
          >
            <MeasuredRecordCard record={entry.measured_web_tokens} />
            {entry.measured_web_tokens.jp_variant && (
              <MeasuredRecordCard
                record={entry.measured_web_tokens.jp_variant}
              />
            )}
          </div>
        </section>
      )}

      {/* Markdown Card Analysis */}
      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-8">
        {bodyJa && (
          <div className="mb-5 flex flex-wrap gap-2 border-b border-stone-200 pb-4">
            <button
              type="button"
              onClick={() => setCardBodyLang("en")}
              aria-pressed={cardBodyLang === "en"}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium ${
                cardBodyLang === "en"
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-stone-300 bg-white text-stone-700"
              }`}
            >
              {copy.viewEnCard}
            </button>
            <button
              type="button"
              onClick={() => setCardBodyLang("ja")}
              aria-pressed={cardBodyLang === "ja"}
              className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs font-medium ${
                cardBodyLang === "ja"
                  ? "border-blue-700 bg-blue-700 text-white"
                  : "border-stone-300 bg-white text-stone-700"
              }`}
            >
              {copy.viewJaCard}
            </button>
          </div>
        )}

        <MarkdownArticle content={activeBody} />
      </section>
    </div>
  );
}

function MeasuredRecordCard({ record }: { record: MeasuredWebTokenRecord }) {
  const { tokens } = record;

  return (
    <div className="rounded-lg border border-stone-200 bg-stone-50/60 p-4 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-stone-900">
          {record.point_name}{" "}
          <span className="font-mono text-[11px] text-stone-500">
            ({record.lang.toUpperCase()})
          </span>
        </p>
        <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-stone-800">
          Cluster {record.cluster} · {record.sector}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px]">
        {record.primary_color && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3.5 w-3.5 rounded border border-stone-300"
              style={{ backgroundColor: record.primary_color }}
            />
            <span className="font-mono text-stone-700">
              primary {record.primary_color}
            </span>
          </span>
        )}
        {record.bg_color && (
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-3.5 w-3.5 rounded border border-stone-300"
              style={{ backgroundColor: record.bg_color }}
            />
            <span className="font-mono text-stone-700">
              bg {record.bg_color}
            </span>
          </span>
        )}
        <span className="rounded bg-white px-1.5 py-0.5 font-mono text-stone-600">
          {record.dark ? "dark" : "light"}
        </span>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-stone-200 pt-3 sm:grid-cols-4">
        <TokenMiniStat label="body_lh" value={fmtNum(tokens.body_lh, 2)} />
        <TokenMiniStat label="body_ls" value={fmtEm(tokens.body_ls)} />
        <TokenMiniStat label="head_ls" value={fmtEm(tokens.head_ls)} />
        <TokenMiniStat
          label="scale_ratio"
          value={
            tokens.scale_ratio != null ? `${fmtNum(tokens.scale_ratio, 2)}x` : "—"
          }
        />
        <TokenMiniStat
          label="btn_radius"
          value={
            tokens.btn_radius != null ? `${fmtNum(tokens.btn_radius, 0)}px` : "—"
          }
        />
        <TokenMiniStat label="serif" value={tokens.serif ? "true" : "false"} />
        <TokenMiniStat label="palt" value={tokens.palt ? "true" : "false"} />
        <TokenMiniStat
          label="vertical"
          value={tokens.vertical ? "true" : "false"}
        />
      </dl>
    </div>
  );
}

function TokenMiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded bg-white px-2 py-1.5">
      <dt className="font-mono text-[10px] text-stone-500">{label}</dt>
      <dd className="font-mono font-semibold text-stone-900 tabular-nums">
        {value}
      </dd>
    </div>
  );
}
