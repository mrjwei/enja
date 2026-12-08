// Thin wrapper kept for `npm run export:starter`; the logic lives in core/layer (pure) and cli/layer.ts (I/O).
import { pathToFileURL } from "node:url";
import { runLayerCli } from "../cli/layer.js";

export * from "../core/layer/index.js";
export { exportStarter, loadAndValidateManifest, loadBrandTokenSet, resolveManifestBrand, DEFAULT_MANIFEST_PATH } from "../cli/layer.js";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exit(runLayerCli(process.argv.slice(2)));
}
