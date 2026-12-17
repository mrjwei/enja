import type { AiReadiness, JaLocaleDict, Lang } from "./types";

export const AI_READINESS_BADGE_KEYS: Array<{
  key: Exclude<keyof AiReadiness, "ai_docs_url">;
  shortLabel: string;
}> = [
  { key: "has_mcp", shortLabel: "MCP" },
  { key: "has_agent_skill", shortLabel: "Skills" },
  { key: "has_llms_txt", shortLabel: "llms.txt" },
  { key: "has_dtcg_tokens", shortLabel: "DTCG" },
  { key: "has_design_md", shortLabel: "DESIGN.md" },
];

export function getAiReadinessBadges(aiReadiness?: AiReadiness): Array<{
  key: Exclude<keyof AiReadiness, "ai_docs_url">;
  shortLabel: string;
}> {
  if (!aiReadiness) return [];
  return AI_READINESS_BADGE_KEYS.filter(({ key }) => Boolean(aiReadiness[key]));
}

export const EN_ENUM_LABELS: Record<
  keyof Omit<JaLocaleDict, "ui">,
  Record<string, string>
> = {
  status: {
    active: "Active",
    archived: "Archived",
    restricted: "Restricted",
    "figma-only": "Figma Only",
  },
  provenance: {
    "first-party-docs": "First-Party Docs",
    "figma-community": "Figma Community",
    "extracted-visual-spec": "Extracted Visual Spec (DESIGN.md)",
    "brand-only": "Brand Guidelines Only",
    "zeroheight-portal": "Zeroheight Portal",
    "component-blocks": "Component Blocks",
    "meta-directory": "Meta-Directory / Index",
  },
  industry: {
    "commerce-retail": "Commerce & Retail",
    "cross-industry": "Cross-Industry Starter",
    "devtools-ai": "DevTools & AI Workspaces",
    education: "Education & EdTech",
    "enterprise-it": "Enterprise IT & SaaS",
    "fintech-banking": "Fintech & Banking",
    "healthcare-welfare": "Healthcare & Welfare",
    "industrial-hardware": "Industrial & Hardware",
    insurance: "Insurance",
    "media-publishing": "Media & Publishing",
    "mobility-automotive": "Mobility & Automotive",
    "public-sector": "Public Sector & Civic",
    "travel-hospitality": "Travel & Hospitality",
  },
  ui_archetypes: {
    "ai-native-workspace": "AI-Native Workspace",
    "complex-form-workflow": "Complex Form & Workflow",
    "consumer-mobile-first": "Consumer Mobile-First",
    "data-intensive-console": "Data-Intensive Console",
    "editorial-content": "Editorial & Content",
    "marketing-brand-system": "Marketing & Brand System",
    "omnichannel-physical": "Omnichannel & Physical",
  },
  layers_covered: {
    "brand-philosophy": "Brand Philosophy",
    "content-guidelines": "Content & Microcopy",
    "figma-kit": "Figma UI Kit",
    "open-source-components": "OSS Components",
    "ux-patterns": "UX Patterns & Flows",
    "visual-tokens": "Visual Tokens",
  },
  scripts: {
    "cjk-ja": "Japanese (CJK-JA)",
    "cjk-zh": "Chinese (CJK-ZH)",
    latin: "Latin",
    "multilingual-rtl": "Multilingual / RTL",
  },
  a11y_bar: {
    "wcag-aa": "WCAG AA",
    "wcag-aaa": "WCAG AAA",
    "section-508": "Section 508",
    unspecified: "Unspecified",
  },
  sectors: {
    tech: "Technology & SaaS",
    finance: "Finance & Fintech",
    health: "Healthcare",
    retail: "Retail & Commerce",
    media: "Media & Publishing",
    industry: "Industry & Infrastructure",
    food: "Food & Beverage",
    culture: "Culture & Civic",
    creative: "Creative & Studio",
  },
  cluster_roles: {
    "convergent-functional": "Convergent Functional (Cluster 1)",
    "en-dominant-trap": "EN-Dominant Trap (Cluster 8)",
    "jp-native": "JP-Native Adapted (Clusters 2/5/6)",
    "en-dominant-display": "EN-Dominant Display (Cluster 0)",
    "editorial-serif": "Editorial Serif (Cluster 3)",
    "pill-consumer": "Pill Consumer UI (Cluster 4)",
    "monochrome-minimal": "Monochrome Minimal (Cluster 7)",
  },
  ai_readiness: {
    has_mcp: "Official MCP Server",
    has_agent_skill: "Official Agent Skill",
    has_llms_txt: "Published llms.txt",
    has_dtcg_tokens: "W3C DTCG Tokens",
    has_design_md: "Official DESIGN.md",
    ai_docs_url: "Official AI / Agent Docs",
  },
  guardrail_category: {
    "hierarchy-and-layout": "Hierarchy & Layout",
    "typography-and-cjk": "Typography & CJK",
    "color-and-contrast": "Color & Contrast",
    "forms-and-validation": "Forms & Validation",
    "accessibility-and-aria": "Accessibility & ARIA",
    "usability-and-feedback": "Usability & Feedback",
  },
  guardrail_severity: {
    must: "Must",
    should: "Should",
    avoid: "Avoid",
  },
  guardrail_surface_scope: {
    "web-app": "Web App / Console",
    marketing: "Marketing / Public Web",
    both: "Web App & Marketing",
  },
  guardrail_check_type: {
    "automated-css": "Automated CSS",
    "a11y-audit": "Accessibility Audit",
    "visual-review": "Visual Review",
    "interaction-review": "Interaction Review",
  },
  guardrail_automation_tool: {
    stylelint: "Stylelint",
    "axe-core": "axe-core",
    eslint: "ESLint",
    playwright: "Playwright",
    grep: "Pattern Search (grep)",
    manual: "Manual Review",
  },
  guardrail_source_type: {
    "normative-standard": "Normative Standard",
    "community-spec": "Community Spec",
    "w3c-note-or-guide": "W3C Note / Guide",
    "government-guideline": "Government Guideline",
    "empirical-priors": "Empirical Priors",
    "hci-literature": "HCI Literature",
  },
};

