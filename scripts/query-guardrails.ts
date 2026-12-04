import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { GuardrailIndexEntry, GuardrailSchema, GuardrailsIndex } from "./build-index.js";

const ROOT = process.cwd();

export type GuardrailRecord = Pick<
  GuardrailIndexEntry,
  | "id"
  | "title"
  | "title_ja"
  | "category"
  | "severity"
  | "surface_scope"
  | "check_type"
  | "ui_archetypes"
  | "scripts"
  | "cjk_override"
  | "automation"
  | "summary_en"
  | "summary_ja"
  | "path"
>;

export interface GuardrailQueryFilters {
  archetype: string[];
  script: string[];
  surface: string | null;
  severity: string[];
  category: string[];
  cjkOnly: boolean;
}

function compareAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Filter guardrails deterministically by archetype, script, surface, severity, category, and CJK override. */
export function filterGuardrails<T extends GuardrailRecord>(
  guardrails: T[],
  filters: GuardrailQueryFilters
): T[] {
  const matched = guardrails.filter((g) => {
    if (
      filters.archetype.length > 0 &&
      !filters.archetype.some((arch) => g.ui_archetypes.includes(arch))
    ) {
      return false;
    }

    if (
      filters.script.length > 0 &&
      !filters.script.some((sc) => g.scripts.includes(sc))
    ) {
      return false;
    }

    if (filters.surface !== null) {
      if (filters.surface === "web-app") {
        if (g.surface_scope !== "web-app" && g.surface_scope !== "both") return false;
      } else if (filters.surface === "marketing") {
        if (g.surface_scope !== "marketing" && g.surface_scope !== "both") return false;
      }
      // "both" matches web-app, marketing, and both
    }

    if (filters.severity.length > 0 && !filters.severity.includes(g.severity)) {
      return false;
    }

    if (filters.category.length > 0 && !filters.category.includes(g.category)) {
      return false;
    }

    if (filters.cjkOnly && g.cjk_override !== true) {
      return false;
    }

    return true;
  });

  return [...matched].sort(
    (a, b) => compareAscii(a.category, b.category) || compareAscii(a.id, b.id)
  );
}

function printHelp(schema: GuardrailSchema) {
  console.log(`Usage: tsx scripts/query-guardrails.ts [options]

Options:
  --archetype <slug[,slug]>  Filter by UI archetype (${schema.properties.ui_archetypes.items.enum.join(", ")})
  --script <slug[,slug]>     Filter by script (${schema.properties.scripts.items.enum.join(", ")})
  --surface <scope>          Filter by surface scope (${schema.properties.surface_scope.enum.join(", ")})
  --severity <level[,level]> Filter by severity (${schema.properties.severity.enum.join(", ")})
  --category <cat[,cat]>     Filter by category (${schema.properties.category.enum.join(", ")})
  --cjk-only                 Only include guardrails with cjk_override: true
  --json                     Output deterministic JSON instead of formatted text
  -h, --help                 Show this help message`);
}

interface ParsedCliArgs {
  help: boolean;
  json: boolean;
  filters: GuardrailQueryFilters;
}

function splitValues(raw: string): string[] {
  return raw
    .split(",")
    .map((v) => v.trim())
    .filter((v) => v.length > 0);
}

