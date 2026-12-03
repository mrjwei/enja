"use client";

import Link from "next/link";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { CopyButton } from "./CopyButton";
import { getEnumLabel, UI_COPY } from "@/lib/i18n";
import type { JaLocaleDict, PlaybookData } from "@/lib/types";

interface PlaybooksSectionProps {
  playbooks: PlaybookData[];
  jaLocale: JaLocaleDict;
}

export function PlaybooksSection({
  playbooks,
  jaLocale,
}: PlaybooksSectionProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  return (
    <section id="playbooks" className="scroll-mt-20 space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-blue-700">
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide uppercase">
            Tier 2 · Synthesized Baselines
          </span>
        </div>
        <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
          {copy.playbooksTitle}
        </h2>
        <p className="max-w-3xl text-sm text-stone-600">
          {copy.playbooksSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {playbooks.map((pb) => {
          const title = lang === "ja" ? pb.title_ja : pb.title;
          const secondaryTitle = lang === "ja" ? pb.title : pb.title_ja;
          const summary = lang === "ja" ? pb.summary_ja : pb.summary_en;

          return (
            <article
              key={pb.id}
              className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-700">
                    {getEnumLabel(
                      "sectors",
                      pb.empirical_sector,
                      lang,
                      jaLocale
                    )}
                  </span>
                  <Link
                    href={`/playbooks/${pb.id}/`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                  >
                    <span>{copy.readPlaybook}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <h3 className="mt-3 text-lg font-bold text-stone-900">
                  <Link
                    href={`/playbooks/${pb.id}/`}
                    className="hover:text-blue-700 hover:underline"
                  >
                    {title}
                  </Link>
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">{secondaryTitle}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-stone-700">
                  {summary}
                </p>

                {/* Primary Benchmark Links */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {pb.primary_benchmarks.map((bid) => (
                    <Link
                      key={bid}
                      href={`/benchmarks/${bid}/`}
                      className="rounded border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-[11px] text-stone-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
                    >
                      {bid}
                    </Link>
                  ))}
                </div>

                {/* Expandable prompt preview */}
                <details className="mt-4 rounded-lg border border-stone-200 bg-stone-50/70 p-3 text-xs">
                  <summary className="cursor-pointer font-semibold text-stone-700">
                    {copy.previewPrompts}
                  </summary>
                  <div className="mt-2.5 space-y-2.5">
                    <div>
                      <p className="font-mono text-[10px] font-semibold text-stone-500 uppercase">
                        EN Prompt
                      </p>
                      <p className="mt-1 rounded bg-white p-2 font-mono text-[11px] leading-relaxed text-stone-800">
                        {pb.prompt_en}
                      </p>
                    </div>
                    <div lang="ja">
                      <p className="font-mono text-[10px] font-semibold text-stone-500 uppercase">
                        JA Prompt
                      </p>
                      <p className="mt-1 rounded bg-white p-2 font-mono text-[11px] leading-relaxed text-stone-800">
                        {pb.prompt_ja}
                      </p>
                    </div>
                  </div>
                </details>
              </div>

              {/* Copy EN / JA AI Prompt buttons */}
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3">
                <CopyButton
                  text={pb.prompt_en}
                  label={copy.copyPromptEn}
                  copiedLabel={copy.copied}
                  variant={lang === "en" ? "primary" : "secondary"}
                />
                <CopyButton
                  text={pb.prompt_ja}
                  label={copy.copyPromptJa}
                  copiedLabel={copy.copied}
                  variant={lang === "ja" ? "primary" : "secondary"}
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
