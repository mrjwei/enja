import fs from "node:fs";
import path from "node:path";
import { importCssVars } from "../../core/importers/css-vars.js";
import { importDesignMd } from "../../core/importers/design-md.js";
import { importDtcg, importFigmaModes } from "../../core/importers/dtcg.js";
import { importTailwindV4 } from "../../core/importers/tailwind-v4.js";
import type { TokenSet } from "../../core/model/token-set.js";

const read = (file: string) => fs.readFileSync(file, "utf8");

export const importCssVarsFile = (file: string): TokenSet => importCssVars(read(file));
export const importDesignMdFile = (file: string): TokenSet => importDesignMd(read(file));
export const importTailwindV4File = (file: string): TokenSet => importTailwindV4(read(file));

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
        doc: JSON.parse(read(path.join(p, n))),
      })),
    );
  }
  return importDtcg(JSON.parse(read(p)));
}
