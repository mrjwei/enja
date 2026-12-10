import { hasJapaneseFamily } from "../check/rules/ja-typography-b.js";
import type { ManifestBrand, ManifestLocales } from "../layer/types.js";
import type { TokenSet } from "../model/token-set.js";
import { fail, pass, skipped, type StandardResult } from "./types.js";
import type { LiteralFinding } from "./css-literals.js";
import type { PageFacts } from "./page.js";

const PRIMARY_PATHS = ["color.primary", "color.brand.primary", "color.primary.base", "color.action", "color.brand.500"];
const LATIN_FONT_PATHS = ["font.family.latin", "font.family.sans", "font.family.body"];
const JA_FONT_PATHS = ["font.family.ja", "font.family.jp"];

export interface S1Input {
  /** Token file the manifest or detection points to, relative to the project; undefined when none. */
  tokensPath?: string;
  /** Message from the importer when the file could not be read. */
  importError?: string;
  tokenSet?: TokenSet;
}

export function checkS1(i: S1Input): StandardResult {
  if (!i.tokensPath) {
    return fail("S1", ["No token source found: brand.tokens_path is not set and none was detected in the project."], "Keep your tokens in one DTCG JSON, Tailwind v4 @theme, :root custom-property or DESIGN.md file and point brand.tokens_path and brand.tokens_format at it (`enja init` detects it).");
  }
  if (i.importError) return fail("S1", [`${i.tokensPath}: ${i.importError}`], "Fix the token file so it parses, or correct brand.tokens_format.");
  if (!i.tokenSet || i.tokenSet.tokens.length === 0) {
    return fail("S1", [`${i.tokensPath} parsed but contains no tokens.`], "Add tokens to the file, or point brand.tokens_path at the file that holds them.");
  }
  return pass("S1", [`${i.tokensPath} (${i.tokenSet.source_format}, ${i.tokenSet.tokens.length} tokens)`]);
}

export interface S2Input {
  brand?: ManifestBrand;
  tokenSet?: TokenSet;
}

const isColorToken = (t: { type?: string; value: unknown }) => t.type === "color" || (typeof t.value === "object" && t.value !== null && "colorSpace" in (t.value as object));
const stackOf = (v: unknown): string[] | undefined => (Array.isArray(v) && v.every((x) => typeof x === "string") ? (v as string[]) : typeof v === "string" ? [v] : undefined);

export function checkS2({ brand, tokenSet }: S2Input): StandardResult {
  const byPath = new Map((tokenSet?.tokens ?? []).map((t) => [t.path, t]));
  const problems: string[] = [];
  const notes: string[] = [];

  const declared = (role: keyof NonNullable<ManifestBrand["roles"]>) => brand?.roles?.[role];
  const lookup = (role: "primary" | "font-latin" | "font-ja", conventional: string[]) => {
    const p = declared(role);
    if (p) {
      const t = byPath.get(p);
      return t ? { token: t, via: `brand.roles.${role} -> ${p}` } : { missing: p };
    }
    for (const c of conventional) {
      const t = byPath.get(c);
      if (t) return { token: t, via: c };
    }
    return {};
  };

  const primary = lookup("primary", PRIMARY_PATHS);
  if ("missing" in primary) problems.push(`brand.roles.primary points to "${primary.missing}", which is not in the token file.`);
  else if (primary.token && !isColorToken(primary.token)) problems.push(`primary resolves to ${primary.token.path}, which is not a colour.`);
  else if (!primary.token && !brand?.colors?.primary) problems.push("primary: no brand.roles.primary, no conventional token (color.primary, color.brand.primary, ...) and no brand.colors.primary.");
  else notes.push(`primary: ${primary.token ? primary.via : "brand.colors.primary"}`);

  const latin = lookup("font-latin", LATIN_FONT_PATHS);
  if ("missing" in latin) problems.push(`brand.roles.font-latin points to "${latin.missing}", which is not in the token file.`);
  else if (latin.token && !stackOf(latin.token.value)) problems.push(`font-latin resolves to ${latin.token.path}, which is not a font stack.`);
  else if (!latin.token && !brand?.fonts?.latin?.length) problems.push("font-latin: no brand.roles.font-latin, no conventional token (font.family.sans, ...) and no brand.fonts.latin.");
  else notes.push(`font-latin: ${latin.token ? latin.via : "brand.fonts.latin"}`);

  const ja = lookup("font-ja", JA_FONT_PATHS);
  const jaStacks = [brand?.fonts?.ja, ja.token ? stackOf(ja.token.value) : undefined, "token" in latin && latin.token ? stackOf(latin.token.value) : undefined];
  if ("missing" in ja) problems.push(`brand.roles.font-ja points to "${ja.missing}", which is not in the token file.`);
  else if (jaStacks.some((s) => s && hasJapaneseFamily(s.flatMap((f) => f.split(",")))) ) notes.push("font-ja: a Japanese family is present");
  else notes.push("font-ja: none found; enja proposes a fallback Japanese stack");

  if (problems.length) {
    return fail("S2", problems, "Declare the role under brand.roles in project-guardrails.yaml, for example `roles: { primary: \"color-light.solid.9\", font-latin: \"fontFamily.sans\" }`.");
  }
  return pass("S2", notes);
}

