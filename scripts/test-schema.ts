import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import matter from "gray-matter";
import {
  checkLocaleCompleteness,
  normalizeProjectManifest,
  type BenchmarkSchema,
  type GuardrailSchema,
} from "./build-index.js";
import { checkGolden, updateRequested, EMIT_FORMATS } from "./golden.js";
import { collectGuardrailSourceTargets } from "./check-links.js";
import {
  buildDesignMd,
  buildDtcgTokens,
  MODES_EXTENSION,
  loadAndValidateManifest,
  resolveProjectGuardrails,
} from "./export-design-md.js";
import { assertNoForbiddenKeys } from "./extract-en-ja-priors.js";
import { parseMasterWorkbook, validateAgainstSchemaAndLocales } from "./import-master.js";
import { calibrateJaToEn, JA_ONLY_REQUIREMENTS_RELAXED_FOR_EN } from "../core/calibrate/ja-to-en.js";
import { emitFigmaVariables } from "../core/emitters/figma-variables.js";
import { calibrateEnToJa } from "../core/calibrate/en-to-ja.js";
import type { LocaleLayer } from "../core/model/locale-layer.js";
import { findParityViolations } from "../core/model/layer-parity.js";
import { classifyTokenPath, createTokenClassifier } from "../core/model/token-classes.js";
import { filterGuardrails, type GuardrailRecord } from "./query-guardrails.js";
import { emitCssLang } from "../core/emitters/css-lang.js";
import { emitDtcgModes } from "../core/emitters/dtcg-modes.js";

const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

const ROOT = process.cwd();

interface ProjectGuardrailsSchema {
  properties: {
    surface_scope: { enum: string[] };
    empirical_sector: { enum: string[] };
    required_guardrail_categories: { items: { enum: string[] } };
  };
}

