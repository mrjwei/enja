[English](./README.md) | **日本語**

# デザインシステム・ベンチマーク知識ベース

世界中の優れたデザインシステム **92件**、ドメイン別実践プレイブック **5本**、外部エコシステム連携ディレクトリ **6件**、および **日英（EN↔JA）CSSトークン実証補正データ** を統合したオープンソース知識ベースです。人間のデザイナー（Obsidian互換Markdown・静的Webギャラリー）と、AIコーディング／デザインエージェント（`SKILL.md` による段階的読み込み）の双方に向けて設計されています。

---

## 収録概要

- **ベンチマーク収録数 92件**（公開中 `active`: 72件、Figma限定 `figma-only`: 5件、閲覧制限 `restricted`: 4件、アーカイブ `archived`: 11件 ／ 最終リンク確認 `2026-12-03`）
- **日本語対応（`cjk-ja`）24システム**：デジタル庁デザインシステム（`digital-agency-jp`）、SmartHR（`smarthr-design-system`）、freee（`freee-vibes`）、Ubie（`ubie-vitals`）、PayPay（`paypay-style-guide`）、CyberAgent（`cyberagent-spindle`）、LINE、GMOペパボほか
- **実証済み EN↔JA トークン補正**（[`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)）：公開Web CSS **758スナップショット**（英語379件・日本語379件）の統計比較に基づき抽出（タイポグラフィ判別 ROC-AUC `0.881`、統合 ROC-AUC `0.904`）。レジストリ内の検証済み一致 **35システム** に `measured_web_tokens`（`scope: "public-web-css"`）を付与
- **実践プレイブック 5本**（[`playbooks/`](./playbooks/)）：そのままコピーして使える英語・日本語AIプロンプト付き
- **外部リソース連携 6件**（[`data/external-resources.json`](./data/external-resources.json)）：`DESIGN.md` トークン集やUIブロックカタログとの組み合わせ指針を収録
- **バイリンガル静的Webギャラリー**（`web/`）：EN／日本語切り替え、日英横断検索、6軸マルチファセットフィルター、セクター別ライブタイポグラフィ補正プレビューを提供（`web/out/` へ静的出力）

---

## アーキテクチャ：英語正本コア ＋ 日英バイリンガル表層

1. **英語正本コア（Canonical Core）：** YAMLフロントマターのキー名、制御されたタクソノミーのスラッグ（[`schemas/benchmark.schema.json`](./schemas/benchmark.schema.json)）、検証スクリプト（`scripts/*.ts`）、および各 `benchmarks/<id>/BENCHMARK.md` は英語を単一の正本（Single Source of Truth）としています。
2. **日英バイリンガル検索・UI表層：** 全92カードに日本語メタデータ（`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`）を付与し、[`locales/ja.json`](./locales/ja.json) が全52個のタクソノミー・セクタースラッグを100%日本語化しています。任意の日本語全文カード（`benchmarks/<id>/BENCHMARK.ja.md`）を追加すると [`registry.json`](./registry.json) に `has_ja_full: true` が自動記録されます。
3. **AIエージェント向け4段階プログレッシブ・ディスクロージャー（[`SKILL.md`](./SKILL.md)）：**
   - **Tier 0:** [`SKILL.md`](./SKILL.md)（製品分類、日英適応プロトコル、5ステップ設計ワークフロー）
   - **Tier 1:** [`registry.json`](./registry.json) + [`locales/ja.json`](./locales/ja.json) + [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)
   - **Tier 2:** 該当ドメインのプレイブック（[`playbooks/`](./playbooks/)）
   - **Tier 3:** 選定した上位2〜5件の `benchmarks/<id>/BENCHMARK.md` ＋ [`data/external-resources.json`](./data/external-resources.json)

---

## クイックスタート

### AIコーディング／デザインエージェントでの利用

エージェントに [`SKILL.md`](./SKILL.md) を読み込ませ、全92件のMarkdownを一括投入するのではなく [`registry.json`](./registry.json) をプログラムで絞り込みます。

```bash
node -e '
const r = require("./registry.json");
const hits = r.benchmarks.filter(b =>
  b.status === "active" &&
  b.industry.includes("fintech-banking") &&
  b.scripts.includes("cjk-ja")
);
console.log(hits.map(b => ({ id: b.id, name: b.name, name_ja: b.name_ja })));
'
```

### 人間のデザイナー向け（Obsidian ＆ ローカルWebギャラリー）

- **Obsidian Vault：** 本リポジトリをObsidianで開くと、YAMLプロパティを使って全92枚のカードと5本のプレイブックをそのまま閲覧・検索できます。
- **静的Webギャラリー（`web/`）：**

```bash
cd web
npm install
npm run dev       # ローカル開発サーバー起動
npm run build     # web/out/ へ静的サイトをビルド
```

---

## 日英（EN↔JA）実証トークン補正の要点（`scope: "public-web-css"`）

欧米のデザインシステムのCSSトークンを日本語UIへそのまま流用すると、アセンダ／ディセンダや単語間スペースを前提とした字間・行間・ジャンプ率によって可読性が大きく損なわれます。[`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json) から導出された主要なTier-1不変シフトは以下の通りです。

| トークン項目 | 英語ベースライン | 日本語補正ターゲット | 同一パイプライン比較 | 必須適用ルール |
| :--- | :--- | :--- | :--- | :--- |
| 見出し `line-height` | `1.20` | **`1.40`**（`1.35–1.50`） | `1.20 → 1.40` | 画数の多い漢字の縦方向衝突を防止 |
| 見出し `letter-spacing` | 負の字間 `44.2%` | **`0em` または `+0.02–0.05em`** | 正の字間 `0% → 40%` | `:lang(ja)` 見出しからネガティブ字間を完全排除 |
| ジャンプ率（`scale_ratio`） | `3.0x–4.0x` | **`2.0x–2.5x`**（業務画面は `1.43–2.0x`） | `2.75x → 2.00x` | 漢字は視覚面積が大きいためWeb最大見出しを `32–38px` に抑制 |
| 本文 `line-height` | `1.50` | **`1.60–1.80`**（高密度表は `1.50`） | `≥1.6`: `18% → 37.3%` | 日本語長文・ヘルプには十分な行間を確保 |
| 和文フォントウェイト | `3種以上` | **`2種（400 + 700）`** | — | 擬似斜体を避け、サブセットWebフォントまたはシステムゴシックを使用 |
| ボタン角丸（`btn_radius`） | 中央値 `8px` | **中央値 `4px`**（Cluster 1 業務UI基準） | `8px → 4px` | 業務コンソールでのCluster 8巨大ピル（`38px+`）流用を回避 |

> **適用スコープの注意（`scope: "public-web-css"`）：** 本データセットの実測値は公開マーケティング／ドキュメントサイトのCSSスナップショットであり、認証後の高密度B2B業務アプリUXパターンとは明確に区別してください。9セクター別補正値（`tech`, `finance`, `health`, `retail`, `media`, `industry`, `food`, `culture`, `creative`）、Cluster 1 対 Cluster 8 の診断、および日本語フォーム・組版・表記ルール（`禁則処理`, `palt`, `ふりがな`, `全角/半角変換`, `郵便番号自動入力`, `和暦/西暦`, `です・ます調`, `表記ゆれ`）の詳細は [`playbooks/cjk-jp-localization.md`](./playbooks/cjk-jp-localization.md) を参照してください。

---

## 検証・ビルドコマンド一覧

| コマンド | 用途 |
| :--- | :--- |
| `npm run ci` | TypeScript型チェック、Ajv Draft 2020-12スキーマ・辞書・統計テスト、および `registry.json` 差分検証を実行 |
| `npm run build:index` | `benchmarks/*/BENCHMARK.md` 等から `registry.json` を再生成 |
| `npm run check:links` | 全92ベンチマークおよび外部リソース6件のHTTP到達性を確認 |
| `cd web && npm run typecheck && npm run build` | 静的ギャラリー（`web/`）の型検証と `web/out/` への静的エクスポートを実行 |

コントリビュート手順の詳細は [`CONTRIBUTING.md`](./CONTRIBUTING.md) をご確認ください（生成物である `registry.json`、`locales/en-ja-token-priors.json`、`data/measured-web-tokens.json`、`data/external-resources.json` の手編集は禁止されています）。

---

## 謝辞・クレジット（Attribution）

<!-- TODO: Replace with contributor attribution prior to public release -->
本知識ベースの初期ベンチマーク一覧は、日英バイリンガル拡充・実証CSSトークン補正・リンク検証に先立ち、社内外のリファレンスレジストリ草案をベースに構築されました（公開前の最終クレジットはプレースホルダー箇所へ追記予定）。

---

## ライセンス・免責事項

- **デュアルライセンス：** コード、検証スクリプト、JSONスキーマ、および `web/` ギャラリーは [**MIT License**](./LICENSE) で提供されます。オリジナルの分析カード、プレイブック、ドキュメント類は [**CC BY 4.0**](https://creativecommons.org/licenses/by/4.0/) のもとで公開されています。
- **商標・ミラーリング禁止：** 掲載されている各デザインシステム名・組織名・商標はそれぞれの権利者に帰属します。本リポジトリは構造化された索引と独自の分析コメントのみを提供し、第三者の有償UIキットの再配布や公式ドキュメントの逐語コピーは行いません。
