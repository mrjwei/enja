import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Marker that identifies the package root (present in the repo and in the published package). */
const MARKER = path.join("schemas", "rule-pack.schema.json");

let cached: string | undefined;

/**
 * Locate the directory that holds bundled data (guardrails.json, locales/, schemas/, rules/packs/).
 * Walks up from this module, so it works from `cli/io/` under tsx and from `dist/` once bundled.
 */
export function assetRoot(): string {
  if (cached) return cached;
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (;;) {
    if (fs.existsSync(path.join(dir, MARKER))) return (cached = dir);
    const parent = path.dirname(dir);
    if (parent === dir) throw new Error("Could not locate bundled assets (schemas/rule-pack.schema.json not found above " + import.meta.url + ")");
    dir = parent;
  }
}

export const assetPath = (...parts: string[]) => path.join(assetRoot(), ...parts);

export const readAssetJson = <T = unknown>(...parts: string[]): T => JSON.parse(fs.readFileSync(assetPath(...parts), "utf8")) as T;

export const builtinPackPath = (id: string) => assetPath("rules", "packs", `${id}.yaml`);

/** Guardrail cards and rule packs live in the public repo; reports and `explain` link there instead of to local files. */
export const REPO_BLOB_URL = "https://github.com/mrjwei/enja/blob/main/";
