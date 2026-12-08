import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { mergePacks, validatePack, type PackRule, type RulePack } from "../../core/rules/load.js";
import { parseManifestRuleConfig, type ManifestRuleConfig } from "../../core/rules/manifest.js";
import { assetPath, builtinPackPath } from "./assets.js";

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
    file = builtinPackPath(ref);
    if (!fs.existsSync(file)) throw new Error(`Unknown built-in rule pack "${ref}"`);
  }
  if (!fs.existsSync(file)) throw new Error(`Rule pack file not found: ${file}`);
  const text = fs.readFileSync(file, "utf8");
  const data = file.toLowerCase().endsWith(".json") ? JSON.parse(text) : yaml.load(text);
  return validatePack(data, ref);
}

/** Load several packs and reject rule ids that collide across them. */
export function loadPacks(refs: string[], baseDir?: string): PackRule[] {
  return mergePacks(refs.map((ref) => ({ ref, pack: loadPack(ref, baseDir) })));
}

/** Read a project-guardrails.yaml, validate it against its schema, and return the rule-related parts. */
export function loadManifestRuleConfig(manifestPath: string): ManifestRuleConfig {
  const file = path.resolve(manifestPath);
  if (!fs.existsSync(file)) throw new Error(`Manifest not found: ${file}`);
  const raw = yaml.load(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
  return parseManifestRuleConfig(raw, path.dirname(file), file);
}

/** Every built-in pack (rules/packs/*.yaml), sorted by name. */
export function loadBuiltinPacks(): Array<{ name: string; rules: PackRule[] }> {
  return fs
    .readdirSync(assetPath("rules", "packs"))
    .filter((f) => f.endsWith(".yaml"))
    .map((f) => f.slice(0, -".yaml".length))
    .sort()
    .map((name) => ({ name, rules: loadPack(name).rules }));
}