export function getEnumLabel(
  group: keyof Omit<JaLocaleDict, "ui">,
  slug: string,
  lang: Lang,
  jaLocale: JaLocaleDict
): string {
  if (lang === "ja") {
    return jaLocale[group]?.[slug] ?? EN_ENUM_LABELS[group]?.[slug] ?? slug;
  }
  return EN_ENUM_LABELS[group]?.[slug] ?? slug;
}

export const UI_COPY: Record<
  Lang,
  {
    siteTitle: string;
    siteSubtitle: string;
    navRegistry: string;
    navGuardrails: string;
    navCalibration: string;
    navPlaybooks: string;
    navResources: string;
    navTry: string;
    tryCtaTitle: string;
    tryCtaBody: string;
    tryCtaButton: string;
    heroBadge: string;
    metricBenchmarks: string;
    metricActiveSub: (
      active: number,
      figma: number,
      restricted: number,
      archived: number
    ) => string;
    metricCjkJa: string;
    metricCjkJaSub: string;
    metricSnapshots: string;
    metricSnapshotsSub: string;
    metricGuardrails: string;
    metricGuardrailsSub: (cjkCount: number) => string;
    metricPlaybooks: string;
    metricPlaybooksSub: string;
    searchPlaceholder: string;
    quickActiveOnly: string;
    quickCjkJa: string;
    quickMeasuredCss: string;
    quickAiReady: string;
    allOption: string;
    clearFilters: string;
    showingCount: (visible: number, total: number) => string;
    noResultsTitle: string;
    noResultsBody: string;
    inspectCard: string;
    visitDocs: string;
    badgeMeasuredCss: string;
    badgeJaFull: string;
    aiReadinessLabel: string;
    aiDocsLink: string;
    calibrationTitle: string;
    calibrationSubtitle: string;
    calibrationScopeBadge: string;
    calibrationCaveat: string;
    calibrationSectorLabel: string;
    tabTier1: string;
    tabClusters: string;
    tabTier2Pairs: string;
    specimenTitle: string;
    specimenModeBeforeAfter: string;
    specimenModeEnJa: string;
    specimenBeforeLabel: string;
    specimenAfterLabel: string;
    specimenBeforeWarning: string;
    specimenAfterNote: string;
    specimenEnLabel: string;
    specimenJaLabel: string;
    copyCssBtn: string;
    copied: string;
    guardrailsBadge: string;
    guardrailsTitle: string;
    guardrailsSubtitle: string;
    guardrailsSearchPlaceholder: string;
    guardrailsQuickCjkOnly: string;
    guardrailsQuickMustOnly: string;
    guardrailsFilterCategory: string;
    guardrailsFilterSeverity: string;
    guardrailsFilterSurface: string;
    guardrailsFilterTool: string;
    guardrailsShowingCount: (visible: number, total: number) => string;
    guardrailsEmptyTitle: string;
    guardrailsEmptyBody: string;
    guardrailsCliLabel: string;
    guardrailsCopyCli: string;
    guardrailsCopyRule: string;
    guardrailsExpandRule: string;
    guardrailsCollapseRule: string;
    guardrailsCjkBadge: string;
    guardrailsAutomationLabel: string;
    guardrailsCheckTypeLabel: string;
    guardrailsSourcesLabel: string;
    guardrailsEnSummaryLabel: string;
    guardrailsJaSummaryLabel: string;
    playbooksTitle: string;
    playbooksSubtitle: string;
    copyPromptEn: string;
    copyPromptJa: string;
    previewPrompts: string;
    readPlaybook: string;
    resourcesTitle: string;
    resourcesSubtitle: string;
    bestUseLabel: string;
    licenseNotesLabel: string;
    openResource: string;
    backToGallery: string;
    lastVerified: string;
    subSectorLabel: string;
    provenanceLabel: string;
    a11yLabel: string;
    keywordsJaLabel: string;
    externalRefsLabel: string;
    measuredPanelTitle: string;
    measuredScopeWarning: string;
    viewEnCard: string;
    viewJaCard: string;
    footerLicense: string;
    footerDisclaimer: string;
  }
