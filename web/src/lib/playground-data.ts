import guardrailsIndex from "../../../guardrails.json";
import priors from "../../../locales/en-ja-token-priors.json";
import type { PlaygroundData } from "../../../core/playground/index";

/**
 * Data the client playground needs. The registry slice is empty on purpose: the playground pins no
 * benchmarks, so shipping the 150 KB registry would only grow the bundle.
 */
export const playgroundData = {
  registry: { schema_version: "1.0.0", benchmark_count: 0, benchmarks: [] },
  guardrailsIndex,
  priors,
} as unknown as PlaygroundData;