async function runTests() {
  const schemaPath = path.join(ROOT, "schemas", "benchmark.schema.json");
  const guardrailSchemaPath = path.join(ROOT, "schemas", "guardrail.schema.json");
  const projectSchemaPath = path.join(ROOT, "schemas", "project-guardrails.schema.json");
  const jaPath = path.join(ROOT, "locales", "ja.json");
  const priorsPath = path.join(ROOT, "locales", "en-ja-token-priors.json");

  const schema = JSON.parse(fs.readFileSync(schemaPath, "utf8")) as BenchmarkSchema;
  const guardrailSchema = JSON.parse(
    fs.readFileSync(guardrailSchemaPath, "utf8")
  ) as GuardrailSchema;
  const projectSchema = JSON.parse(
    fs.readFileSync(projectSchemaPath, "utf8")
  ) as ProjectGuardrailsSchema;
  const jaLocale = JSON.parse(fs.readFileSync(jaPath, "utf8")) as Record<string, unknown>;

  // 1. Compile schemas with Ajv2020 + formats
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  addFormats(ajv);
  const validate = ajv.compile(schema);
  const validateGuardrail = ajv.compile(guardrailSchema);
  const validateProjectManifest = ajv.compile(projectSchema);
  console.log(
    "PASS [1/21] benchmark.schema.json, guardrail.schema.json, and project-guardrails.schema.json compile cleanly under Draft 2020-12"
  );

  // 2. Benchmark positive fixtures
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
  console.log(
    "PASS [2/21] Positive bilingual benchmark fixtures (with and without ai_readiness) pass schema validation"
  );

  // 3. Benchmark negative fixtures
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
    assert.equal(ok, false, `Expected benchmark negative fixture to fail: ${nc.label}`);
  }
  console.log(`PASS [3/21] All ${negativeCases.length} benchmark negative fixtures rejected as expected`);

  // 4. Guardrail positive fixtures
  const validGuardrailMinimal = {
    id: "avoid-raw-color-hex",
    title: "Use semantic color tokens instead of raw hex literals",
    title_ja: "生の16進数カラーではなくセマンティックトークンを使用する",
    category: "color-and-contrast",
    severity: "must",
    surface_scope: "both",
    check_type: "automated-css",
    ui_archetypes: ["data-intensive-console", "complex-form-workflow"],
    scripts: ["latin", "cjk-ja"],
    cjk_override: false,
    automation: {
      tool: "manual",
    },
    summary_en:
      "Reference semantic DTCG color tokens across components instead of hardcoding raw hex or RGB values.",
    summary_ja:
      "コンポーネント内での生16進数やRGB直書きを禁止し、DTCGセマンティックトークンを参照します。",
    keywords_ja: ["カラートークン", "DTCG", "配色管理"],
    sources: [
      {
        title: "W3C Design Tokens Community Group Specification 2025.10",
        type: "community-spec",
        url: "https://www.designtokens.org/tr/2025.10/",
      },
    ],
  };
  assert.equal(
    validateGuardrail(validGuardrailMinimal),
    true,
    JSON.stringify(validateGuardrail.errors)
  );

  const validGuardrailFull = {
    ...validGuardrailMinimal,
    id: "enforce-wcag-contrast-floors",
    title: "Meet WCAG 2.2 AA text and UI component contrast floors",
    title_ja: "WCAG 2.2 AAのテキストおよびUIコンポーネントコントラスト比を満たす",
    check_type: "a11y-audit",
    automation: {
      tool: "axe-core",
      rule_id: "color-contrast",
      wcag_sc: ["1.4.3", "1.4.11"],
    },
    sources: [
      {
        title: "W3C WCAG 2.2 / ISO/IEC 40500:2025",
        type: "normative-standard",
        url: "https://www.w3.org/TR/WCAG22/",
      },
      {
        title: "ISO 9241-110:2020 Ergonomics of human-system interaction",
        type: "normative-standard",
      },
    ],
  };
  assert.equal(
    validateGuardrail(validGuardrailFull),
    true,
    JSON.stringify(validateGuardrail.errors)
  );
  console.log("PASS [4/21] Positive guardrail fixtures (minimal & full automation) pass schema validation");

  // 5. Guardrail negative fixtures
  const guardrailNegativeCases: Array<{
    label: string;
    mutate: (obj: Record<string, unknown>) => void;
  }> = [
    {
      label: "unknown category",
      mutate: (o) => {
        o.category = "motion-and-3d";
      },
    },
    {
      label: "missing summary_ja",
      mutate: (o) => {
        delete o.summary_ja;
      },
    },
    {
      label: "leaked extra field at root (additionalProperties: false)",
      mutate: (o) => {
        o.source = "Colleague XLSX";
      },
    },
    {
      label: "invalid sources[].type",
      mutate: (o) => {
        o.sources = [{ title: "Proprietary Book", type: "commercial-book" }];
      },
    },
    {
      label: "invalid automation.tool",
      mutate: (o) => {
        o.automation = { tool: "figma-plugin" };
      },
    },
    {
      label: "unknown field inside automation (additionalProperties: false)",
      mutate: (o) => {
        o.automation = { tool: "stylelint", extra_flag: true };
      },
    },
    {
      label: "fewer than 3 keywords_ja",
      mutate: (o) => {
        o.keywords_ja = ["カラートークン", "DTCG"];
      },
    },
    {
      label: "empty sources array",
      mutate: (o) => {
        o.sources = [];
      },
    },
    {
      label: "invalid wcag_sc pattern",
      mutate: (o) => {
        o.automation = { tool: "axe-core", wcag_sc: ["WCAG-1.4.3"] };
      },
    },
    {
      label: "invalid id pattern (uppercase/underscore)",
      mutate: (o) => {
        o.id = "Invalid_Guardrail_ID";
      },
    },
  ];

  for (const nc of guardrailNegativeCases) {
    const clone = structuredClone(validGuardrailMinimal) as Record<string, unknown>;
    nc.mutate(clone);
    const ok = validateGuardrail(clone);
    assert.equal(ok, false, `Expected guardrail negative fixture to fail: ${nc.label}`);
  }
  console.log(
    `PASS [5/21] All ${guardrailNegativeCases.length} guardrail negative fixtures rejected as expected`
  );

  // 6. Project guardrails manifest positive fixtures (+ Date normalization)
  const validProjectMinimal = {
    project_name: "B2B SaaS Operations Console",
    locale_mode: "bilingual-en-ja",
    surface_scope: "web-app",
    empirical_sector: "tech",
    pinned_benchmarks: ["smarthr-design-system", "aws-cloudscape"],
    required_guardrail_categories: [
      "hierarchy-and-layout",
      "typography-and-cjk",
      "accessibility-and-aria",
    ],
  };
  assert.equal(
    validateProjectManifest(validProjectMinimal),
    true,
    JSON.stringify(validateProjectManifest.errors)
  );

  // pinned_benchmarks is optional (and may be empty); brand is optional
  const { pinned_benchmarks: _omit, ...withoutPinned } = validProjectMinimal;
  assert.equal(validateProjectManifest(withoutPinned), true, "manifest without pinned_benchmarks must validate");
  assert.equal(
    validateProjectManifest({ ...validProjectMinimal, pinned_benchmarks: [] }),
    true,
    "manifest with empty pinned_benchmarks must validate"
  );
  const withBrand = normalizeProjectManifest({
    ...withoutPinned,
    brand: {
      tokens_path: "design/tokens.json",
      tokens_format: "dtcg",
      colors: { primary: "#0055FF", accent: "#FF6600" },
      fonts: { latin: ["Inter"], ja: ["Noto Sans JP"] },
    },
  });
  assert.equal(
    validateProjectManifest(withBrand),
    true,
    JSON.stringify(validateProjectManifest.errors)
  );
  assert.equal(
    (withBrand.brand as { colors: { primary: string } }).colors.primary,
    "#0055ff",
    "brand colors normalize to lowercase hex"
  );

  const withContractFields = normalizeProjectManifest({
    ...validProjectMinimal,
    brand: {
      tokens_path: "design/tokens.json",
      tokens_format: "dtcg",
      roles: {
        primary: "color-light.solid.9",
        "primary-hover": "color-light.solid.10",
        text: "color-light.text.1",
        surface: "color-light.surface.1",
        "font-latin": "fontFamily.sans",
        "font-ja": "fontFamily.sans-ja",
      },
    },
    locales: { routes: { kind: "path-prefix", ja: "/ja" } },
    exceptions: [
      {
        rule_id: "ja-form-postal-code-autofill",
        reason: "Postal code lookup is handled by a vendor widget on this form.",
        owner: "design-systems-team",
        selector: "#checkout .vendor-widget",
      },
    ],
  });
  assert.equal(
    validateProjectManifest(withContractFields),
    true,
    JSON.stringify(validateProjectManifest.errors)
  );
  for (const routes of [
    { kind: "query", ja: "lang" },
    { kind: "subdomain", ja: "ja" },
  ]) {
    assert.equal(
      validateProjectManifest({ ...validProjectMinimal, locales: { routes } }),
      true,
      `locales.routes ${routes.kind} must validate`
    );
  }

  const validProjectWithDateObj = normalizeProjectManifest({
    ...validProjectMinimal,
    pinned_guardrails: ["avoid-raw-color-hex"],
    exceptions: [
      {
        guardrail_id: "avoid-raw-color-hex",
        reason: "Legacy chart palette relies on fixed hex series during v1 migration.",
        owner: "design-systems-team",
        expires: new Date("2027-06-30T00:00:00.000Z"),
      },
    ],
  });
  assert.equal(
    validateProjectManifest(validProjectWithDateObj),
    true,
    JSON.stringify(validateProjectManifest.errors)
  );
  const validWithRulePacks = {
    ...validProjectMinimal,
    rule_packs: ["core", "ja-forms", "./rules/acme.yaml", "../shared/pack.json"],
    exceptions: [
      {
        guardrail_id: "avoid-raw-color-hex",
        reason: "Legacy chart palette relies on fixed hex series during v1 migration.",
        owner: "design-systems-team",
      },
      {
        rule_id: "ja-form-postal-code-autofill",
        reason: "Postal code lookup is handled by a vendor widget on this form.",
        owner: "design-systems-team",
        expires: "2027-06-30",
      },
    ],
  };
  assert.equal(
    validateProjectManifest(normalizeProjectManifest(validWithRulePacks)),
    true,
    JSON.stringify(validateProjectManifest.errors)
  );
  console.log(
    "PASS [6/21] Positive project-guardrails manifest fixtures (including Date normalization) pass schema validation"
  );

  // 7. Project guardrails manifest negative fixtures
  const projectNegativeCases: Array<{
    label: string;
    mutate: (obj: Record<string, unknown>) => void;
  }> = [
    {
      label: "unknown locale_mode",
      mutate: (o) => {
        o.locale_mode = "fr";
      },
    },
    {
      label: "unknown empirical_sector",
      mutate: (o) => {
        o.empirical_sector = "aerospace";
      },
    },
    {
      label: "unknown surface_scope",
      mutate: (o) => {
        o.surface_scope = "desktop-native";
      },
    },
    {
      label: "unknown required_guardrail_categories item",
      mutate: (o) => {
        o.required_guardrail_categories = ["motion-and-3d"];
      },
    },
    {
      label: "leaked extra field (additionalProperties: false)",
      mutate: (o) => {
        o.extra_key = true;
      },
    },
    {
      label: "exception with both guardrail_id and rule_id",
      mutate: (o) => {
        o.exceptions = [
          {
            guardrail_id: "avoid-raw-color-hex",
            rule_id: "ja-form-postal-code-autofill",
            reason: "Temporary waiver for legacy data visualization widget.",
            owner: "platform-team",
          },
        ];
      },
    },
    {
      label: "exception with neither guardrail_id nor rule_id",
      mutate: (o) => {
        o.exceptions = [
          { reason: "Temporary waiver for legacy data visualization widget.", owner: "platform-team" },
        ];
      },
    },
    {
      label: "rule_packs with invalid entry",
      mutate: (o) => {
        o.rule_packs = ["Core Pack"];
      },
    },
    {
      label: "rule_packs with duplicates",
      mutate: (o) => {
        o.rule_packs = ["core", "core"];
      },
    },
    {
      label: "exception missing reason",
      mutate: (o) => {
        o.exceptions = [{ guardrail_id: "avoid-raw-color-hex", owner: "platform-team" }];
      },
    },
    {
      label: "exception missing owner",
      mutate: (o) => {
        o.exceptions = [
          {
            guardrail_id: "avoid-raw-color-hex",
            reason: "Temporary waiver for legacy data visualization widget.",
          },
        ];
      },
    },
    {
      label: "exception reason shorter than 10 chars",
      mutate: (o) => {
        o.exceptions = [
          { guardrail_id: "avoid-raw-color-hex", reason: "too short", owner: "platform-team" },
        ];
      },
    },
    {
      label: "invalid exception expires date format",
      mutate: (o) => {
        o.exceptions = [
          {
            guardrail_id: "avoid-raw-color-hex",
            reason: "Temporary waiver for legacy data visualization widget.",
            owner: "platform-team",
            expires: "2027/06/30",
          },
        ];
      },
    },
    {
      label: "brand.colors without primary",
      mutate: (o) => {
        o.brand = { colors: { secondary: "#112233" } };
      },
    },
    {
      label: "brand.colors non-hex value",
      mutate: (o) => {
        o.brand = { colors: { primary: "blue" } };
      },
    },
    {
      label: "brand.tokens_format outside enum",
      mutate: (o) => {
        o.brand = { tokens_path: "tokens.json", tokens_format: "sass" };
      },
    },
    {
      label: "brand.roles with unknown role",
      mutate: (o) => {
        o.brand = { roles: { accent: "color.accent" } };
      },
    },
    {
      label: "brand.roles value that is not a token path",
      mutate: (o) => {
        o.brand = { roles: { primary: "color light/solid" } };
      },
    },
    {
      label: "brand.roles value of the wrong type",
      mutate: (o) => {
        o.brand = { roles: { primary: ["color.primary"] } };
      },
    },
    {
      label: "locales.routes with unknown kind",
      mutate: (o) => {
        o.locales = { routes: { kind: "cookie", ja: "ja" } };
      },
    },
    {
      label: "locales.routes missing ja",
      mutate: (o) => {
        o.locales = { routes: { kind: "path-prefix" } };
      },
    },
    {
      label: "locales.routes missing kind",
      mutate: (o) => {
        o.locales = { routes: { ja: "/ja" } };
      },
    },
    {
      label: "locales with unknown key",
      mutate: (o) => {
        o.locales = { default: "en" };
      },
    },
    {
      label: "exception with empty selector",
      mutate: (o) => {
        o.exceptions = [
          {
            guardrail_id: "avoid-raw-color-hex",
            reason: "Temporary waiver for legacy data visualization widget.",
            owner: "platform-team",
            selector: "",
          },
        ];
      },
    },
    {
      label: "brand with unknown key",
      mutate: (o) => {
        o.brand = { logo: "logo.svg" };
      },
    },
  ];

  for (const nc of projectNegativeCases) {
    const clone = structuredClone(validProjectMinimal) as Record<string, unknown>;
    nc.mutate(clone);
    const ok = validateProjectManifest(clone);
    assert.equal(ok, false, `Expected project manifest negative fixture to fail: ${nc.label}`);
  }
  console.log(
    `PASS [7/21] All ${projectNegativeCases.length} project-guardrails negative fixtures rejected as expected`
  );

  // 8. Priors file checks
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
    `PASS [8/21] locales/en-ja-token-priors.json verified (${byteSize} bytes < 15360, zero mood/trans/points noise)`
  );

  // 9. Programmatic enum-parity assertions across schemas & empirical priors
  assert.deepEqual(
    guardrailSchema.properties.ui_archetypes.items.enum,
    schema.properties.ui_archetypes.items.enum,
    "guardrail ui_archetypes enum must match benchmark.schema.json"
  );
  assert.deepEqual(
    guardrailSchema.properties.scripts.items.enum,
    schema.properties.scripts.items.enum,
    "guardrail scripts enum must match benchmark.schema.json"
  );
  assert.deepEqual(
    projectSchema.properties.surface_scope.enum,
    guardrailSchema.properties.surface_scope.enum,
    "project-guardrails surface_scope enum must match guardrail.schema.json"
  );
  assert.deepEqual(
    projectSchema.properties.required_guardrail_categories.items.enum,
    guardrailSchema.properties.category.enum,
    "project-guardrails required_guardrail_categories enum must match guardrail.schema.json"
  );
  assert.deepEqual(
    [...projectSchema.properties.empirical_sector.enum].sort(),
    Object.keys(priors.sector_medians ?? {}).sort(),
    "project-guardrails empirical_sector enum must match locales/en-ja-token-priors.json sector_medians"
  );
  console.log(
    "PASS [9/21] Programmatic enum-parity assertions passed (ui_archetypes, scripts, surface_scope, categories, empirical_sector)"
  );

  // 10. Locale completeness check
  const localeCheck = checkLocaleCompleteness(
    schema,
    jaLocale,
    priors,
    guardrailSchema,
    projectSchema as unknown as Record<string, unknown>
  );
  assert.equal(
    localeCheck.totalSlugsChecked,
    99,
    `Expected 99 total locale slugs checked, got ${localeCheck.totalSlugsChecked}`
  );
  console.log(
    `PASS [10/21] locales/ja.json covers 100% of benchmark + guardrail enums + empirical sectors (${localeCheck.totalSlugsChecked} slugs)`
  );

  // 11. Unit tests for filterGuardrails() and collectGuardrailSourceTargets()
  const syntheticGuardrails: GuardrailRecord[] = [
    {
      id: "strip-ja-negative-tracking",
      title: "Strip negative heading letter-spacing on Japanese text",
      title_ja: "日本語見出しの負のletter-spacingを禁止する",
      category: "typography-and-cjk",
      severity: "must",
      surface_scope: "both",
      check_type: "automated-css",
      ui_archetypes: ["data-intensive-console", "marketing-brand-system"],
      scripts: ["cjk-ja"],
      cjk_override: true,
      automation: { tool: "stylelint" },
      summary_en: "Set letter-spacing to 0 or positive tracking on :lang(ja) headings.",
      summary_ja: ":lang(ja)の見出しでは負の文字詰めを禁止し、0または正の値を指定します。",
      path: "guardrails/typography-and-cjk/strip-ja-negative-tracking.md",
    },
    {
      id: "single-primary-action",
      title: "Restrict each decision region to one primary action",
      title_ja: "判断領域ごとのプライマリアクションを1つに絞る",
      category: "hierarchy-and-layout",
      severity: "should",
      surface_scope: "web-app",
      check_type: "visual-review",
      ui_archetypes: ["data-intensive-console", "complex-form-workflow"],
      scripts: ["latin", "cjk-ja"],
      cjk_override: false,
      automation: { tool: "manual" },
      summary_en: "Keep one high-emphasis primary button per dialog, toolbar, or form step.",
      summary_ja: "ダイアログやフォーム手順ごとに高強調の主要ボタンを1つに限定します。",
      path: "guardrails/hierarchy-and-layout/single-primary-action.md",
    },
    {
      id: "hero-scale-marketing",
      title: "Calibrate marketing hero scale ratio for Japanese headings",
      title_ja: "マーケティング向け見出しスケール比を日本語向けに調整する",
      category: "typography-and-cjk",
      severity: "avoid",
      surface_scope: "marketing",
      check_type: "visual-review",
      ui_archetypes: ["marketing-brand-system"],
      scripts: ["cjk-ja", "latin"],
      cjk_override: true,
      automation: { tool: "manual" },
      summary_en: "Compress 4.0x English hero scale jumps to 2.0x-2.5x in Japanese layouts.",
      summary_ja: "英語の4倍見出し比率をそのまま適用せず、日本語では2.0〜2.5倍へ抑えます。",
      path: "guardrails/typography-and-cjk/hero-scale-marketing.md",
    },
  ];

  // Surface semantics: web-app includes web-app + both; marketing includes marketing + both; both includes all
  assert.deepEqual(
    filterGuardrails(syntheticGuardrails, {
      archetype: [],
      script: [],
      surface: "web-app",
      severity: [],
      category: [],
      cjkOnly: false,
    }).map((g) => g.id),
    ["single-primary-action", "strip-ja-negative-tracking"]
  );
  assert.deepEqual(
    filterGuardrails(syntheticGuardrails, {
      archetype: [],
      script: [],
      surface: "marketing",
      severity: [],
      category: [],
      cjkOnly: false,
    }).map((g) => g.id),
    ["hero-scale-marketing", "strip-ja-negative-tracking"]
  );
  assert.equal(
    filterGuardrails(syntheticGuardrails, {
      archetype: [],
      script: [],
      surface: "both",
      severity: [],
      category: [],
      cjkOnly: false,
    }).length,
    3
  );
  // Combined filter: archetype + script + severity + category + cjkOnly
  assert.deepEqual(
    filterGuardrails(syntheticGuardrails, {
      archetype: ["data-intensive-console"],
      script: ["cjk-ja"],
      surface: "web-app",
      severity: ["must"],
      category: ["typography-and-cjk"],
      cjkOnly: true,
    }).map((g) => g.id),
    ["strip-ja-negative-tracking"]
  );

  // Deduplication unit test for collectGuardrailSourceTargets
  const tmpGuardrailsPath = path.join(
    os.tmpdir(),
    `enja-guardrails-test-${process.pid}-${Date.now()}.json`
  );
  try {
    fs.writeFileSync(
      tmpGuardrailsPath,
      JSON.stringify({
        schema_version: "1.0.0",
        guardrail_count: 2,
        guardrails: [
          {
            id: "rule-b",
            sources: [
              {
                title: "W3C WCAG 2.2",
                type: "normative-standard",
                url: "https://www.w3.org/TR/WCAG22/",
              },
              {
                title: "ISO 9241-110:2020",
                type: "normative-standard",
              },
            ],
          },
          {
            id: "rule-a",
            sources: [
              {
                title: "W3C WCAG 2.2",
                type: "normative-standard",
                url: "https://www.w3.org/TR/WCAG22/",
              },
              {
                title: "W3C JLREQ",
                type: "w3c-note-or-guide",
                url: "https://www.w3.org/TR/jlreq/?lang=en",
              },
            ],
          },
        ],
      }),
      "utf8"
    );
    const dedupedTargets = collectGuardrailSourceTargets(tmpGuardrailsPath);
    assert.equal(dedupedTargets.length, 2);
    assert.equal(dedupedTargets[0].url, "https://www.w3.org/TR/WCAG22/");
    assert.deepEqual(dedupedTargets[0].referenced_by, ["rule-a", "rule-b"]);
    assert.equal(dedupedTargets[1].url, "https://www.w3.org/TR/jlreq/?lang=en");
    assert.deepEqual(dedupedTargets[1].referenced_by, ["rule-a"]);
  } finally {
    if (fs.existsSync(tmpGuardrailsPath)) {
      fs.unlinkSync(tmpGuardrailsPath);
    }
  }
  console.log(
    "PASS [11/21] filterGuardrails() and deduplicated collectGuardrailSourceTargets() unit tests passed"
  );

  // 12. Stylelint CJK guardrails template validation
  const stylelintPath = path.join(ROOT, "templates", "stylelint-cjk-guardrails.json");
  assert.ok(fs.existsSync(stylelintPath), "templates/stylelint-cjk-guardrails.json must exist");
  const stylelintConfig = JSON.parse(fs.readFileSync(stylelintPath, "utf8")) as {
    rules?: Record<string, unknown>;
    overrides?: Array<{ files?: string[]; rules?: Record<string, unknown> }>;
  };
  assert.ok(stylelintConfig.rules?.["color-no-hex"], "stylelint config must enable color-no-hex");
  const disallowedTuple = stylelintConfig.rules?.["declaration-property-value-disallowed-list"] as
    | [Record<string, unknown>, unknown]
    | undefined;
  assert.ok(Array.isArray(disallowedTuple) && disallowedTuple.length >= 1);
  assert.deepEqual(Object.keys(disallowedTuple[0]), ["word-break"], "only word-break: break-all stays in the stylesheet linter");
  assert.deepEqual(disallowedTuple[0]["word-break"], ["break-all"]);
  assert.deepEqual(Object.keys(stylelintConfig.rules ?? {}).sort(), ["color-no-hex", "declaration-property-value-disallowed-list"], "template keeps exactly two checks");
  assert.ok(
    stylelintConfig.overrides?.some((o) => o.rules && "color-no-hex" in o.rules && o.rules["color-no-hex"] === null),
    "stylelint config must exempt token files from color-no-hex"
  );
  console.log("PASS [12/21] templates/stylelint-cjk-guardrails.json structure and rules verified");

  // 13. SKILL.md frontmatter & routing description length check
  const skillPath = path.join(ROOT, "SKILL.md");
  const parsedSkill = matter(fs.readFileSync(skillPath, "utf8"));
  assert.equal(parsedSkill.data.name, "enja");
  assert.equal(typeof parsedSkill.data.description, "string");
  const descLen = String(parsedSkill.data.description).trim().length;
  assert.ok(
    descLen > 0 && descLen <= 200,
    `SKILL.md frontmatter description must be 1..200 chars, got ${descLen}`
  );
  const skillLines = fs.readFileSync(skillPath, "utf8").split("\n").length - 1;
  assert.ok(skillLines <= 80, `SKILL.md must stay <= 80 lines (details go to docs/agent-reference.md), got ${skillLines}`);
  console.log(`PASS [13/21] SKILL.md frontmatter verified (description ${descLen} chars <= 200)`);

  // 14. Deterministic DESIGN.md + W3C DTCG 2025.10 exporter tests
  const loaded = loadAndValidateManifest(path.join("templates", "project-guardrails.yaml"), ROOT);
  const resolved = resolveProjectGuardrails(loaded.manifest, loaded.guardrailsIndex.guardrails);
  assert.ok(resolved.active.length > 0, "starter manifest should resolve active guardrails");
  assert.equal(resolved.waived.length, 1, "starter manifest should resolve 1 waived exception");

  const designMdA = buildDesignMd(loaded.manifest, loaded.benchmarks, resolved, loaded.priors);
  const designMdB = buildDesignMd(loaded.manifest, loaded.benchmarks, resolved, loaded.priors);
  assert.equal(designMdA, designMdB, "buildDesignMd must be byte-for-byte deterministic");
  for (let sec = 1; sec <= 9; sec++) {
    assert.ok(
      designMdA.includes(`\n## ${sec}. `),
      `DESIGN.md missing 9-section (awesome-design-md layout) section ## ${sec}.`
    );
  }
  assert.ok(designMdA.includes(":lang(ja)"), "DESIGN.md must include :lang(ja) calibration");
  assert.ok(designMdA.includes('scope: "public-web-css"'), "DESIGN.md must include scope caveat");
  assert.ok(designMdA.includes("avoid-nested-card-clutter"), "DESIGN.md must render documented exceptions");

  const dtcgA = buildDtcgTokens(loaded.manifest, loaded.priors);
  const dtcgB = buildDtcgTokens(loaded.manifest, loaded.priors);
  assert.equal(JSON.stringify(dtcgA), JSON.stringify(dtcgB), "buildDtcgTokens must be deterministic");
  assertNoForbiddenKeys(dtcgA, "tokens.dtcg.json");
  const dtcgRoot = dtcgA as unknown as Record<string, unknown>;
  const walkTokens = (node: unknown, trail: string[], out: Array<{ path: string; token: Record<string, unknown> }>) => {
    if (!node || typeof node !== "object") return;
    const obj = node as Record<string, unknown>;
    if ("$value" in obj) {
      out.push({ path: trail.join("."), token: obj });
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (!k.startsWith("$")) walkTokens(v, [...trail, k], out);
    }
  };
  const allTokens: Array<{ path: string; token: Record<string, unknown> }> = [];
  walkTokens(dtcgRoot, [], allTokens);
  const localeSuffix = /(^|[a-z0-9])(En|Ja)$|^(en|ja)$/;
  for (const { path: tokenPath } of allTokens) {
    assert.ok(
      !tokenPath.split(".").some((seg) => localeSuffix.test(seg)),
      `token name must not contain a locale suffix: ${tokenPath}`
    );
  }
  const modeOf = (tokenPath: string) => {
    const hit = allTokens.find((t) => t.path === tokenPath);
    assert.ok(hit, `missing token ${tokenPath}`);
    const ext = hit.token.$extensions as Record<string, { ja?: unknown }> | undefined;
    return { base: hit.token.$value, ja: ext?.[MODES_EXTENSION]?.ja };
  };
  assert.equal(modeOf("font.lineHeight.heading").base, 1.16);
  assert.equal(modeOf("font.lineHeight.heading").ja, 1.4);
  assert.equal(modeOf("font.lineHeight.body").ja, 1.7);
  assert.equal(modeOf("font.lineHeight.bodyDense").base, 1.5);
  assert.equal(modeOf("font.lineHeight.bodyDense").ja, undefined);
  assert.deepEqual(modeOf("font.size.heading").ja, { value: 28, unit: "px" });
  // Parity guard on real output: only script-dependent or review paths may carry a ja mode.
  for (const { path: tokenPath, token } of allTokens) {
    const ext = token.$extensions as Record<string, unknown> | undefined;
    if (ext?.[MODES_EXTENSION]) {
      assert.notEqual(classifyTokenPath(tokenPath), "invariant", `invariant token has a ja mode: ${tokenPath}`);
    }
  }
  console.log(
    `PASS [14/21] export-design-md deterministic DESIGN.md (9 sections) + W3C DTCG 2025.10 tokens verified (${resolved.active.length} active, ${resolved.waived.length} waived)`
  );

  // 15. Dogfooded web/src/app/globals.css :lang(ja) guardrail check
  const globalsCssPath = path.join(ROOT, "web", "src", "app", "globals.css");
  const rawCss = fs.readFileSync(globalsCssPath, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const jaRuleMatches = [...rawCss.matchAll(/([^{}]*:lang\(ja\)[^{}]*)\{([^}]*)\}/g)];
  assert.ok(jaRuleMatches.length >= 2, "web/src/app/globals.css must define :lang(ja) rules");
  for (const match of jaRuleMatches) {
    const selector = match[1].trim();
    const declarations = match[2];
    assert.ok(
      !/letter-spacing\s*:\s*-/i.test(declarations),
      `Negative letter-spacing forbidden in :lang(ja) rule "${selector}"`
    );
    assert.ok(
      !/font-style\s*:\s*(italic|oblique)/i.test(declarations),
      `Faux italic/oblique forbidden in :lang(ja) rule "${selector}"`
    );
    assert.ok(
      !/word-break\s*:\s*break-all/i.test(declarations),
      `word-break: break-all forbidden in :lang(ja) rule "${selector}"`
    );
  }
  console.log(
    `PASS [15/21] web/src/app/globals.css :lang(ja) dogfood check passed (${jaRuleMatches.length} rules verified)`
  );

  // 16. Local Excel workbook cross-check (skipped gracefully in CI where raw xlsx is gitignored)
  const sourcesDir = path.join(ROOT, "sources");
  const hasLocalXlsx =
    fs.existsSync(sourcesDir) &&
    fs.readdirSync(sourcesDir).some((f) => f.endsWith(".xlsx") && !f.startsWith("~$"));
  if (hasLocalXlsx) {
    const parsed = await parseMasterWorkbook();
    validateAgainstSchemaAndLocales(parsed);
    console.log(
      `PASS [16/21] Local Excel workbook verified (${parsed.benchmarks.length} benchmarks, ${parsed.externalResources.length} external resources)`
    );
  } else {
    console.log("SKIP [16/21] Local Excel workbook not present (expected in CI)");
  }

  // 17. Token classification (core/model/token-classes.ts)
  const expectClass = (p: string, c: string) =>
    assert.equal(classifyTokenPath(p), c, `classifyTokenPath("${p}") should be ${c}`);
  for (const p of [
    "font.family.ja",
    "font.weight.bold",
    "font.size.headingJa",
    "font.lineHeight.ja.bodyProse",
    "font.letterSpacing.jaHeading",
    "font.scaleRatio.ja",
    "font.featureSettings.palt",
    "typography.ja.heading",
    "text.lineBreak",
    "text.measure.prose",
    "text.emphasis",
  ]) {
    expectClass(p, "script-dependent");
  }
  for (const p of [
    "color.primary",
    "radius.control",
    "space.4",
    "elevation.card",
    "motion.duration.fast",
    "size.target.aaMinimum",
    "font.size.body",
    "component.button.anatomy",
  ]) {
    expectClass(p, "invariant");
  }
  for (const p of ["component.button.minWidth", "component.chip.labelTruncation"]) {
    expectClass(p, "review");
  }
  expectClass("totally.unknown.path", "invariant");
  assert.equal(
    createTokenClassifier({
      default_class: "invariant",
      rules: [
        { pattern: "a", class: "review" },
        { pattern: "a.b", class: "script-dependent" },
      ],
    })("a.b.c"),
    "script-dependent",
    "longest prefix wins"
  );
  console.log("PASS [17/21] classifyTokenPath covers script-dependent, invariant, review and unknown paths");

  // 18. Locale layer schema (schemas/locale-layer.schema.json)
  const layerSchema = JSON.parse(
    fs.readFileSync(path.join(ROOT, "schemas", "locale-layer.schema.json"), "utf8")
  ) as { properties: { surface_scope: { enum: string[] }; sector: { enum: string[] } } };
  const validateLayer = ajv.compile(layerSchema);
  const layerDir = path.join(ROOT, "tests", "fixtures", "layers");
  const validLayer = JSON.parse(fs.readFileSync(path.join(layerDir, "valid-layer.json"), "utf8"));
  const invalidLayer = JSON.parse(fs.readFileSync(path.join(layerDir, "invalid-layer.json"), "utf8"));
  assert.ok(
    validateLayer(validLayer),
    `valid layer fixture rejected: ${JSON.stringify(validateLayer.errors)}`
  );
  assert.ok(!validateLayer(invalidLayer), "invalid layer fixture must be rejected");
  assert.deepEqual(layerSchema.properties.surface_scope.enum, projectSchema.properties.surface_scope.enum);
  assert.deepEqual(layerSchema.properties.sector.enum, projectSchema.properties.empirical_sector.enum);
  console.log("PASS [18/21] locale-layer.schema.json accepts the valid fixture, rejects the invalid one, and enums match project-guardrails");

  // 19. core/calibrate/en-to-ja.ts returns a schema-valid LocaleLayer with no radius override
  const priorsData = JSON.parse(fs.readFileSync(priorsPath, "utf8"));
  for (const surface of ["web-app", "marketing"] as const) {
    const layer = calibrateEnToJa({ surface_scope: surface, empirical_sector: "tech" }, priorsData);
    assert.ok(validateLayer(layer), `calibrated layer invalid: ${JSON.stringify(validateLayer.errors)}`);
    assert.ok(layer.overrides.length > 0);
    assert.ok(
      !layer.overrides.some((o) => o.path.startsWith("radius")),
      "calibration must not override radius"
    );
    assert.ok(layer.overrides.every((o) => o.class === classifyTokenPath(o.path)));
  }
  console.log("PASS [19/21] calibrateEnToJa() returns schema-valid layers with no radius override");

  // 20. Layer parity: only script-dependent or review paths may be overridden
  const validLayerData = JSON.parse(
    fs.readFileSync(path.join(layerDir, "valid-layer.json"), "utf8")
  ) as LocaleLayer;
  for (const surface of ["web-app", "marketing", "both"] as const) {
    const templateLayer = calibrateEnToJa({ surface_scope: surface, empirical_sector: "tech" }, priorsData);
    assert.deepEqual(findParityViolations(templateLayer), [], `template layer (${surface}) must pass parity`);
  }
  assert.deepEqual(findParityViolations(validLayerData), [], "valid layer fixture must pass parity");
  const radiusFixture = JSON.parse(
    fs.readFileSync(path.join(layerDir, "invalid-radius-override.json"), "utf8")
  );
  const radiusData = radiusFixture as unknown as LocaleLayer;
  assert.ok(validateLayer(radiusFixture), "radius fixture is schema-valid; only parity should reject it");
  const radiusViolations = findParityViolations(radiusData);
  assert.equal(radiusViolations.length, 1);
  assert.equal(radiusViolations[0].path, "radius.control");
  console.log("PASS [20/21] layer parity passes the template layer and flags the radius.control override fixture");

  // 21. core/calibrate/ja-to-en.ts reverse calibration
  for (const surface of ["web-app", "marketing"] as const) {
    const rev = calibrateJaToEn({ surface_scope: surface, empirical_sector: "tech" }, priorsData);
    assert.equal(rev.base_locale, "ja");
    assert.equal(rev.target_locale, "en");
    assert.ok(validateLayer(rev), `reverse layer invalid: ${JSON.stringify(validateLayer.errors)}`);
    assert.deepEqual(findParityViolations(rev), [], `reverse layer (${surface}) must pass parity`);
    const byPath = new Map(rev.overrides.map((o) => [o.path, o]));
    assert.equal(byPath.get("font.weight.heading")?.target_value, 600);
    assert.equal(byPath.get("font.weight.control")?.target_value, 500);
    const head = byPath.get("font.lineHeight.heading")?.target_value as number;
    const body = byPath.get("font.lineHeight.body")?.target_value as number;
    assert.ok(head >= 1.15 && head <= 1.25, `EN display leading ${head} outside 1.15-1.25`);
    assert.ok(body >= 1.5 && body <= 1.6, `EN prose leading ${body} outside 1.50-1.60`);
    assert.ok(!rev.overrides.some((o) => o.path.startsWith("radius")));
  }
  assert.deepEqual(
    [...JA_ONLY_REQUIREMENTS_RELAXED_FOR_EN],
    ["furigana", "seven-digit-postal-autofill", "wareki-seireki-dates"]
  );
  console.log("PASS [21/21] calibrateJaToEn() applies the reverse-adaptation rules and passes layer parity");

  // 22. Golden-file harness: every registered emitter vs tests/golden/<fixture>/<format>/
  const update = updateRequested();
  const goldenTmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-golden-"));
  try {
    for (const format of EMIT_FORMATS) {
      const names = checkGolden({
        rootDir: ROOT,
        fixture: "brand-export",
        manifestPath: path.join("tests", "fixtures", "brands", "export", "project-guardrails.yaml"),
        format,
        tmpDir: goldenTmp,
        update,
      });
      assert.ok(names.length > 0, `emitter ${format} wrote no files`);
    }
  } finally {
    fs.rmSync(goldenTmp, { recursive: true, force: true });
  }
  // css-lang: no negative letter-spacing (declaration or custom property) inside any :lang(ja) block.
  const css = fs.readFileSync(path.join(ROOT, "tests", "golden", "brand-export", "css-lang", "tokens.css"), "utf8");
  const jaBlocks = [...css.matchAll(/:lang\(ja\)[^{]*\{([^}]*)\}/g)];
  assert.ok(jaBlocks.length >= 2, "tokens.css must contain :lang(ja) blocks");
  for (const [, decl] of jaBlocks) {
    assert.ok(!/letter-spacing[\w-]*\s*:\s*-/i.test(decl), "negative letter-spacing under :lang(ja) in tokens.css");
  }
  // dtcg-modes: identical paths in both files; only script-dependent paths differ in value.
  const modesDir = path.join(ROOT, "tests", "golden", "brand-export", "dtcg-modes");
  const leaves = (file: string) => {
    const out = new Map<string, string>();
    const walk = (node: Record<string, any>, prefix: string) => {
      for (const [k, v] of Object.entries(node)) {
        if (k.startsWith("$") || !v || typeof v !== "object") continue;
        const p = prefix ? `${prefix}.${k}` : k;
        if ("$value" in v) out.set(p, JSON.stringify(v.$value));
        else walk(v, p);
      }
    };
    walk(JSON.parse(fs.readFileSync(path.join(modesDir, file), "utf8")), "");
    return out;
  };
  const baseLeaves = leaves("tokens.base.json");
  const jaLeaves = leaves("tokens.ja.json");
  assert.deepEqual([...jaLeaves.keys()], [...baseLeaves.keys()], "mode files must have identical paths");
  const differing = [...baseLeaves.keys()].filter((p) => baseLeaves.get(p) !== jaLeaves.get(p));
  assert.ok(differing.length > 0, "ja mode must override at least one token");
  for (const p of differing) {
    assert.equal(classifyTokenPath(p), "script-dependent", `mode diff on non script-dependent path: ${p}`);
  }
  // figma-variables: pixel line-heights equal round(size * lh) per locale; no unitless line-heights remain.
  const figmaDir = path.join(ROOT, "tests", "golden", "brand-export", "figma-variables");
  const figmaBase = JSON.parse(fs.readFileSync(path.join(figmaDir, "figma.base.json"), "utf8"));
  const figmaJa = JSON.parse(fs.readFileSync(path.join(figmaDir, "figma.ja.json"), "utf8"));
  assert.equal(figmaBase.typography, undefined, "composite typography removed for Figma");
  // A project's own tokens have no composite styles: their unitless line-heights stay as numbers, the ja mode differs.
  assert.equal(figmaBase.font.lineHeight["headline-lg"].$value, 1.25);
  assert.equal(figmaJa.font.lineHeight["headline-lg"].$value, 1.35);
  assert.equal(figmaBase.font.lineHeightPx, undefined);
  // The starter set computes pixel line-heights: round(size * lh) per locale, no unitless line-heights remain.
  const starterFigma = emitFigmaVariables(buildDtcgTokens(loaded.manifest, loaded.priors));
  assert.equal(starterFigma.base.font.lineHeight, undefined, "unitless line-heights removed for Figma");
  assert.equal(starterFigma.base.font.lineHeightPx.heading.$value.value, Math.round(32 * 1.16));
  assert.equal(starterFigma.ja.font.lineHeightPx.heading.$value.value, Math.round(28 * 1.4));
  assert.equal(starterFigma.ja.font.lineHeightPx.body.$value.value, Math.round(16 * 1.7));
  assert.ok(fs.existsSync(path.join(figmaDir, "FIGMA.md")));
  console.log(`PASS [22/22] golden files ${update ? "updated" : "match"} for ${EMIT_FORMATS.join(", ")}`);

  // Token files exported before the rename carry ja modes under dev.dsb.modes; emitters must still read them.
  const legacy = { font: { lineHeight: { heading: { $type: "number", $value: 1.16, $extensions: { "dev.dsb.modes": { ja: 1.4 } } } } } };
  assert.match(emitCssLang(legacy), /:lang\(ja\)[^}]*--font-line-height-heading: 1\.4;/s, "css-lang reads legacy dev.dsb.modes");
  const legacyJa = emitDtcgModes(legacy).ja;
  assert.equal(legacyJa.font.lineHeight.heading.$value, 1.4, "dtcg-modes promotes legacy dev.dsb.modes");
  assert.equal(legacyJa.font.lineHeight.heading.$extensions, undefined, "legacy modes key is stripped from the projection");
  console.log("PASS legacy dev.dsb.modes key still read by emitters");
}

runTests().catch((err) => {
  console.error("test-schema failed:", err);
  process.exit(1);
});
