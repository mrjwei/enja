import type { JaLocaleDict, Lang } from "./types";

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
    navCalibration: string;
    navPlaybooks: string;
    navResources: string;
    heroBadge: string;
    metricBenchmarks: string;
    metricActiveSub: string;
    metricCjkJa: string;
    metricCjkJaSub: string;
    metricSnapshots: string;
    metricSnapshotsSub: string;
    metricPlaybooks: string;
    metricPlaybooksSub: string;
    searchPlaceholder: string;
    quickActiveOnly: string;
    quickCjkJa: string;
    quickMeasuredCss: string;
    allOption: string;
    clearFilters: string;
    showingCount: (visible: number, total: number) => string;
    noResultsTitle: string;
    noResultsBody: string;
    inspectCard: string;
    visitDocs: string;
    badgeMeasuredCss: string;
    badgeJaFull: string;
    calibrationTitle: string;
    calibrationSubtitle: string;
    calibrationScopeBadge: string;
    calibrationCaveat: string;
    calibrationSectorLabel: string;
    tabTier1: string;
    tabClusters: string;
    tabTier2Pairs: string;
    specimenTitle: string;
    specimenEnLabel: string;
    specimenJaLabel: string;
    copyCssBtn: string;
    copied: string;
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
    siteTitle: "Design System Benchmarks",
    siteSubtitle:
      "Bilingual EN/JA knowledge base of 92 vetted design systems with empirical EN↔JA CSS token calibration for human designers and AI agents.",
    navRegistry: "Registry",
    navCalibration: "EN↔JA Calibration",
    navPlaybooks: "Playbooks",
    navResources: "Ecosystem",
    heroBadge: "Open-Source Reference Registry · 92 Benchmarks",
    metricBenchmarks: "Benchmarks",
    metricActiveSub: "72 active · 5 Figma · 4 restricted · 11 archived",
    metricCjkJa: "CJK-JA Systems",
    metricCjkJaSub: "Japanese & bilingual reference systems",
    metricSnapshots: "Matched CSS Pairs",
    metricSnapshotsSub: "0.881 Typo AUC · 0.904 Combined AUC",
    metricPlaybooks: "Domain Playbooks",
    metricPlaybooksSub: "+ 6 external AI/UI ecosystem directories",
    searchPlaceholder:
      "Search by system, organization, Japanese keyword (e.g. 行政, 金融, 医療), or sub-sector…",
    quickActiveOnly: "Active only",
    quickCjkJa: "CJK-JA",
    quickMeasuredCss: "Measured Web CSS",
    allOption: "All",
    clearFilters: "Reset Filters",
    showingCount: (visible, total) => `Showing ${visible} of ${total} benchmarks`,
    noResultsTitle: "No matching benchmarks",
    noResultsBody: "Try clearing one or more facet filters or switching search terms.",
    inspectCard: "Inspect Card",
    visitDocs: "Official Docs",
    badgeMeasuredCss: "Web CSS Measured",
    badgeJaFull: "Full JA Card",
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
    specimenEnLabel: "English (EN Baseline)",
    specimenJaLabel: "Japanese (:lang(ja) Calibrated)",
    copyCssBtn: "Copy Calibrated :lang(ja) CSS",
    copied: "Copied!",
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
    footerLicense: "Code & schema: MIT License · Editorial cards & playbooks: CC BY 4.0",
    footerDisclaimer:
      "All design system names, organization names, and trademarks belong to their respective owners. This repository provides structured indexing and original analytical commentary only—no third-party paid kits or verbatim documentation mirroring.",
  },
  ja: {
    siteTitle: "デザインシステム・ベンチマーク知識ベース",
    siteSubtitle:
      "日英バイリンガル対応・実証トークン補正付き — 人間のデザイナーとAIエージェントのための92件参照レジストリ",
    navRegistry: "レジストリ",
    navCalibration: "日英トークン補正",
    navPlaybooks: "プレイブック",
    navResources: "外部リソース",
    heroBadge: "オープンソース参照レジストリ · 全92件収録",
    metricBenchmarks: "収録ベンチマーク",
    metricActiveSub: "公開中72 · Figma5 · 制限4 · アーカイブ11",
    metricCjkJa: "日本語（CJK-JA）",
    metricCjkJaSub: "日本語・日英バイリンガル対応システム",
    metricSnapshots: "日英CSS比較ペア",
    metricSnapshotsSub: "タイポグラフィAUC 0.881 · 統合AUC 0.904",
    metricPlaybooks: "実践プレイブック",
    metricPlaybooksSub: "+ 6件の外部エコシステム連携ディレクトリ",
    searchPlaceholder: "システム名、組織、日本語キーワード、業種で横断検索…",
    quickActiveOnly: "公開中のみ",
    quickCjkJa: "日本語対応",
    quickMeasuredCss: "Web CSS実測あり",
    allOption: "すべて",
    clearFilters: "フィルターをリセット",
    showingCount: (visible, total) => `${total}件中 ${visible}件のベンチマークを表示`,
    noResultsTitle: "該当するベンチマークがありません",
    noResultsBody: "検索キーワードやフィルター条件を一部解除してお試しください。",
    inspectCard: "詳細カードを見る",
    visitDocs: "公式ドキュメント",
    badgeMeasuredCss: "Web CSS実測値あり",
    badgeJaFull: "日本語詳細カードあり",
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
    specimenEnLabel: "英語（EN ベースライン）",
    specimenJaLabel: "日本語（:lang(ja) 補正後）",
    copyCssBtn: "補正済み :lang(ja) CSSをコピー",
    copied: "コピーしました",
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
    footerLicense: "コード・スキーマ: MIT License · 分析カード・プレイブック: CC BY 4.0",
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
