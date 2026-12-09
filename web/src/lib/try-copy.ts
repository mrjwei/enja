import type { Lang } from "./types";

/** UI strings for /try. Components read them through `useLanguage()`, never inline. */
export interface TryCopy {
  title: string;
  intro: string;
  privacy: string;
  pasteLabel: string;
  pastePlaceholder: string;
  uploadLabel: string;
  uploadHint: string;
  filesLoaded: (n: number) => string;
  clearFiles: string;
  loadSample: string;
  pasteIgnored: string;
  formatLabel: string;
  formatAuto: string;
  detectedAs: (format: string) => string;
  surfaceLabel: string;
  sectorLabel: string;
  run: string;
  resultHeading: string;
  download: string;
  downloadHint: string;
  filesEmitted: (n: number, overrides: number) => string;
  warningsHeading: string;
  noWarnings: string;
  errorHeading: string;
  noInput: string;
  formats: Record<string, string>;
  warningCodes: Record<string, string>;
}

export const TRY_COPY: Record<Lang, TryCopy> = {
  en: {
    title: "Try enja in the browser",
    intro: "Paste or upload your design tokens and get the EN and JA token layers back.",
    privacy: "Everything runs in this page. Your tokens never leave the browser.",
    pasteLabel: "Paste tokens",
    pastePlaceholder: "DTCG JSON, Tailwind v4 @theme, CSS variables or DESIGN.md",
    uploadLabel: "Upload files",
    uploadHint: "Several DTCG JSON files are read as one Figma per-mode export (one file per mode).",
    filesLoaded: (n) => `${n} file${n === 1 ? "" : "s"} loaded`,
    clearFiles: "Clear files",
    loadSample: "Load sample tokens and generate",
    pasteIgnored: "Uploaded files are used; the pasted text is ignored until you clear them.",
    formatLabel: "Format",
    formatAuto: "Auto-detect",
    detectedAs: (f) => `Detected: ${f}`,
    surfaceLabel: "Surface",
    sectorLabel: "Sector",
    run: "Generate layer",
    resultHeading: "Result",
    download: "Download layer (.zip)",
    downloadHint: "Same files as enja layer, plus your source tokens and a project-guardrails.yaml, so you can carry on with the CLI. Built in your browser.",
    filesEmitted: (n, o) => `${n} files generated, ${o} JA override${o === 1 ? "" : "s"}.`,
    warningsHeading: "Import warnings",
    noWarnings: "No import warnings.",
    errorHeading: "Could not read the tokens",
    noInput: "Paste tokens or upload a file first.",
    formats: {
      dtcg: "DTCG JSON",
      "tailwind-v4": "Tailwind v4 @theme",
      "css-vars": "CSS variables",
      "design-md": "DESIGN.md",
    },
    warningCodes: {
      "unresolved-alias": "Unresolved alias",
      "alias-cycle": "Alias cycle",
      "missing-type": "Missing type",
      "invalid-value": "Invalid value",
      "unsupported-value": "Unsupported value",
      "mode-mismatch": "Mode mismatch",
      "low-contrast": "Low contrast",
      "neutral-palette-fallback": "Neutral palette fallback",
      "missing-ja-font": "No Japanese font",
    },
  },
  ja: {
    title: "ブラウザでenjaをためす",
    intro: "デザイントークンを貼り付けるかアップロードすると、EN用とJA用のトークン層が返ります。",
    privacy: "処理はすべてこのページ内で完結します。トークンがブラウザの外へ出ることはありません。",
    pasteLabel: "トークンを貼り付け",
    pastePlaceholder: "DTCG JSON、Tailwind v4 の @theme、CSS変数、DESIGN.md",
    uploadLabel: "ファイルをアップロード",
    uploadHint: "DTCG JSONを複数選ぶと、Figmaのモード別書き出し（モードごとに1ファイル）として読みます。",
    filesLoaded: (n) => `${n}件のファイルを読み込み済み`,
    clearFiles: "ファイルを外す",
    loadSample: "サンプルのトークンを読み込んで生成",
    pasteIgnored: "アップロードしたファイルを使います。貼り付けたテキストは、ファイルを外すまで使われません。",
    formatLabel: "形式",
    formatAuto: "自動判定",
    detectedAs: (f) => `判定結果: ${f}`,
    surfaceLabel: "対象サーフェス",
    sectorLabel: "業種",
    run: "レイヤーを生成",
    resultHeading: "結果",
    download: "レイヤーをダウンロード（.zip）",
    downloadHint: "enja layer と同じファイルに、入力したトークンと project-guardrails.yaml を加えており、続きはCLIで進められます。ブラウザ内で作成します。",
    filesEmitted: (n, o) => `${n}ファイルを生成、JA上書きは${o}件です。`,
    warningsHeading: "取り込み時の警告",
    noWarnings: "取り込み時の警告はありません。",
    errorHeading: "トークンを読み取れませんでした",
    noInput: "先にトークンを貼り付けるか、ファイルを選んでください。",
    formats: {
      dtcg: "DTCG JSON",
      "tailwind-v4": "Tailwind v4 @theme",
      "css-vars": "CSS変数",
      "design-md": "DESIGN.md",
    },
    warningCodes: {
      "unresolved-alias": "未解決のエイリアス",
      "alias-cycle": "エイリアスの循環",
      "missing-type": "型の指定なし",
      "invalid-value": "不正な値",
      "unsupported-value": "未対応の値",
      "mode-mismatch": "モードの不一致",
      "low-contrast": "コントラスト不足",
      "neutral-palette-fallback": "中立パレットへの切り替え",
      "missing-ja-font": "日本語フォントなし",
    },
  },
};

export interface OverridesCopy {
  heading: string;
  intro: string;
  none: string;
  colPath: string;
  colChange: string;
  colClass: string;
  colEvidence: string;
  colReason: string;
  colGuardrail: string;
  guardrailFallback: string;
  evidenceN: string;
  noReason: string;
  caption: string;
}

export const OVERRIDES_COPY: Record<Lang, OverridesCopy> = {
  en: {
    heading: "Japanese overrides",
    intro: "Every token the JA layer changes, with the evidence behind it.",
    none: "The JA layer changes no tokens for these settings.",
    colPath: "Token",
    colChange: "Base → JA",
    colClass: "Class",
    colEvidence: "Evidence",
    colReason: "Why",
    colGuardrail: "Guardrail",
    guardrailFallback: "All guardrails",
    evidenceN: "n",
    noReason: "Set by the Japanese fallback for this token.",
    caption: "JA token overrides",
  },
  ja: {
    heading: "日本語用の上書き",
    intro: "JA層が変更するトークンを、根拠とあわせて一覧にしています。",
    none: "この設定では、JA層が変更するトークンはありません。",
    colPath: "トークン",
    colChange: "基準 → JA",
    colClass: "分類",
    colEvidence: "根拠",
    colReason: "理由",
    colGuardrail: "ガードレール",
    guardrailFallback: "ガードレール一覧",
    evidenceN: "n",
    noReason: "このトークンは日本語用の代替設定で決まります。",
    caption: "JAトークンの上書き一覧",
  },
};
