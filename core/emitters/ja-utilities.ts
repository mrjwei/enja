/**
 * Japanese utility rules shared by the CSS emitters: kinsoku (禁則処理) wrapping, heading
 * tracking reset, scoped `palt`, and faux-italic suppression. Nothing here uses negative
 * letter-spacing under :lang(ja).
 */
export const JA_UTILITY_CSS = `:lang(ja) {
  line-break: strict;
  word-break: normal;
  overflow-wrap: break-word;
}

:lang(ja) :is(h1, h2, h3, h4) {
  letter-spacing: 0em;
  font-weight: 700;
  font-feature-settings: "palt" 1;
}

:lang(ja) :is(em, i, cite) {
  font-style: normal;
  font-weight: 700;
}
`;
