/**
 * Store-only (no compression) zip writer, pure and browser-safe. Output is deterministic: entries keep the
 * order given, timestamps are fixed at 1980-01-01 00:00:00, and there are no extra fields.
 */
import { buildManifestYaml } from "../init/manifest.js";
import type { PlaygroundInput, PlaygroundOptions, PlaygroundResult } from "./index.js";

export interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/** The files `enja layer` writes that the playground download carries, then the manifest to carry on with the CLI. */
export const LAYER_ZIP_FILES = [
  "tokens.css",
  "tokens.base.json",
  "tokens.ja.json",
  "figma.base.json",
  "figma.ja.json",
  "FIGMA.md",
  "DESIGN.md",
] as const;

export const MANIFEST_FILENAME = "project-guardrails.yaml";

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const DOS_TIME = 0; // 00:00:00
const DOS_DATE = (0 << 9) | (1 << 5) | 1; // 1980-01-01

export function createZip(entries: ZipEntry[]): Uint8Array {
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;
  for (const e of entries) {
    const name = enc.encode(e.name);
    const crc = crc32(e.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true); // version needed
    local.setUint16(6, 0x0800, true); // flags: UTF-8 names
    local.setUint16(8, 0, true); // method: stored
    local.setUint16(10, DOS_TIME, true);
    local.setUint16(12, DOS_DATE, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, e.data.length, true);
    local.setUint32(22, e.data.length, true);
    local.setUint16(26, name.length, true);
    local.setUint16(28, 0, true); // extra length
    chunks.push(new Uint8Array(local.buffer), name, e.data);

    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true);
    cd.setUint16(4, 20, true); // version made by
    cd.setUint16(6, 20, true);
    cd.setUint16(8, 0x0800, true);
    cd.setUint16(10, 0, true);
    cd.setUint16(12, DOS_TIME, true);
    cd.setUint16(14, DOS_DATE, true);
    cd.setUint32(16, crc, true);
    cd.setUint32(20, e.data.length, true);
    cd.setUint32(24, e.data.length, true);
    cd.setUint16(28, name.length, true);
    // extra, comment, disk, internal and external attributes stay 0
    cd.setUint32(42, offset, true);
    central.push(new Uint8Array(cd.buffer), name);
    offset += 30 + name.length + e.data.length;
  }
  const cdSize = central.reduce((n, c) => n + c.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, entries.length, true);
  end.setUint16(10, entries.length, true);
  end.setUint32(12, cdSize, true);
  end.setUint32(16, offset, true);
  const parts = [...chunks, ...central, new Uint8Array(end.buffer)];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

const SOURCE_DIR = "source";
const DEFAULT_SOURCE_NAME = { dtcg: "tokens.json", "figma-modes": "tokens.json", "tailwind-v4": "theme.css", "css-vars": "variables.css", "design-md": "DESIGN.md" } as const;

const safeName = (filename: string | undefined, fallback: string): string => {
  const base = (filename ?? "").split(/[\\/]/).pop() ?? "";
  // Keep the name as uploaded (Figma mode names come from it); only drop what is unsafe in a path.
  const clean = base.replace(/[\u0000-\u001f\\/:*?"<>|]/g, "_");
  return clean && clean !== "." && clean !== ".." ? clean : fallback;
};

/**
 * The download for a playground run: the layer files (byte-equal to `enja layer`), the user's source tokens
 * under `source/`, and a manifest whose `brand` points at them, so `enja layer` in the unzipped folder
 * regenerates the same files.
 */
export function buildLayerZip(
  result: PlaygroundResult,
  options: Pick<PlaygroundOptions, "surface_scope" | "empirical_sector" | "locale_mode">,
  inputs: PlaygroundInput[],
): Uint8Array {
  const enc = new TextEncoder();
  const byName = new Map(result.files.map((f) => [f.filename, f.content]));
  const entries: ZipEntry[] = LAYER_ZIP_FILES.map((name) => {
    const content = byName.get(name);
    if (content === undefined) throw new Error(`The generated layer has no ${name}.`);
    return { name, data: enc.encode(content) };
  });

  const format = result.tokenSet.source_format;
  const defaultName = DEFAULT_SOURCE_NAME[format];
  const names = inputs.map((i, n) => {
    const given = (i.filename ?? "").split(/[\\/]/).pop() ?? "";
    let name = safeName(i.filename, inputs.length > 1 ? `mode-${n + 1}.json` : defaultName);
    if (inputs.length > 1) {
      // Several files are a Figma per-mode export and the mode name is the file stem, so keep the stem as uploaded.
      if (given && given !== name) {
        throw new Error(`Cannot put "${given}" in the zip: rename it without characters such as : * ? " < > | and try again.`);
      }
      // The CLI reads a source folder's *.json files, so a stem-preserving .json extension is required.
      // The CLI only reads names ending in lowercase ".json", so normalize the extension (the stem stays as uploaded).
      name = /\.json$/i.test(name) ? `${name.slice(0, -5)}.json` : `${name.replace(/\.[^.]*$/, "")}.json`;
    }
    return name;
  });
  if (inputs.length > 1 && new Set(names.map((n) => n.toLowerCase())).size !== names.length) {
    throw new Error("Two files would be stored under the same name (names are compared ignoring case and without the file extension). Each Figma mode file needs a distinct name.");
  }
  inputs.forEach((i, n) => entries.push({ name: `${SOURCE_DIR}/${names[n]}`, data: enc.encode(i.text) }));
  const manifest = buildManifestYaml(
    {
      projectName: "Playground",
      localeMode: options.locale_mode,
      surface: options.surface_scope,
      sector: options.empirical_sector,
    },
    {
      path: inputs.length > 1 ? SOURCE_DIR : `${SOURCE_DIR}/${names[0]}`,
      format: format === "figma-modes" ? "dtcg" : format,
    },
    result.categories,
  );
  entries.push({ name: MANIFEST_FILENAME, data: enc.encode(manifest) });
  return createZip(entries);
}
