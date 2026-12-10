import type { FlatToken } from "./css-vars-common.js";

/** The token a Japanese heading's weight is read from, when the token set defines one. */
const HEADING_WEIGHT_PATH = "font.weight.heading";

/**
 * Japanese utility rules shared by the CSS emitters: kinsoku (禁則処理) wrapping, heading
 * tracking reset, scoped `palt`, and faux-italic suppression. Nothing here uses negative
 * letter-spacing under :lang(ja).
 *
 * Headings take their weight from `font.weight.heading` when the token set has it (the starter set
 * gives it a `ja` value of 700). A project without that token keeps its own heading weights: the
 * layer never sets a weight the project's tokens do not ask for.
 */
export function jaUtilityCss(flat: FlatToken[]): string {
  const weight = flat.find((t) => t.path === HEADING_WEIGHT_PATH);
  const headingWeight = weight ? `\n  font-weight: var(--${weight.name});` : "";
  return `:lang(ja) {
  line-break: strict;
  word-break: normal;
  overflow-wrap: break-word;
}

:lang(ja) :is(h1, h2, h3, h4) {
  letter-spacing: 0em;${headingWeight}
  font-feature-settings: "palt" 1;
}

:lang(ja) :is(em, i, cite) {
  font-style: normal;
  font-weight: 700;
}
`;
}
