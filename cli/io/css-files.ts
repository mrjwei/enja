import fs from "node:fs";
import path from "node:path";

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "build", ".next", "out", "coverage", ".turbo"]);

/** Every `.css` file under `dir` (sorted, depth-limited, skipping build output and dot folders). */
export function* cssFiles(dir: string, depth = 0): Generator<string> {
  let entries: fs.Dirent[];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
  } catch {
    return;
  }
  for (const e of entries) {
    const f = path.join(dir, e.name);
    if (e.isFile() && e.name.endsWith(".css") && !e.name.endsWith(".min.css")) yield f;
    else if (e.isDirectory() && depth < 6 && !SKIP_DIRS.has(e.name) && !e.name.startsWith(".")) yield* cssFiles(f, depth + 1);
  }
}
