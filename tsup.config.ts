import { defineConfig } from "tsup";

export default defineConfig({
  entry: { index: "cli/index.ts" },
  format: ["esm"],
  platform: "node",
  target: "node20",
  outDir: "dist",
  clean: true,
  sourcemap: false,
  // Optional peers are resolved at run time with an install hint (cli/io/optional.ts); never bundle them.
  external: ["playwright", "@axe-core/playwright", "@textlint/kernel", "@textlint/textlint-plugin-text", /^textlint-rule-/],
});
