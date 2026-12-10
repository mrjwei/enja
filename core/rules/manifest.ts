import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import manifestSchema from "../../schemas/project-guardrails.schema.json" with { type: "json" };

const Ajv2020 = (Ajv2020Module as any).default ?? Ajv2020Module;
const addFormats = (addFormatsModule as any).default ?? addFormatsModule;

export interface ManifestException {
  guardrail_id?: string;
  rule_id?: string;
  reason: string;
  owner: string;
  expires?: string;
  /** CSS selector that scopes the exception to matching elements (and their descendants). */
  selector?: string;
}

export interface ManifestRuleConfig {
  /** Directory the manifest lives in; local pack paths resolve against it. */
  baseDir: string;
  rulePacks: string[];
  exceptions: ManifestException[];
}

/** Validate a parsed project-guardrails manifest and return its rule-related parts. `label` is used in errors only. */
export function parseManifestRuleConfig(raw: Record<string, unknown>, baseDir: string, label = "manifest"): ManifestRuleConfig {
  // js-yaml turns unquoted dates into Date objects; the schema expects ISO strings.
  const exceptions = (Array.isArray(raw.exceptions) ? raw.exceptions : []).map((e: any) =>
    e && e.expires instanceof Date ? { ...e, expires: e.expires.toISOString().slice(0, 10) } : e,
  );
  const data: Record<string, unknown> = { ...raw, ...(exceptions.length ? { exceptions } : {}) };
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(manifestSchema);
  if (!validate(data)) {
    const detail = (validate.errors as Array<{ instancePath: string; message?: string }>).map((e) => `${e.instancePath || "/"} ${e.message}`).join("; ");
    throw new Error(`Invalid manifest ${label}: ${detail}`);
  }
  return {
    baseDir,
    rulePacks: (data.rule_packs as string[] | undefined) ?? [],
    exceptions: exceptions as ManifestException[],
  };
}
