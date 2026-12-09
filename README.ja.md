[English](./README.md) | **日本語**

# enja

> 旧称「デザインシステム・ベンチマーク知識ベース」。npmパッケージ・CLIコマンド・GitHubリポジトリはすべて `enja` で統一しています。

**あなたのデザインシステムを日本語でも読みやすくし、日英で「ひとつのシステム」のまま保つ。**

`enja` は、いま使っているトークン（Tailwind v4 の `@theme`、DTCG の JSON、CSS 変数、`DESIGN.md`）に日本語レイヤーを足します。変えるのは文字体系に依存する部分だけです。書体、行間、字間、禁則処理がそれにあたります。色、角丸、余白はそのままです。そのうえで、描画したページを日英で検査し、ずれた箇所を知らせます。

### Before / After

ブランドもトークンも同じです。日本語レイヤーは `:lang(ja)` ブロックで、いくつかのプロパティだけを上書きします（値はエクスポーターのゴールデン出力によります）。

![/try 見本で :lang(ja) レイヤーを適用する前後（Before / After）の比較。見出し line-height を 1.16 から 1.4、本文 line-height を 1.5 から 1.7、見出し letter-spacing を -0.02rem から 0、line-break を strict に補正しつつ、ブランドの色・角丸・余白は変えない](./docs/images/specimen-before-after.png)

| プロパティ | 基準（EN） | `:lang(ja)` レイヤー | 理由 |
| :--- | :--- | :--- | :--- |
| 見出しの `line-height` | `1.16` | `1.4` | 漢字は縦の余白が必要で、欧文向けの詰めた行間では画が詰まる |
| 本文の `line-height` | `1.5` | `1.7` | 漢字の多い文章は行間が広いほど読みやすい |
| 見出しの `letter-spacing` | `-0.02rem` | `0` | 負の字間は全角文字を潰す |
| `line-break` | （既定） | `strict` | 小書き仮名や約物の禁則処理を守る |
| 色・角丸・余白 | あなたの値 | 変更なし | 2つの文字体系、ひとつのシステム |

上書きにはすべて根拠が付いています。`npx @jessewei/enja explain <トークンパス>` で確認できます。

### ブラウザで試す

ローカルギャラリーの [`/try`](./web/src/app/try/page.tsx) を開いて試せます（`cd web && npm install && npm run dev` のあと `http://localhost:3000/try/` または `http://localhost:3000/try/?sample` にアクセス）。

- 手持ちのトークン（DTCG JSON／Figma モード別ファイル、Tailwind v4 `@theme`、CSS `:root` 変数、`DESIGN.md`）を貼り付け・アップロードするか、サンプルトークンをワンクリックで読み込みます。
- 英語と日本語の見本を並べて表示し、`:lang(ja)` レイヤーの適用前／適用後（Before / After）を切り替えられます。
- 各上書きの理由、根拠データ、該当ガードレールへのリンクを一覧で確認できます。
- `tokens.css`、`tokens.base.json`、`tokens.ja.json`、`figma.base.json`、`figma.ja.json`、`FIGMA.md`、`DESIGN.md`、`project-guardrails.yaml` をまとめた ZIP をダウンロードできます。

**データはブラウザ外に送信されません。** 解析・補正・見本描画・ZIP 生成はすべて `core/` を通じてクライアント側で完結し、サーバーは不要です。

### クイックスタート

```bash
npx @jessewei/enja init                                   # トークンを検出し、3つの質問に答えて日本語レイヤーを生成
npx @jessewei/enja check http://localhost:3000            # 描画したページを日英で監査（`npm i -D playwright` が必要）
npx @jessewei/enja explain ja-heading-leading-too-tight   # ルールの根拠を確認
```

コマンドの詳細、フラグ、CI での使い方は下の「プロジェクトの開始」を参照してください。AIコーディングエージェント向けには `npx skills add mrjwei/enja` でスキルを導入できます。

### こんな場合は向いていません

- **デザインシステムの一覧やビジュアルの着想**がほしい場合。aidesign.guide や awesome-design-md-jp をご利用ください。
- 日本語に限らない**汎用的な「AIっぽさ」対策チェック**がほしい場合。impeccable をご利用ください。
- プロダクトが**英語のみ**で、今後も変わらない場合。日本語レイヤーと日本語ルールは役に立ちません。
- **ブランドやビジュアルの意思決定**を任せたい場合。`enja` は色やコンポーネントを変えません。文字体系に依存するタイポグラフィを調整し、結果を検査するだけです。

