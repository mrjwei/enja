import { explain, EXPLAINABLE_TOKENS, type ExplainData, type Lang } from "../core/explain/explain.js";
import { readAssetJson, REPO_BLOB_URL } from "./io/assets.js";
import { loadBuiltinPacks } from "./io/rules.js";

const HELP = `Usage: enja explain <token-path|rule-id> [--lang en|ja] [--json]

Prints the evidence behind a token or rule: EN/JA median, range and sample size, token class,
guardrail link and the rule pack that enforces it. Exits 2 for an unknown id.

Tokens: ${EXPLAINABLE_TOKENS.join(", ")}
Rules:  any id from a built-in pack (core, ja-forms, ja-microcopy, ...), e.g. ja-heading-leading-too-tight`;

/** `enja explain`: returns the process exit code. */
export function explainMain(argv: string[]): number {
  let id: string | undefined;
  let lang: Lang = "en";
  let json = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") {
      console.log(HELP);
      return 0;
    } else if (a === "--lang") {
      const v = argv[++i];
      if (v !== "en" && v !== "ja") {
        console.error(`--lang must be en or ja\n\n${HELP}`);
        return 2;
      }
      lang = v;
    } else if (a === "--json") json = true;
    else if (a.startsWith("-")) {
      console.error(`Unknown option ${a}\n\n${HELP}`);
      return 2;
    } else if (!id) id = a;
    else {
      console.error(`Unexpected argument ${a}`);
      return 2;
    }
  }
  if (!id) {
    console.error(`Missing <token-path|rule-id>\n\n${HELP}`);
    return 2;
  }
  const data: ExplainData = {
    priors: readAssetJson("locales", "en-ja-token-priors.json"),
    guardrails: readAssetJson<{ guardrails: ExplainData["guardrails"] }>("guardrails.json").guardrails,
    packs: loadBuiltinPacks(),
    blobBase: REPO_BLOB_URL,
  };
  const res = explain(id, data, lang);
  if (!res) {
    console.error(`Unknown token path or rule id "${id}". Explainable tokens: ${EXPLAINABLE_TOKENS.join(", ")}. Rule ids come from the built-in packs.`);
    return 2;
  }
  process.stdout.write(json ? JSON.stringify(res.json, null, 2) + "\n" : res.text);
  return 0;
}