function parseCliArgs(argv: string[], schema: GuardrailSchema): ParsedCliArgs {
  const filters: GuardrailQueryFilters = {
    archetype: [],
    script: [],
    surface: null,
    severity: [],
    category: [],
    cjkOnly: false,
  };
  let help = false;
  let json = false;

  const validArchetypes = new Set(schema.properties.ui_archetypes.items.enum);
  const validScripts = new Set(schema.properties.scripts.items.enum);
  const validSurfaces = new Set(schema.properties.surface_scope.enum);
  const validSeverities = new Set(schema.properties.severity.enum);
  const validCategories = new Set(schema.properties.category.enum);

  const readFlagValue = (flag: string, inlineVal: string | undefined, idx: number): [string, number] => {
    if (inlineVal !== undefined) {
      if (inlineVal.length === 0) {
        throw new Error(`Missing value for ${flag}`);
      }
      return [inlineVal, idx];
    }
    const next = argv[idx + 1];
    if (!next || next.startsWith("-")) {
      throw new Error(`Missing value for ${flag}`);
    }
    return [next, idx + 1];
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--") continue;
    if (token === "-h" || token === "--help") {
      help = true;
      continue;
    }
    if (token === "--json") {
      json = true;
      continue;
    }
    if (token === "--cjk-only") {
      filters.cjkOnly = true;
      continue;
    }

    const eqIdx = token.indexOf("=");
    const flag = eqIdx !== -1 ? token.slice(0, eqIdx) : token;
    const inlineVal = eqIdx !== -1 ? token.slice(eqIdx + 1) : undefined;

    if (flag === "--archetype") {
      const [val, nextIdx] = readFlagValue(flag, inlineVal, i);
      i = nextIdx;
      const items = splitValues(val);
      if (items.length === 0) throw new Error(`Missing value for ${flag}`);
      for (const item of items) {
        if (!validArchetypes.has(item)) {
          throw new Error(
            `Invalid --archetype "${item}". Valid values: ${[...validArchetypes].join(", ")}`
          );
        }
        if (!filters.archetype.includes(item)) filters.archetype.push(item);
      }
      continue;
    }

    if (flag === "--script") {
      const [val, nextIdx] = readFlagValue(flag, inlineVal, i);
      i = nextIdx;
      const items = splitValues(val);
      if (items.length === 0) throw new Error(`Missing value for ${flag}`);
      for (const item of items) {
        if (!validScripts.has(item)) {
          throw new Error(
            `Invalid --script "${item}". Valid values: ${[...validScripts].join(", ")}`
          );
        }
        if (!filters.script.includes(item)) filters.script.push(item);
      }
      continue;
    }

    if (flag === "--surface") {
      const [val, nextIdx] = readFlagValue(flag, inlineVal, i);
      i = nextIdx;
      if (!validSurfaces.has(val)) {
        throw new Error(
          `Invalid --surface "${val}". Valid values: ${[...validSurfaces].join(", ")}`
        );
      }
      filters.surface = val;
      continue;
    }

    if (flag === "--severity") {
      const [val, nextIdx] = readFlagValue(flag, inlineVal, i);
      i = nextIdx;
      const items = splitValues(val);
      if (items.length === 0) throw new Error(`Missing value for ${flag}`);
      for (const item of items) {
        if (!validSeverities.has(item)) {
          throw new Error(
            `Invalid --severity "${item}". Valid values: ${[...validSeverities].join(", ")}`
          );
        }
        if (!filters.severity.includes(item)) filters.severity.push(item);
      }
      continue;
    }

    if (flag === "--category") {
      const [val, nextIdx] = readFlagValue(flag, inlineVal, i);
      i = nextIdx;
      const items = splitValues(val);
      if (items.length === 0) throw new Error(`Missing value for ${flag}`);
      for (const item of items) {
        if (!validCategories.has(item)) {
          throw new Error(
            `Invalid --category "${item}". Valid values: ${[...validCategories].join(", ")}`
          );
        }
        if (!filters.category.includes(item)) filters.category.push(item);
      }
      continue;
    }

    throw new Error(`Unknown flag "${token}". Run with --help for usage.`);
  }

  return { help, json, filters };
}

function main() {
  const guardrailSchemaPath = path.join(ROOT, "schemas", "guardrail.schema.json");
  const guardrailSchema = JSON.parse(
    fs.readFileSync(guardrailSchemaPath, "utf8")
  ) as GuardrailSchema;

  const parsed = parseCliArgs(process.argv.slice(2), guardrailSchema);
  if (parsed.help) {
    printHelp(guardrailSchema);
    return;
  }

  const guardrailsPath = path.join(ROOT, "guardrails.json");
  if (!fs.existsSync(guardrailsPath)) {
    console.error("Missing guardrails.json. Run npm run build:index first.");
    process.exit(1);
  }

  const index = JSON.parse(fs.readFileSync(guardrailsPath, "utf8")) as GuardrailsIndex;
  const matched = filterGuardrails(index.guardrails, parsed.filters);

  if (parsed.json) {
    const payload = {
      schema_version: index.schema_version,
      filters: {
        archetype: parsed.filters.archetype,
        script: parsed.filters.script,
        surface: parsed.filters.surface,
        severity: parsed.filters.severity,
        category: parsed.filters.category,
        cjk_only: parsed.filters.cjkOnly,
      },
      total: index.guardrail_count,
      matched: matched.length,
      guardrails: matched,
    };
    process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
    return;
  }

  console.log(`Matched ${matched.length} / ${index.guardrail_count} guardrails`);
  const activeFilters: string[] = [];
  if (parsed.filters.archetype.length > 0) {
    activeFilters.push(`archetype=${parsed.filters.archetype.join(",")}`);
  }
  if (parsed.filters.script.length > 0) {
    activeFilters.push(`script=${parsed.filters.script.join(",")}`);
  }
  if (parsed.filters.surface !== null) {
    activeFilters.push(`surface=${parsed.filters.surface}`);
  }
  if (parsed.filters.severity.length > 0) {
    activeFilters.push(`severity=${parsed.filters.severity.join(",")}`);
  }
  if (parsed.filters.category.length > 0) {
    activeFilters.push(`category=${parsed.filters.category.join(",")}`);
  }
  if (parsed.filters.cjkOnly) {
    activeFilters.push("cjk-only=true");
  }
  if (activeFilters.length > 0) {
    console.log(`Filters: ${activeFilters.join(" | ")}`);
  }

  if (matched.length === 0) {
    console.log("No matching guardrails found.");
    return;
  }

  for (const g of matched) {
    const cjkTag = g.cjk_override ? " | CJK" : "";
    console.log(
      `\n[${g.severity.toUpperCase()}] ${g.id} (${g.category} | ${g.surface_scope} | ${g.automation.tool}${cjkTag})`
    );
    console.log(`  ${g.title} / ${g.title_ja}`);
    console.log(`  EN: ${g.summary_en}`);
    console.log(`  JA: ${g.summary_ja}`);
    console.log(`  Path: ${g.path}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
