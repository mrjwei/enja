import path from "node:path";
import { createRequire } from "node:module";

const isModuleNotFound = (e: unknown) =>
  (e as NodeJS.ErrnoException)?.code === "ERR_MODULE_NOT_FOUND" ||
  (e as NodeJS.ErrnoException)?.code === "MODULE_NOT_FOUND" ||
  /Cannot find (module|package)/.test(String((e as Error)?.message));

/**
 * Import an optional peer dependency. Tries enja's own location first (a local devDependency install,
 * or this repo), then the current project (cwd), so a peer the user installed is still found when enja
 * runs from the npx cache or a global install. Throws the original not-found error when neither has it.
 */
export async function importPeer<T = any>(pkg: string, fromDir: string = process.cwd()): Promise<T> {
  try {
    return (await import(/* @vite-ignore */ pkg)) as T;
  } catch (e) {
    if (!isModuleNotFound(e)) throw e;
    const requireFromProject = createRequire(path.join(fromDir, "noop.js"));
    let resolved: string;
    try {
      resolved = requireFromProject.resolve(pkg);
    } catch {
      throw e;
    }
    // require(), not import(file URL): a CJS entry imported by path loses the named exports the
    // package's own ESM wrapper provides (playwright's `chromium`).
    return requireFromProject(resolved) as T;
  }
}

/** Import an optional peer dependency, or fail with the exact install command. */
export async function importOptional<T = any>(pkg: string, feature: string): Promise<T> {
  try {
    return await importPeer<T>(pkg);
  } catch (e) {
    if (isModuleNotFound(e)) {
      throw new Error(`${feature} needs "${pkg}", which is an optional dependency. Install it with: npm i -D ${pkg}` + (pkg === "playwright" ? " && npx playwright install chromium" : ""));
    }
    throw e;
  }
}
