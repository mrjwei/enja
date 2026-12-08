import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import yaml from "js-yaml";

const Ajv2020 = (Ajv2020Module as any).default ?? Ajv2020Module;
const addFormats = (addFormatsModule as any).default ?? addFormatsModule;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

export interface ManifestException {
  guardrail_id?: string;
  rule_id?: string;
  reason: string;
  owner: string;
  expires?: string;
}

export interface ManifestRuleConfig {
  /** Directory the manifest lives in; local pack paths resolve against it. */
  baseDir: string;
  rulePacks: string[];
  exceptions: ManifestException[];
}

/** Read a project-guardrails.yaml, validate it against its schema, and return the rule-related parts. */
export function loadManifestRuleConfig(manifestPath: string): ManifestRuleConfig {
  const file = path.resolve(manifestPath);
  if (!fs.existsSync(file)) throw new Error(`Manifest not found: ${file}`);
  const raw = yaml.load(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
  // js-yaml turns unquoted dates into Date objects; the schema expects ISO strings.
  const exceptions = (Array.isArray(raw.exceptions) ? raw.exceptions : []).map((e: any) =>
    e && e.expires instanceof Date ? { ...e, expires: e.expires.toISOString().slice(0, 10) } : e,
  );
  const data: Record<string, unknown> = { ...raw, ...(exceptions.length ? { exceptions } : {}) };
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(JSON.parse(fs.readFileSync(path.join(ROOT, "schemas", "project-guardrails.schema.json"), "utf8")));
  if (!validate(data)) {
    const detail = (validate.errors as Array<{ instancePath: string; message?: string }>).map((e) => `${e.instancePath || "/"} ${e.message}`).join("; ");
    throw new Error(`Invalid manifest ${file}: ${detail}`);
  }
  return {
    baseDir: path.dirname(file),
    rulePacks: (data.rule_packs as string[] | undefined) ?? [],
    exceptions: exceptions as ManifestException[],
  };
}