---

## エビデンスライブラリ（収録概要）

- **ベンチマーク収録数 92件**（公開中 `active`: 76件、Figma限定 `figma-only`: 6件、閲覧制限 `restricted`: 4件、アーカイブ `archived`: 6件 ／ 公式MCP・Agent Skill・`llms.txt`・DTCG・`DESIGN.md` 対応を実測確認済みの **`ai_readiness` メタデータ付与 8件**）
- **クリーンルーム・ガードレール 26件**（[`guardrails/`](./guardrails/) ＋ [`guardrails.json`](./guardrails.json)）：6カテゴリ（視覚階層・レイアウト、タイポグラフィ・日本語組版、配色・コントラスト、フォーム・バリデーション、アクセシビリティ・ARIA、ユーザビリティ・フィードバック）を `npm run query:guardrails` で即時絞り込み可能
- **日本語対応（`cjk-ja`）24システム**：デジタル庁デザインシステム（`digital-agency-jp`）、SmartHR（`smarthr-design-system`）、freee（`freee-vibes`）、Ubie（`ubie-vitals`）、PayPay（`paypay-style-guide`）、CyberAgent（`cyberagent-spindle`）、LINE、GMOペパボほか
- **実証済み EN↔JA トークン補正**（[`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)）：公開Web CSS **758スナップショット**（英語379件・日本語379件）の統計比較に基づき抽出（タイポグラフィ判別 ROC-AUC `0.881`、統合 ROC-AUC `0.904`）。レジストリ内の検証済み一致 **35システム** に `measured_web_tokens`（`scope: "public-web-css"`）を付与
- **実行可能なスターターハーネス＆エクスポーター**（[`templates/`](./templates/) ＋ `npm run export:starter`）：マニフェストから9セクション構成（awesome-design-md レイアウト）の `DESIGN.md` と W3C DTCG 2025.10 準拠の `tokens.dtcg.json` を決定論的に生成し、Stylelint CJKルールおよび Playwright / `@axe-core/playwright` WCAG 2.2 AA監査テンプレートと連携
- **実践プレイブック 5本**（[`playbooks/`](./playbooks/)）：そのままコピーして使える英語・日本語AIプロンプト付き
- **外部リソース連携 6件**（[`data/external-resources.json`](./data/external-resources.json)）：`DESIGN.md` トークン集やUIブロックカタログとの組み合わせ指針を収録
- **バイリンガル静的Webギャラリー**（`web/`）：EN／日本語切り替え、日英横断検索、6軸マルチファセットフィルター、`ai_readiness` バッジ（`MCP`, `Skills`, `llms.txt`, `DTCG`, `DESIGN.md`）、フィルタ可能な `/guardrails/` ビュー、ブラウザ完結の [`/try/`](./web/src/app/try/page.tsx) プレイグラウンド、`:lang(ja)` 適用前後（Before / After）ライブタイポグラフィ比較プレビューを提供（`web/out/` へ静的出力）

---

## アーキテクチャ：英語正本コア ＋ 日英バイリンガル表層

1. **英語正本コア（Canonical Core）：** YAMLフロントマターのキー名、制御されたタクソノミーのスラッグ（`schemas/benchmark.schema.json`、`schemas/guardrail.schema.json`、`schemas/project-guardrails.schema.json`）、検証・エクスポートスクリプト（`scripts/*.ts`）、各 `benchmarks/<id>/BENCHMARK.md` および `guardrails/<category>/<id>.md` は英語を単一の正本（Single Source of Truth）としています。
2. **日英バイリンガル検索・UI表層：** 全ベンチマークに日本語メタデータ（`name_ja`, `organization_ja`, `summary_ja`, `keywords_ja`）、全ガードレールに `title_ja`, `summary_ja`, `keywords_ja` を付与し、[`locales/ja.json`](./locales/ja.json) が全 **86個** のタクソノミー・セクター・`ai_readiness`・ガードレール用スラッグを100%日本語化しています。任意の日本語全文カード（`benchmarks/<id>/BENCHMARK.ja.md`）を追加すると [`registry.json`](./registry.json) に `has_ja_full: true` が自動記録されます。
3. **AIエージェント向け4段階プログレッシブ・ディスクロージャー（[`SKILL.md`](./SKILL.md)）：**
   - **Tier 0:** [`SKILL.md`](./SKILL.md)（製品分類、日英適応プロトコル、6ステップ設計・出力・監査ワークフロー）
   - **Tier 1:** [`registry.json`](./registry.json) + [`guardrails.json`](./guardrails.json)（`npm run query:guardrails`） + [`locales/ja.json`](./locales/ja.json) + [`locales/en-ja-token-priors.json`](./locales/en-ja-token-priors.json)
   - **Tier 2:** 該当ドメインのプレイブック（[`playbooks/`](./playbooks/)）
   - **Tier 3:** 選定した上位2〜5件の `benchmarks/<id>/BENCHMARK.md` ＋ 該当する `guardrails/<category>/<id>.md` ＋ [`data/external-resources.json`](./data/external-resources.json)

---

## クイックスタート

### Agent Skillとして導入

```bash
npx skills add mrjwei/enja
```

### ベンチマーク・ガードレールのプログラム検索

```bash
# 対象アーキタイプ・スクリプト・サーフェスに一致するガードレールを抽出
npm run query:guardrails -- --archetype data-intensive-console --script cjk-ja --surface web-app --json

# registry.json から公開中の日英金融向けベンチマークを抽出
node -e '
const r = require("./registry.json");
const hits = r.benchmarks.filter(b =>
  b.status === "active" &&
  b.industry.includes("fintech-banking") &&
  b.scripts.includes("cjk-ja")
);
console.log(hits.map(b => ({ id: b.id, name: b.name, name_ja: b.name_ja, ai_readiness: b.ai_readiness })));
'
```

### プロジェクトの開始：`init` → `layer` → `check` → `explain`

```bash
# 1. トークンの置き場所（Tailwind v4 の @theme、DTCG の tokens*.json、DESIGN.md、:root の変数）を検出し、
#    3つの質問（言語、サーフェス、業種）に答えると project-guardrails.yaml を作成し、DESIGN.md とトークンを ./enja-layer に書き出します
npx @jessewei/enja init                       # CI やエージェントからは --yes --locales bilingual --surface web-app --sector tech を付けます

# 2. マニフェストを編集したら再生成します（DESIGN.md、tokens.dtcg.json、tokens.css、theme.css、figma.*.json など）
npx @jessewei/enja layer --manifest project-guardrails.yaml --out enja-layer

# 3. 描画したページを日英で監査します（`npm i -D playwright` が必要。--a11y には @axe-core/playwright も入れます）
npx @jessewei/enja check http://localhost:3000 --lang-param lang --manifest project-guardrails.yaml

# 4. トークンやルールの根拠を確認します
npx @jessewei/enja explain font.lineHeight.heading --lang ja
npx @jessewei/enja explain ja-heading-leading-too-tight
```

プロジェクトが [`docs/CONTRACT.md`](./docs/CONTRACT.md) の6つの基準（トークンソースを1つに、ブランドロールの解決、文字種依存の値のトークン化、`lang` の宣言、EN/JA の URL 対応ルール、ロケールで変わる状態のマーク）を満たすと、enja は最も正確に動作します（契約文書は英語版のみ）。

`check` は `enja-report.json` と `enja-report.html` を出力し、`must` の指摘が1件でもあれば終了コード1で終わります。CI で使う場合は [`action.yml`](./action.yml) の GitHub Action を利用してください（CLI は Action 自身のチェックアウトからビルドされるため、`uses:` で指定した ref がそのままバージョンになります）。パッケージはまだ npm に公開していないため、このリポジトリを clone した環境では同じコマンドを `npm run enja -- <コマンド> ...`（例：`npm run enja -- init --dir ../my-app`）で実行するか、`npm pack` で作った tarball をインストールします。

[`templates/`](./templates/) には [`stylelint-cjk-guardrails.json`](./templates/stylelint-cjk-guardrails.json)（生hex直書きと `word-break: break-all` のみを検査）と [`playwright-a11y.spec.ts`](./templates/playwright-a11y.spec.ts)（`@axe-core/playwright` による WCAG 2.2 AA 監査。手動のキーボード・IME・スクリーンリーダー検証と併用）もあります。エージェント向けの手順は [`SKILL.md`](./SKILL.md) と [`docs/agent-reference.md`](./docs/agent-reference.md) にあります。

### 人間のデザイナー向け（Obsidian ＆ ローカルWebギャラリー）

- **Obsidian Vault：** 本リポジトリをObsidianで開くと、YAMLプロパティを使って全92枚のベンチマークカード、26枚のガードレールカード、5本のプレイブックをそのまま閲覧・検索できます。
- **静的Webギャラリー（`web/`）：**

```bash
cd web
npm install
npm run dev       # ローカル開発サーバー起動
npm run build     # web/out/ へ静的サイトをビルド
```

### ローカル・アクセシビリティ監査（`web/out/` に対する `@axe-core/playwright` 実行）

静的ビルド出力（`web/out/`）に対して、WCAG 2.2 AA監査テンプレート（[`templates/playwright-a11y.spec.ts`](./templates/playwright-a11y.spec.ts)）をローカル実行できます：

```bash
# 1. 静的ギャラリーをビルド
cd web && npm run build && cd ..

# 2. web/out/ をローカル配信
python3 -m http.server 4173 --directory web/out

# 3. 別ターミナルで / および /guardrails/ に対して @axe-core/playwright を実行
npm install -D @playwright/test @axe-core/playwright
npx playwright install chromium
A11Y_BASE_URL=http://127.0.0.1:4173 npx playwright test templates/playwright-a11y.spec.ts
A11Y_BASE_URL=http://127.0.0.1:4173/guardrails/ npx playwright test templates/playwright-a11y.spec.ts
```

> 自動 `axe-core` スキャンで検出できる障害は一部にとどまります（Deque Systemsの調査では件数ベースで約57%）。必ずキーボード操作・日本語IME（`!event.isComposing`）・スクリーンリーダー（VoiceOver / NVDA / JAWS）による手動検証と併用してください。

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

## 検証・検索・エクスポートコマンド一覧

| コマンド | 用途 |
| :--- | :--- |
| `npm run ci` | TypeScript型チェック、Ajv Draft 2020-12スキーマ・辞書・統計・エクスポーターテスト、および `registry.json` ＋ `guardrails.json` 差分検証を実行 |
| `npm run build:index` | カード・マニフェストを検証し、`registry.json` と `guardrails.json` を再生成 |
| `npm run query:guardrails` | `--archetype`, `--script`, `--surface`, `--severity`, `--category`, `--cjk-only`, `--json` で `guardrails.json` を絞り込み |
| `npm run enja -- <init\|layer\|check\|doctor\|explain>` | clone した環境で `enja` CLI を実行（`npx @jessewei/enja` と同じコマンド）。`npm run build` で `dist/` にバンドル |
| `npm run export:starter` | `project-guardrails.yaml` から9セクション構成（awesome-design-md レイアウト）の `DESIGN.md` と W3C DTCG 2025.10 `tokens.dtcg.json` を生成 |
| `npm run check:links` | ベンチマークURL・外部リソース・重複排除済みガードレール出典URLのHTTP到達性を確認 |
| `cd web && npm run typecheck && npm run build` | 静的ギャラリー（`web/`）の型検証と `web/out/` への静的エクスポートを実行 |

コントリビュート手順の詳細は [`CONTRIBUTING.md`](./CONTRIBUTING.md) をご確認ください（生成物である `registry.json`、`guardrails.json`、`locales/en-ja-token-priors.json`、`data/measured-web-tokens.json`、`data/external-resources.json` の手編集は禁止されています）。

---

## 謝辞・クレジット（Attribution）

本リポジトリは [Jesse Wei](https://github.com/mrjwei) が作成・メンテナンスしています。初期のベンチマーク一覧は、日英バイリンガル拡充・実証CSSトークン補正・クリーンルームガードレール整備・リンク検証に先立ち、既存の厳選リファレンスリストをベースに構築しました。

---

## ライセンス・免責事項

- **分離ライセンス：** コード、検証・エクスポートスクリプト（`scripts/`）、JSONスキーマ（`schemas/`）、監査テンプレート（`templates/`）、生成されたスターター出力（`DESIGN.md`, `tokens.dtcg.json`）、および `web/` ギャラリーは [**MIT License**](./LICENSE) で提供されます。オリジナルの分析カード、ガードレールカード、プレイブック、抽出統計データ、日本語辞書、および索引JSONは [**CC BY 4.0**](./LICENSE-DATA) のもとで公開されています。
- **商標・ミラーリング禁止：** 掲載されている各デザインシステム名・組織名・商標はそれぞれの権利者に帰属します。デジタル庁（DADS）への参照は公共データ利用規約（第1.0版 / PDL 1.0）に基づき出典を明記しており、公的機関による推奨を意味するものではありません。本リポジトリは構造化された索引と独自の分析コメントのみを提供し、第三者の有償UIキットの再配布や公式ドキュメントの逐語コピーは行いません。
