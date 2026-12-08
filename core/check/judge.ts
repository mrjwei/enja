/**
 * Advisory LLM-judge for `visual-review` rules (hierarchy, single primary action, nested cards).
 * Judgments live in their own report section, never in `findings`, so they cannot change the
 * summary counts or the exit code. Any failure (no key, network, bad reply) becomes an
 * `unavailable` entry instead of an error.
 */
import type { PackRule } from "../rules/load.js";

export type JudgeLocale = "en" | "ja";

/** Rule ids the judge covers; each maps to a guardrail card with check_type visual-review. */
export const JUDGED_GUARDRAILS = ["hierarchy-via-multi-signal-contrast", "single-primary-action-per-region", "avoid-nested-card-clutter"] as const;

export interface JudgeImage {
  locale: JudgeLocale;
  /** PNG or JPEG data URI; `dsb check` sends a top-of-page JPEG capped at JUDGE_MAX_HEIGHT. */
  dataUri: string;
}

export interface JudgeRequest {
  rule: Pick<PackRule, "id" | "title" | "guardrail_id">;
  /** Plain-text guardrail summary used as the rubric. */
  rubric: string;
  images: JudgeImage[];
}

/** Sends one request to a model and returns its raw text reply. Injected so tests need no network. */
export type JudgeClient = (req: JudgeRequest) => Promise<string>;

export interface Judgment {
  ruleId: string;
  guardrailId: string;
  advisory: true;
  verdict: "pass" | "concern" | "unavailable";
  rationale: string;
  locales: JudgeLocale[];
}

export function buildPrompt(req: JudgeRequest): string {
  return [
    "You review UI screenshots against one design guardrail. Judge only what is visible.",
    `Guardrail: ${req.rule.title}`,
    `Rubric: ${req.rubric}`,
    `Screenshots in order: ${req.images.map((i) => i.locale).join(", ")}.`,
    'Reply with JSON only: {"verdict":"pass"|"concern","rationale":"<one or two sentences>"}.',
  ].join("\n");
}

export function parseJudgeReply(text: string): { verdict: "pass" | "concern"; rationale: string } | undefined {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return undefined;
  try {
    const o = JSON.parse(m[0]) as { verdict?: unknown; rationale?: unknown };
    if ((o.verdict === "pass" || o.verdict === "concern") && typeof o.rationale === "string") return { verdict: o.verdict, rationale: o.rationale };
  } catch {
    /* fall through */
  }
  return undefined;
}

/** Manual rules whose guardrail is one of the judged visual-review guardrails. */
export function judgeableRules(rules: PackRule[]): PackRule[] {
  const seen = new Set<string>();
  return rules.filter((r) => {
    if (r.check.kind !== "manual" || !r.guardrail_id || !(JUDGED_GUARDRAILS as readonly string[]).includes(r.guardrail_id) || seen.has(r.guardrail_id)) return false;
    seen.add(r.guardrail_id);
    return true;
  });
}

export async function runJudge(opts: {
  rules: PackRule[];
  rubrics: Record<string, string>;
  screenshots: Partial<Record<JudgeLocale, string>>;
  client: JudgeClient;
}): Promise<Judgment[]> {
  const images = (Object.entries(opts.screenshots) as Array<[JudgeLocale, string]>).filter(([, d]) => d).map(([locale, dataUri]) => ({ locale, dataUri }));
  const out: Judgment[] = [];
  for (const rule of judgeableRules(opts.rules)) {
    const base = { ruleId: rule.id, guardrailId: rule.guardrail_id!, advisory: true as const, locales: images.map((i) => i.locale) };
    if (!images.length) {
      out.push({ ...base, verdict: "unavailable", rationale: "No page screenshots were captured for the judge." });
      continue;
    }
    try {
      const parsed = parseJudgeReply(await opts.client({ rule, rubric: opts.rubrics[rule.guardrail_id!] ?? rule.title, images }));
      out.push(parsed ? { ...base, ...parsed } : { ...base, verdict: "unavailable", rationale: "Judge reply was not valid JSON." });
    } catch (e) {
      out.push({ ...base, verdict: "unavailable", rationale: `Judge call failed: ${e instanceof Error ? e.message : String(e)}` });
    }
  }
  return out;
}

/** Tallest judge screenshot in CSS px. Taller full-page shots get downscaled by the API until they are unreadable, or rejected. */
export const JUDGE_MAX_HEIGHT = 2400;
/** Messages API per-image size limit. */
export const JUDGE_MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function splitDataUri(uri: string): { mediaType: string; data: string } {
  const m = uri.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,(.*)$/s);
  if (!m) throw new Error("screenshot is not a base64 image data URI");
  return { mediaType: m[1], data: m[2] };
}

/** Default client: Anthropic Messages API with vision. Needs ANTHROPIC_API_KEY; model via DSB_JUDGE_MODEL, timeout via DSB_JUDGE_TIMEOUT_MS. */
export function anthropicClient(env: NodeJS.ProcessEnv = process.env): JudgeClient {
  return async (req) => {
    const key = env.ANTHROPIC_API_KEY;
    if (!key) throw new Error("ANTHROPIC_API_KEY is not set");
    const images = req.images.map((i) => {
      const { mediaType, data } = splitDataUri(i.dataUri);
      if (Math.floor((data.length * 3) / 4) > JUDGE_MAX_IMAGE_BYTES) throw new Error(`${i.locale} screenshot is over the 5 MB image limit`);
      return { type: "image", source: { type: "base64", media_type: mediaType, data } };
    });
    const timeoutMs = Number(env.DSB_JUDGE_TIMEOUT_MS) || 60_000;
    const content = [
      ...images,
      { type: "text", text: buildPrompt(req) },
    ];
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: env.DSB_JUDGE_MODEL ?? "claude-sonnet-5-5", max_tokens: 400, messages: [{ role: "user", content }] }),
      signal: AbortSignal.timeout(timeoutMs),
    }).catch((e: unknown) => {
      if (e instanceof Error && e.name === "TimeoutError") throw new Error(`no reply within ${timeoutMs} ms`);
      throw e;
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text().catch(() => "")).slice(0, 300)}`);
    const body = (await res.json()) as { content?: Array<{ type: string; text?: string }> };
    return body.content?.find((c) => c.type === "text")?.text ?? "";
  };
}
