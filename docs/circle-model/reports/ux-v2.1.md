# HACI Enterprise v2.1　Phase Bの操作と検証

正式要件の受領後に実施した再検証とUC-013の追加デモは [Phase B R3](phase-b-r3.md) に記録しています。

2026-12-17 JST　[監査基準 d901c09](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/d901c0965f4c453d4367a25ab3433ebb1c89a3e2) → [機能と回帰試験 c42ae1f](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/c42ae1f11adc3f4a9f432f695bb46e9b9a315135) → [拡大時の修正を含む撮影版 a9af905](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/a9af905cc2e1d4acff841d15abc0b88b5877f46d)。対象は `alter/circle-model` の `?model=enterprise`。公開サイトとmainへの反映は対象外。

[画面比較42組](ux-v21-evidence/README.md) · [操作証跡と画像のSHA-256](ux-v21-evidence/comparison-manifest.json) · [実時間の再生記録](ux-v21-playback.csv) · [番号表示の調査](ux-v21-audit.md) · [背景処理の採否](ux-v21-background-provenance.csv)

## 最初の3分で見るところ

1. 日本語またはEnglishを選び、「使い方を見る」から始める。最初は静止する。Aさんは集中時間と緊急時の担当、Bさんは柔軟勤務と連絡可能な時間、Cさんは勤務内の研修時間を扱う。場面8で管理職が提供記録を確認し、9・10で人事が支援手順と制度の見直しを考える。場面一覧から直接移動できる。
2. 場面11で「12週間の詳細デモ」を選ぶ。場面一覧の16へ移り、D42を押す。本人の報告は4回中2回で50%。本人の縮小希望と、再承認された次周期の目標3回を見比べる。提供される資源を時間枠・代替担当・業務再配分の間で切り替えても、選んだ日付は変わらない。
3. 「手動で試す」で新しいセッションを開く。Cさんの現状・課題などを選び、文面を確認・修正する。職場への依頼を選んでも別途同意するまで共有は始まらない。「自分だけで続ける」も選べる。職場側で本人の補足や非共有経路が見えないことを確かめる。

**English walkthrough.** Open `?model=enterprise`, choose English and start the self-paced tour. Use the menu to compare the manager's view with HR's separate synthetic cohort. In the 12-week demo, jump to scene 16 and select D42. A worker reports two of four sessions. Read the worker's choice and the next approved target of three. Switch to hands-on to start with empty records. No live case, diagnosis, evaluation or causal effect is represented.

## 受入判定の範囲

実装に使用できたのは今回の依頼本文、要件作成時の概要にあるUX-01〜07、[既存のPhase B仕様](../enterprise-v2/PHASE_B_INTEGRATED_REQUIREMENTS.md)、[R2統合契約](../enterprise-v2/PHASE_B_R2_INTEGRATION.md)、基準版のソースと架空例。要件作成時の説明で挙げられたファイル名は `HACI_PhaseB_UX_Improvement_Requirements_v2.1.md`。作成元専用のダウンロード参照から、この実行環境で本文を取得できなかった。添付一覧、ローカルの関連資料、接続済みDrive、対象ブランチにも原本を確認できなかった。作成や保存の成否は判断できない。

- **U0〜U5の原文上の順序確認はBLOCKED**。基準版の不具合調査後、導入と案内、選択入力、時系列を分担し、結合・回帰試験、再撮影を行った。一部の実装は並行作業。
- **UX-AT01〜18は全項目が原文未照合**。確認済みの概要で動作を検査した。下表の検査は開発側の独立した確認項目であり、受入IDごとの結果の代入は行っていない。原本取得後に条件・証跡・判定を照合する。
- 研究原本の確認も引き続き**BLOCKED**。[R1の77発話、R11・14・17、R2の表と原本の状況](../enterprise-v2/research/r2-audit/README.md)を保持。既存の架空例・回収記録・カタログ計8ファイルはSHA-256一致。観測や同意を追加生成していない。

