export type RuleSeverity = "must" | "should" | "avoid";
export type RuleLocale = "en" | "ja" | "both";
export type CheckKind = "snapshot" | "axe" | "interaction" | "dom" | "text" | "manual";

export interface RuleSource {
  title: string;
  type: string;
  url?: string;
}

export interface PackRule {
  id: string;
  title: string;
  title_ja: string;
  severity: RuleSeverity;
  locales: RuleLocale[];
  surface_scope: "web-app" | "marketing" | "both";
  guardrail_id?: string;
  playbook?: { id: string; section: string };
  check: { kind: CheckKind; params?: Record<string, unknown> };
  sources: RuleSource[];
}

export interface RulePack {
  name?: string;
  rules: PackRule[];
}
