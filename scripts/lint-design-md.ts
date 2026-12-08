import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { exportStarter } from "./export-design-md.js";

/** Export the Google-spec DESIGN.md for the fixture and run the pinned `@google/design.md lint`. */
const MANIFEST = path.join("tests", "fixtures", "brands", "export", "project-guardrails.yaml");
const BIN = path.join(process.cwd(), "node_modules", ".bin", "design.md");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "enja-lint-"));
try {
  const { files } = exportStarter({ manifestPath: MANIFEST, outDir: tmp, formats: ["design-md-google"] });
  const out = execFileSync(BIN, ["lint", files[0]], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
  const report = JSON.parse(out) as {
    findings: { severity: string; rule: string; path?: string; message: string }[];
    summary: { errors: number; warnings: number };
  };
  for (const f of report.findings.filter((x) => x.severity !== "info")) {
    console.error(`${f.severity} [${f.rule}]${f.path ? ` ${f.path}` : ""}: ${f.message}`);
  }
  if (report.summary.errors > 0) throw new Error(`design.md lint reported ${report.summary.errors} error(s)`);
  console.log(`lint:design-md OK (0 errors, ${report.summary.warnings} warnings)`);
} catch (err) {
  console.error("lint:design-md failed:", err instanceof Error ? err.message : String(err));
  process.exit(1);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