## 機能別の証跡

| 概要 | 検査した動作 | 結果と根拠 |
|---|---|---|
| UX-01 入口 | 言語選択の後に目的と使い方を提示。説明をスキップして既存の2経路にも入れる。A・B・CはUC-007・035・013。絞り込み前後で表示名とケースが一致 | [入口](ux-v21-evidence/after-ja-1280-entry.png) · [検索・順序の試験](../../../tests/domain/enterprise-intro.test.ts) |
| UX-02 導入 | 11場面、手動送り、戻る、一覧、再表示、任意の再生と一時停止、速度変更、終了。説明から同意や選択を引き継がない | [日英・3幅の操作](../../../tests/e2e/enterprise-ux.spec.ts) · [場面11](ux-v21-evidence/after-ja-320-tour-11.png) |
| UX-02 詳細案内 | 21場面。自動の位置移動を撤去。明示的な「対象へ」で円の03や選択中のグラフへ移動。ホイール、詳細操作、非表示時に再生を止める | [サークル](ux-v21-evidence/after-en-390-circle.png) · [既存の動作](../../../tests/e2e/enterprise-flow.spec.ts) |
| UX-03 選択入力 | 本人と職場で3段階・6項目。複数選択、未定、補足、確認、項目別修正、取消。A・B・C固有の候補あり。旧入力経路も維持 | [選択後](ux-v21-evidence/after-ja-390-pick-review.png) · [選択肢と保存](../../../tests/domain/enterprise-context.test.ts) |
| UX-04 表示 | 数字だけの説明をUIと確認処理の両方で拒否。選択文と報告に日英ラベルを使用。0回などの観測値は別の入力として扱う。通常文が勝手に番号へ変わる現象は未再現 | [旧版の再現](ux-v21-audit.md) · [日英の操作と再同意](../../../tests/e2e/enterprise-context.spec.ts) |
| UX-05 推移 | 目標の破線、本人・職場が報告した値、提供記録、実数表。0、未観測、未確認、未共有を区別。異なる単位・段階は共通の高さに変換しない | [D42](ux-v21-evidence/after-ja-1280-d42.png) · [数値・欠測](../../../tests/domain/enterprise-trend.test.ts) |
| UX-06 履歴 | 日付のボタン、方向キー、実数表、履歴を連動。手動で同じ周期の再調整画面と往復。共有前・共有中・撤回後を表示、読み上げ名、titleで確認。片側承認の次目標を除外 | [操作と失効試験](../../../tests/e2e/enterprise-cycle.spec.ts) · [モバイル表示](ux-v21-evidence/after-en-390-d42.png) |
| UX-07 管理職と人事 | 管理職の例でD56の職場報告と共有された観測を比較し、次の面談で条件を確認。人事は少人数を秘匿した独立集計で共通障壁・手順を検討 | [管理職](ux-v21-evidence/after-ja-390-tour-08.png) · [人事](ux-v21-evidence/after-ja-390-tour-09.png) · [集計の試験](../../../tests/domain/enterprise-assets.test.ts) |

### 判断と情報の境界

本人の入力・補足は本人用、職場の入力は職場用。共有は既存の定型項目を宛先・用途・有効期限・版で制限する。管理職の紹介は職場調整担当の架空例で、管理職一般に新たな権限を追加していない。人事集計から個別記録へは移動できない。

グラフの元データは、閲覧者に許された観測と承認済みの計画から毎回組み立てる。職場の報告を本人が閲覧できない場合、数値・補足・差分を推定せず該当欄は「—」にする。本人から見た提供状況と職場の報告を合算しない。履行の確認、報告、本人の変化は独立した記録。比較可能でない値をつないだり因果関係を評価したりしない。

