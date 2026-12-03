"use client";

import { ExternalLink, FolderGit2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { getEnumLabel, UI_COPY } from "@/lib/i18n";
import type { ExternalResource, JaLocaleDict } from "@/lib/types";

interface ExternalResourcesSectionProps {
  resources: ExternalResource[];
  jaLocale: JaLocaleDict;
}

export function ExternalResourcesSection({
  resources,
  jaLocale,
}: ExternalResourcesSectionProps) {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  return (
    <section id="external-resources" className="scroll-mt-20 space-y-5">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-blue-700">
          <FolderGit2 className="h-4 w-4" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide uppercase">
            Ecosystem Pairing · {resources.length} Directories
          </span>
        </div>
        <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
          {copy.resourcesTitle}
        </h2>
        <p className="max-w-3xl text-sm text-stone-600">
          {copy.resourcesSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resources.map((res) => (
          <article
            key={res.id}
            className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 shadow-xs"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-800">
                  {res.layer}
                </span>
                <span className="rounded bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                  {getEnumLabel("provenance", res.provenance, lang, jaLocale)}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-stone-900">
                <a
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-700 hover:underline"
                >
                  {res.name}
                </a>
              </h3>

              <div className="mt-3 space-y-2 text-xs">
                <div>
                  <p className="font-semibold text-stone-700">
                    {copy.bestUseLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-stone-600">
                    {res.best_use_in_ai_workflow}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-stone-700">
                    {copy.licenseNotesLabel}
                  </p>
                  <p className="mt-0.5 leading-relaxed text-stone-500">
                    {res.license_and_usage_notes}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-stone-100 pt-3">
              <a
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900"
              >
                <span>{copy.openResource}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
