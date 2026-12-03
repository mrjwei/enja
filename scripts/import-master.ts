import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ExcelJS from "exceljs";

export interface MasterBenchmarkRow {
  id: string;
  name: string;
  organization: string;
  url: string;
  source: string;
  status: string;
  provenance: string;
  industry: string[];
  sub_sector: string;
  ui_archetypes: string[];
  layers_covered: string[];
  scripts: string[];
  a11y_bar: string;
  key_strengths: string;
  watch_outs: string;
}

export interface ExternalResourceRecord {
  id: string;
  name: string;
  url: string;
  layer: string;
  provenance: string;
  best_use_in_ai_workflow: string;
  license_and_usage_notes: string;
}

export interface ParsedMasterWorkbook {
  filePath: string;
  benchmarks: MasterBenchmarkRow[];
  externalResources: ExternalResourceRecord[];
  summaryCounts: {
    total: number;
    active: number;
    colleagueXlsx: number;
    curatedAdditions: number;
    byStatus: Record<string, number>;
  };
}

const ROOT = process.cwd();

/** Normalize any ExcelJS cell value (primitive, richText, hyperlink, formula) to a trimmed string. */
function cellToString(val: ExcelJS.CellValue): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "number" || typeof val === "boolean") return String(val).trim();
  if (val instanceof Date) return val.toISOString().slice(0, 10);
  if (typeof val === "object") {
    if ("richText" in val && Array.isArray(val.richText)) {
      return val.richText.map((part) => part.text ?? "").join("").trim();
    }
    if ("text" in val) {
      const inner = (val as { text: unknown }).text;
      if (typeof inner === "string") return inner.trim();
      if (inner && typeof inner === "object" && "richText" in inner) {
        return cellToString(inner as ExcelJS.CellValue);
      }
    }
    if ("hyperlink" in val && typeof val.hyperlink === "string") {
      return val.hyperlink.trim();
    }
    if ("result" in val && val.result !== undefined) {
      return cellToString(val.result as ExcelJS.CellValue);
    }
  }
  return String(val).trim();
}

