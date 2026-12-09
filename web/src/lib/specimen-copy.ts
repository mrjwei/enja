import type { Lang } from "./types";

/** Sample content for the specimen. Each column is written in its own language, so it is not UI chrome. */
export interface SpecimenContent {
  heading: string;
  lead: string;
  body: string;
  formTitle: string;
  fields: { name: string; furigana: string | null; postal: string; phone: string };
  tableTitle: string;
  tableHead: [string, string, string];
  tableRows: Array<[string, string, string]>;
  primary: string;
  secondary: string;
}

export const SPECIMEN: Record<"en" | "ja", SpecimenContent> = {
  en: {
    heading: "Quarterly account review",
    lead: "A short summary of how your workspace is doing this quarter.",
    body: "Open the report to compare usage across teams. Numbers refresh every night, and you can export them whenever you need a copy for a meeting.",
    formTitle: "Contact details",
    fields: { name: "Full name", furigana: null, postal: "Postal code", phone: "Phone number" },
    tableTitle: "Usage by team",
    tableHead: ["Team", "Seats", "Spend (USD)"],
    tableRows: [
      ["Design", "24", "1,280.00"],
      ["Support", "112", "6,944.50"],
      ["Finance", "9", "512.00"],
    ],
    primary: "Save changes",
    secondary: "Cancel",
  },
  ja: {
    heading: "四半期のご利用状況",
    lead: "今期のワークスペースの利用状況を、かんたんにまとめました。",
    body: "レポートを開くと、チームごとの利用量を見比べられます。数値は毎晩更新され、会議用の控えが必要なときはいつでも書き出せます。",
    formTitle: "ご連絡先",
    fields: { name: "氏名", furigana: "ふりがな", postal: "郵便番号", phone: "電話番号" },
    tableTitle: "チーム別の利用状況",
    tableHead: ["チーム", "席数", "費用（円）"],
    tableRows: [
      ["デザイン", "24", "182,400"],
      ["サポート", "112", "1,034,500"],
      ["経理", "9", "76,000"],
    ],
    primary: "変更を保存",
    secondary: "キャンセル",
  },
};

export interface SpecimenUiCopy {
  heading: string;
  toggleLabel: string;
  before: string;
  after: string;
  beforeNote: string;
  afterNote: string;
}

export const SPECIMEN_UI: Record<Lang, SpecimenUiCopy> = {
  en: {
    heading: "Specimen",
    toggleLabel: "JA layer",
    before: "Before",
    after: "After",
    beforeNote: "Japanese column uses your tokens unchanged.",
    afterNote: "Japanese column uses the generated JA layer.",
  },
  ja: {
    heading: "見本",
    toggleLabel: "JA層の切り替え",
    before: "適用前",
    after: "適用後",
    beforeNote: "日本語の列は、入力したトークンをそのまま使っています。",
    afterNote: "日本語の列は、生成したJA層を使っています。",
  },
};
