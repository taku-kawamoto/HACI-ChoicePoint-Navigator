# HACI Enterprise v2.0　Phase B / R2 実装と検証

2026-12-17 JST · `alter/circle-model` · [実装 2e8d961](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/2e8d9616f8ef80130d2b009bc0c97e7c64f1c5a7) · [AlterのCI履歴](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/workflows/ci.yml?query=branch%3Aalter%2Fcircle-model)

**提出範囲**　[実装指示](../enterprise-v2/PHASE_B_R2_IMPLEMENTATION_ORDER.md)と[既存の統合要件](../enterprise-v2/PHASE_B_INTEGRATED_REQUIREMENTS.md)に基づく、架空ケースの機能検証。別紙と研究R2原本の照合は[未完了一覧](../enterprise-v2/PHASE_B_R2_INTEGRATION.md)に残した。旧版の検証件数や開発用データをR2の合格件数に加算していない。

- [変更ファイル一覧](phase-b-files.txt) · [背景処理の由来](phase-b-background-provenance.csv) · [画面と操作の記録](pb-evidence/comparison-manifest.json)
- [研究根拠の照合](../enterprise-v2/research/r2-audit/README.md) · [根拠 → 主張 → 要件 → 型 → 画面 → 受入条件](../enterprise-v2/research/r2-audit/traceability.csv)
- [追加契約](../enterprise-v2/PHASE_B_DATA_AND_METRICS.md) · [折衝と同意の型](../../../src/enterprise/case.ts) · [周期のスキーマ](../enterprise-v2/schemas/cycles.schema.json) · [任意持出のスキーマ](../enterprise-v2/schemas/portable.schema.json)
- [既存の合成例](../enterprise-v2/fixtures/) · [今回の開発用対比例](../enterprise-v2/development/scenarios.json) · [R1回収記録](../enterprise-v2/research/runs/HACI-PB-DR-R1-20261217/RECOVERY_MANIFEST.json)

## 操作の入口

Node 24 で `npm ci`、`npm run dev` を順に実行し、表示されるURLに `?model=enterprise` を付ける。初期の公開版はパラメータなし、Phase Aは `?model=circle`。この変更はAlter専用で、main、既存Pages、元のSiteは更新しない。

### 12週間を約2分20秒で見る

日本語かEnglishを選び「12週間の自動デモ」を開始する。全21場面、最後を除き各7秒。詳細を開くと停止し、前へ、再開、次へ、手動への切替ができる。デモ内の架空の選択・同意は手動に移らない。手動と自動を切り替える際はセッションを作り直す。

1. [本人の希望](pb-evidence/enterprise-ja-1280-worker.png)と[職場の事情](pb-evidence/enterprise-ja-1280-org.png)を別に確認する。受講許可があっても、問い合わせを引き受ける人が必要になる。
2. [面談前のサークル](pb-evidence/enterprise-ja-1280-circle.png)の03で目的を比較し、[議題](pb-evidence/enterprise-ja-1280-agenda.png)から[変更点](pb-evidence/enterprise-ja-1280-diff.png)と[再承認](pb-evidence/enterprise-ja-1280-agreement.png)を読む。両者の署名後にも提供の確認が残る。
3. [計画](pb-evidence/enterprise-ja-1280-plan.png)は本人の教材試行と、職場の時間枠・問い合わせの代替担当・通常業務の延期または再配分に分ける。6周期で24目標、各2欄の計48欄。元の12週例の12目標・24観測レコードを参照し、追加12目標の24欄は未入力。元データの未観測も数値で埋めない。
4. [経過](pb-evidence/enterprise-ja-390-timeline.png)、[手順の試行](pb-evidence/enterprise-ja-390-assets.png)、[独立した架空集計](pb-evidence/enterprise-ja-390-hr.png)から[本人の記録](pb-evidence/enterprise-ja-390-report.png)へ進む。[持出し](pb-evidence/enterprise-ja-390-export.png)はプレビューのみで終わる。[最後の画面](pb-evidence/enterprise-ja-390-future.png)は将来の統計利用の説明。実際の推薦や外部AIへの送信はない。

