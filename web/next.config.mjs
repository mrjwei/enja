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
    return config;
  },
};

export default nextConfig;
