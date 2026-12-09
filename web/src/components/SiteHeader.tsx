"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Layers } from "lucide-react";
import { useLanguage } from "./LanguageProvider";
import { UI_COPY } from "@/lib/i18n";

export function SiteHeader() {
  const { lang, setLang } = useLanguage();
  const pathname = usePathname();
  const copy = UI_COPY[lang];
  const isGuardrails = pathname?.startsWith("/guardrails");
  const isTry = pathname === "/try" || pathname === "/try/";

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-stone-900 hover:text-blue-700"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-700 text-white">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-normal text-sm sm:text-base">
              {copy.siteTitle}
            </span>
          </Link>
        </div>

        <nav
          aria-label="Primary sections"
          className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-stone-100 pt-2 text-xs font-medium text-stone-600 md:order-2 md:w-auto md:gap-5 md:border-t-0 md:pt-0 md:text-sm"
        >
          <Link href="/#registry" className="hover:text-stone-900">
            {copy.navRegistry}
          </Link>
          <Link
            href="/guardrails/"
            className={
              isGuardrails
                ? "font-semibold text-blue-700"
                : "hover:text-stone-900"
            }
          >
            {copy.navGuardrails}
          </Link>
          <Link href="/#calibration" className="hover:text-stone-900">
            {copy.navCalibration}
          </Link>
          <Link href="/#playbooks" className="hover:text-stone-900">
            {copy.navPlaybooks}
          </Link>
          <Link href="/#external-resources" className="hover:text-stone-900">
            {copy.navResources}
          </Link>
          <Link
            href="/try/"
            className={isTry ? "font-semibold text-blue-700" : "hover:text-stone-900"}
          >
            {copy.navTry}
          </Link>
        </nav>

        <div
          role="group"
          aria-label="Language switch"
          className="order-2 inline-flex items-center rounded-md border border-stone-300 bg-stone-50 p-0.5 text-xs font-medium md:order-3"
        >
          <Globe className="mx-1.5 h-3.5 w-3.5 text-stone-500" aria-hidden="true" />
          <button
            type="button"
            onClick={() => setLang("en")}
            aria-pressed={lang === "en"}
            className={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
              lang === "en"
                ? "bg-blue-700 text-white shadow-xs"
                : "text-stone-700 hover:bg-stone-200/70"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("ja")}
            aria-pressed={lang === "ja"}
            className={`cursor-pointer rounded px-2.5 py-1 transition-colors ${
              lang === "ja"
                ? "bg-blue-700 text-white shadow-xs"
                : "text-stone-700 hover:bg-stone-200/70"
            }`}
          >
            日本語
          </button>
        </div>
      </div>
    </header>
  );
}
