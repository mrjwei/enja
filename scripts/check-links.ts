import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";
import type { GuardrailsIndex } from "./build-index.js";
import { parseMasterWorkbook } from "./import-master.js";

const ROOT = process.cwd();

export interface UrlTarget {
  kind: "benchmark" | "external-resource" | "guardrail-source";
  id: string;
  name: string;
  url: string;
  declared_status?: string;
  referenced_by?: string[];
}

export interface LinkCheckResult extends UrlTarget {
  classification: "ok" | "redirect" | "restricted" | "broken" | "error";
  http_status: number | null;
  method_used: "HEAD" | "GET" | "none";
  final_url: string;
  redirected: boolean;
  error?: string;
  checked_at: string;
}

function compareAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function printHelp() {
  console.log(`Usage: tsx scripts/check-links.ts [options]

Options:
  --from-xlsx       Read benchmark URLs from ./sources/*.xlsx instead of benchmarks/*/BENCHMARK.md
  --guardrails-only Only check deduplicated guardrail source URLs from guardrails.json
  --concurrency N   Maximum concurrent requests (default: 8)
  --host-delay N    Minimum delay in ms between requests to the same host (default: 500)
  --timeout N       Per-request timeout in ms (default: 12000)
  --out <path>      Write JSON report to <path>
  --help            Show this help message`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Serialize requests per hostname with a minimum gap so shared documentation hosts are not spammed. */
export class HostLimiter {
  private readonly minDelayMs: number;
  private readonly hostQueues = new Map<string, Promise<void>>();
  private readonly lastFinishedAt = new Map<string, number>();

  constructor(minDelayMs: number) {
    this.minDelayMs = Math.max(0, minDelayMs);
  }

  private extractHost(url: string): string {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return "__invalid_url__";
    }
  }

  schedule<T>(url: string, task: () => Promise<T>): Promise<T> {
    const host = this.extractHost(url);
    const prev = this.hostQueues.get(host) ?? Promise.resolve();

    const run = prev.then(async () => {
      if (this.minDelayMs > 0) {
        const last = this.lastFinishedAt.get(host);
        if (last !== undefined) {
          const waitMs = this.minDelayMs - (Date.now() - last);
          if (waitMs > 0) {
            await sleep(waitMs);
          }
        }
      }
      try {
        return await task();
      } finally {
        this.lastFinishedAt.set(host, Date.now());
      }
    });

    this.hostQueues.set(
      host,
      run.then(
        () => undefined,
        () => undefined
      )
    );
    return run;
  }
}

async function fetchWithTimeout(
  url: string,
  method: "HEAD" | "GET",
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "user-agent":
          "design-system-benchmarks-link-checker/1.0 (+https://github.com/design-system-benchmarks)",
        accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function checkSingleTarget(
  target: UrlTarget,
  timeoutMs: number
): Promise<LinkCheckResult> {
  const checkedAt = new Date().toISOString();
  let methodUsed: "HEAD" | "GET" = "HEAD";
  let res: Response | null = null;
  let lastError: string | undefined;

  try {
    res = await fetchWithTimeout(target.url, "HEAD", timeoutMs);
    if (res.status === 403 || res.status === 405 || res.status === 501 || res.status === 400) {
      methodUsed = "GET";
      res = await fetchWithTimeout(target.url, "GET", timeoutMs);
    }
  } catch (err) {
    lastError = err instanceof Error ? err.message : String(err);
    try {
      methodUsed = "GET";
      res = await fetchWithTimeout(target.url, "GET", timeoutMs);
      lastError = undefined;
    } catch (err2) {
      lastError = err2 instanceof Error ? err2.message : String(err2);
      res = null;
    }
  }

  if (!res) {
    return {
      ...target,
      classification: "error",
      http_status: null,
      method_used: methodUsed,
      final_url: target.url,
      redirected: false,
      error: lastError ?? "Unknown network error",
      checked_at: checkedAt,
    };
  }

  const finalUrl = res.url || target.url;
  const redirected = finalUrl !== target.url;
  let classification: LinkCheckResult["classification"];
  if (res.status >= 200 && res.status < 300) {
    classification = redirected ? "redirect" : "ok";
  } else if (res.status === 401 || res.status === 403 || res.status === 429) {
    classification = "restricted";
  } else {
    classification = "broken";
  }

  try {
    await res.body?.cancel();
  } catch {
    // ignore stream cancel errors
  }

  return {
    ...target,
    classification,
    http_status: res.status,
    method_used: methodUsed,
    final_url: finalUrl,
    redirected,
    checked_at: checkedAt,
  };
}

async function runPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx]);
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => next());
  await Promise.all(workers);
  return results;
}

