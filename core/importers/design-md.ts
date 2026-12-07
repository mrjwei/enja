import fs from "node:fs";
import yaml from "js-yaml";
import { importDtcg } from "./dtcg.js";
import { parseFontFamilies } from "./css-tokens.js";
import { parseDimension, type ImportWarning, type TokenSet } from "../model/token-set.js";

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };
type Doc = Record<string, Json>;

const isObject = (v: unknown): v is Doc => !!v && typeof v === "object" && !Array.isArray(v);

/** Extract and parse the YAML front matter; a bare YAML document is accepted too. */
export function parseDesignMdFrontMatter(text: string): Doc {
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n|$)/.exec(text);
  const parsed = yaml.load(m ? m[1] : text);
  if (!isObject(parsed)) {
    throw new Error("DESIGN.md front matter must be a YAML mapping.");
  }
  return parsed;
}

/** DESIGN.md references use their own section names; translate them to normalized token paths. */
const SECTION_PATHS: Record<string, string> = {
  colors: "color",
  rounded: "radius",
  spacing: "space",
};

function translateRef(value: Json): Json {
  if (typeof value !== "string") return value;
  return value.replace(/^\{([^{}]+)\}$/, (_all, ref: string) => {
    const [head, ...rest] = ref.split(".");
    if (SECTION_PATHS[head]) return `{${[SECTION_PATHS[head], ...rest].join(".")}}`;
    if (head === "typography" && rest.length >= 2) {
      const prop = PROP_PATHS[rest[1]];
      if (prop) return `{${[...prop.base, rest[0]].join(".")}}`;
    }
    return `{${ref}}`;
  });
}

interface PropMap {
  base: string[];
  type: string;
}

const PROP_PATHS: Record<string, PropMap> = {
  fontFamily: { base: ["font", "family"], type: "fontFamily" },
  fontSize: { base: ["font", "size"], type: "dimension" },
  fontWeight: { base: ["font", "weight"], type: "fontWeight" },
  lineHeight: { base: ["font", "lineHeight"], type: "number" },
  letterSpacing: { base: ["font", "letterSpacing"], type: "dimension" },
};

function put(doc: Doc, pathParts: string[], leaf: Doc): void {
  let cur = doc;
  for (const part of pathParts.slice(0, -1)) {
    if (!isObject(cur[part])) cur[part] = {};
    cur = cur[part] as Doc;
  }
  cur[pathParts[pathParts.length - 1]] = leaf;
}

function numberOrString(v: Json): Json {
  return typeof v === "string" && /^\d{3}$/.test(v.trim()) ? Number(v) : v;
}

/** Line height may be unitless, a percentage, or a length; the model stores a unitless ratio. */
function lineHeightRatio(lh: Json, fontSize: Json | undefined): Json | undefined {
  if (typeof lh === "number") return lh;
  if (typeof lh !== "string") return undefined;
  if (/^\{.*\}$/.test(lh)) return lh;
  if (/^\d*\.?\d+$/.test(lh.trim())) return Number(lh);
  const pct = /^(\d*\.?\d+)%$/.exec(lh.trim());
  if (pct) return Number(pct[1]) / 100;
  const lhDim = parseDimension(lh);
  const fsDim = typeof fontSize === "string" ? parseDimension(fontSize) : undefined;
  if (lhDim && fsDim && lhDim.unit === fsDim.unit && fsDim.value > 0) {
    return Math.round((lhDim.value / fsDim.value) * 10000) / 10000;
  }
  return undefined;
}

/** Import the YAML front matter of a Google-spec DESIGN.md (`colors`, `typography`, `rounded`, `spacing`). */
export function importDesignMd(text: string): TokenSet {
  const fm = parseDesignMdFrontMatter(text);
  const dtcg: Doc = {};
  const warnings: ImportWarning[] = [];

  const flatSection = (section: string, type: string) => {
    const src = fm[section];
    if (!isObject(src)) return;
    for (const [key, value] of Object.entries(src)) {
      put(dtcg, [SECTION_PATHS[section], ...key.split(".")], { $type: type, $value: translateRef(value) });
    }
  };
  flatSection("colors", "color");
  flatSection("rounded", "dimension");
  flatSection("spacing", "dimension");

  if (isObject(fm.typography)) {
    for (const [style, props] of Object.entries(fm.typography)) {
      if (!isObject(props)) continue;
      for (const [prop, raw] of Object.entries(props)) {
        const map = PROP_PATHS[prop];
        if (!map) {
          warnings.push({
            code: "unsupported-value",
            path: `typography.${style}.${prop}`,
            message: `Typography property "${prop}" is not mapped and was skipped`,
          });
          continue;
        }
        let value: Json | undefined = raw;
        if (prop === "fontFamily" && typeof raw === "string" && !/^\{.*\}$/.test(raw)) {
          value = parseFontFamilies(raw);
        } else if (prop === "fontWeight") {
          value = numberOrString(raw);
        } else if (prop === "lineHeight") {
          value = lineHeightRatio(raw, props.fontSize);
          if (value === undefined) {
            warnings.push({
              code: "unsupported-value",
              path: `typography.${style}.lineHeight`,
              message: `Could not convert line height "${String(raw)}" to a unitless ratio; skipped`,
            });
            continue;
          }
        }
        put(dtcg, [...map.base, style], { $type: map.type, $value: translateRef(value) });
      }
    }
  }

  const set = importDtcg(dtcg);
  return { ...set, source_format: "design-md", warnings: [...warnings, ...set.warnings] };
}

export function importDesignMdFile(file: string): TokenSet {
  return importDesignMd(fs.readFileSync(file, "utf8"));
}
