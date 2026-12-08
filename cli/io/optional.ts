/** Import an optional peer dependency, or fail with the exact install command. */
export async function importOptional<T = any>(pkg: string, feature: string): Promise<T> {
  try {
    return (await import(/* @vite-ignore */ pkg)) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException)?.code === "ERR_MODULE_NOT_FOUND" || /Cannot find (module|package)/.test(String((e as Error)?.message))) {
      throw new Error(`${feature} needs "${pkg}", which is an optional dependency. Install it with: npm i -D ${pkg}` + (pkg === "playwright" ? " && npx playwright install chromium" : ""));
    }
    throw e;
  }
}
