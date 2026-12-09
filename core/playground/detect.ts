export type TokenFormat = "dtcg" | "tailwind-v4" | "css-vars" | "design-md";

export const TOKEN_FORMATS: readonly TokenFormat[] = ["dtcg", "tailwind-v4", "css-vars", "design-md"];

const extOf = (filename: string | undefined): string => {
  const m = /\.([A-Za-z0-9]+)$/.exec(filename ?? "");
  return m ? m[1].toLowerCase() : "";
};

/**
 * Guess the token format of pasted or uploaded text. The filename extension wins where it is
 * unambiguous (`.md`, `.json`); otherwise the text decides. Returns undefined when nothing matches,
 * so the caller can ask the user to pick a format.
 */
export function detectTokenFormat(text: string, filename?: string): TokenFormat | undefined {
  const ext = extOf(filename);
  if (ext === "md" || ext === "markdown") return "design-md";
  if (ext === "json") return "dtcg";
  const body = text.replace(/^﻿/, "").trimStart();
  if (body.startsWith("---")) return "design-md";
  if (body.startsWith("{")) return "dtcg";
  if (/@theme\b/.test(body)) return "tailwind-v4";
  if (/(^|[\s{;])--[A-Za-z0-9_-]+\s*:/.test(body)) return "css-vars";
  return undefined;
}
