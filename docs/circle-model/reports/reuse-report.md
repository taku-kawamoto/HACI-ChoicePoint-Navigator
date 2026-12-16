# Circle Model v0.8 再利用計測

接続・受入経路確認済み対象ソースの既存トークン一致率は**25.90%**（7472 / 28845 トークン）。

- 対象アプリcommit `ce34295e33bcbea5ead989111d659aa6c03b2f74`
- 対象アプリのGit tree `aaf7207772d04ff1843baf082a19103272547877`
- 測定範囲の版 `1.1`（14ファイル）
- main由来 7319、試作由来 153、未一致 21373
- 実行コードの分類。直接使用 3、改修使用 7、新規 4、対応表で不使用 2
- Node `v24.24.0`、TypeScript `5.9.3`
- 算定方式 `left-to-right-longest-unclaimed-block-v1`。連続8トークン以上、main優先、同じ基準位置と対象位置は各1回。
- 計測器 SHA-256 `22b55877c779d6c6fa08627a4812868cda7164ad2b5d4df9fdc1c402788e5f4f`
- 計測設定 SHA-256 `fbf0f8b40bc8c17fe17383bf96a5c519b71df9fc12c4660805c08cf1424d37bd`

## 測定範囲の変更

- 以前の範囲 `1.0`（12ファイル）
- 以前の報告commit `3154b401faaf4b9c7a4958f4e3e0d075d5315ef1`
- 以前の対象アプリcommit `c21c7ef7199aeee58adf5778049d0efdaea32ed0`
- 今回対象に含めたファイル `src/circle/text.ts`, `src/demo/gallery.ts`

ファイル単位の規則に合わせ、翻訳関数を含むtext.tsと、ケース取得経路に接続され集計処理も含むgallery.tsを対象へ戻す。両ファイルは以前のアプリにも接続されており、計測のための実装追加ではない。

以前の12ファイル集計とは測定範囲が異なるため、率の差を再利用の増減として直接比較しない。基準commit・TypeScript版・一致探索アルゴリズムは同じ。比較には同じ測定範囲での再計測が必要。

## 基準と再計算

- `main-v05` `623156bcb96af3904f5bf6c8e54f79c2bc72ff4b`
- `prototype-v07` `8c9c7aa76190ac9efb19ca6f81eeddf0151a7365`

```sh
node scripts/measure-circle-reuse.mjs --manifest 'docs/circle-model/reuse-manifest.json' --target ce34295e33bcbea5ead989111d659aa6c03b2f74
```

各試作ファイルの照合済みSHA-256、対象ファイルのSHA-256、判定内訳は[JSON版](reuse-report.json)に記録しています。接続先・改修理由・確認経路は[対応表](../reuse-inventory.csv)で確認できます。

## 対象ファイル

