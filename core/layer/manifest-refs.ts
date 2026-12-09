import { assertNoForbiddenKeys } from "./forbidden-keys.js";
import type { BenchmarkIndexRecord, EnJaPriors, GuardrailsIndex, ProjectManifest, RegistryData } from "./types.js";

export interface ManifestData {
  registry: RegistryData;
  guardrailsIndex: GuardrailsIndex;
  priors: EnJaPriors;
}

/**
 * The ajv-free half of manifest validation: forbidden-key scan plus checks that pinned ids exist.
 * Browser-safe (the playground uses it); `validateManifest` adds JSON Schema validation on top.
 */
export function resolveManifestReferences(
  manifest: ProjectManifest,
  data: ManifestData,
): { manifest: ProjectManifest; benchmarks: BenchmarkIndexRecord[]; guardrailsIndex: GuardrailsIndex; priors: EnJaPriors } {
  const { registry, guardrailsIndex, priors } = data;
  assertNoForbiddenKeys(priors, "en-ja-token-priors");
  const benchmarkById = new Map(registry.benchmarks.map((b) => [b.id, b]));
  const guardrailById = new Map(guardrailsIndex.guardrails.map((g) => [g.id, g]));
  const benchmarks: BenchmarkIndexRecord[] = [];
  for (const bId of manifest.pinned_benchmarks ?? []) {
    const found = benchmarkById.get(bId);
    if (!found) throw new Error(`Manifest references unknown benchmark id "${bId}" in pinned_benchmarks.`);
    benchmarks.push(found);
  }
  for (const gId of manifest.pinned_guardrails ?? []) {
    if (!guardrailById.has(gId)) throw new Error(`Manifest references unknown guardrail id "${gId}" in pinned_guardrails.`);
  }
  for (const ex of manifest.exceptions ?? []) {
    if (ex.guardrail_id !== undefined && !guardrailById.has(ex.guardrail_id)) {
      throw new Error(`Manifest references unknown guardrail_id "${ex.guardrail_id}" in exceptions.`);
    }
  }
  return { manifest, benchmarks, guardrailsIndex, priors };
}
