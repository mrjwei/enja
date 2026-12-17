import sample from "./sample-tokens.json";

/**
 * A Latin-first DTCG token set for the "Load sample" button and the `?sample` link: tight display
 * type, negative heading tracking and a Latin-only font stack, so the Japanese layer has real work
 * to show. The importer test fixtures (with their deliberately broken aliases) stay under tests/.
 */
export const SAMPLE_TOKENS_TEXT = JSON.stringify(sample, null, 2);
