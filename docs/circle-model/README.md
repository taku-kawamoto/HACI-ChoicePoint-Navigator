# HACI Circle · Powered by CAVAM

日英の架空事例を使った職場調整デモです。Alterの検品版では、本人と職場の目的や条件をサークルで確認し、時系列の記録を振り返り、それぞれの学習シートを保存できます。ローカルで起動したURLに `?model=enterprise` を付けて開きます。

「デモを連続再生」は既定速度で140秒、時系列グラフを含む全21場面を表示します。「使い方を見る」は11場面で、再生すると100秒です。画面下部で停止、再開、場面選択ができます。WATCHは見る箇所、THINKは検討する問い、DOはその場の選択を示します。手動操作とデモの同意・共有状態は別々に扱います。

日英の周期別一覧は、見出しを画面幅で読み、表内を左右に動かして列を比較できます。下の画像は架空デモをスマートフォン幅で再撮影したものです。

[修正前の周期別一覧](reports/mobile-reading/before-period-table-ja.png) · [修正後の周期別一覧](reports/mobile-reading/after-period-table-ja.png)

企業版では12月17日のレビューに沿って、図名、同心円、本文の見出し、Day表記を改修しました。[追加要件と受入条件](enterprise-v2/VOICE_REVIEW_REQUIREMENTS_2026-12-17.md)

外部体験版では、7枚目のHACIゴールデンサークルに本人と組織のカードを並べ、中央で双方の目的を確認できます。スマートフォンでは左右の半円を切り替えます。[復元の根拠と受入条件](enterprise-v2/EXTERNAL_REVIEW_2026-12-17.md)・[外部体験版の比較画像・検証記録](reports/external-review-2026-12-17/README.md)

## 以前の検品記録

### Weave Circle v2.4

技術基盤 HACI を使う架空の職場調整デモです。日英で相談から学びの持ち帰りまで操作できます。[3分間の検品手順と検証範囲](reports/weave-v2.4.md)

# HACI Enterprise v2.3　予防保健面談と学習成果物

架空の任意相談から、本人・職場それぞれが成果を横1枚のPDFとして持ち帰るまでを操作できます。人事は組織学習成果物と独立集計を確認できます。 [日英の検品手順と検証範囲](reports/enterprise-v2.3.md)

# HACI Enterprise v2.2　Phase Bの検品版

`alter/circle-model` の `/?model=enterprise` から開けます。手動版で保留理由を記録し、「終了して振り返る」から本人に見える結果を確かめられます。詳細デモの場面5では、依頼ごとに決裁の状態と次の確認事項を比較できます。 [検品手順と画面例](reports/enterprise-v2.2.md) · [手動操作一覧](reports/v2.2-manual-operations.md) · [R3の受領・検証](reports/phase-b-r3.md)

# HACI Enterprise v2.1　Phase Bの操作ガイド

`alter/circle-model` で `npm ci` と `npm run dev` を実行し、表示URLに `?model=enterprise` を付けます。言語を選んで「使い方を見る」へ進むと、本人3名、管理職、人事の例を自分のペースで確認できます。手動操作または12週間の詳細デモへ進み、場面16でD42の取り組みと次の目標を比較できます。従来の36ケースは `?model=circle` から開けます。

[日英の操作手順と検証範囲](reports/ux-v2.1.md) · [改修前後の比較](reports/ux-v21-evidence/README.md) · [操作記録](reports/ux-v21-evidence/comparison-manifest.json) · [番号表示の調査](reports/ux-v21-audit.md)

架空例に限った機能確認です。UX要件書の原文との照合、研究原本の照合、初見者による理解確認は保留しています。

# HACI Enterprise v2.0　Phase Bの架空デモ

2026-12-17 JST · `alter/circle-model` で `npm ci` → `npm run dev`。表示URLの末尾に `?model=enterprise` を付けると、架空の調整依頼から12週の経過、組織の支援手順までを日英で確認できます。従来の36ケースは `?model=circle` にあります。

[手順・結果・制約](reports/phase-b-r2.md) · [統合契約と未取得項目](enterprise-v2/PHASE_B_R2_INTEGRATION.md) · [研究監査](enterprise-v2/research/r2-audit/README.md) · [画面と操作の証跡](reports/pb-evidence/comparison-manifest.json)

