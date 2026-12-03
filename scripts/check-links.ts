import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";
import { parseMasterWorkbook } from "./import-master.js";

const ROOT = process.cwd();

export interface UrlTarget {
  kind: "benchmark" | "external-resource";
  id: string;
  name: string;
  url: string;
  declared_status?: string;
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

function printHelp() {
  console.log(`Usage: tsx scripts/check-links.ts [options]

Options:
  --from-xlsx       Read benchmark URLs from ./sources/*.xlsx instead of benchmarks/*/BENCHMARK.md
  --concurrency N   Maximum concurrent requests (default: 8)
  --timeout N       Per-request timeout in ms (default: 12000)
  --out <path>      Write JSON report to <path>
  --help            Show this help message`);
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

async function collectTargets(fromXlsx: boolean): Promise<UrlTarget[]> {
  const targets: UrlTarget[] = [];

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
        .sort();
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

  return targets;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  const fromXlsx = args.includes("--from-xlsx");
  const concIdx = args.indexOf("--concurrency");
  const concurrency = concIdx !== -1 && args[concIdx + 1] ? Number(args[concIdx + 1]) : 8;
  const timeoutIdx = args.indexOf("--timeout");
  const timeoutMs = timeoutIdx !== -1 && args[timeoutIdx + 1] ? Number(args[timeoutIdx + 1]) : 12000;
  const outIdx = args.indexOf("--out");
  const outPath = outIdx !== -1 && args[outIdx + 1] ? path.resolve(ROOT, args[outIdx + 1]) : null;

  const targets = await collectTargets(fromXlsx);
  if (targets.length === 0) {
    console.log("No benchmark or external resource URLs found to check.");
    return;
  }

  console.log(`Checking ${targets.length} URLs (concurrency=${concurrency}, timeout=${timeoutMs}ms)...`);
  const results = await runPool(targets, concurrency, (t) => checkSingleTarget(t, timeoutMs));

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