function splitCsvField(value: string): string[] {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveWorkbookPath(explicitArg?: string): string {
  if (explicitArg) {
    const resolved = path.resolve(ROOT, explicitArg);
    if (!fs.existsSync(resolved)) {
      throw new Error(`Workbook not found at specified path: ${resolved}`);
    }
    return resolved;
  }

  const canonical = path.join(ROOT, "sources", "design-system-benchmarks-master.xlsx");
  if (fs.existsSync(canonical)) return canonical;

  const sourcesDir = path.join(ROOT, "sources");
  if (fs.existsSync(sourcesDir)) {
    const xlsxFiles = fs
      .readdirSync(sourcesDir)
      .filter((f) => f.endsWith(".xlsx") && !f.startsWith("~$"))
      .sort();
    if (xlsxFiles.length > 0) {
      return path.join(sourcesDir, xlsxFiles[0]);
    }
  }

  throw new Error(
    "No .xlsx master workbook found in ./sources/. Expected design-system-benchmarks-master.xlsx or *.xlsx."
  );
}

function rowValues(row: ExcelJS.Row, colCount: number): string[] {
  const out: string[] = [];
  for (let i = 1; i <= colCount; i++) {
    out.push(cellToString(row.getCell(i).value));
  }
  return out;
}

export async function parseMasterWorkbook(explicitPath?: string): Promise<ParsedMasterWorkbook> {
  const filePath = resolveWorkbookPath(explicitPath);
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(filePath);

  const benchmarksSheet = workbook.getWorksheet("Benchmarks");
  const externalSheet = workbook.getWorksheet("External Resources");
  const summarySheet = workbook.getWorksheet("Summary");

  if (!benchmarksSheet || !externalSheet || !summarySheet) {
    throw new Error(
      `Missing expected tabs in ${path.basename(filePath)}. Found: ${workbook.worksheets
        .map((w) => w.name)
        .join(", ")}`
    );
  }

  const expectedBenchmarkHeaders = [
    "ID",
    "Design System",
    "Organization",
    "URL",
    "Source",
    "Status",
    "Provenance",
    "Industry",
    "Sub-Sector",
    "UI Archetypes",
    "Layers Covered",
    "Scripts",
    "A11y Bar",
    "Key Strengths & Benchmark Notes",
    "Watch-Outs & Pairing Notes",
  ];
  const actualBenchmarkHeaders = rowValues(benchmarksSheet.getRow(1), 15);
  for (let i = 0; i < expectedBenchmarkHeaders.length; i++) {
    if (actualBenchmarkHeaders[i] !== expectedBenchmarkHeaders[i]) {
      throw new Error(
        `Unexpected Benchmarks header at col ${i + 1}: got "${actualBenchmarkHeaders[i]}", expected "${expectedBenchmarkHeaders[i]}"`
      );
    }
  }

  const benchmarks: MasterBenchmarkRow[] = [];
  benchmarksSheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const cols = rowValues(row, 15);
    if (cols.every((c) => c === "")) return;
    benchmarks.push({
      id: cols[0],
      name: cols[1],
      organization: cols[2],
      url: cols[3],
      source: cols[4],
      status: cols[5],
      provenance: cols[6],
      industry: splitCsvField(cols[7]),
      sub_sector: cols[8],
      ui_archetypes: splitCsvField(cols[9]),
      layers_covered: splitCsvField(cols[10]),
      scripts: splitCsvField(cols[11]),
      a11y_bar: cols[12],
      key_strengths: cols[13],
      watch_outs: cols[14],
    });
  });

  const expectedExternalHeaders = [
    "Resource Name",
    "URL",
    "Layer",
    "Provenance",
    "Best Use in AI Workflow",
    "License & Usage Notes",
  ];
  const actualExternalHeaders = rowValues(externalSheet.getRow(1), 6);
  for (let i = 0; i < expectedExternalHeaders.length; i++) {
    if (actualExternalHeaders[i] !== expectedExternalHeaders[i]) {
      throw new Error(
        `Unexpected External Resources header at col ${i + 1}: got "${actualExternalHeaders[i]}", expected "${expectedExternalHeaders[i]}"`
      );
    }
  }

  const externalResources: ExternalResourceRecord[] = [];
  externalSheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const cols = rowValues(row, 6);
    if (cols.every((c) => c === "")) return;
    externalResources.push({
      id: slugify(cols[0]),
      name: cols[0],
      url: cols[1],
      layer: cols[2],
      provenance: cols[3],
      best_use_in_ai_workflow: cols[4],
      license_and_usage_notes: cols[5],
    });
  });

  // Extract assertion numbers from Summary tab by label/row lookup
  const summaryRow4 = rowValues(summarySheet.getRow(4), 10);
  const summaryTotal = Number(summaryRow4[0]);
  const summaryActive = Number(summaryRow4[2]);
  const summaryColleague = Number(summaryRow4[5]);
  const summaryCurated = Number(summaryRow4[7]);

  const byStatus: Record<string, number> = {};
  const statusKeys = new Set(["active", "figma-only", "restricted", "archived"]);
  summarySheet.eachRow((row) => {
    const vals = rowValues(row, 4);
    if (statusKeys.has(vals[0])) {
      byStatus[vals[0]] = Number(vals[2]);
    }
  });

  return {
    filePath,
    benchmarks,
    externalResources,
    summaryCounts: {
      total: summaryTotal,
      active: summaryActive,
      colleagueXlsx: summaryColleague,
      curatedAdditions: summaryCurated,
      byStatus,
    },
  };
}

