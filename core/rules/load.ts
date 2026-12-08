import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import rulePackSchema from "../../schemas/rule-pack.schema.json" with { type: "json" };

const Ajv2020 = (Ajv2020Module as any).default ?? Ajv2020Module;
const addFormats = (addFormatsModule as any).default ?? addFormatsModule;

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
    validator = ajv.compile(rulePackSchema);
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

/** Merge already-loaded packs and reject rule ids that collide across them. */
export function mergePacks(packs: Array<{ ref: string; pack: RulePack }>): PackRule[] {
  const rules: PackRule[] = [];
  const owner = new Map<string, string>();
  for (const { ref, pack } of packs) {
    for (const rule of pack.rules) {
      const prev = owner.get(rule.id);
      if (prev) throw new Error(`Rule id "${rule.id}" appears in both "${prev}" and "${ref}"`);
      owner.set(rule.id, ref);
      rules.push(rule);
    }
  }
  return rules;
}
