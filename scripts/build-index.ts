import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import matter from "gray-matter";
import yaml from "js-yaml";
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

export interface GuardrailSchema {
  properties: {
    category: { enum: string[] };
    severity: { enum: string[] };
    surface_scope: { enum: string[] };
    check_type: { enum: string[] };
    ui_archetypes: { items: { enum: string[] } };
    scripts: { items: { enum: string[] } };
    automation: {
      properties: {
        tool: { enum: string[] };
      };
    };
    sources: {
      items: {
        properties: {
          type: { enum: string[] };
        };
      };
    };
  };
}

import type { GuardrailIndexEntry, GuardrailsIndex } from "../core/layer/types.js";
export type { GuardrailIndexEntry, GuardrailsIndex };

function compareAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function checkLocaleCompleteness(
  schema: BenchmarkSchema,
  jaLocale: Record<string, unknown>,
  priors: { sector_medians?: Record<string, unknown> },
  guardrailSchema: GuardrailSchema,
  projectSchema?: Record<string, unknown>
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
    guardrail_category: guardrailSchema.properties.category.enum,
    guardrail_severity: guardrailSchema.properties.severity.enum,
    guardrail_surface_scope: guardrailSchema.properties.surface_scope.enum,
    guardrail_check_type: guardrailSchema.properties.check_type.enum,
    guardrail_automation_tool: guardrailSchema.properties.automation.properties.tool.enum,
    guardrail_source_type: guardrailSchema.properties.sources.items.properties.type.enum,
  };

  const tokensFormat = (
    projectSchema?.properties as
      | { brand?: { properties?: { tokens_format?: { enum?: string[] } } } }
      | undefined
  )?.brand?.properties?.tokens_format?.enum;
  if (tokensFormat) {
    enumGroups.tokens_format = tokensFormat;
  }

  const projectProps = projectSchema?.properties as
    | {
        brand?: { properties?: { roles?: { properties?: Record<string, unknown> } } };
        locales?: { properties?: { routes?: { properties?: { kind?: { enum?: string[] } } } } };
      }
    | undefined;
  const brandRoles = projectProps?.brand?.properties?.roles?.properties;
  if (brandRoles) enumGroups.brand_role = Object.keys(brandRoles);
  const routeKinds = projectProps?.locales?.properties?.routes?.properties?.kind?.enum;
  if (routeKinds) enumGroups.locale_route_kind = routeKinds;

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

import { normalizeProjectManifest } from "../core/layer/manifest.js";
export { normalizeProjectManifest };