/** Collect and deduplicate HTTP(S) source URLs across guardrails.json. */
export function collectGuardrailSourceTargets(guardrailsPath: string): UrlTarget[] {
  if (!fs.existsSync(guardrailsPath)) {
    return [];
  }

  const index = JSON.parse(fs.readFileSync(guardrailsPath, "utf8")) as GuardrailsIndex;
  const deduped = new Map<string, { url: string; title: string; guardrailIds: string[] }>();

  for (const g of index.guardrails ?? []) {
    for (const src of g.sources ?? []) {
      const url = typeof src.url === "string" ? src.url.trim() : "";
      if (!url || (!url.startsWith("http://") && !url.startsWith("https://"))) {
        continue;
      }
      const existing = deduped.get(url);
      if (existing) {
        if (!existing.guardrailIds.includes(g.id)) {
          existing.guardrailIds.push(g.id);
        }
      } else {
        deduped.set(url, {
          url,
          title: src.title,
          guardrailIds: [g.id],
        });
      }
    }
  }

  return [...deduped.values()]
    .sort((a, b) => compareAscii(a.url, b.url))
    .map((entry) => {
      const sortedIds = [...entry.guardrailIds].sort(compareAscii);
      return {
        kind: "guardrail-source" as const,
        id: sortedIds.length > 1 ? `${sortedIds[0]}+${sortedIds.length - 1}` : sortedIds[0],
        name: entry.title,
        url: entry.url,
        referenced_by: sortedIds,
      };
    });
}

async function collectTargets(fromXlsx: boolean, guardrailsOnly = false): Promise<UrlTarget[]> {
  const targets: UrlTarget[] = [];

  if (!guardrailsOnly) {
    if (fromXlsx) {
      const parsed = await parseMasterWorkbook();
      for (const b of parsed.benchmarks) {
        targets.push({
          kind: "benchmark",
          id: b.id,
          name: b.name,
          url: b.url,
          declared_status: b.status,
        });
      }
    } else {
      const benchmarksDir = path.join(ROOT, "benchmarks");
      if (fs.existsSync(benchmarksDir)) {
        const dirs = fs
          .readdirSync(benchmarksDir, { withFileTypes: true })
          .filter((d) => d.isDirectory())
          .map((d) => d.name)
          .sort(compareAscii);
        for (const dirName of dirs) {
          const cardPath = path.join(benchmarksDir, dirName, "BENCHMARK.md");
          if (!fs.existsSync(cardPath)) continue;
          const fm = matter(fs.readFileSync(cardPath, "utf8")).data as Record<string, unknown>;
          targets.push({
            kind: "benchmark",
            id: String(fm.id ?? dirName),
            name: String(fm.name ?? dirName),
            url: String(fm.url ?? ""),
            declared_status: String(fm.status ?? ""),
          });
        }
      }
    }

    const extPath = path.join(ROOT, "data", "external-resources.json");
    if (fs.existsSync(extPath)) {
      const ext = JSON.parse(fs.readFileSync(extPath, "utf8")) as Array<{
        id: string;
        name: string;
        url: string;
      }>;
      for (const r of ext) {
        targets.push({
          kind: "external-resource",
          id: r.id,
          name: r.name,
          url: r.url,
        });
      }
    }
  }

  const seenUrls = new Set(targets.map((t) => t.url.trim()));
  const guardrailTargets = collectGuardrailSourceTargets(path.join(ROOT, "guardrails.json"));
  for (const gt of guardrailTargets) {
    if (!seenUrls.has(gt.url)) {
      seenUrls.add(gt.url);
      targets.push(gt);
    }
  }

  return targets;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  const fromXlsx = args.includes("--from-xlsx");
  const guardrailsOnly = args.includes("--guardrails-only");
  const concIdx = args.indexOf("--concurrency");
  const concurrency = concIdx !== -1 && args[concIdx + 1] ? Number(args[concIdx + 1]) : 8;
  const hostDelayIdx = args.indexOf("--host-delay");
  const hostDelayMs =
    hostDelayIdx !== -1 && args[hostDelayIdx + 1] ? Number(args[hostDelayIdx + 1]) : 500;
  const timeoutIdx = args.indexOf("--timeout");
  const timeoutMs = timeoutIdx !== -1 && args[timeoutIdx + 1] ? Number(args[timeoutIdx + 1]) : 12000;
  const outIdx = args.indexOf("--out");
  const outPath = outIdx !== -1 && args[outIdx + 1] ? path.resolve(ROOT, args[outIdx + 1]) : null;

  const targets = await collectTargets(fromXlsx, guardrailsOnly);
  if (targets.length === 0) {
    console.log("No benchmark, external resource, or guardrail source URLs found to check.");
    return;
  }

  const hostLimiter = new HostLimiter(hostDelayMs);
  console.log(
    `Checking ${targets.length} deduplicated URLs (concurrency=${concurrency}, host-delay=${hostDelayMs}ms, timeout=${timeoutMs}ms)...`
  );
  const results = await runPool(targets, concurrency, (t) =>
    hostLimiter.schedule(t.url, () => checkSingleTarget(t, timeoutMs))
  );

  const counts: Record<string, number> = {};
  for (const r of results) {
    counts[r.classification] = (counts[r.classification] ?? 0) + 1;
  }
  console.log("Summary:", counts);

  for (const r of results) {
    if (r.classification === "broken" || r.classification === "error" || r.classification === "restricted") {
      console.log(
        `  [${r.classification.toUpperCase()}] ${r.kind}:${r.id} (${r.http_status ?? r.error}) -> ${r.url}`
      );
    }
  }

  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(results, null, 2) + "\n", "utf8");
    console.log(`Wrote report to ${path.relative(ROOT, outPath)}`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("check-links failed:", err);
    process.exit(1);
  });
}