| 時点 | 何を確認するか | 日／英の操作証跡 |
|---|---|---|
| D0　1月4日 | 架空の開始日。計画と参加の判断を分ける | [日](pb-evidence/enterprise-ja-390-plan.png) · [EN](pb-evidence/enterprise-en-390-plan.png) |
| D14　1月18日 | 本人の試行は3/4。資源提供とは別の記録 | [日](pb-evidence/enterprise-ja-390-rate.png) · [EN](pb-evidence/enterprise-en-390-rate.png) |
| D28　2月1日 | 職場の時間枠について記録する | [日](pb-evidence/enterprise-ja-390-cycle2.png) · [EN](pb-evidence/enterprise-en-390-cycle2.png) |
| D30　2月3日 | 独立した予定。架空の報告あり。実施日・確認者・工数を推測しない | [独立記録の手動試験](../../../tests/e2e/enterprise-cycle.spec.ts) |
| D42　2月15日 | 第3周期で縮小を選択。次の周期から分母が4から3に変わる | [日](pb-evidence/enterprise-ja-390-cycle3.png) · [EN](pb-evidence/enterprise-en-390-cycle3.png) |
| D56　3月1日 | 職場の3/3と本人の2/3を併記する。平均しない | [日](pb-evidence/enterprise-ja-390-cycle4.png) · [EN](pb-evidence/enterprise-en-390-cycle4.png) |
| D70　3月15日 | 自動で負荷を上げず条件を見直す | [日](pb-evidence/enterprise-ja-390-cycle5.png) · [EN](pb-evidence/enterprise-en-390-cycle5.png) |
| D84　3月29日 | 職場から見た試行の未観測を保持。6週・12週の任意回答を分離 | [日](pb-evidence/enterprise-ja-390-cycle6.png) · [EN](pb-evidence/enterprise-en-390-cycle6.png) |

### 手動で同意と再承認を試す

1. 「役割を切り替えて操作」から本人Wで「勤務時間内に学ぶ」を開く。模擬音声の文字起こしを使い、修正または却下を試す。確認後は自分だけで続ける、保留、別経路、辞退、終了も選べる。
2. 共同調整の場合は「職場と条件を調整する」を選ぶ。宛先、目的、定型文、期間を確認し同意する。職場調整担当Oに切り替え、独立に入力を確認する。条件付き回答の例を入れ、依頼別に条件を確認して面談前の版を固定する。
3. Wに戻り「表示する画面」で面談を選ぶ。協議例の下書きを確認して記録するか、開催せずに進む経路を選ぶ。保留で未確定の入力は引き継がない。別途決裁が必要な条件はWが現行版を選んで決裁者Aに許可し、Aが決裁する。
4. 変更点の画面でWが目的を確認する。Oに替えて同じ画面で目的を確認し計画を承認する。Wに戻って同じ版を承認する。フォローへの参加と対象を本人が選び、周期ごとに条件を確認する。
5. 各側で観測を入力し、共有したい観測だけを選ぶ。フォローを止めても過去の共有を撤回できる。Wが共有範囲で職場への同意を撤回した後、Oの一覧と検索に同じケースが残らないことを確かめる。外部に保存済みのファイルを消去する機能はない。

## 設計判断と検証の範囲

- 調整アプリは架空のロール切替を使うクライアント内実演。D0の相談領域、D1の本人原文、D2の調整情報、D3の部署の記録、D4の集計、D5の持出を分離。権限投影後に一覧・件数・画面・検索・印刷データを構築する。画面に表示されない情報も配布コードやメモリには存在するため、実データには使えない。
- Wは本人用入力と選択した定型文を区別する。Oは許可された依頼と業務記録、Hは担当相談と許可された相談項目、Aは本人が選択した現行版の別途決裁条件に限る。Rは独立の合成集計、Xは操作種別と時刻などのメタデータ。別担当にはケースを渡さない。架空の照合日はD0、期間外の拒否を別途関数で検証した。業務用自由文への誤入力を自動で検出する機能はない。
- R2-N11は同意履歴、変更、撤回、ケースを非共有で続ける経路で確認。旧版の承認や過去の観測の共有を更新版へ自動転用しない。R2-N14は支援の知識・権限・資源等の障壁と対応を記録する。R2-N17は予定、提供可能、提供の記録と両者の報告を分け、実施指標から効果を推定しない。
- 持出はUC-013の本人のみ。固定の非機微情報と許可された本人の数値に限定する。宛先と項目選択、確認、別途同意後のローカルJSONだけに対応。プレビューの有効時間は24時間とした。人事の集計では小集団や補数等を抑制するため10件の閾値をデモに採用した。再識別リスクを実運用で評価した値ではない。
- [再利用方針](../REUSE_POLICY.md)に従い、基準は `37787e98db191d2f94606d16388853b1ffbf45e7`、対象は `2e8d9616f8ef80130d2b009bc0c97e7c64f1c5a7`。接続した背景処理を[CSV](phase-b-background-provenance.csv)に分類。混在するUI・辞書・静的例・試験・証跡を除外し、重複を除いた到達コードの行数を実測していないため分子・分母・率は各N/A。旧計測器と旧数値を変更していない。

