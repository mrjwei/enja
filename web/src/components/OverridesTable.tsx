"use client";

import Link from "next/link";
import { explain, type ExplainData } from "../../../core/explain/explain";
import type { PlaygroundResult } from "../../../core/playground/index";
import { useLanguage } from "./LanguageProvider";
import { playgroundData } from "@/lib/playground-data";
import { OVERRIDES_COPY } from "@/lib/try-copy";

type Override = PlaygroundResult["overrides"][number];

export interface OverrideLabels {
  tokenClass: Record<string, string>;
  evidenceSource: Record<string, string>;
}

const explainData: ExplainData = {
  priors: playgroundData.priors as unknown as ExplainData["priors"],
  guardrails: playgroundData.guardrailsIndex.guardrails as unknown as ExplainData["guardrails"],
  packs: [], // rule packs are CLI-only; the table needs the token and guardrail parts of explain()
  blobBase: "",
};

const formatValue = (v: unknown): string => {
  if (v && typeof v === "object" && "value" in v) {
    const { value, unit } = v as { value: unknown; unit?: string };
    return `${String(value)}${unit && unit !== "number" ? unit : ""}`;
  }
  return String(v);
};

function describe(o: Override, lang: "en" | "ja") {
  const res = explain(o.path, explainData, lang);
  const explained = (res?.json as { guardrail?: string } | undefined)?.guardrail;
  // Evidence that names a guardrail card wins over the token-to-guardrail map in explain().
  const guardrailId = o.evidence.source === "guardrail" ? o.evidence.key : explained;
  const guardrail = explainData.guardrails.find((g) => g.id === guardrailId);
  // The first stat line ("  Label: EN … / JA …") is the measured comparison; the guardrail summary is the rule of thumb.
  const stat = res?.text.split("\n").find((l) => l.startsWith("  ") && l.includes(" / JA "))?.trim();
  const reason = guardrail ? (lang === "ja" ? guardrail.summary_ja : guardrail.summary_en) : stat;
  return { guardrail, reason };
}

export function OverridesTable({ overrides, labels }: { overrides: Override[]; labels: OverrideLabels }) {
  const { lang } = useLanguage();
  const t = OVERRIDES_COPY[lang];

  return (
    <section aria-labelledby="overrides-heading">
      <h2 id="overrides-heading" className="text-lg font-semibold">{t.heading}</h2>
      <p className="mt-1 text-sm text-stone-600">{t.intro}</p>
      {overrides.length === 0 ? (
        <p className="mt-2 text-sm">{t.none}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <caption className="sr-only">{t.caption}</caption>
            <thead>
              <tr className="border-b border-stone-300">
                <th scope="col" className="py-2 pr-3">{t.colPath}</th>
                <th scope="col" className="py-2 pr-3">{t.colChange}</th>
                <th scope="col" className="py-2 pr-3">{t.colClass}</th>
                <th scope="col" className="py-2 pr-3">{t.colEvidence}</th>
                <th scope="col" className="py-2 pr-3">{t.colReason}</th>
                <th scope="col" className="py-2">{t.colGuardrail}</th>
              </tr>
            </thead>
            <tbody>
              {overrides.map((o, i) => {
                const { guardrail, reason } = describe(o, lang);
                const ev = o.evidence;
                return (
                  <tr key={`${o.path}:${i}`} className="border-b border-stone-200 align-top">
                    <th scope="row" className="py-2 pr-3 font-mono text-xs font-medium">{o.path}</th>
                    <td className="py-2 pr-3 tabular-nums">
                      {formatValue(o.base_value)} → {formatValue(o.target_value)}
                    </td>
                    <td className="py-2 pr-3">{lang === "ja" ? (labels.tokenClass?.[o.class] ?? o.class) : o.class}</td>
                    <td className="py-2 pr-3 text-xs">
                      {lang === "ja" ? (labels.evidenceSource?.[ev.source] ?? ev.source) : ev.source}
                      <code className="block [overflow-wrap:anywhere]">{ev.key}</code>
                      {ev.n !== undefined && <span>{t.evidenceN} = {ev.n}</span>}
                      {ev.ci && <span> CI {ev.ci[0]}–{ev.ci[1]}</span>}
                    </td>
                    <td className="py-2 pr-3" lang={reason ? lang : undefined}>{reason ?? t.noReason}</td>
                    <td className="py-2">
                      <Link href={guardrail ? `/guardrails/#${guardrail.id}` : "/guardrails/"} className="text-blue-700 underline">
                        {guardrail ? (lang === "ja" ? guardrail.title_ja : guardrail.title) : t.guardrailFallback}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