export interface S3Input {
  files: Array<{ file: string; findings: LiteralFinding[] }>;
  scanned: number;
}

export function checkS3({ files, scanned }: S3Input): StandardResult {
  const bad = files.filter((f) => f.findings.length);
  if (bad.length === 0) return pass("S3", [`${scanned} stylesheet(s) scanned; no literal line-height, letter-spacing or font-size in component rules`]);
  const lines = bad.flatMap((f) => f.findings.map((x) => `${f.file}:${x.line} ${x.selector} { ${x.property}: ${x.value} }`));
  const shown = lines.slice(0, 20);
  if (lines.length > shown.length) shown.push(`... and ${lines.length - shown.length} more`);
  return fail("S3", shown, "Define the value as a custom property in the token file (for example --line-height-body) and write var(--line-height-body) in the component rule, so :lang(ja) can override it.");
}

export interface PageSet {
  en: PageFacts;
  ja?: PageFacts;
  jaUrl?: string;
  jaError?: string;
}

export function checkS4(p: PageSet | undefined): StandardResult {
  if (!p) return skipped("S4", "needs --url");
  const problems: string[] = [];
  if (!p.en.htmlLang) problems.push(`${p.en.url}: <html> has no lang attribute.`);
  else if (/^ja/i.test(p.en.htmlLang) && !p.ja) {
    /* a Japanese-only page is fine */
  }
  if (p.ja && !/^ja/i.test(p.ja.htmlLang ?? "")) problems.push(`${p.ja.url}: <html lang> is "${p.ja.htmlLang ?? ""}", expected ja.`);
  for (const page of [p.en, p.ja]) {
    if (!page) continue;
    for (const s of page.unlabeledJa) problems.push(`${page.url}: Japanese text without lang="ja" in ${s.selector} ("${s.text}")`);
  }
  return problems.length
    ? fail("S4", problems, "Set <html lang> from the page locale (en or ja) and add lang=\"ja\" to Japanese fragments inside non-Japanese pages.")
    : pass("S4", [`<html lang="${p.en.htmlLang}">${p.ja ? ` and <html lang="${p.ja.htmlLang}">` : ""}`]);
}

export function checkS5(p: PageSet | undefined, routes: ManifestLocales["routes"] | undefined): StandardResult {
  const fix = "Declare locales.routes in project-guardrails.yaml (kind: path-prefix | query | subdomain, ja: \"/ja\" | \"lang\" | \"ja\"), or fix the route so the Japanese URL serves lang=\"ja\".";
  if (!routes) return fail("S5", ["locales.routes is not declared, so enja cannot pair an English page with its Japanese page."], fix);
  if (!p) return pass("S5", [`declared: ${routes.kind} ${routes.ja} (the URL itself is checked with --url)`]);
  if (p.jaError) return fail("S5", [`${p.jaUrl ?? "Japanese URL"}: ${p.jaError}`], fix);
  if (!p.ja) return fail("S5", ["No Japanese URL could be derived from the page."], fix);
  if (!/^ja/i.test(p.ja.htmlLang ?? "")) return fail("S5", [`${p.ja.url} is served with lang="${p.ja.htmlLang ?? ""}"; the route does not switch language.`], fix);
  return pass("S5", [`${p.en.url} -> ${p.ja.url}`]);
}

export function checkS6(p: PageSet | undefined): StandardResult {
  if (!p) return skipped("S6", "needs --url");
  const problems: string[] = [];
  let seen = 0;
  for (const page of [p.en, p.ja]) {
    if (!page) continue;
    for (const el of page.stateful) {
      seen++;
      if (!el.marked) problems.push(`${page.url}: ${el.kind} link ${el.selector} ("${el.text}") has neither aria-current nor data-enja-ignore`);
    }
  }
  return problems.length
    ? fail("S6", problems, "Add aria-current=\"page\" to the current-page link and data-enja-ignore to the language switcher.")
    : pass("S6", [seen ? `${seen} language-switcher or current-page link(s), all marked` : "no language switcher or current-page link found"]);
}