## 受入結果

既存条件ごとの自動試験と画面確認の範囲を示す。EC-BとMBの欄は同じ証跡が扱う契約の対応先。独立のR2試験表を実行した件数には含めない。

| 条件 | 判定と対象 | 対応 |
|---|---|---|
| PB-AT01 | 既存Circleの36件、UC-013自動、日英・3幅の回帰が通過。画素差は下記 | EC-A、EC-B03 |
| PB-AT02 | W/Oを別の入力に限定。原文と訂正の非共有、拒否、模擬入力、Oの独立目的を確認 | EC-B01、MB01 |
| PB-AT03 | 許可した範囲だけの議題、前後版、判断者、保留、非開催、未解決、撤回後の表示制限を確認 | EC-B01・03・08、MB01・07 |
| PB-AT04 | 計画の同じ版への承認、外部決裁、条件不足、改版後の再承認を確認 | EC-B03・04、MB01・02 |
| PB-AT05 | 未入力、0、未観測、機会なし、未提供、部分提供、辞退、期間未到来、上限超過、定性、分母の検証 | EC-B05・06、MB02・03 |
| PB-AT06 | 6周期、縮小、報告差、D84未観測、独立したD30記録と任意観測を確認 | EC-B04・05、MB04・05 |
| PB-AT07 | 同じ定義・期間・版での比較、本人と職場の可視範囲、個別撤回、離脱後の撤回を確認 | EC-B07・08、MB03・07 |
| PB-AT08 | 学びの分離、障壁対応、試行と再利用証拠、独立集計、小セルと補数の秘匿を確認 | EC-B04・06、MB06 |
| PB-AT09 | 固定6件とUC-028・029・003・006で保留、再相談、非共有、辞退、終了を分けた。実際の法定・臨床経路への接続は対象外 | EC-B02・10、MB05 |
| PB-AT10 | 個別・集計・監査の投影、印刷用DOM、検索、同意の期限と撤回、ローカルJSON内容を確認。プリンタ未使用 | EC-B01・09・10、MB07 |
| PB-AT11 | 最終場面に将来構想のみを表示。選択頻度から効果を導かず実統計を起動しない | MB08 |
| PB-AT12 | 日英1280/390/320、200%相当のCSS拡大、詳細とフォーカス復帰、キーボード、タッチ模擬、長文、動きの軽減をChromium系で確認 | EC-B10、MB06・07 |
| PB-AT13 | 日英で仮想時計を進め自動21場面を完走。戻る、停止、再開、詳細中の停止、手動・役割・ケースの分離を確認 | EC-B10、MB01 |
| PB-AT14 | 既存4ファイル、36件と研究回収記録、根拠対応34行を照合。R2原本の参照整合はBLOCKED | 研究監査、MB01 |

[入力と権限の試験](../../../tests/domain/enterprise-case.test.ts) · [観測の試験](../../../tests/domain/enterprise-cycles.test.ts) · [組織と持出の試験](../../../tests/domain/enterprise-assets.test.ts) · [既存データの試験](../../../tests/domain/enterprise-fixtures.test.ts) · [導線と権限](../../../tests/e2e/enterprise-flow.spec.ts) · [手動の周期](../../../tests/e2e/enterprise-cycle.spec.ts) · [手動の資産・出力](../../../tests/e2e/enterprise-assets.spec.ts)

## 画面比較

[撮影スクリプト](../../../scripts/capture-enterprise.mjs)で修正前後のGitアーカイブを個別にビルド。Chrome 159.0.8154.60、DPR 1、動きの軽減、日英、PC 1280×960、モバイル相当390×844・320×768。PNG 120枚全件で保存後のSHA-256、画像幅と描画幅を確認。実機の計測はしていない。

| 比較 | 変更前のA | 変更後のA | 追加したB |
|---|---|---|---|
| 日本語の入口 | [PC](pb-evidence/before-ja-1280-entry.png) | [PC](pb-evidence/after-ja-1280-entry.png) | [PC](pb-evidence/enterprise-ja-1280-entry.png) |
| 英語のサークル | [PC](pb-evidence/before-en-1280-circle.png) | [PC](pb-evidence/after-en-1280-circle.png) | [PC](pb-evidence/enterprise-en-1280-circle.png) |
| 日本語の半円 | [本人](pb-evidence/before-ja-390-circle.png)・[職場](pb-evidence/before-ja-390-organization.png) | [本人](pb-evidence/after-ja-390-circle.png)・[職場](pb-evidence/after-ja-390-organization.png) | [面談前](pb-evidence/enterprise-ja-390-circle.png)・[承認後](pb-evidence/enterprise-ja-390-agreement.png) |
| 最小幅の英語 | [320](pb-evidence/before-en-320-circle.png) | [320](pb-evidence/after-en-320-circle.png) | [320](pb-evidence/enterprise-en-320-circle.png) |

