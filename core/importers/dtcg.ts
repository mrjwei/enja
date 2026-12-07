import fs from "node:fs";
import path from "node:path";
import { withContrastWarnings } from "../model/contrast.js";
import {
  parseDimension,
  parseHexColor,
  sortTokens,
  type ImportWarning,
  type Token,
  type TokenJson,
  type TokenSet,
} from "../model/token-set.js";

const ALIAS_RE = /^\{([^{}]+)\}$/;

interface RawToken {
  path: string;
  type?: string;
  value: TokenJson;
  description?: string;
  extensions?: Record<string, TokenJson>;
}

function isObject(v: unknown): v is Record<string, TokenJson> {
  return !!v && typeof v === "object" && !Array.isArray(v);
}

/** Walk a DTCG tree, inheriting `$type` from groups, and collect leaf tokens (nodes with `$value`). */
function collect(
  node: Record<string, TokenJson>,
  trail: string[],
  inheritedType: string | undefined,
  out: RawToken[]
): void {
  const groupType = typeof node.$type === "string" ? node.$type : inheritedType;
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || !isObject(child)) continue;
    const childPath = [...trail, key];
    if ("$value" in child) {
      const type = typeof child.$type === "string" ? child.$type : groupType;
      const raw: RawToken = { path: childPath.join("."), type, value: child.$value };
      if (typeof child.$description === "string") raw.description = child.$description;
      if (isObject(child.$extensions)) raw.extensions = child.$extensions;
      out.push(raw);
    } else {
      collect(child, childPath, groupType, out);
    }
  }
}

/** Convert legacy string forms (hex colors, `16px`) to the DTCG 2025.10 object forms. */
function normalizeValue(type: string | undefined, value: TokenJson): TokenJson {
  if (typeof value === "string") {
    if (type === "color") return (parseHexColor(value) as TokenJson | undefined) ?? value;
    if (type === "dimension") return (parseDimension(value) as TokenJson | undefined) ?? value;
  }
  if (type === "color" && isObject(value) && typeof value.hex === "string") {
    return { ...value, hex: value.hex.toLowerCase() };
  }
  return value;
}

/** Replace `{a.b}` references anywhere inside a value; returns the resolved value. */
function resolveValue(
  value: TokenJson,
  byPath: Map<string, RawToken>,
  stack: string[],
  warn: (w: ImportWarning) => void,
  owner: string
): TokenJson {
  if (typeof value === "string") {
    const m = ALIAS_RE.exec(value);
    if (!m) return value;
    const target = m[1];
    if (stack.includes(target)) {
      warn({
        code: "alias-cycle",
        path: owner,
        message: `Alias cycle: ${[...stack, target].join(" -> ")}`,
      });
      return value;
    }
    const t = byPath.get(target);
    if (!t) {
      warn({ code: "unresolved-alias", path: owner, message: `Alias target "${target}" does not exist` });
      return value;
    }
    return resolveValue(t.value, byPath, [...stack, target], warn, owner);
  }
  if (Array.isArray(value)) {
    return value.map((v) => resolveValue(v, byPath, stack, warn, owner));
  }
  if (isObject(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, resolveValue(v, byPath, stack, warn, owner)])
    );
  }
  return value;
}

/** Follow a top-level alias chain to find the first explicit `$type`. */
function inheritedAliasType(raw: RawToken, byPath: Map<string, RawToken>): string | undefined {
  const seen = new Set<string>();
  let cur: RawToken | undefined = raw;
  while (cur && !cur.type && typeof cur.value === "string") {
    const m = ALIAS_RE.exec(cur.value);
    if (!m || seen.has(m[1])) return undefined;
    seen.add(m[1]);
    cur = byPath.get(m[1]);
  }
  return cur?.type;
}

