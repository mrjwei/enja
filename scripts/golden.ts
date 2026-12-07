import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { exportStarter, EMIT_FORMATS } from "./export-design-md.js";

/** Goldens live at tests/golden/<fixture>/<format>/<filename>. */
export function goldenDir(rootDir: string, fixture: string, format: string): string {
  return path.join(rootDir, "tests", "golden", fixture, format);
}

/** True when the process was started with `--update` (rewrite goldens instead of comparing). */
export function updateRequested(argv: string[] = process.argv.slice(2)): boolean {
  return argv.includes("--update");
}

/**
 * Run one emitter against a fixture manifest and compare every emitted file with its golden.
 * With update=true (or a missing golden dir), rewrite the goldens instead.
 */
export function checkGolden(options: {
  rootDir: string;
  fixture: string;
  manifestPath: string;
  format: string;
  tmpDir: string;
  update?: boolean;
}): string[] {
  const { rootDir, fixture, manifestPath, format, tmpDir } = options;
  const outDir = path.join(tmpDir, fixture, format);
  const result = exportStarter({ manifestPath, outDir, rootDir, formats: [format] });
  const dir = goldenDir(rootDir, fixture, format);
  if (options.update) fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const names = result.files.map((f) => path.basename(f));
  for (const file of result.files) {
    const name = path.basename(file);
    const actual = fs.readFileSync(file, "utf8");
    const goldenPath = path.join(dir, name);
    if (options.update) {
      fs.writeFileSync(goldenPath, actual, "utf8");
      continue;
    }
    assert.ok(
      fs.existsSync(goldenPath),
      `missing golden ${path.relative(rootDir, goldenPath)}; run \`npm run test:schema -- --update\``
    );
    assert.equal(
      actual,
      fs.readFileSync(goldenPath, "utf8"),
      `golden mismatch: ${path.relative(rootDir, goldenPath)}; run \`npm run test:schema -- --update\` if intended`
    );
  }
  return names;
}

export { EMIT_FORMATS };
