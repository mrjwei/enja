import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import { checkLocaleCompleteness, type BenchmarkSchema } from "./build-index.js";
import { assertNoForbiddenKeys } from "./extract-en-ja-priors.js";
import { parseMasterWorkbook, validateAgainstSchemaAndLocales } from "./import-master.js";

const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

const ROOT = process.cwd();

async function runTests() {
  const schemaPath = path.join(ROOT, "schemas", "benchmark.schema.json");
  const jaPath = path.join(ROOT, "locales", "ja.json");
  const priorsPath = path.join(ROOT, "locales", "en-ja-token-priors.json");

  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8")) as BenchmarkSchema;
  const jaLocale = JSON.parse(fs.readFileSync(jaPath, "utf8")) as Record<string, unknown>;

  // 1. Compile schema with Ajv2020 + formats
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  console.log("PASS [1/6] benchmark.schema.json compiles cleanly under Draft 2020-12");

  // 2. Positive fixture
  const validFixture = {
    id: "digital-agency-jp",
    name: "Digital Agency Design System",
    name_ja: "デジタル庁デザインシステム",
    organization: "Digital Agency",
    organization_ja: "デジタル庁",
    url: "https://design.digital.go.jp/",
    status: "active",
    last_verified: "2026-12-03",
    provenance: "first-party-docs",
    industry: ["public-sector", "healthcare-welfare"],
    sub_sector: "national-government",
    ui_archetypes: ["complex-form-workflow", "editorial-content"],
    layers_covered: ["visual-tokens", "ux-patterns", "content-guidelines", "figma-kit"],
    scripts: ["cjk-ja"],
    a11y_bar: "wcag-aa",
    summary_en:
      "Accessibility-first Japanese civic design system with free Figma kits, illustrated Do/Don't rules, and real form templates.",
    summary_ja:
      "アクセシビリティを最優先に設計されたデジタル庁の公的デザインシステム。Figmaキットやフォームテンプレート、表記ルールを提供。",
    keywords_ja: ["デジタル庁", "行政UI", "フォーム設計", "アクセシビリティ"],
    external_refs: {
      figma_url: "https://www.figma.com/@digitalagencyjp",
    },
  };
  assert.equal(validate(validFixture), true, JSON.stringify(validate.errors));
  const validWithAiReadiness = {
    ...validFixture,
    ai_readiness: {
      has_mcp: true,
      has_agent_skill: true,
      has_llms_txt: true,
      ai_docs_url: "https://example.com/llms.txt",
    },
  };
  assert.equal(validate(validWithAiReadiness), true, JSON.stringify(validate.errors));
  console.log("PASS [2/6] Positive bilingual benchmark fixtures (with and without ai_readiness) pass schema validation");

  // 3. Negative fixtures
  const negativeCases: Array<{ label: string; mutate: (obj: Record<string, unknown>) => void }> = [
    {
      label: "unknown status",
      mutate: (o) => {
        o.status = "beta";
      },
    },
    {
      label: "internal source field leaked (additionalProperties: false)",
      mutate: (o) => {
        o.source = "Colleague XLSX";
      },
    },
    {
      label: "missing summary_ja",
      mutate: (o) => {
        delete o.summary_ja;
      },
    },
    {
      label: "fewer than 3 keywords_ja",
      mutate: (o) => {
        o.keywords_ja = ["デジタル庁", "行政UI"];
      },
    },
    {
      label: "bad last_verified date format",
      mutate: (o) => {
        o.last_verified = "2026/12/03";
      },
    },
    {
      label: "invalid provenance",
      mutate: (o) => {
        o.provenance = "scraped-blog";
      },
    },
    {
      label: "unknown key inside ai_readiness (additionalProperties: false)",
      mutate: (o) => {
        o.ai_readiness = { has_mcp: true, unofficial_flag: true };
      },
    },
    {
      label: "invalid ai_readiness.ai_docs_url format",
      mutate: (o) => {
        o.ai_readiness = { ai_docs_url: "not-a-uri" };
      },
    },
  ];

  for (const nc of negativeCases) {
    const clone = structuredClone(validFixture) as Record<string, unknown>;
    nc.mutate(clone);
    const ok = validate(clone);
    assert.equal(ok, false, `Expected negative fixture to fail: ${nc.label}`);
  }
  console.log(`PASS [3/6] All ${negativeCases.length} negative fixtures rejected as expected`);

  // 4. Priors file checks
  assert.ok(fs.existsSync(priorsPath), "locales/en-ja-token-priors.json must exist");
  const priorsRaw = fs.readFileSync(priorsPath, "utf8");
  const byteSize = Buffer.byteLength(priorsRaw, "utf8");
  assert.ok(byteSize < 15360, `en-ja-token-priors.json too large: ${byteSize} bytes`);
  const priors = JSON.parse(priorsRaw) as {
    sector_medians?: Record<string, unknown>;
    visual_clusters?: Array<unknown>;
    brand_pairs?: Array<unknown>;
  };
  assertNoForbiddenKeys(priors, "en-ja-token-priors");
  assert.equal(Object.keys(priors.sector_medians ?? {}).length, 9);
  assert.equal((priors.visual_clusters ?? []).length, 9);
  assert.equal((priors.brand_pairs ?? []).length, 3);
  console.log(
    `PASS [4/6] locales/en-ja-token-priors.json verified (${byteSize} bytes < 15360, zero mood/trans/points noise)`
  );

  // 5. Locale completeness check
  const localeCheck = checkLocaleCompleteness(schema, jaLocale, priors);
  console.log(
    `PASS [5/6] locales/ja.json covers 100% of schema enums + empirical sectors (${localeCheck.totalSlugsChecked} slugs)`
  );

  // 6. Local Excel workbook cross-check (skipped gracefully in CI where raw xlsx is gitignored)
  const sourcesDir = path.join(ROOT, "sources");
  const hasLocalXlsx =
    fs.existsSync(sourcesDir) &&
    fs.readdirSync(sourcesDir).some((f) => f.endsWith(".xlsx") && !f.startsWith("~$"));
  if (hasLocalXlsx) {
    const parsed = await parseMasterWorkbook();
    validateAgainstSchemaAndLocales(parsed);
    console.log(
      `PASS [6/6] Local Excel workbook verified (${parsed.benchmarks.length} benchmarks, ${parsed.externalResources.length} external resources)`
    );
  } else {
    console.log("SKIP [6/6] Local Excel workbook not present (expected in CI)");
  }
}

runTests().catch((err) => {
  console.error("test-schema failed:", err);
  process.exit(1);
});
