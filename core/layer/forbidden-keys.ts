/** Throw if a tracked artifact carries excluded noise keys (mood / trans / points / m_*). AGENTS.md section 2. */
export function assertNoForbiddenKeys(obj: unknown, trail = "$"): void {
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => assertNoForbiddenKeys(item, `${trail}[${idx}]`));
    return;
  }
  if (obj && typeof obj === "object") {
    for (const [key, val] of Object.entries(obj)) {
      if (
        key === "mood" ||
        key === "trans" ||
        key === "translations" ||
        key === "points" ||
        key.startsWith("m_")
      ) {
        throw new Error(`Forbidden key "${key}" detected at ${trail}.${key}`);
      }
      assertNoForbiddenKeys(val, `${trail}.${key}`);
    }
  }
}