export function validateAgainstSchemaAndLocales(parsed: ParsedMasterWorkbook): void {
  const schemaPath = path.join(ROOT, "schemas", "benchmark.schema.json");
  const jaLocalePath = path.join(ROOT, "locales", "ja.json");
  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8")) as {
    properties: Record<string, { enum?: string[]; items?: { enum?: string[] } }>;
  };
  const ja = JSON.parse(fs.readFileSync(jaLocalePath, "utf8")) as Record<
    string,
    Record<string, string>
  >;

  const { benchmarks, externalResources, summaryCounts } = parsed;

  if (summaryCounts.total !== 92 || benchmarks.length !== 92) {
    throw new Error(
      `Expected 92 benchmarks (Summary=${summaryCounts.total}, Parsed=${benchmarks.length}).`
    );
  }
  if (externalResources.length !== 6) {
    throw new Error(`Expected 6 external resources, got ${externalResources.length}.`);
  }

  const colleagueCount = benchmarks.filter((b) => b.source === "Colleague XLSX").length;
  const curatedCount = benchmarks.filter((b) => b.source === "Curated Addition").length;
  if (
    colleagueCount !== 62 ||
    curatedCount !== 30 ||
    summaryCounts.colleagueXlsx !== 62 ||
    summaryCounts.curatedAdditions !== 30
  ) {
    throw new Error(
      `Source count mismatch: colleague=${colleagueCount} (summary=${summaryCounts.colleagueXlsx}), curated=${curatedCount} (summary=${summaryCounts.curatedAdditions}).`
    );
  }

  const statusCounts: Record<string, number> = {};
  for (const b of benchmarks) {
    statusCounts[b.status] = (statusCounts[b.status] ?? 0) + 1;
  }
  for (const [statusKey, expectedCount] of Object.entries(summaryCounts.byStatus)) {
    if ((statusCounts[statusKey] ?? 0) !== expectedCount) {
      throw new Error(
        `Status "${statusKey}" count mismatch: parsed=${statusCounts[statusKey] ?? 0}, summary=${expectedCount}`
      );
    }
  }
  if ((statusCounts["active"] ?? 0) !== summaryCounts.active) {
    throw new Error(
      `Active count mismatch: parsed=${statusCounts["active"]}, summary=${summaryCounts.active}`
    );
  }

  const enumMap: Record<string, Set<string>> = {
    status: new Set(schema.properties.status.enum ?? []),
    provenance: new Set(schema.properties.provenance.enum ?? []),
    industry: new Set(schema.properties.industry.items?.enum ?? []),
    ui_archetypes: new Set(schema.properties.ui_archetypes.items?.enum ?? []),
    layers_covered: new Set(schema.properties.layers_covered.items?.enum ?? []),
    scripts: new Set(schema.properties.scripts.items?.enum ?? []),
    a11y_bar: new Set(schema.properties.a11y_bar.enum ?? []),
  };

  const seenIds = new Set<string>();
  const kebabRe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const httpRe = /^https?:\/\//;

  for (const b of benchmarks) {
    if (!kebabRe.test(b.id)) throw new Error(`Invalid kebab-case id: "${b.id}"`);
    if (seenIds.has(b.id)) throw new Error(`Duplicate benchmark id: "${b.id}"`);
    seenIds.add(b.id);

    if (!httpRe.test(b.url)) throw new Error(`Invalid URL for ${b.id}: "${b.url}"`);
    if (!kebabRe.test(b.sub_sector)) {
      throw new Error(`Invalid sub_sector slug for ${b.id}: "${b.sub_sector}"`);
    }

    const checks: Array<[string, string[]]> = [
      ["status", [b.status]],
      ["provenance", [b.provenance]],
      ["industry", b.industry],
      ["ui_archetypes", b.ui_archetypes],
      ["layers_covered", b.layers_covered],
      ["scripts", b.scripts],
      ["a11y_bar", [b.a11y_bar]],
    ];

    for (const [field, vals] of checks) {
      if (vals.length === 0) {
        throw new Error(`Empty enum array for ${b.id}.${field}`);
      }
      for (const v of vals) {
        if (!enumMap[field].has(v)) {
          throw new Error(`Schema enum violation in ${b.id}.${field}: "${v}"`);
        }
        if (!ja[field]?.[v]) {
          throw new Error(`Missing ja.json translation for ${field}.${v}`);
        }
      }
    }
  }

  for (const er of externalResources) {
    if (!httpRe.test(er.url)) {
      throw new Error(`Invalid external resource URL for ${er.name}: "${er.url}"`);
    }
    if (!ja.provenance?.[er.provenance]) {
      throw new Error(`Missing ja.json translation for external provenance.${er.provenance}`);
    }
  }
}