| ファイル | 区分 | 対象 | main | 試作 | 受入条件 | 役割・改修理由 |
| --- | --- | ---: | ---: | ---: | --- | --- |
| `src/circle/CircleApp.tsx` | adapted | 8165 | 0 | 20 | CM-01, CM-02, CM-07, CM-09, CM-10, CM-16 | 試作の一問一答と四区画・再選択をReactへ接続し、図と共有計画を最終選択へ揃える。今回、既存モデルAPIで架空セッションを更新する自動デモを接続し、組織回答の未確認・保留・図・フォローを実演する。 |
| `src/circle/CircleGuide.tsx` | adapted | 2538 | 397 | 0 | CM-01, CM-10, CM-16 | AutoDemoのガイド責務をCircleへ改修。既存Playbackを使い、目的・操作・結果の表示、操作位置への案内、図とフォローまでの自動進行、一時停止・再開・前手順の再構築・手動切替を接続する。 |
| `src/circle/FollowUp.tsx` | new | 3598 | 0 | 0 | CM-11, CM-12, CM-13, CM-14, CM-15, CM-16 | 固定基準に対して新しい観察版と独立報告の比較を追加したモジュール。観察ごとの部署報告・指標版・計画版・期間と非共有境界を保持する。今回はファイルとAPIを変更せず、自動デモから既存表示を利用する。 |
| `src/circle/Organization.tsx` | adapted | 1947 | 0 | 0 | CM-03, CM-04, CM-05, CM-06, CM-07 | 試作の組織回答に現状2尺度と未確認、引受と本人への依頼、ケース別の構造化条件を追加。 |
| `src/circle/Sharing.tsx` | new | 862 | 0 | 0 | CM-08, CM-09, CM-15 | 記録ごとの選択を表示する共用UI。共有投影と履歴は既存ドメインへ委譲する。 |
| `src/circle/catalog.ts` | new | 594 | 0 | 0 | CM-10 | 試作の選択肢と本体の出典・限界をIDで照合する薄い接続。元のデータは別集計。 |
| `src/circle/model.ts` | adapted | 3750 | 8 | 133 | CM-03, CM-04, CM-05, CM-06, CM-07, CM-08, CM-09, CM-10, CM-11, CM-12, CM-13, CM-14, CM-15 | 必要依頼IDと目標の依存を試作から継承し、構造化した回答判定と追記型の実施・観察へ拡張した。今回はファイルとAPIを変更せず、自動デモから同じ状態更新関数を使用する。 |
| `src/circle/text.ts` | new | 235 | 0 | 0 | CM-01, CM-10, CM-16 | 日英の文言と実行時の翻訳関数が混在するため、範囲1.1ではファイル全体を対象にする。固定基準へのコード対応はなく、新規として扱う。 |
| `src/components/LanguageEntry.tsx` | adapted | 289 | 239 | 0 | CM-01, CM-10, CM-16, CM-17 | 既存の入口から言語選択部を抽出し、版表示と入口の説明文を引数で受け取る。 |
| `src/demo/gallery.ts` | unchanged | 724 | 724 | 0 | CM-10 | 固定mainと同じモジュールを使用。ケース取得経路に接続され、集計処理と文言・型が混在するため、範囲1.1ではファイル全体を一度だけ数える。静的本文のgalleryData.jsonは引き続き別集計。 |
| `src/demo/playback.ts` | unchanged | 2634 | 2634 | 0 | CM-01, CM-10, CM-16, CM-17 | 固定mainと同じPlaybackを無改変で使用。自動デモの操作前後ゲート、タイマーの停止・再開、再構築と手動進行を既存実装で処理する。 |
| `src/domain/access.ts` | unchanged | 1814 | 1814 | 0 | CM-08, CM-09, CM-15, CM-17 | 宛先、目的、版、項目、同意の積集合を使う。観察は別の対象IDと指標版で照会。 |
| `src/domain/foothold.ts` | adapted | 1551 | 1450 | 0 | CM-07, CM-08, CM-09, CM-17 | 数量付き資源の既存判定を保持し、組織が明示した非数量の引受を評価する型付き分岐を追加。 |
| `src/domain/revisionEvents.ts` | adapted | 144 | 53 | 0 | CM-08, CM-14, CM-15, CM-17 | 版付きの記録生成を固定ケースの計画管理から抽出し、ケースIDと主体を呼び元から受ける。 |

## 別集計と除外

- ケースは36ID。既存mainギャラリーの36件と試作の36件を同じIDで結合。主張の範囲と不足は既存出典とともに保持。
- v0.7の一問一答・四区画を設計参照にし、Circle用のスタイルを用意。今回は自動デモの案内・操作位置・フォロー表示に合わせてcircle.cssを改修。配色やスタイルはコード率から除外。
- JSONに分離した日英の事例・選択肢・出典、旧回帰試験、追加テスト、比較画像は別集計。
- 試作の参照試験12件は、元のCommonJS境界を設定した一時コピーで実行。改訂版の合格数には加えない。
- `src/main.tsx` 旧モデルを含むVite全体の起動口。分母の起点はクエリ分岐後に遅延読み込みするCircleApp。
- `src/demo/plan.ts` 旧デモ用のアダプター。Circleから実際に呼ぶ抽出先 revisionEvents.ts を対象にし、旧アダプターは重ねて数えない。
- `src/demo/galleryData.json` 本文・日英訳・研究資料の静的データ。36ケースを別集計。
- `src/circle/catalog.en.json` Circle選択肢の英語翻訳。コード分子・分母の対象外。
- `src/circle/circle.css` Circleの表示スタイル。実行用ソースの率から除外。
- `docs/circle-model/reference/palette.json` 元の6色とラベルの表示設定であり、ケース・判断・共有には使わない。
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
