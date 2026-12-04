import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import matter from "gray-matter";
import { assertNoForbiddenKeys } from "./extract-en-ja-priors.js";

const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

const ROOT = process.cwd();

export interface BenchmarkSchema {
  properties: {
    status: { enum: string[] };
    provenance: { enum: string[] };
    industry: { items: { enum: string[] } };
    ui_archetypes: { items: { enum: string[] } };
    layers_covered: { items: { enum: string[] } };
    scripts: { items: { enum: string[] } };
    a11y_bar: { enum: string[] };
    ai_readiness?: { properties: Record<string, unknown> };
  };
}

export function checkLocaleCompleteness(
  schema: BenchmarkSchema,
  jaLocale: Record<string, unknown>,
  priors: { sector_medians?: Record<string, unknown> }
): { totalSlugsChecked: number; groups: Record<string, number> } {
  const enumGroups: Record<string, string[]> = {
    status: schema.properties.status.enum,
    provenance: schema.properties.provenance.enum,
    industry: schema.properties.industry.items.enum,
    ui_archetypes: schema.properties.ui_archetypes.items.enum,
    layers_covered: schema.properties.layers_covered.items.enum,
    scripts: schema.properties.scripts.items.enum,
    a11y_bar: schema.properties.a11y_bar.enum,
    sectors: Object.keys(priors.sector_medians ?? {}),
    ai_readiness: Object.keys(schema.properties.ai_readiness?.properties ?? {}),
  };

  let totalSlugsChecked = 0;
  const groups: Record<string, number> = {};

  for (const [groupName, slugs] of Object.entries(enumGroups)) {
    const dict = jaLocale[groupName] as Record<string, unknown> | undefined;
    if (!dict || typeof dict !== "object") {
      throw new Error(`locales/ja.json is missing top-level dictionary "${groupName}"`);
    }
    for (const slug of slugs) {
      const label = dict[slug];
      if (typeof label !== "string" || label.trim().length === 0) {
        throw new Error(`locales/ja.json is missing non-empty translation for "${groupName}.${slug}"`);
      }
      totalSlugsChecked++;
    }
    groups[groupName] = slugs.length;
  }

  return { totalSlugsChecked, groups };
}

export function normalizeFrontmatter(raw: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...raw };
  if (out.last_verified instanceof Date) {
    out.last_verified = out.last_verified.toISOString().slice(0, 10);
  }
  return out;
}

function main() {
  const checkOnly = process.argv.includes("--check");

  const schemaPath = path.join(ROOT, "schemas", "benchmark.schema.json");
  const jaPath = path.join(ROOT, "locales", "ja.json");
  const priorsPath = path.join(ROOT, "locales", "en-ja-token-priors.json");
  const extPath = path.join(ROOT, "data", "external-resources.json");
  const measuredPath = path.join(ROOT, "data", "measured-web-tokens.json");

  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8")) as BenchmarkSchema;
  const jaLocale = JSON.parse(fs.readFileSync(jaPath, "utf8")) as Record<string, unknown>;

  if (!fs.existsSync(priorsPath)) {
    throw new Error("Missing locales/en-ja-token-priors.json. Run npm run extract:priors first.");
  }
  const priorsRaw = fs.readFileSync(priorsPath, "utf8");
  const priorsBytes = Buffer.byteLength(priorsRaw, "utf8");
  if (priorsBytes >= 15360) {
    throw new Error(`locales/en-ja-token-priors.json exceeds 15 KB (${priorsBytes} bytes)`);
  }
  const priors = JSON.parse(priorsRaw) as { sector_medians?: Record<string, unknown> };
  assertNoForbiddenKeys(priors, "en-ja-token-priors");

  const localeSummary = checkLocaleCompleteness(schema, jaLocale, priors);

  if (!fs.existsSync(extPath)) {
    throw new Error("Missing data/external-resources.json. Run npm run import:master first.");
  }
  const externalResources = JSON.parse(fs.readFileSync(extPath, "utf8")) as unknown[];
  if (!Array.isArray(externalResources) || externalResources.length !== 6) {
    throw new Error(
      `Expected 6 external resources in data/external-resources.json, got ${Array.isArray(externalResources) ? externalResources.length : "non-array"}`
    );
  }

  const measuredMap = fs.existsSync(measuredPath)
    ? (JSON.parse(fs.readFileSync(measuredPath, "utf8")) as Record<string, unknown>)
    : {};
  assertNoForbiddenKeys(measuredMap, "measured-web-tokens");

  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(schema);

  const benchmarksDir = path.join(ROOT, "benchmarks");
  const entries: Array<Record<string, unknown>> = [];

  if (fs.existsSync(benchmarksDir)) {
    const dirs = fs
      .readdirSync(benchmarksDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    for (const dirName of dirs) {
      const cardPath = path.join(benchmarksDir, dirName, "BENCHMARK.md");
      if (!fs.existsSync(cardPath)) {
        throw new Error(`Benchmark directory benchmarks/${dirName} is missing BENCHMARK.md`);
      }
      const parsed = matter(fs.readFileSync(cardPath, "utf8"));
      const frontmatter = normalizeFrontmatter(parsed.data as Record<string, unknown>);
      const valid = validate(frontmatter);
      if (!valid) {
        const errs = (validate.errors ?? [])
          .map((e) => `${e.instancePath || "/"} ${e.message}`)
          .join("; ");
        throw new Error(`Schema validation failed for benchmarks/${dirName}/BENCHMARK.md: ${errs}`);
      }
      if (frontmatter.id !== dirName) {
        throw new Error(
          `Directory name "${dirName}" does not match frontmatter id "${String(frontmatter.id)}"`
        );
      }

      const jaOverridePath = path.join(benchmarksDir, dirName, "BENCHMARK.ja.md");
      const hasJaFull = fs.existsSync(jaOverridePath);

      const record: Record<string, unknown> = {
        ...frontmatter,
        has_ja_full: hasJaFull,
      };
      if (measuredMap[dirName]) {
        record.measured_web_tokens = measuredMap[dirName];
      }
      entries.push(record);
    }
  }

  const registry = {
    schema_version: "1.0.0",
    benchmark_count: entries.length,
    external_resource_count: externalResources.length,
    benchmarks: entries,
    external_resources: externalResources,
  };

  const serialized = JSON.stringify(registry, null, 2) + "\n";
  const registryPath = path.join(ROOT, "registry.json");

  if (checkOnly) {
    if (!fs.existsSync(registryPath)) {
      throw new Error("registry.json does not exist. Run npm run build:index first.");
    }
    const existing = fs.readFileSync(registryPath, "utf8");
    if (existing !== serialized) {
      throw new Error("registry.json is out of date with workspace files. Run npm run build:index.");
    }
    console.log(
      `validate:index OK — ${entries.length} benchmarks, ${externalResources.length} external resources, ${localeSummary.totalSlugsChecked} locale slugs verified.`
    );
    return;
  }

  fs.writeFileSync(registryPath, serialized, "utf8");
  console.log(
    `Built registry.json — ${entries.length} benchmarks, ${externalResources.length} external resources, ${localeSummary.totalSlugsChecked} locale slugs verified.`
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main();
  } catch (err) {
    console.error("build-index failed:", err);
    process.exit(1);
  }
}
