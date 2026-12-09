// Post-build guard for the /try route: gzipped size budget, and no CLI-only deps in the client bundle.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUT = "out";
const BUDGET_GZIP_KB = Number(process.env.TRY_BUDGET_GZIP_KB ?? 90);
// Package signatures, not bare words: guardrail card text legitimately mentions "playwright".
const FORBIDDEN = [/Ajv2020|ajv\/dist|ajv-formats|\.addKeyword\(/, /playwright-core|chromium\.launch/];

const chunksOf = (htmlPath) =>
  new Set([...fs.readFileSync(htmlPath, "utf8").matchAll(/_next\/static\/chunks\/[^"'\\]+?\.js/g)].map((m) => m[0]));

const tryChunks = chunksOf(path.join(OUT, "try/index.html"));
const homeChunks = chunksOf(path.join(OUT, "index.html"));
// Route-specific chunks: what /try costs on top of what the gallery home already loads.
const own = [...tryChunks].filter((c) => !homeChunks.has(c));

let gz = 0;
const problems = [];
for (const chunk of own) {
  const buf = fs.readFileSync(path.join(OUT, chunk.slice(chunk.indexOf("_next"))));
  gz += zlib.gzipSync(buf).length;
  const text = buf.toString("utf8");
  for (const re of FORBIDDEN) if (re.test(text)) problems.push(`${chunk} mentions ${re}`);
}
const kb = gz / 1024;
console.log(`/try route chunks: ${own.length}, ${kb.toFixed(1)} KB gzipped (budget ${BUDGET_GZIP_KB} KB)`);
if (kb > BUDGET_GZIP_KB) problems.push(`over budget: ${kb.toFixed(1)} KB > ${BUDGET_GZIP_KB} KB`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
