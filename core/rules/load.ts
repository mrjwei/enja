import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import yaml from "js-yaml";

const Ajv2020 = (Ajv2020Module as any).default ?? Ajv2020Module;
const addFormats = (addFormatsModule as any).default ?? addFormatsModule;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const BUILTIN_DIR = path.join(ROOT, "rules", "packs");
const SCHEMA_PATH = path.join(ROOT, "schemas", "rule-pack.schema.json");

export type RuleSeverity = "must" | "should" | "avoid";
export type RuleLocale = "en" | "ja" | "both";
export type CheckKind = "snapshot" | "axe" | "interaction" | "dom" | "text" | "manual";

export interface RuleSource {
  title: string;
  type: string;
  url?: string;
}

export interface PackRule {
  id: string;
  title: string;
  title_ja: string;
  severity: RuleSeverity;
  locales: RuleLocale[];
  surface_scope: "web-app" | "marketing" | "both";
  guardrail_id?: string;
  playbook?: { id: string; section: string };
  check: { kind: CheckKind; params?: Record<string, unknown> };
  sources: RuleSource[];
}

export interface RulePack {
  name?: string;
  rules: PackRule[];
}

let validator: ((data: unknown) => boolean) & { errors?: unknown } | undefined;

function getValidator() {
  if (!validator) {
    const ajv = new Ajv2020({ allErrors: true, strict: true });
    addFormats(ajv);
    validator = ajv.compile(JSON.parse(fs.readFileSync(SCHEMA_PATH, "utf8")));
  }
  return validator!;
}

/** Validate parsed pack data against the schema and return it, or throw with every error. */
export function validatePack(data: unknown, label = "pack"): RulePack {
  const v = getValidator();
  if (!v(data)) {
    const detail = (v.errors as Array<{ instancePath: string; message?: string }>)
      .map((e) => `${e.instancePath || "/"} ${e.message}`)
      .join("; ");
    throw new Error(`Invalid rule pack ${label}: ${detail}`);
  }
  const pack = data as RulePack;
  const seen = new Set<string>();
  for (const rule of pack.rules) {
    if (seen.has(rule.id)) throw new Error(`Invalid rule pack ${label}: duplicate rule id "${rule.id}"`);
    seen.add(rule.id);
  }
  return pack;
}

const isPath = (ref: string) => /[\\/]/.test(ref) || /\.(ya?ml|json)$/i.test(ref);

/**
 * Resolve a pack reference: a built-in id (rules/packs/<id>.yaml) or a local
 * .yaml/.yml/.json path, relative to `baseDir` (default: cwd).
 */
export function loadPack(ref: string, baseDir: string = process.cwd()): RulePack {
  let file: string;
  if (isPath(ref)) {
    file = path.resolve(baseDir, ref);
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(ref)) throw new Error(`Invalid built-in pack id "${ref}"`);
    file = path.join(BUILTIN_DIR, `${ref}.yaml`);
    if (!fs.existsSync(file)) throw new Error(`Unknown built-in rule pack "${ref}"`);
  }
  if (!fs.existsSync(file)) throw new Error(`Rule pack file not found: ${file}`);
  const text = fs.readFileSync(file, "utf8");
  const data = file.toLowerCase().endsWith(".json") ? JSON.parse(text) : yaml.load(text);
  return validatePack(data, ref);
}

/** Load several packs and reject rule ids that collide across them. */
export function loadPacks(refs: string[], baseDir?: string): PackRule[] {
  const rules: PackRule[] = [];
  const owner = new Map<string, string>();
  for (const ref of refs) {
    for (const rule of loadPack(ref, baseDir).rules) {
      const prev = owner.get(rule.id);
      if (prev) throw new Error(`Rule id "${rule.id}" appears in both "${prev}" and "${ref}"`);
      owner.set(rule.id, ref);
      rules.push(rule);
    }
  }
  return rules;
}