/** Import a parsed DTCG 2025.10 document (aliases, `$extensions`, group `$type`) into a TokenSet. */
export function importDtcg(doc: unknown, modeName = "default", checkContrast = true): TokenSet {
  if (!isObject(doc)) {
    throw new Error("DTCG document must be a JSON object.");
  }
  const raws: RawToken[] = [];
  collect(doc, [], undefined, raws);
  const byPath = new Map(raws.map((r) => [r.path, r]));
  const warnings: ImportWarning[] = [];
  const warn = (w: ImportWarning) => warnings.push(w);

  const tokens: Token[] = raws.map((raw) => {
    const aliasMatch = typeof raw.value === "string" ? ALIAS_RE.exec(raw.value) : null;
    const type = raw.type ?? inheritedAliasType(raw, byPath);
    if (!type) {
      warn({ code: "missing-type", path: raw.path, message: "Token has no $type and none could be inherited" });
    }
    const resolved = resolveValue(raw.value, byPath, [raw.path], warn, raw.path);
    const token: Token = { path: raw.path, value: normalizeValue(type, resolved) };
    if (type) token.type = type;
    if (aliasMatch) token.alias_of = aliasMatch[1];
    if (raw.description) token.description = raw.description;
    if (raw.extensions) token.extensions = raw.extensions;
    return token;
  });

  const set: TokenSet = { source_format: "dtcg", modes: [modeName], tokens: sortTokens(tokens), warnings };
  return checkContrast ? withContrastWarnings(set) : set;
}

const sameJson = (a: TokenJson, b: TokenJson) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Import a Figma variables export: one DTCG-style document per mode. The first entry is the default
 * mode. Aliases are resolved within each mode's own file; `modes` is set only where values differ.
 */
export function importFigmaModes(files: Array<{ mode: string; doc: unknown }>): TokenSet {
  if (files.length === 0) {
    throw new Error("importFigmaModes needs at least one mode file.");
  }
  const sets = files.map((f) => ({ mode: f.mode, set: importDtcg(f.doc, f.mode, false) }));
  const first = sets[0];
  const byPath = new Map<string, Token>();
  const perMode = new Map<string, Record<string, TokenJson>>();
  const warnings: ImportWarning[] = [];

  for (const { mode, set } of sets) {
    for (const w of set.warnings) {
      warnings.push({ ...w, message: `[${mode}] ${w.message}` });
    }
    for (const t of set.tokens) {
      if (!byPath.has(t.path)) byPath.set(t.path, t);
      perMode.set(t.path, { ...(perMode.get(t.path) ?? {}), [mode]: t.value });
    }
  }

  const tokens: Token[] = [];
  for (const [p, base] of byPath) {
    const values = perMode.get(p) ?? {};
    const defaultValue = first.mode in values ? values[first.mode] : base.value;
    const token: Token = { ...base, value: defaultValue };
    const modeNames = Object.keys(values);
    if (modeNames.length < sets.length) {
      const missing = sets.map((s) => s.mode).filter((m) => !(m in values));
      warnings.push({
        code: "mode-mismatch",
        path: p,
        message: `Token missing in mode(s): ${missing.join(", ")}`,
      });
    }
    if (modeNames.some((m) => !sameJson(values[m], defaultValue))) {
      token.modes = Object.fromEntries(sets.filter((s) => s.mode in values).map((s) => [s.mode, values[s.mode]]));
    }
    tokens.push(token);
  }

  return withContrastWarnings({
    source_format: "figma-modes",
    modes: sets.map((s) => s.mode),
    tokens: sortTokens(tokens),
    warnings,
  });
}

/** Load a DTCG `.json` file, or a directory of per-mode `.json` files (Figma export). */
export function importDtcgPath(p: string, defaultMode?: string): TokenSet {
  if (fs.statSync(p).isDirectory()) {
    const names = fs
      .readdirSync(p)
      .filter((n) => n.endsWith(".json"))
      .sort();
    const ordered = defaultMode
      ? [...names.filter((n) => path.basename(n, ".json") === defaultMode), ...names.filter((n) => path.basename(n, ".json") !== defaultMode)]
      : names;
    return importFigmaModes(
      ordered.map((n) => ({
        mode: path.basename(n, ".json"),
        doc: JSON.parse(fs.readFileSync(path.join(p, n), "utf8")),
      }))
    );
  }
  return importDtcg(JSON.parse(fs.readFileSync(p, "utf8")));
}