R2研究データの原本照合は保留。既存の検証可能な架空例と、別管理した開発例を使っています。人による理解確認と効果の検証は未実施です。実データや本番利用を扱うPhase Cには進んでいません。

以下は提出時点ごとの履歴です。

## Phase B 調査再現プロトコル（2026-12-17 JST）
[再調査プロンプト](enterprise-v2/research/reproduction-v1/RESEARCH_PROMPT.md) · [回収報告本文](enterprise-v2/research/reproduction-v1/RECOVERED_REPORT.md) · [起点文献の再確認](enterprise-v2/research/reproduction-v1/SEED_VERIFICATION.md) · [manifest](enterprise-v2/research/reproduction-v1/manifest.json)。前回報告の6ペアを固定。Excel原本未回収。再調査結果の保存・読戻しと要件差分監査まで実施する。以下のPhase B仕様は暫定扱い、アプリは不変。

## Phase B 統合要件定義（2026-12-17 JST）
[統合仕様](enterprise-v2/PHASE_B_INTEGRATED_REQUIREMENTS.md) · [データ契約・指標](enterprise-v2/PHASE_B_DATA_AND_METRICS.md) · [出典対応](enterprise-v2/PHASE_B_EVIDENCE.md) · [Codex指示](enterprise-v2/PHASE_B_CODEX_PROMPT.md) · [12週事例](enterprise-v2/fixtures/UC-013-phase-b-12weeks.synthetic.json) · [対比会話](enterprise-v2/fixtures/phase-b-dialogue-pairs.synthetic.json)。Phase Aは架空パイロットとして受入、Bの要件・合成データを提出。実装は別途指示。直近Deep Research原本未取得、未照合。C未承認。

# HACI Circle v1.1 / Enterprise v2.0 — Phase A

`alter/circle-model` の `/?model=circle` で、日英のUC-013自動デモと36ケースの手動操作を試せます。PCでは同じ番号で本人と組織を見比べ、スマートフォンでは半円を切り替えます。番号を開くと原文と条件を読めます。フォローに参加するかは本人が選びます。

[受入結果と画面比較](reports/phase-a-v1.1.md) · [撮影記録](reports/v11-evidence/comparison-manifest.json) · [背景処理の由来](reports/v1.1-background-provenance.csv)

Phase AはパイロットUIとして固定（初見者・実機確認は未実施）。Phase Bは設計段階、Cは対象外です。

[Phase B追加仕様：双方向マイルストン・次点改善モデル](enterprise-v2/MILESTONE_REFRAMING_SPEC.md) — 2026-12-17 JST。双方の現状と課題、目標ごとの自己・他者評価、14日周期／12週の仮想フォロー、次回目標へのリフレーミング、将来AIアシスト。実装開始は別途指示。以下は設計時点と過去版の記録です。

# 設計時点の記録 — Circle v1.1 / Enterprise v2.0

企業内の面談背景→折衝→双方の実行・観測→レポート・任意の個人AI引継ぎを設計した。**現段階は要件定義のみ。** [統合仕様書](enterprise-v2/ENTERPRISE_CASE_REQUIREMENTS.md) · [UI設計と公開資料の分析](enterprise-v2/DESIGN_SYSTEM.md) · [データ契約](enterprise-v2/DATA_CONTRACT.md) · [Codex実装指示](enterprise-v2/CODEX_PROMPT.md) · [判断記録](enterprise-v2/DECISION_RECORD.md)。最初にA（番号・キーワード・半円・UI）を実装し確認する。Bは設計済み・次工程、実データ運用Cは別審査。現行v1.0と過去の実装報告を以下に保存。

# HACI Circle v1.0 — 本人の希望・組織の引受・実施後の変化

`alter/circle-model`でv1.0のUI/UX改訂を実装しました。主自動デモは既存UC-013。中央WHYの円と一行要約で双方の行動・未確認・次の担当を読み、同じ図で「計画時／今回の確認」を切り替えます。同意・権限・同一版承認・改版・36ケースは維持しています。

