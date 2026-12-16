# Circle Model v0.8 再利用計測

接続・受入経路確認済み対象ソースの既存トークン一致率は**25.87%**（6631 / 25632 トークン）。

- 対象アプリcommit `c21c7ef7199aeee58adf5778049d0efdaea32ed0`
- 対象アプリのGit tree `f0e04f44be60088aa882e18ca6e3546bd51a01eb`
- main由来 6478、試作由来 153、未一致 19001
- 実行コードの分類。直接使用 2、改修使用 7、新規 3、対応表で不使用 2
- Node `v24.22.2`、TypeScript `5.9.3`
- 算定方式 `left-to-right-longest-unclaimed-block-v1`。連続8トークン以上、main優先、同じ基準位置と対象位置は各1回。
- 計測器 SHA-256 `52d52975c7f8d0a6b567717b90b6aeed7d70904b4b8004df6ac5ff2ea52ea936`
- 計測設定 SHA-256 `d75f62391af00e3912e437379a24c41d25d28a43f5d8e7d2e5be4e6054f6c8a2`

## 基準と再計算

- `main-v05` `623156bcb96af3904f5bf6c8e54f79c2bc72ff4b`
- `prototype-v07` `8c9c7aa76190ac9efb19ca6f81eeddf0151a7365`

```sh
node scripts/measure-circle-reuse.mjs --manifest 'docs/circle-model/reuse-manifest.json' --target c21c7ef7199aeee58adf5778049d0efdaea32ed0
```

各試作ファイルの照合済みSHA-256、対象ファイルのSHA-256、判定内訳は[JSON版](reuse-report.json)に記録しています。接続先・改修理由・確認経路は[対応表](../reuse-inventory.csv)で確認できます。

## 対象ファイル

| ファイル | 区分 | 対象 | main | 試作 | 受入条件 | 役割・改修理由 |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `src/circle/CircleApp.tsx` | adapted | 7788 | 17 | 20 | CM-01, CM-02, CM-07, CM-09, CM-10, CM-16 | 試作の一問一答と四区画・再選択をReactへ接続。部署欄は明示回答を使い、本人の依頼を引受として転記しない。 |
| `src/circle/CircleGuide.tsx` | adapted | 1102 | 263 | 0 | CM-01, CM-10, CM-16 | 既存の再生状態をCircleの一問一答へ接続。既存の4ペイン向けの案内を持ち込まない。 |
| `src/circle/FollowUp.tsx` | new | 3157 | 0 | 0 | CM-11, CM-12, CM-13, CM-14, CM-15, CM-16 | 新しい観察版と独立した報告の比較を追加。旧軌跡とは記録と判定基準が異なる。 |
| `src/circle/Organization.tsx` | adapted | 1947 | 0 | 0 | CM-03, CM-04, CM-05, CM-06, CM-07 | 試作の組織回答に現状2尺度と未確認、引受と本人への依頼、ケース別の構造化条件を追加。 |
| `src/circle/Sharing.tsx` | new | 862 | 0 | 0 | CM-08, CM-09, CM-15 | 記録ごとの選択を表示する共用UI。共有投影と履歴は既存ドメインへ委譲する。 |
| `src/circle/catalog.ts` | new | 594 | 0 | 0 | CM-10 | 試作の選択肢と本体の出典・限界をIDで照合する薄い接続。元のデータは別集計。 |
| `src/circle/model.ts` | adapted | 3750 | 8 | 133 | CM-03, CM-04, CM-05, CM-06, CM-07, CM-08, CM-09, CM-10, CM-11, CM-12, CM-13, CM-14, CM-15 | 必要依頼IDと目標の依存を試作から継承。非空欄による充足判定を構造化し、実施と観察を追記型の別状態へ拡張。 |
| `src/components/LanguageEntry.tsx` | adapted | 289 | 239 | 0 | CM-01, CM-10, CM-16, CM-17 | 既存の入口から言語選択部を抽出し、版表示と入口の説明文を引数で受け取る。 |
| `src/demo/playback.ts` | unchanged | 2634 | 2634 | 0 | CM-01, CM-10, CM-16, CM-17 | 再生と読み手ペースの操作前後ゲートを同じ実装で処理する。 |
| `src/domain/access.ts` | unchanged | 1814 | 1814 | 0 | CM-08, CM-09, CM-15, CM-17 | 宛先、目的、版、項目、同意の積集合を使う。観察は別の対象IDと指標版で照会。 |
| `src/domain/foothold.ts` | adapted | 1551 | 1450 | 0 | CM-07, CM-08, CM-09, CM-17 | 数量付き資源の既存判定を保持し、組織が明示した非数量の引受を評価する型付き分岐を追加。 |
| `src/domain/revisionEvents.ts` | adapted | 144 | 53 | 0 | CM-08, CM-14, CM-15, CM-17 | 版付きの記録生成を固定ケースの計画管理から抽出し、ケースIDと主体を呼び元から受ける。 |

## 別集計と除外

- ケースは36ID。既存mainギャラリーの36件と試作の36件を同じIDで結合。主張の範囲と不足は既存出典とともに保持。
- v0.7の一問一答・四区画を設計参照にし、Circle用のスタイルを用意。配色やスタイルはコード率から除外。
- 日英の事例表示・出典と固定操作文言、旧回帰試験、追加テスト、比較画像は別集計。
- 試作の参照試験12件は、元のCommonJS境界を設定した一時コピーで実行。改訂版の合格数には加えない。
- `src/main.tsx` 旧モデルを含むVite全体の起動口。分母の起点はクエリ分岐後に遅延読み込みするCircleApp。
- `src/demo/plan.ts` 旧デモ用のアダプター。Circleから実際に呼ぶ抽出先 revisionEvents.ts を対象にし、旧アダプターは重ねて数えない。
- `src/demo/gallery.ts` 既存ギャラリーの静的ケース・出典ラベル経由で参照。Circleで使わない旧集計関数はコード率の対象外。
- `src/demo/galleryData.json` 本文・日英訳・研究資料の静的データ。36ケースを別集計。
- `src/circle/catalog.en.json` Circle選択肢の英語翻訳。コード分子・分母の対象外。
- `src/circle/circle.css` Circleの表示スタイル。実行用ソースの率から除外。
- `docs/circle-model/reference/palette.json` 元の6色とラベルの表示設定であり、ケース・判断・共有には使わない。
- `src/circle/text.ts` 日英の状態文言、言語選択ヘルパー、翻訳型のみ。翻訳資産として扱う。
- `src/services/questions.ts` Circleからは型のみ参照。旧質問生成と固定設定は未接続。
- `src/demo/caseRecap.ts` 旧軌跡の総括。Circleで追記する観察と版の比較では未使用。
- `src/domain/referenceFrame.ts` 旧導線の描画ゲート専用。Circleには未接続で、既存回帰試験の対象。
- `docs/circle-model/reference/prototype-v07/case_circle_catalog.json` 操作選択肢の固定データ。既存36IDの対応を別集計。

## 計測の限界

- 固定基準とのコード由来保持の代理指標。実行カバレッジ、機能完成率、工数削減率、AI寄与率を評価しない。
- 接続単位はファイル全体。ファイル内の全行・全分岐の実行を保証しない。
- 同じ意味でも型付け・責務移動・文言変更で一致が失われる。未一致は新規発明を示さない。
- 対象と対応づけた基準ファイルだけを検索する。8トークン未満や重複するコピーは分子に算入しない。
- この貪欲法は決定的な連続一致を数える。全体で最大となる一致や由来の因果的証明は求めない。
