"use client";

import { useLanguage } from "./LanguageProvider";
import { UI_COPY } from "@/lib/i18n";

export function SiteFooter() {
  const { lang } = useLanguage();
  const copy = UI_COPY[lang];

  return (
    <footer className="mt-16 border-t border-stone-200 bg-white">
      <div className="mx-auto max-w-7xl space-y-3 px-4 py-8 text-xs text-stone-600 sm:px-6">
        <p className="font-medium text-stone-800">{copy.footerLicense}</p>
        <p className="max-w-4xl leading-relaxed">{copy.footerDisclaimer}</p>
        <p className="text-stone-500">
          {copy.calibrationScopeBadge} · 92 Benchmarks · 26 Guardrails · 5 Playbooks · 6 External Directories
        </p>
      </div>
    </footer>
  );
}
