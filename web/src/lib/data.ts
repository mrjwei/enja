import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type {
  BenchmarkDetail,
  GuardrailCardData,
  GuardrailsIndexData,
  JaLocaleDict,
  PlaybookData,
  RegistryData,
  TokenPriorsData,
} from "./types";

function resolveRepoRoot(): string {
  const fromCwd = path.resolve(process.cwd(), "..");
  if (fs.existsSync(path.join(fromCwd, "registry.json"))) {
    return fromCwd;
  }
  if (fs.existsSync(path.join(process.cwd(), "registry.json"))) {
    return process.cwd();
  }
  throw new Error("Could not locate repository root containing registry.json");
}

const REPO_ROOT = resolveRepoRoot();

const PLAYBOOK_ORDER = [
  "cjk-jp-localization",
  "data-intensive-saas",
  "fintech-banking",
  "healthcare-welfare",
  "public-sector-civic",
];

function readJson<T>(relPath: string): T {
  const fullPath = path.join(REPO_ROOT, relPath);
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}

export function getRegistry(): RegistryData {
  return readJson<RegistryData>("registry.json");
}

export function getGuardrailsIndex(): GuardrailsIndexData {
  return readJson<GuardrailsIndexData>("guardrails.json");
}

export function getGuardrailCards(): GuardrailCardData[] {
  const index = getGuardrailsIndex();
  return index.guardrails.map((entry) => {
    const raw = fs.readFileSync(path.join(REPO_ROOT, entry.path), "utf8");
    const parsed = matter(raw);
    return {
      ...entry,
      body: parsed.content.trim(),
    };
  });
}

export function getJaLocale(): JaLocaleDict {
  return readJson<JaLocaleDict>("locales/ja.json");
}

export function getTokenPriors(): TokenPriorsData {
  return readJson<TokenPriorsData>("locales/en-ja-token-priors.json");
}

export function getPlaybooks(): PlaybookData[] {
  const playbooksDir = path.join(REPO_ROOT, "playbooks");
  const files = fs
    .readdirSync(playbooksDir)
    .filter((f) => f.endsWith(".md"))
    .sort((a, b) => {
      const idA = a.replace(/\.md$/, "");
      const idB = b.replace(/\.md$/, "");
      const idxA = PLAYBOOK_ORDER.indexOf(idA);
      const idxB = PLAYBOOK_ORDER.indexOf(idB);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return idA.localeCompare(idB);
    });

  return files.map((fileName) => {
    const raw = fs.readFileSync(path.join(playbooksDir, fileName), "utf8");
    const parsed = matter(raw);
    const data = parsed.data as Omit<PlaybookData, "body">;
    return {
      ...data,
      body: parsed.content.trim(),
    };
  });
}

export function getPlaybookById(id: string): PlaybookData | null {
  const playbooks = getPlaybooks();
  return playbooks.find((p) => p.id === id) ?? null;
}

export function getBenchmarkDetail(id: string): BenchmarkDetail | null {
  const registry = getRegistry();
  const entry = registry.benchmarks.find((b) => b.id === id);
  if (!entry) return null;

  const enPath = path.join(REPO_ROOT, "benchmarks", id, "BENCHMARK.md");
  const parsedEn = matter(fs.readFileSync(enPath, "utf8"));

  let bodyJa: string | null = null;
  if (entry.has_ja_full) {
    const jaPath = path.join(REPO_ROOT, "benchmarks", id, "BENCHMARK.ja.md");
    if (fs.existsSync(jaPath)) {
      const parsedJa = matter(fs.readFileSync(jaPath, "utf8"));
      bodyJa = parsedJa.content.trim();
    }
  }

  return {
    entry,
    bodyEn: parsedEn.content.trim(),
    bodyJa,
  };
}
