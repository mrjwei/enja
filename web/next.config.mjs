import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  // `core/` lives outside `web/` and is written with NodeNext-style `.js` specifiers for `.ts` files.
  experimental: { externalDir: true },
  webpack(config) {
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      ".js": [".ts", ".tsx", ".js"],
    };
    // The client playground must never pull in the CLI-only validators or browsers.
    config.resolve.alias = {
      ...config.resolve.alias,
      ajv$: false,
      "ajv-formats$": false,
      playwright$: false,
    };
    // `core/` is outside `web/`, so its bare imports (js-yaml) must fall back to web/node_modules (CI only installs web deps).
    // Appended last so packages with their own nested copies (gray-matter -> js-yaml@3) keep resolving those first.
    config.resolve.modules = [...(config.resolve.modules ?? ["node_modules"]), path.join(here, "node_modules")];
    return config;
  },
};

export default nextConfig;
