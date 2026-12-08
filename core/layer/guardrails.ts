import type { GuardrailIndexEntry, ProjectManifest, ResolvedGuardrails, WaivedGuardrail } from "./types.js";

function compareAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function severityRank(severity: string): number {
  if (severity === "must") return 0;
  if (severity === "should") return 1;
  return 2;
}

function matchesSurface(guardrailSurface: string, targetSurface: ProjectManifest["surface_scope"]): boolean {
  if (targetSurface === "both") return true;
  return guardrailSurface === targetSurface || guardrailSurface === "both";
}

function matchesLocale(guardrailScripts: string[], localeMode: ProjectManifest["locale_mode"]): boolean {
  if (localeMode === "en") return guardrailScripts.includes("latin");
  if (localeMode === "ja") return guardrailScripts.includes("cjk-ja");
  return guardrailScripts.includes("latin") || guardrailScripts.includes("cjk-ja");
}

/** Resolve active and waived guardrails deterministically from manifest scope, locale, and exceptions. */
export function resolveProjectGuardrails(
  manifest: ProjectManifest,
  allGuardrails: GuardrailIndexEntry[]
): ResolvedGuardrails {
  const requiredCategories = new Set(manifest.required_guardrail_categories);
  const pinnedIds = new Set(manifest.pinned_guardrails ?? []);
  const exceptionMap = new Map(
    (manifest.exceptions ?? []).flatMap((ex) =>
      ex.guardrail_id !== undefined ? [[ex.guardrail_id, ex] as const] : []
    )
  );

  const active: GuardrailIndexEntry[] = [];
  const waived: WaivedGuardrail[] = [];

  for (const g of allGuardrails) {
    const isExplicitlyPinned = pinnedIds.has(g.id);
    const inCategory = requiredCategories.has(g.category);
    const isExcepted = exceptionMap.has(g.id);

    if (!isExplicitlyPinned && !inCategory && !isExcepted) {
      continue;
    }

    if (!isExplicitlyPinned && !isExcepted) {
      if (!matchesSurface(g.surface_scope, manifest.surface_scope)) continue;
      if (!matchesLocale(g.scripts, manifest.locale_mode)) continue;
    }

    const exception = exceptionMap.get(g.id);
    if (exception) {
      waived.push({ guardrail: g, exception });
    } else {
      active.push(g);
    }
  }

  active.sort(
    (a, b) =>
      severityRank(a.severity) - severityRank(b.severity) ||
      compareAscii(a.category, b.category) ||
      compareAscii(a.id, b.id)
  );
  waived.sort((a, b) => compareAscii(a.guardrail.id, b.guardrail.id));

  return { active, waived };
}