function main() {
  const checkOnly = process.argv.includes("--check");

  const schemaPath = path.join(ROOT, "schemas", "benchmark.schema.json");
  const guardrailSchemaPath = path.join(ROOT, "schemas", "guardrail.schema.json");
  const projectManifestSchemaPath = path.join(ROOT, "schemas", "project-guardrails.schema.json");
  const jaPath = path.join(ROOT, "locales", "ja.json");
  const priorsPath = path.join(ROOT, "locales", "en-ja-token-priors.json");
  const extPath = path.join(ROOT, "data", "external-resources.json");
  const measuredPath = path.join(ROOT, "data", "measured-web-tokens.json");

  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8")) as BenchmarkSchema;
  const guardrailSchema = JSON.parse(fs.readFileSync(guardrailSchemaPath, "utf8")) as GuardrailSchema;
  const projectManifestSchema = JSON.parse(
    fs.readFileSync(projectManifestSchemaPath, "utf8")
  ) as Record<string, unknown>;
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

  const localeSummary = checkLocaleCompleteness(
    schema,
    jaLocale,
    priors,
    guardrailSchema,
    projectManifestSchema
  );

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
  const validateGuardrail = ajv.compile(guardrailSchema);
  const validateProjectManifest = ajv.compile(projectManifestSchema);

  const benchmarksDir = path.join(ROOT, "benchmarks");
  const entries: Array<Record<string, unknown>> = [];
  const benchmarkIds = new Set<string>();

  if (fs.existsSync(benchmarksDir)) {
    const dirs = fs
      .readdirSync(benchmarksDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(compareAscii);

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
      benchmarkIds.add(String(frontmatter.id));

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

  const guardrailsDir = path.join(ROOT, "guardrails");
  const guardrailEntries: GuardrailIndexEntry[] = [];
  const seenGuardrailIds = new Set<string>();
  const validCategories = new Set(guardrailSchema.properties.category.enum);

  if (fs.existsSync(guardrailsDir)) {
    const categoryDirs = fs
      .readdirSync(guardrailsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => d.name)
      .sort(compareAscii);

    for (const categoryDir of categoryDirs) {
      if (!validCategories.has(categoryDir)) {
        throw new Error(
          `Unknown guardrail category directory "guardrails/${categoryDir}". Allowed: ${guardrailSchema.properties.category.enum.join(", ")}`
        );
      }

      const categoryPath = path.join(guardrailsDir, categoryDir);
      const mdFiles = fs
        .readdirSync(categoryPath, { withFileTypes: true })
        .filter((f) => f.isFile() && f.name.endsWith(".md"))
        .map((f) => f.name)
        .sort(compareAscii);

      for (const fileName of mdFiles) {
        const cardPath = path.join(categoryPath, fileName);
        const relPath = `guardrails/${categoryDir}/${fileName}`;
        const parsed = matter(fs.readFileSync(cardPath, "utf8"));
        const frontmatter = normalizeFrontmatter(parsed.data as Record<string, unknown>);
        const valid = validateGuardrail(frontmatter);
        if (!valid) {
          const errs = (validateGuardrail.errors ?? [])
            .map((e) => `${e.instancePath || "/"} ${e.message}`)
            .join("; ");
          throw new Error(`Schema validation failed for ${relPath}: ${errs}`);
        }
        if (frontmatter.category !== categoryDir) {
          throw new Error(
            `Directory category "${categoryDir}" does not match frontmatter category "${String(frontmatter.category)}" in ${relPath}`
          );
        }
        const expectedId = fileName.slice(0, -3);
        if (frontmatter.id !== expectedId) {
          throw new Error(
            `Filename "${fileName}" does not match frontmatter id "${String(frontmatter.id)}" in ${relPath}`
          );
        }
        const id = String(frontmatter.id);
        if (seenGuardrailIds.has(id)) {
          throw new Error(`Duplicate guardrail id "${id}" found at ${relPath}`);
        }
        seenGuardrailIds.add(id);

        guardrailEntries.push({
          ...(frontmatter as unknown as Omit<GuardrailIndexEntry, "path">),
          path: relPath,
        });
      }
    }
  }

  guardrailEntries.sort((a, b) => compareAscii(a.category, b.category) || compareAscii(a.id, b.id));

  const guardrailsIndex: GuardrailsIndex = {
    schema_version: "1.0.0",
    guardrail_count: guardrailEntries.length,
    guardrails: guardrailEntries,
  };
  assertNoForbiddenKeys(guardrailsIndex, "guardrails.json");

  const projectManifestPath = path.join(ROOT, "templates", "project-guardrails.yaml");
  if (fs.existsSync(projectManifestPath)) {
    const rawLoaded = yaml.load(fs.readFileSync(projectManifestPath, "utf8"));
    if (!rawLoaded || typeof rawLoaded !== "object" || Array.isArray(rawLoaded)) {
      throw new Error("templates/project-guardrails.yaml must parse to a YAML mapping object.");
    }
    const normalizedManifest = normalizeProjectManifest(rawLoaded as Record<string, unknown>);
    const manifestValid = validateProjectManifest(normalizedManifest);
    if (!manifestValid) {
      const errs = (validateProjectManifest.errors ?? [])
        .map((e) => `${e.instancePath || "/"} ${e.message}`)
        .join("; ");
      throw new Error(`Schema validation failed for templates/project-guardrails.yaml: ${errs}`);
    }

    const pinnedBenchmarks = (normalizedManifest.pinned_benchmarks as string[] | undefined) ?? [];
    for (const benchmarkId of pinnedBenchmarks) {
      if (!benchmarkIds.has(benchmarkId)) {
        throw new Error(
          `templates/project-guardrails.yaml references unknown benchmark id "${benchmarkId}" in pinned_benchmarks`
        );
      }
    }

    if (guardrailEntries.length > 0) {
      const pinnedGuardrails = (normalizedManifest.pinned_guardrails as string[] | undefined) ?? [];
      for (const guardrailId of pinnedGuardrails) {
        if (!seenGuardrailIds.has(guardrailId)) {
          throw new Error(
            `templates/project-guardrails.yaml references unknown guardrail id "${guardrailId}" in pinned_guardrails`
          );
        }
      }
      const exceptions =
        (normalizedManifest.exceptions as Array<{ guardrail_id?: string }> | undefined) ?? [];
      for (const ex of exceptions) {
        if (ex.guardrail_id !== undefined && !seenGuardrailIds.has(ex.guardrail_id)) {
          throw new Error(
            `templates/project-guardrails.yaml references unknown guardrail_id "${ex.guardrail_id}" in exceptions`
          );
        }
      }
    }
  }

  const serializedRegistry = JSON.stringify(registry, null, 2) + "\n";
  const serializedGuardrails = JSON.stringify(guardrailsIndex, null, 2) + "\n";
  // Slice of registry.json that the packaged CLI needs (pinned benchmarks in the exporter); shipped instead of the full registry.
  const SLICE_FIELDS = [
    "id", "name", "name_ja", "organization", "organization_ja", "url", "status", "industry", "sub_sector",
    "ui_archetypes", "layers_covered", "scripts", "a11y_bar", "summary_en", "summary_ja", "ai_readiness",
  ] as const;
  const serializedSlice =
    JSON.stringify(
      {
        schema_version: registry.schema_version,
        benchmark_count: entries.length,
        benchmarks: (entries as Array<Record<string, unknown>>).map((e) =>
          Object.fromEntries(SLICE_FIELDS.filter((k) => e[k] !== undefined).map((k) => [k, e[k]])),
        ),
      },
      null,
      2,
    ) + "\n";
  const slicePath = path.join(ROOT, "data", "registry-slice.json");
  const registryPath = path.join(ROOT, "registry.json");
  const guardrailsPath = path.join(ROOT, "guardrails.json");

  if (checkOnly) {
    if (!fs.existsSync(registryPath)) {
      throw new Error("registry.json does not exist. Run npm run build:index first.");
    }
    if (!fs.existsSync(guardrailsPath)) {
      throw new Error("guardrails.json does not exist. Run npm run build:index first.");
    }
    const existingRegistry = fs.readFileSync(registryPath, "utf8");
    if (existingRegistry !== serializedRegistry) {
      throw new Error("registry.json is out of date with workspace files. Run npm run build:index.");
    }
    const existingGuardrails = fs.readFileSync(guardrailsPath, "utf8");
    if (existingGuardrails !== serializedGuardrails) {
      throw new Error("guardrails.json is out of date with workspace files. Run npm run build:index.");
    }
    if (!fs.existsSync(slicePath) || fs.readFileSync(slicePath, "utf8") !== serializedSlice) {
      throw new Error("data/registry-slice.json is out of date with workspace files. Run npm run build:index.");
    }
    console.log(
      `validate:index OK — ${entries.length} benchmarks, ${guardrailEntries.length} guardrails, ${externalResources.length} external resources, ${localeSummary.totalSlugsChecked} locale slugs verified.`
    );
    return;
  }

  fs.writeFileSync(registryPath, serializedRegistry, "utf8");
  fs.writeFileSync(guardrailsPath, serializedGuardrails, "utf8");
  fs.writeFileSync(slicePath, serializedSlice, "utf8");
  console.log(
    `Built registry.json & guardrails.json — ${entries.length} benchmarks, ${guardrailEntries.length} guardrails, ${externalResources.length} external resources, ${localeSummary.totalSlugsChecked} locale slugs verified.`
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
