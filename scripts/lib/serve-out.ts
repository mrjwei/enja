import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const WEB_OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "web", "out");

const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".txt": "text/plain", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

/** Serve the static export (`web/out`) on a free local port. Returns the base URL and a close function. */
export async function serveWebOut(): Promise<{ base: string; close: () => void }> {
  const server = http.createServer((req, res) => {
    let p = "/";
    try {
      p = decodeURIComponent((req.url ?? "/").split("?")[0]);
    } catch {
      res.writeHead(400).end("bad request");
      return;
    }
    if (p.endsWith("/")) p += "index.html";
    const file = path.join(WEB_OUT, p);
    if (!file.startsWith(WEB_OUT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end("not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" }).end(fs.readFileSync(file));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  return { base: `http://127.0.0.1:${(server.address() as { port: number }).port}`, close: () => server.close() };
}