function writeScaffoldCards(benchmarks: MasterBenchmarkRow[], force: boolean): number {
  let written = 0;
  const today = new Date().toISOString().slice(0, 10);
  for (const b of benchmarks) {
    const dir = path.join(ROOT, "benchmarks", b.id);
    const filePath = path.join(dir, "BENCHMARK.md");
    if (fs.existsSync(filePath) && !force) continue;
    fs.mkdirSync(dir, { recursive: true });
    // Note: Source is intentionally excluded from public BENCHMARK.md frontmatter
    const yamlArray = (arr: string[]) =>
      arr.map((item) => `  - ${JSON.stringify(item)}`).join("\n");
    const content = `---
id: ${JSON.stringify(b.id)}
name: ${JSON.stringify(b.name)}
name_ja: ${JSON.stringify(b.name)}
organization: ${JSON.stringify(b.organization)}
organization_ja: ${JSON.stringify(b.organization)}
url: ${JSON.stringify(b.url)}
status: ${JSON.stringify(b.status)}
last_verified: ${JSON.stringify(today)}
provenance: ${JSON.stringify(b.provenance)}
industry:
${yamlArray(b.industry)}
sub_sector: ${JSON.stringify(b.sub_sector)}
ui_archetypes:
${yamlArray(b.ui_archetypes)}
layers_covered:
${yamlArray(b.layers_covered)}
scripts:
${yamlArray(b.scripts)}
a11y_bar: ${JSON.stringify(b.a11y_bar)}
summary_en: ${JSON.stringify(b.key_strengths)}
summary_ja: ${JSON.stringify("（Phase 2で日本語要約を執筆予定）")}
keywords_ja:
  - "デザインシステム"
  - ${JSON.stringify(b.sub_sector)}
  - "UIパターン"
---

## Why Benchmark This
${b.key_strengths}

## Watch-Outs & Boundaries
${b.watch_outs}

## Standout Patterns & Components
TBD in Phase 2.

## AI Agent Pairing Notes
TBD in Phase 2. Reference \`locales/en-ja-token-priors.json\` and \`playbooks/cjk-jp-localization.md\` when adapting for Japanese products.
`;
    fs.writeFileSync(filePath, content, "utf8");
    written++;
  }
  return written;
}

async function main() {
  const args = process.argv.slice(2);
  const scaffold = args.includes("--scaffold");
  const force = args.includes("--force");
  const fileFlagIdx = args.indexOf("--file");
  const fileArg =
    fileFlagIdx !== -1 && args[fileFlagIdx + 1]
      ? args[fileFlagIdx + 1]
      : args.find((a) => !a.startsWith("--"));

  const parsed = await parseMasterWorkbook(fileArg);
  validateAgainstSchemaAndLocales(parsed);

  const dataDir = path.join(ROOT, "data");
  fs.mkdirSync(dataDir, { recursive: true });
  const extOutPath = path.join(dataDir, "external-resources.json");
  fs.writeFileSync(extOutPath, JSON.stringify(parsed.externalResources, null, 2) + "\n", "utf8");

  if (scaffold) {
    const count = writeScaffoldCards(parsed.benchmarks, force);
    console.log(`Scaffolded ${count} benchmark cards under benchmarks/`);
  }

  const statusCounts: Record<string, number> = {};
  const scriptCounts: Record<string, number> = {};
  const provenanceCounts: Record<string, number> = {};
  for (const b of parsed.benchmarks) {
    statusCounts[b.status] = (statusCounts[b.status] ?? 0) + 1;
    provenanceCounts[b.provenance] = (provenanceCounts[b.provenance] ?? 0) + 1;
    for (const s of b.scripts) {
      scriptCounts[s] = (scriptCounts[s] ?? 0) + 1;
    }
  }

  console.log(`Parsed workbook: ${path.relative(ROOT, parsed.filePath)}`);
  console.log(`  Benchmarks: ${parsed.benchmarks.length} (Summary=${parsed.summaryCounts.total})`);
  console.log(
    `  Sources (internal assertion): Colleague XLSX=${parsed.summaryCounts.colleagueXlsx}, Curated Addition=${parsed.summaryCounts.curatedAdditions}`
  );
  console.log(`  Status breakdown: ${JSON.stringify(statusCounts)}`);
  console.log(`  Provenance breakdown: ${JSON.stringify(provenanceCounts)}`);
  console.log(`  Script tag counts: ${JSON.stringify(scriptCounts)}`);
  console.log(`  External Resources: ${parsed.externalResources.length} -> ${path.relative(ROOT, extOutPath)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("import-master failed:", err);
    process.exit(1);
  });
}