[実装・PX-01〜13・前後画像・テスト結果](reports/product-pass-v1.0.md) · [初見者テスト台本（未実施）](reports/v1.0-first-reader-script.md) · [v1.0要件](PRODUCT_EXPERIENCE_v1.0.md)

Alterへの提出であり、Web公開・既存プレビューの上書きは行っていません。以下のv0.9説明と測定は過去の記録です。ローカルの起動方法と試験コマンドは引き続き使えます。

# HACI Circle Model v0.9 — Alter

産業保健面談の後に、本人の希望と組織が提供する条件をすり合わせ、一つのサークル図と任意のフォローへつなぐ架空デモです。

## 操作

日本語かEnglishを選び、WHY／HOW／WHATの説明から自動デモまたは手動操作へ進みます。

- 自動デモは、代表ケースUC-008の希望、組織回答、保留、サークル、架空フォローを同じ質問画面で進めます。停止・再開、前へ、最初から、一段ずつ、手動切替を使えます。
- 手動は36ケースから選び、本人が提案したWHY・方法・行動・依頼・共有範囲を確認します。組織は尺度と現在対応に答え、依頼ごとに判断と条件を記録します。
- 図の左は本人、右は組織、上は現状、下は次の案です。中央のWHYには目的の候補または双方が確認した目的が入ります。本人の最終選択、計画承認、共有同意、観察は別々に記録します。

対象アプリcommitは `f95214b809ab8044118db69da56e4691b2bf65b1` です。 [実装コミット](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/f95214b809ab8044118db69da56e4691b2bf65b1)

UIは、v0.7の明るい背景、白いカード、任意6色、一問一答、中央WHYのサークルを基準にしています。 [参照サイト](https://haci-v06-action-preview.dappledlime.chatgpt.site/) · [固定ソース](reference/prototype-v07/README.md) · [v0.9改訂要件](REQUIREMENTS_v0.9.md)

## ローカル起動

最新の `alter/circle-model` を取得し、Node.js 22.12以上で実行します。CIはNode.js 24を使用します。

```sh
npm ci
npm run dev
```

端末に表示されたVite URLに `?model=circle` を付けます。既定ポートでは <http://localhost:5173/?model=circle> です。

## 試験と配布状況

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

- [v0.9の検証結果と画像](reports/v0.9-validation.md)に、機能試験、同じケース・幅の参照比較、UI-01〜14、意図的な差分を記録しました。
- [比較画像の来歴](reports/v09-evidence/comparison-manifest.json)で、参照の固定ソース、撮影条件、対応するv0.9画面のファイルを確認できます。
- [背景処理の由来](reports/v0.9-background-provenance.md)と[対応表CSV](reports/v0.9-background-provenance.csv)に、採用区分・接続先・理由・対応試験を記録しました。 [再利用規約v2](REUSE_POLICY.md)
- v0.9の検証用ビルドは、成功したAlterのGitHub Actions実行から `circle-alter-preview` をダウンロードできます。展開後、静的HTTPサーバーで `index.html` のあるディレクトリを配信し、`/?model=circle` を開きます。対象commitは同梱の `source.json` にあります。v0.9のWeb公開は未実施です。 [AlterのGitHub Actions](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions?query=branch%3Aalter%2Fcircle-model)

## 経緯と過去の版

- [IntentDiff ID-20261216-UI-001](intentdiff/2026-12-16-ui-reuse-scope.md)に、UI基準と再利用範囲の是正を記録しています。 [実装指示書](CODEX_PROMPT.md)
- [v0.8のプレビュー](https://haci-circle-alter.dappledlime.chatgpt.site/?model=circle)、[当時の自動デモ記録](reports/autodemo-release.md)、[監査修正](reports/audit-fixes.md)は、従来の版の資料です。 [v0.8の要件](REQUIREMENTS_v0.8.md)
- [旧Codex指示](reference/CODEX_PROMPT_v0.8_2026-12-16.md)、[旧再利用規約v1.1](reference/REUSE_POLICY_v1.1_2026-12-16.md)、[旧再利用レポート](reports/reuse-report.md)、[旧manifest](reuse-manifest.json)、[旧対応表](reuse-inventory.csv)は当時の測定履歴です。
