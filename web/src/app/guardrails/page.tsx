import type { Metadata } from "next";
import { GuardrailsExplorer } from "@/components/GuardrailsExplorer";
import { getGuardrailCards, getJaLocale } from "@/lib/data";

export const metadata: Metadata = {
  title:
    "Executable EN↔JA Guardrails | Design System Benchmarks",
  description:
    "Filterable bilingual catalog of 26 clean-room UI, accessibility, and CJK-JA typography guardrails grounded in WCAG 2.2, W3C JLREQ, WAI-ARIA APG, and empirical priors.",
};

export default function GuardrailsPage() {
  const guardrails = getGuardrailCards();
  const jaLocale = getJaLocale();

  return <GuardrailsExplorer guardrails={guardrails} jaLocale={jaLocale} />;
}
