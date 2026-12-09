import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import projectSchema from "../../schemas/project-guardrails.schema.json" with { type: "json" };
import { resolveManifestReferences, type ManifestData } from "./manifest-refs.js";
import type { BenchmarkIndexRecord, EnJaPriors, GuardrailsIndex, ProjectManifest } from "./types.js";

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

/** Validate a parsed manifest against the schema and the benchmark/guardrail indices. `label` is used in errors only. */
export function validateManifest(
  rawYaml: unknown,
  data: ManifestData,
  label = "manifest",
): { manifest: ProjectManifest; benchmarks: BenchmarkIndexRecord[]; guardrailsIndex: GuardrailsIndex; priors: EnJaPriors } {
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
  return resolveManifestReferences(manifest, data);
}
