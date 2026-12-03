"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { CopyButton } from "./CopyButton";
import { MarkdownArticle } from "./MarkdownArticle";
import { getEnumLabel, UI_COPY } from "@/lib/i18n";
import type { JaLocaleDict, PlaybookData } from "@/lib/types";

interface PlaybookDetailViewProps {
  playbook: PlaybookData;
  jaLocale: JaLocaleDict;
}

export function PlaybookDetailView({
  playbook,
  jaLocale,
}: PlaybookDetailViewProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  const title = lang === "ja" ? playbook.title_ja : playbook.title;
  const secondaryTitle = lang === "ja" ? playbook.title : playbook.title_ja;
  const summary = lang === "ja" ? playbook.summary_ja : playbook.summary_en;

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href="/#playbooks"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.backToGallery}</span>
      </Link>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
            {getEnumLabel("sectors", playbook.empirical_sector, lang, jaLocale)}
          </span>
          {playbook.industries.map((ind) => (
            <span
              key={ind}
              className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700"
            >
              {getEnumLabel("industry", ind, lang, jaLocale)}
            </span>
          ))}
        </div>

        <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
          {title}
        </h1>
        <p className="mt-1 text-sm text-stone-500">{secondaryTitle}</p>
        <p className="mt-4 rounded-lg bg-stone-50 p-4 text-sm leading-relaxed text-stone-800">
          {summary}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {playbook.primary_benchmarks.map((bid) => (
            <Link
              key={bid}
              href={`/benchmarks/${bid}/`}
              className="rounded border border-stone-200 bg-stone-50 px-2.5 py-1 font-mono text-xs text-stone-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800"
            >
              {bid}
            </Link>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-stone-200 pt-4">
          <CopyButton
            text={playbook.prompt_en}
            label={copy.copyPromptEn}
            copiedLabel={copy.copied}
            variant={lang === "en" ? "primary" : "secondary"}
          />
          <CopyButton
            text={playbook.prompt_ja}
            label={copy.copyPromptJa}
            copiedLabel={copy.copied}
            variant={lang === "ja" ? "primary" : "secondary"}
          />
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-5 shadow-xs sm:p-8">
        <MarkdownArticle content={playbook.body} />
      </section>
    </div>
  );
}