[再利用規約](../REUSE_POLICY.md)に従い、監査基準と撮影版の関数、利用先、採否、理由と試験を[CSV](ux-v21-background-provenance.csv)に記録。画面・DOM操作・翻訳・データ・試験・撮影は計算から除外。接続した背景処理の重複を除いた行数を独立に計測していないため、分子・分母・率は `null`。旧指標は凍結した。

## 再現方法

```sh
npm ci
npx playwright install chromium
npm test
npm run build
HACI_CIRCLE_CAPTURE=1 npm run test:e2e -- --workers=1
node scripts/capture-enterprise-ux.mjs a9af905cc2e1d4acff841d15abc0b88b5877f46d
(cd docs/circle-model/enterprise-v2 && shasum -a 256 -c research/r2-audit/inputs.sha256)
```

撮影には基準版と撮影版の履歴が必要。両者のGitアーカイブから独立してビルドする。インストール済みChromeを使用する場合は環境変数 `HACI_CHROME` を実行ファイルに設定する。

## 2026-12-17 の検証記録

- macOS、Node v24.22.2、Chrome 159.0.8154.60。TypeScript型検査・Viteビルド成功。従来の3D描画チャンク566.26 kBにサイズ警告あり。
- 公開構成で単体試験211件合格・3件スキップ。非公開の旧資料を `HACI_RESEARCH_ROOT` で指定した別実行で225件合格。手計算と原文対応の試験展開数が異なる。両実行を合算せず、旧資料をR2の検証に使用していない。
- 日英の比較を各1280×960、390×844、320×768で撮影。30経路・522操作・180枚。7画面×2言語×3幅の42組、旧版の数字入力再現12枚、新版の追加84枚。全66場面のチュートリアルで水平・垂直方向のはみ出しとスクロール位置を確認。全画像のハッシュを再読込し、撮影時と配信用のビルド51ファイルの一致を確認。
- 詳細デモのタイマーと操作を分離。狭幅で明るい強調色と白文字の重なりを解消した。390px・CSS 200%拡大で固定ガイドがD42を覆う問題を追加で再現し、狭い表示領域では固定を解除した。日英の再試験でD42選択と資源切替後のD28選択が成功した。
- [実時間の再生記録](ux-v21-playback.csv)は仮想時計を使わず、別々のブラウザコンテキストで取得。場面あたり7秒でチュートリアルを自動再生し、場面11で詳細デモを選択した。両言語とも11場面と21場面を順番に通過。日本語1280×960では211.2秒、英語390×844では211.1秒で完了した。各場面の確認時にスクロール位置は0、横はみ出しなし。意図しないダウンロードとページ例外は0件。手動に移ると原文は空、承認済みの計画への導線もないことを確認した。経過時間はページを開く準備を含む観測値。
- [Playwrightの試験別一覧](ux-v21-e2e.csv)は105件合格、失敗・スキップとも0件。標準ポート4183、1ワーカー、6.1分。選択入力8件、ガイドとグラフ16件を追加し、既存の手動フォロー試験も強化した。Phase Aと36件の回帰を含む。初回の並行作業中に旧v0.4の日本語比較画像で5秒待ちがタイムアウトしたため、途中実行を集計から除外し、修正版で全件を実行し直した。旧試験の条件と待ち時間は変更していない。

## 未検証・制限

- 正式なUX受入原文と研究原本の照合は前述のとおり保留。初見者による理解確認、実機、Safari、スクリーンリーダーでの実利用、支援効果は未検証。自動操作の成功から推定しない。
- 36件はPhase Aのカタログ。Phase Bの手動経路は既存の10テンプレート、詳細デモはUC-013。クライアント内の架空セッションで、実際の本人認証、サーバー側のデータ分離、永続化、録音、外部AI連携、労務上の自動判定、実送信は行わない。Phase Cは対象外。
- CIの結果は提出コミットに対応するGitHub Actionsの実行記録を参照。AlterのCIはプレビュー用成果物を生成する。公開サイトのデプロイは対象外。
