---
id: "zendesk-garden"
name: "Garden"
name_ja: "Garden（Zendesk デザインシステム）"
organization: "Zendesk"
organization_ja: "Zendesk（ゼンデスク）"
url: "https://garden.zendesk.com/"
status: "active"
last_verified: "2026-12-03"
provenance: "first-party-docs"
industry:
  - "enterprise-it"
sub_sector: "customer-support-saas"
ui_archetypes:
  - "data-intensive-console"
  - "complex-form-workflow"
layers_covered:
  - "visual-tokens"
  - "ux-patterns"
  - "content-guidelines"
  - "open-source-components"
scripts:
  - "latin"
a11y_bar: "wcag-aa"
summary_en: "Zendesk's open-source customer-support SaaS design system praised for clear brand-tone mapping, thoughtful UX writing guidelines, and accessible React primitives."
summary_ja: "カスタマーサポートSaaS大手のZendeskによるOSSデザインシステム。ブランドトーンと連動したUXライティング指針、アクセシブルなReactプリミティブが高く評価されています。"
keywords_ja:
  - "Zendesk Garden"
  - "カスタマーサポート"
  - "UXライティング"
  - "チケット管理UI"
  - "Reactプリミティブ"
---

## Why Benchmark This
Zendesk Garden is a classic, widely respected B2B SaaS design system built for customer support desks, ticketing queues, live chat workspaces, and self-service help centers. Its distinguishing strength is pairing crisp, accessible headless/React engineering primitives (`@zendeskgarden/react-*`) with remarkably clear UX writing and brand-tone guidance.

- **Support-Desk Workspace Ergonomics:** Handles dense multi-channel ticket queues, macro/reply composers, internal agent notes versus public replies, and customer-context sidebars gracefully.
- **Thoughtful Voice & Tone Mapping:** Content guidelines demonstrate how UI copy adapts smoothly across calm onboarding, urgent service outages, and friendly support nudges.
- **Accessibility-First React Primitives:** Separates headless accessibility behavior hooks (`react-containers`) from styled components, enforcing WCAG AA keyboard navigation and ARIA clarity.
- **Calm Scandinavian-Inspired Neutrals:** Pairs warm neutral surfaces and crisp emerald/kale accents so support agents reading tickets all day experience minimal visual fatigue.

## Watch-Outs & Boundaries
Garden's warm, conversational support-SaaS personality and distinct deep-kale (`#03363d`) brand tones do not fit every enterprise domain automatically.

- Do not import Zendesk's signature kale-green accents or warm support-chat idioms unchanged into austere institutional finance terminals (`jpmorgan-salt`) or clinical diagnostics.
- Its `styled-components`-backed React packages carry specific styling dependencies—extract its headless container architecture and support UX patterns when building on Tailwind CSS.
- Documentation covers `latin` English customer-support copy; Japanese support desks require careful keigo (`です・ます調` / polite honorific boundaries) distinguishing internal agent whispers from external customer replies.

## Standout Patterns & Components
- **Public vs. Internal Composer States:** Distinct visual background cues (e.g., warm amber tint for internal notes vs. clean white for public customer replies) preventing costly mis-sends.
- **Headless Container Hooks:** Composable accessibility primitives separating state and keyboard handling from visual rendering.
- **Scannable Ticket Queues & Tags:** Compact status badges (`Open`, `Pending`, `Solved`) and SLA timers readable at high speed.
- **Content Voice Matrix:** Actionable before/after copy examples covering empty states, destructive warnings, and error recovery.

## AI Agent Pairing Notes
Reference Garden alongside `twilio-paste` whenever an AI agent builds customer-support consoles, AI agent handoff inboxes, CRM ticketing queues, or help-center portals. Implement clean split-pane inboxes and internal/external reply composers using `shadcnblocks` and Radix primitives paired with a tailored `DESIGN.md` from `awesome-design-md`. For Japanese customer-support SaaS or AI helpdesks, apply `locales/en-ja-token-priors.json` (`tech` sector medians) and `playbooks/cjk-jp-localization.md`—preserving `body_lh >= 1.60` in ticket threads, zero negative tracking, and polite `です・ます調` macro templates.