> = {
  en: {
    siteTitle: "enja",
    siteSubtitle:
      "Make your design system read right in Japanese, and keep it one system in both languages: a calibrated :lang(ja) token layer and an EN/JA page check, backed by 92 design system benchmarks and 26 clean-room guardrails.",
    navRegistry: "Registry",
    navGuardrails: "Guardrails",
    navCalibration: "EN↔JA Calibration",
    navPlaybooks: "Playbooks",
    navResources: "Ecosystem",
    navTry: "Try it",
    tryCtaTitle: "Try your own tokens in the browser",
    tryCtaBody:
      "Paste or upload DTCG JSON, Tailwind v4 @theme, CSS variables, or DESIGN.md to preview the calibrated :lang(ja) layer and download ready-to-use files. Nothing leaves your browser.",
    tryCtaButton: "Open /try playground",
    heroBadge: "Open source · :lang(ja) layer · EN/JA check · 92 benchmarks · 26 guardrails",
    metricBenchmarks: "Benchmarks",
    metricActiveSub: (active, figma, restricted, archived) =>
      `${active} active · ${figma} Figma · ${restricted} restricted · ${archived} archived`,
    metricCjkJa: "CJK-JA Systems",
    metricCjkJaSub: "Japanese & bilingual reference systems",
    metricSnapshots: "Matched CSS Pairs",
    metricSnapshotsSub: "0.881 Typo AUC · 0.904 Combined AUC",
    metricGuardrails: "Clean-Room Guardrails",
    metricGuardrailsSub: (cjkCount) =>
      `${cjkCount} :lang(ja) overrides · 6 categories →`,
    metricPlaybooks: "Domain Playbooks",
    metricPlaybooksSub: "+ 6 external AI/UI ecosystem directories",
    searchPlaceholder:
      "Search by system, organization, Japanese keyword (e.g. 行政, 金融, 医療), AI readiness, or sub-sector…",
    quickActiveOnly: "Active only",
    quickCjkJa: "CJK-JA",
    quickMeasuredCss: "Measured Web CSS",
    quickAiReady: "AI-Ready",
    allOption: "All",
    clearFilters: "Reset Filters",
    showingCount: (visible, total) => `Showing ${visible} of ${total} benchmarks`,
    noResultsTitle: "No matching benchmarks",
    noResultsBody: "Try clearing one or more facet filters or switching search terms.",
    inspectCard: "Inspect Card",
    visitDocs: "Official Docs",
    badgeMeasuredCss: "Web CSS Measured",
    badgeJaFull: "Full JA Card",
    aiReadinessLabel: "AI & Agent Readiness",
    aiDocsLink: "AI / Agent Docs",
    calibrationTitle: "EN↔JA Empirical Token Calibration",
    calibrationSubtitle:
      "Verified typography, radius, and chroma adjustments when adapting Western design systems to Japanese UI (379 matched EN/JP pairs).",
    calibrationScopeBadge: "scope: public-web-css",
    calibrationCaveat:
      "Note: Empirical measurements reflect public marketing/web CSS snapshots (public-web-css). Never conflate hero display scales with authenticated B2B console UX patterns.",
    calibrationSectorLabel: "Empirical Sector",
    tabTier1: "Tier-1 Invariant Shifts (9)",
    tabClusters: "Visual Clusters (0–8)",
    tabTier2Pairs: "Tier-2 Tendencies & Brand Pairs",
    specimenTitle: "Live Sector Typographic Calibration Specimen",
    specimenModeBeforeAfter: "Before vs. After :lang(ja)",
    specimenModeEnJa: "EN Baseline vs. :lang(ja)",
    specimenBeforeLabel: "Before (Unadapted Latin CSS)",
    specimenAfterLabel: "After (Calibrated :lang(ja))",
    specimenBeforeWarning: "Negative -0.02em tracking + tight leading crowd kanji",
    specimenAfterNote: "Zero negative tracking · strict kinsoku · scoped palt",
    specimenEnLabel: "English (EN Baseline)",
    specimenJaLabel: "Japanese (:lang(ja) Calibrated)",
    copyCssBtn: "Copy Calibrated :lang(ja) CSS",
    copied: "Copied!",
    guardrailsBadge: "Clean-Room Executable Harness · WCAG 2.2 · JLREQ · DTCG 2025.10",
    guardrailsTitle: "Executable EN↔JA Guardrails",
    guardrailsSubtitle:
      "Original, imperative UI and localization rules grounded in open standards (WCAG 2.2, ISO 9241-110, WAI-ARIA APG, W3C JLREQ, Digital Agency PDL 1.0) and empirical EN↔JA priors.",
    guardrailsSearchPlaceholder:
      "Search guardrails by rule, ID, WCAG SC (e.g. 2.5.8), Stylelint/axe rule, or Japanese keyword…",
    guardrailsQuickCjkOnly: "CJK Override Only",
    guardrailsQuickMustOnly: "Must Only",
    guardrailsFilterCategory: "Category",
    guardrailsFilterSeverity: "Severity",
    guardrailsFilterSurface: "Surface Scope",
    guardrailsFilterTool: "Automation Tool",
    guardrailsShowingCount: (visible, total) =>
      `Showing ${visible} of ${total} guardrails`,
    guardrailsEmptyTitle: "No matching guardrails",
    guardrailsEmptyBody:
      "Try clearing one or more guardrail filters or broadening your search.",
    guardrailsCliLabel: "Equivalent CLI Query",
    guardrailsCopyCli: "Copy CLI",
    guardrailsCopyRule: "Copy Rule Markdown",
    guardrailsExpandRule: "View Full Rule & Checks",
    guardrailsCollapseRule: "Hide Full Rule",
    guardrailsCjkBadge: "CJK Override",
    guardrailsAutomationLabel: "Automation",
    guardrailsCheckTypeLabel: "Verification",
    guardrailsSourcesLabel: "Authoritative Sources",
    guardrailsEnSummaryLabel: "EN",
    guardrailsJaSummaryLabel: "JA",
    playbooksTitle: "Domain Playbooks & AI Kickoff Prompts",
    playbooksSubtitle:
      "Synthesized architecture baselines separating UX skeletons from visual skins, paired with ready-to-copy EN/JA prompts.",
    copyPromptEn: "Copy EN Prompt",
    copyPromptJa: "Copy JA Prompt",
    previewPrompts: "Preview EN / JA Prompts",
    readPlaybook: "Read Full Playbook",
    resourcesTitle: "External Ecosystem Directories",
    resourcesSubtitle:
      "Complementary visual token specs (DESIGN.md) and production component block catalogs.",
    bestUseLabel: "Best Use in AI Workflow",
    licenseNotesLabel: "License & Provenance Notes",
    openResource: "Open Resource",
    backToGallery: "Back to Gallery",
    lastVerified: "Last Verified",
    subSectorLabel: "Sub-Sector",
    provenanceLabel: "Provenance",
    a11yLabel: "Accessibility Bar",
    keywordsJaLabel: "Japanese Retrieval Keywords",
    externalRefsLabel: "External References",
    measuredPanelTitle: "Measured Public Web CSS Snapshot",
    measuredScopeWarning:
      "Measured from public marketing/documentation web CSS (scope: public-web-css). Evaluate separately from authenticated product-app UX.",
    viewEnCard: "English Canonical Card",
    viewJaCard: "Full Japanese Card",
    footerLicense:
      "Code, schemas, templates & web/: MIT License · Editorial cards, guardrails, priors & playbooks: CC BY 4.0",
    footerDisclaimer:
      "All design system names, organization names, and trademarks belong to their respective owners. This repository provides structured indexing and original analytical commentary only—no third-party paid kits or verbatim documentation mirroring.",
  },
  ja: {
    siteTitle: "enja",
    siteSubtitle:
      "デザインシステムを日本語でも読みやすくし、日英でひとつのシステムのまま保ちます。:lang(ja) のトークンレイヤーと日英ページチェックを、92件のデザインシステムと26件のガードレールが裏付けます。",
    navRegistry: "レジストリ",
    navGuardrails: "ガードレール",
    navCalibration: "日英トークン補正",
    navPlaybooks: "プレイブック",
    navResources: "外部リソース",
    navTry: "ためす",
    tryCtaTitle: "お手元のトークンをブラウザで試す",
    tryCtaBody:
      "DTCG JSON・Tailwind v4 @theme・CSS変数・DESIGN.md を貼り付けまたはアップロードして、:lang(ja) レイヤーの見本と書き出しファイルを確認できます。データはブラウザ外に送信されません。",
    tryCtaButton: "/try を開く",
    heroBadge: "オープンソース · :lang(ja) レイヤー · 日英チェック · 92ベンチマーク · 26ガードレール",
    metricBenchmarks: "収録ベンチマーク",
    metricActiveSub: (active, figma, restricted, archived) =>
      `公開中${active} · Figma${figma} · 制限${restricted} · アーカイブ${archived}`,
    metricCjkJa: "日本語（CJK-JA）",
    metricCjkJaSub: "日本語・日英バイリンガル対応システム",
    metricSnapshots: "日英CSS比較ペア",
    metricSnapshotsSub: "タイポグラフィAUC 0.881 · 統合AUC 0.904",
    metricGuardrails: "ガードレール",
    metricGuardrailsSub: (cjkCount) =>
      `:lang(ja)上書き ${cjkCount}件 · 6カテゴリを見る →`,
    metricPlaybooks: "実践プレイブック",
    metricPlaybooksSub: "+ 6件の外部エコシステム連携ディレクトリ",
    searchPlaceholder: "システム名、組織、AI対応、日本語キーワード、業種で横断検索…",
    quickActiveOnly: "公開中のみ",
    quickCjkJa: "日本語対応",
    quickMeasuredCss: "Web CSS実測あり",
    quickAiReady: "AI対応（MCP/Skill等）",
    allOption: "すべて",
    clearFilters: "フィルターをリセット",
    showingCount: (visible, total) => `${total}件中 ${visible}件のベンチマークを表示`,
    noResultsTitle: "該当するベンチマークがありません",
    noResultsBody: "検索キーワードやフィルター条件を一部解除してお試しください。",
    inspectCard: "詳細カードを見る",
    visitDocs: "公式ドキュメント",
    badgeMeasuredCss: "Web CSS実測値あり",
    badgeJaFull: "日本語詳細カードあり",
    aiReadinessLabel: "AI・エージェント対応状況",
    aiDocsLink: "AI・エージェント向け公式Docs",
    calibrationTitle: "EN↔JA トークン補正リファレンス（実測データ準拠）",
    calibrationSubtitle:
      "欧米デザインシステムを日本語UIへ適応させる際の、実証済みタイポグラフィ・角丸・ウェイト補正値（公開Web CSS 379組比較に基づく）",
    calibrationScopeBadge: "対象: public-web-css",
    calibrationCaveat:
      "注記：実測値は公開Web CSSスナップショット（public-web-css）であり、認証後の業務コンソールUXパターンとは分離して参照してください。",
    calibrationSectorLabel: "業種セクター選択",
    tabTier1: "Tier-1 不変シフト（9項目）",
    tabClusters: "ビジュアルクラスタ（0–8）",
    tabTier2Pairs: "Tier-2 コーパス傾向 & ブランド比較",
    specimenTitle: "セクター別 ライブ書体・行間プレビュー",
    specimenModeBeforeAfter: ":lang(ja) 適用前後（Before / After）",
    specimenModeEnJa: "EN基準 vs. :lang(ja) 補正後",
    specimenBeforeLabel: "Before（欧文CSS未補正のまま）",
    specimenAfterLabel: "After（:lang(ja) 実測補正後）",
    specimenBeforeWarning: "負の字間 -0.02em と狭い行間により漢字が密集",
    specimenAfterNote: "負の字間を排除 · line-break: strict · palt限定適用",
    specimenEnLabel: "英語（EN ベースライン）",
    specimenJaLabel: "日本語（:lang(ja) 補正後）",
    copyCssBtn: "補正済み :lang(ja) CSSをコピー",
    copied: "コピーしました",
    guardrailsBadge: "クリーンルーム設計ハーネス · WCAG 2.2 · JLREQ · DTCG 2025.10",
    guardrailsTitle: "実行可能 EN↔JA ガードレール",
    guardrailsSubtitle:
      "公開規格（WCAG 2.2、ISO 9241-110、WAI-ARIA APG、W3C JLREQ、デジタル庁PDL 1.0）およびEN↔JA実証データに基づくオリジナルの必須・推奨UIルール集。",
    guardrailsSearchPlaceholder:
      "ルール名、ID、WCAG SC（例: 2.5.8）、Stylelint/axeルール、日本語キーワードで検索…",
    guardrailsQuickCjkOnly: "CJK上書きルールのみ",
    guardrailsQuickMustOnly: "必須（Must）のみ",
    guardrailsFilterCategory: "カテゴリ",
    guardrailsFilterSeverity: "重要度",
    guardrailsFilterSurface: "適用サーフェス",
    guardrailsFilterTool: "自動化ツール",
    guardrailsShowingCount: (visible, total) =>
      `${total}件中 ${visible}件のガードレールを表示`,
    guardrailsEmptyTitle: "該当するガードレールがありません",
    guardrailsEmptyBody:
      "検索キーワードやフィルター条件を一部解除してお試しください。",
    guardrailsCliLabel: "対応CLIクエリ",
    guardrailsCopyCli: "CLIをコピー",
    guardrailsCopyRule: "ルールMarkdownをコピー",
    guardrailsExpandRule: "詳細ルール・検証手順を表示",
    guardrailsCollapseRule: "詳細を閉じる",
    guardrailsCjkBadge: "CJK上書きあり",
    guardrailsAutomationLabel: "自動検証ツール",
    guardrailsCheckTypeLabel: "検証区分",
    guardrailsSourcesLabel: "参照規格・出典",
    guardrailsEnSummaryLabel: "EN",
    guardrailsJaSummaryLabel: "JA",
    playbooksTitle: "ドメイン別ベースライン & AIプロンプト",
    playbooksSubtitle:
      "UX骨格とビジュアルスキンを分離したドメイン実践ガイド。英語・日本語のAIプロンプトをそのままコピーできます。",
    copyPromptEn: "ENプロンプトをコピー",
    copyPromptJa: "JAプロンプトをコピー",
    previewPrompts: "EN / JA プロンプトを表示",
    readPlaybook: "プレイブック全文を読む",
    resourcesTitle: "外部リソース・エコシステム連携",
    resourcesSubtitle:
      "ビジュアルトークン仕様（DESIGN.md）および実装コンポーネントブロック集との連携ディレクトリ。",
    bestUseLabel: "AIワークフローでの活用法",
    licenseNotesLabel: "ライセンス・利用上の注意",
    openResource: "リソースを開く",
    backToGallery: "ギャラリーへ戻る",
    lastVerified: "最終確認日",
    subSectorLabel: "サブセクター",
    provenanceLabel: "出典区分",
    a11yLabel: "アクセシビリティ基準",
    keywordsJaLabel: "日本語検索キーワード",
    externalRefsLabel: "外部リンク",
    measuredPanelTitle: "公開Web CSS実測スナップショット",
    measuredScopeWarning:
      "本数値は公開マーケティング／ドキュメントWeb CSSの実測値（scope: public-web-css）です。業務アプリ内部の画面密度とは区別して参照してください。",
    viewEnCard: "英語正本カード",
    viewJaCard: "日本語詳細カード",
    footerLicense:
      "コード・スキーマ・テンプレート・web/: MIT License · 分析カード・ガードレール・プレイブック: CC BY 4.0",
    footerDisclaimer:
      "掲載されている各デザインシステム名・組織名・商標はそれぞれの権利者に帰属します。本知識ベースは参照インデックスおよび構造化分析のみを提供し、第三者の有償コンポーネントやドキュメント全文のミラーリングは行いません。",
  },
};

export function fmtNum(val: number | null | undefined, digits = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return Number(val).toFixed(digits);
}

export function fmtPct(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  return `${(val * 100).toFixed(digits)}%`;
}

export function fmtEm(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return "—";
  const rounded = Number(val.toFixed(3));
  return `${rounded > 0 ? "+" : ""}${rounded}em`;
}
