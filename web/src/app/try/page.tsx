import fs from "node:fs";
import path from "node:path";
import { getJaLocale } from "@/lib/data";
import type { JaLocaleTryLabels } from "@/lib/types";
import { TryClient, type EnumOption } from "./TryClient";

export const metadata = { title: "Try enja | ブラウザでenjaをためす" };

const EN_SURFACE: Record<string, string> = {
  "web-app": "Product and web app",
  marketing: "Marketing and public web",
  both: "App and web",
};
const EN_SECTOR: Record<string, string> = {
  creative: "Creative and production",
  culture: "Culture, arts and education",
  finance: "Finance and fintech",
  food: "Food and dining",
  health: "Health and healthcare",
  industry: "Industry, manufacturing and infrastructure",
  media: "Media and information",
  retail: "Retail and e-commerce",
  tech: "Technology and SaaS",
};

/** Enum values come from the manifest schema so the pickers cannot drift from it. */
function schemaEnum(prop: string): string[] {
  const root = fs.existsSync(path.join(process.cwd(), "schemas")) ? process.cwd() : path.resolve(process.cwd(), "..");
  const schema = JSON.parse(fs.readFileSync(path.join(root, "schemas/project-guardrails.schema.json"), "utf8"));
  return schema.properties[prop].enum as string[];
}

const options = (values: string[], en: Record<string, string>, ja: Record<string, string>): EnumOption[] =>
  values.map((value) => ({ value, en: en[value] ?? value, ja: ja[value] ?? value }));

export default function TryPage() {
  const locale = getJaLocale();
  const { token_class, evidence_source } = locale as unknown as JaLocaleTryLabels;
  return (
    <TryClient
      surfaces={options(schemaEnum("surface_scope"), EN_SURFACE, locale.guardrail_surface_scope)}
      sectors={options(schemaEnum("empirical_sector"), EN_SECTOR, locale.sectors)}
      labels={{ tokenClass: token_class, evidenceSource: evidence_source }}
    />
  );
}
