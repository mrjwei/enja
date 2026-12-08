import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import projectSchema from "../../schemas/project-guardrails.schema.json" with { type: "json" };
import { assertNoForbiddenKeys } from "./forbidden-keys.js";
import type { BenchmarkIndexRecord, EnJaPriors, GuardrailsIndex, ProjectManifest, RegistryData } from "./types.js";

const Ajv2020 = (Ajv2020Module as any).default ?? Ajv2020Module;
const addFormats = (addFormatsModule as any).default ?? addFormatsModule;

/** Normalize Date fields parsed by js-yaml in project-guardrails.yaml before Ajv validation. */
export function normalizeProjectManifest(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...raw };
  const brand = raw.brand;
  if (brand && typeof brand === "object" && !Array.isArray(brand)) {
    const b = { ...(brand as Record<string, unknown>) };
    const colors = b.colors;
    if (colors && typeof colors === "object" && !Array.isArray(colors)) {
      b.colors = Object.fromEntries(
        Object.entries(colors as Record<string, unknown>).map(([k, v]) => [
          k,
          typeof v === "string" ? v.trim().toLowerCase() : v,
        ])
      );
    }
    out.brand = b;
  }
  if (Array.isArray(raw.exceptions)) {
    out.exceptions = raw.exceptions.map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return item;
      }
      const ex = { ...(item as Record<string, unknown>) };
      if (ex.expires instanceof Date) {
        ex.expires = ex.expires.toISOString().slice(0, 10);
      }
      return ex;
    });
  }
  return out;
}

export interface ManifestData {
  registry: RegistryData;
  guardrailsIndex: GuardrailsIndex;
  priors: EnJaPriors;
}

/** Validate a parsed manifest against the schema and the benchmark/guardrail indices. `label` is used in errors only. */
export function validateManifest(
  rawYaml: unknown,
  data: ManifestData,
  label = "manifest",
): { manifest: ProjectManifest; benchmarks: BenchmarkIndexRecord[]; guardrailsIndex: GuardrailsIndex; priors: EnJaPriors } {
  const { registry, guardrailsIndex, priors } = data;
  assertNoForbiddenKeys(priors, "en-ja-token-priors");
  if (!rawYaml || typeof rawYaml !== "object" || Array.isArray(rawYaml)) {
    throw new Error(`Manifest ${label} must parse to a YAML mapping object.`);
  }
  const normalized = normalizeProjectManifest(rawYaml as Record<string, unknown>);
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(projectSchema);
  if (!validate(normalized)) {
    const errs = ((validate.errors ?? []) as Array<{ instancePath: string; message?: string }>)
      .map((e) => `${e.instancePath || "/"} ${e.message}`)
      .join("; ");
    throw new Error(`Manifest schema validation failed (${label}): ${errs}`);
  }
  const manifest = normalized as unknown as ProjectManifest;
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
