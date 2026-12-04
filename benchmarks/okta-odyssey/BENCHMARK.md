---
id: "okta-odyssey"
name: "Odyssey"
name_ja: "Odyssey（Okta デザインシステム）"
organization: "Okta"
organization_ja: "Okta（オクタ）"
url: "https://github.com/okta/odyssey"
status: "active"
last_verified: "2026-12-04"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
  - "devtools-ai"
sub_sector: "identity-security"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Okta's identity and access-management design system delivering WCAG AA React components and UX patterns for authentication, RBAC permissions, audit logs, and security policies."
summary_ja: "ID管理・セキュリティ基盤Oktaの公式デザインシステム。認証画面、権限管理（RBAC）、監査ログ、セキュリティポリシー設定向けの高信頼UIとWCAG AA準拠を提供。"
keywords_ja:
  - "Okta Odyssey"
  - "認証・認可UI"
  - "RBAC権限管理"
  - "セキュリティSaaS"
  - "監査ログ"
---

## Why Benchmark This
Odyssey is a specialized enterprise benchmark for identity, authentication, and security-administration interfaces—workflows where small UX ambiguities lead directly to accidental lockouts or misconfigured access controls. Built by Okta, it pairs crisp WCAG AA open-source React components with calm, unambiguous security configuration patterns.

- **IAM & Security Workflow Precision:** Excels at multi-factor enrollment flows, role-based access control (RBAC) assignment tables, API token management, and policy rule builders.
- **Destructive-Action & Lockout Safety:** Clear confirmation dialogs, status badges, and explicit warning callouts reduce administrator mistakes during high-risk identity changes.
- **High-Trust Enterprise Clarity:** Restrained slate surfaces, distinct primary cobalt actions, and clean typographic hierarchy keep sprawling security logs scannable.
- **Accessible Engineering Foundation:** Open-source `@okta/odyssey-react-mui` system built with keyboard operability and WCAG AA contrast compliance.

## Watch-Outs & Boundaries
As verified on `2026-12-04`, the legacy versioned Zeroheight URL (`odyssey.okta.design/latest/about-odyssey/welcome-to-odyssey-EVBhesLh`) was retired, and the canonical `active` public entrypoint is the [`okta/odyssey`](https://github.com/okta/odyssey) GitHub monorepo housing packages and Storybook sources. Odyssey is purpose-built for B2B identity administration, SSO sign-in screens, and security policy consoles rather than expressive consumer apps or marketing pages.

- Do not transplant its restrained corporate IAM aesthetics or dense permission matrices into consumer entertainment, lifestyle e-commerce, or casual social apps.
- Its MUI-backed React wrapper architecture may introduce heavy theme boilerplate if your target stack is lightweight Tailwind CSS + Radix primitives.
- Hosted documentation uses Zeroheight-style versioned URL slugs that can shift over releases; verify canonical landing paths periodically during audits.

## Standout Patterns & Components
- **Authentication & MFA Setup Cards:** Clean, step-indexed enrollment panels supporting passkeys, TOTP QR setup, and recovery codes without visual clutter.
- **Audit Log & Policy Tables:** Filterable administrative tables pairing timestamps, actor badges, IP metadata, and expandable JSON event details.
- **Scoped Role & Permission Pickers:** Structured multi-select drawers and status tags clarifying inherited versus direct user permissions.
- **Unambiguous Security Banners:** Distinct severity tiers separating routine directory sync status from urgent certificate-expiry or breach alerts.

## AI Agent Pairing Notes
Reference Odyssey whenever an AI agent designs SSO login flows, enterprise admin consoles, API-key portals, RBAC permission matrices, or AI agent tool-approval gates. Replicate its crisp security-first form hierarchy and confirmation safety using `shadcnblocks` and Radix primitives paired with a clean enterprise `DESIGN.md` from `awesome-design-md`. When localizing IAM or security consoles for Japanese IT administrators, apply `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md` so security warnings use unambiguous `です・ます調` copy, `body_lh >= 1.60`, and zero negative tracking.