Aは同条件の14組28枚。13組はファイル単位で一致した。英語1280のサークルは1280×2029のうち184画素が異なる。見出し・高さ・操作数は一致。原因は未特定で、完全な画素一致を主張しない。Bは新設した画面のため旧版の対応画面はない。Bの記録は92枚。日英の1280・390は各22枚、320は面談前と初回評価各1枚。別のモードやアプリ間の数値から効率の優劣は推論しない。

| 日本語画面 | 1280での全高 | 390での全高 |
|---|---:|---:|
| 面談前のサークル | 1269 px | 1480 px |
| 面談差分 | 1406 px | 2193 px |
| 初回の観測 | 1333 px | 1877 px |
| 12週の経過 | 1594 px | 2184 px |
| 本人のレポート | 2540 px | 3675 px |

Aの既定経路はPCが54操作、スマホが55操作。Bの撮影経路は言語、開始、一時停止、手動で20回進める計23操作。320は評価までの11操作で撮影を終了。各画面の操作数・高さ・撮影時刻・依存ファイルとビルドのハッシュは[記録](pb-evidence/comparison-manifest.json)を参照。画像撮影時の操作数と人による初見の操作数は別に扱う。

## 再現方法

```sh
npm ci
npm test
npm run build
npx playwright install chromium
HACI_CIRCLE_CAPTURE=1 npm run test:e2e -- --workers=1
HACI_CAPTURE_OUTPUT=./test-results/pb-local node scripts/capture-enterprise.mjs 2e8d9616f8ef80130d2b009bc0c97e7c64f1c5a7
(cd docs/circle-model/enterprise-v2 && shasum -a 256 -c research/r2-audit/inputs.sha256)
```

撮影には上記の2コミットが読める履歴を用意する。インストール済みChromeを使う場合は `HACI_CHROME` に実行ファイルを指定する。ローカルはNode v24.22.2。公開構成で `npm test` は181件合格、既存の非公開入力待ちが3件。従来のローカル研究資料を `HACI_RESEARCH_ROOT` で指定した別実行は195件合格。試験の展開数が異なる。旧資料は研究R2に含めない。入力8ファイルのSHA-256はすべて一致。型検査とビルドは成功。既存の3D描画チャンク約566 kBにサイズ警告が残る。

ローカルのPlaywright全体は **81件合格**（既存68件とPhase B 13件、単一ワーカー、5.7分）。ブラウザの仮想時計でのシナリオ完走と、停止しながら撮った比較画像は別の実行。リモートのCIはこの記録を含む提出コミットで判定する。Alterではプレビューと既存Circleの証跡がActionsに保存され、Pagesへのデプロイは行われない。

## 残っている確認

- [R2の別紙・ZIP・表と試験](../enterprise-v2/PHASE_B_R2_INTEGRATION.md)および[R1の欠損資料](../enterprise-v2/research/r2-audit/README.md)の原本照合。統合指示の報告件数とZIPハッシュを取得済みの値として扱わない。
- 初見の当事者・面談者による理解確認、実機のタッチ、Safari、実際の読み上げ環境。自動試験からは評価しない。
- 心理的抵抗、健康、就業、人的資本、組織の対応能力の変化、最適な観測間隔、因果効果。文献の集団・指標とこのデモの数値を混同しない。
- 全36ケースに12週の実績はない。通し実演はUC-013。Phase Bで手動の入口があるのは固定6件と4件の例外。実認証、データ永続化、実録音、外部送信、実LLM、実際の健康判断・人事査定・自動配置は範囲外。

## 追加実行とCIの追跡

- 実時間の追加確認で、日本語1280pxと英語390pxをローカルビルドの新しいブラウザコンテキストから操作した。時計の置換なしで両方とも21場面、開始から約141秒で末尾に到達。横方向のはみ出し、ブラウザ例外、意図しないダウンロードは検出されず、手動に移った直後は入力と承認が空だった。
- [初回CI](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/runs/49891270079)は、本文中の要件IDの再掲を定義として二度数え、PB-AT14で失敗。要件の箇条書きから3定義を抽出し、すべての本文参照が定義済みであることも検証するようにした。照合する34行、13画面、既存の受入条件とアプリは変更していない。報告追記後、公開構成181件合格・3件スキップ、従来の非公開資料を使った構成195件合格、型検査とビルド成功を再確認した。
