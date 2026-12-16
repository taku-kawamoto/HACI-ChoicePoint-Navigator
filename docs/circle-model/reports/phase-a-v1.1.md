# HACI Circle v1.1 / Enterprise v2.0　Phase A 実装・受入記録

**対象は架空の面談後に職場の条件を調整する画面。** 既存のUC-013「勤務内の学習枠を実際に確保する」を使い、本人の希望、組織の引受、未確認の条件、次の担当者を番号で追えるようにした。コードと比較画像は `alter/circle-model` に提出。初見者の理解確認は未実施。Phase B・C、mainへの統合、既存Webサイトへの配信は行っていない。

- 比較元 [v1.0 2e91cf5](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/2e91cf53a3c6f982d92c52b2bb523b0edda26c8c) に続く[要件版 dd54877](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/dd54877657584ba2e05c2ff291776b8a5933be66) を起点とした。
- [画面・受入テスト 59f49bc](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/59f49bc1fbf9db4d2a38b8163e227282f7d82ec1) と [ガイド注視位置と半円実演 15d8ce9](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/15d8ce9137d2e095ed6c36f5506733a31dfeb724) に続き [PCの折返し 00a22bf](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/commit/00a22bf390893371891b965f0d31807d2e3d62bf) を修正。撮影・検証対象はこの修正版。[実装差分と全変更ファイル](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/compare/dd54877657584ba2e05c2ff291776b8a5933be66...00a22bf390893371891b965f0d31807d2e3d62bf)
- [業務要件](../enterprise-v2/ENTERPRISE_CASE_REQUIREMENTS.md)・[デザイン仕様](../enterprise-v2/DESIGN_SYSTEM.md)・[実装範囲](../enterprise-v2/CODEX_PROMPT.md)・[判断記録](../enterprise-v2/DECISION_RECORD.md) を適用。[データ契約](../enterprise-v2/DATA_CONTRACT.md) と [架空ケース](../enterprise-v2/fixtures/UC-013-enterprise.synthetic.json)・[持出し例](../enterprise-v2/fixtures/portable-followup.synthetic.json) は次工程の境界を確認するために読んだ。

## 画面を試す

Node.js 24で `npm ci`、`npm run dev` の順で実行し、表示されたローカルURLに `/?model=circle` を付ける。言語を選び「1つのケースで試す」から自動デモへ。番号を開いて一時停止し、詳細を閉じて再開できる。手動に切り替えると架空の承認や同意を含むデモの状態は消える。

1. **本人と組織を対応づける。** PCでは01の本人から同じ番号の組織へ、行ごとに下に進む。01 現状 → 02 現在の対応 → 03 希望と支援目的 → 04 次の方法と依頼 → 05 本人の選択と組織の引受。中央の共通WHYは文面の確認状態を示す。組織独自の支援目的は未確認のままにした。
2. **約束を確かめる。** 05の組織側を開き、勤務内30分、当番交代、教材と質問先について依頼ごとに原文と条件を読む。06で担当と日程を見る。同じ版への双方承認、本人の共有同意、実際に提供されたかの確認は別々に扱う。
3. **本人がフォローを決める。** 「今回はここまで」「実行・振り返りを設定」「後で決める」から任意で選ぶ。終了や保留では記録・共有・通知は増えない。画面内での選択はセッション限り。フォローは直近の結果と次の選択から始まり、「計画を見る」で版を確認できる。
4. **一致しない報告を読む。** 架空例では部署は「提供」、本人は「一部提供」。本人は学習を試し、負担に変化がなく、「条件を変える」を選ぶ。効果や因果関係を推定しない。

## 同一ケースの画面比較

### 1280px　計画版18の双方承認後

| v1.0　長文を左右に配置 | v1.1　同じ番号で左右を対応づけ、06に担当・期日を表示 |
|---|---|
| ![旧版のサークル](v11-evidence/v10-ja-1280-circle.png) | ![新版のサークルと次の一手](v11-evidence/v11-ja-1280-circle.png) |

### 390px　1/2 本人と 2/2 組織

| [v1.0 全体](v11-evidence/v10-ja-390-circle.png) | v1.1 本人 | v1.1 組織 |
|---|---|---|
| ![旧版の全体表示](v11-evidence/v10-ja-390-circle.png) | ![本人半円と06](v11-evidence/v11-ja-390-circle.png) | ![組織半円と06](v11-evidence/v11-ja-390-organization.png) |

画面内で半円を切り替えても閲覧者は変わらない。両面の共通目的と06は同じ。「全体をキーワードで見る」で左右の要点をまとめて読める。組織向けの権限プレビューは別の表示経路である。

### 390px　原文・参加の選択・結果

| 05の詳細 | フォロー入口 | 次の選択と両者の報告 |
|---|---|---|
| ![組織の回答原文](v11-evidence/v11-ja-390-detail.png) | ![参加の選択肢](v11-evidence/v11-ja-390-follow-entry.png) | ![1月31日の架空の振り返り](v11-evidence/v11-ja-390-review.png) |

### 比較画像76枚の索引

各欄の旧・新は同じ状態。本人と組織を分けて撮影した4枚は新版のみ。入口は言語選択後。詳細は旧版の回答展開と新版の組織05のダイアログ。全体ページ、該当区間の縦方向の切出し、詳細の表示領域を使い分けた。スクロール可能な原文の続きは操作して確認できる。

| 言語・幅 | 入口 | 折衝 | 全体／本人 | 組織 2/2 | 詳細 | 06・フォロー入口 | 結果 |
|---|---|---|---|---|---|---|---|
| JA 1280 | [旧](v11-evidence/v10-ja-1280-entry.png) [新](v11-evidence/v11-ja-1280-entry.png) | [旧](v11-evidence/v10-ja-1280-negotiation.png) [新](v11-evidence/v11-ja-1280-negotiation.png) | [旧](v11-evidence/v10-ja-1280-circle.png) [新](v11-evidence/v11-ja-1280-circle.png) | 同一画面 | [旧](v11-evidence/v10-ja-1280-detail.png) [新](v11-evidence/v11-ja-1280-detail.png) | [旧](v11-evidence/v10-ja-1280-follow-entry.png) [新](v11-evidence/v11-ja-1280-follow-entry.png) | [旧](v11-evidence/v10-ja-1280-review.png) [新](v11-evidence/v11-ja-1280-review.png) |
| JA 390 | [旧](v11-evidence/v10-ja-390-entry.png) [新](v11-evidence/v11-ja-390-entry.png) | [旧](v11-evidence/v10-ja-390-negotiation.png) [新](v11-evidence/v11-ja-390-negotiation.png) | [旧](v11-evidence/v10-ja-390-circle.png) [新](v11-evidence/v11-ja-390-circle.png) | [新](v11-evidence/v11-ja-390-organization.png) | [旧](v11-evidence/v10-ja-390-detail.png) [新](v11-evidence/v11-ja-390-detail.png) | [旧](v11-evidence/v10-ja-390-follow-entry.png) [新](v11-evidence/v11-ja-390-follow-entry.png) | [旧](v11-evidence/v10-ja-390-review.png) [新](v11-evidence/v11-ja-390-review.png) |
| JA 320 | [旧](v11-evidence/v10-ja-320-entry.png) [新](v11-evidence/v11-ja-320-entry.png) | [旧](v11-evidence/v10-ja-320-negotiation.png) [新](v11-evidence/v11-ja-320-negotiation.png) | [旧](v11-evidence/v10-ja-320-circle.png) [新](v11-evidence/v11-ja-320-circle.png) | [新](v11-evidence/v11-ja-320-organization.png) | [旧](v11-evidence/v10-ja-320-detail.png) [新](v11-evidence/v11-ja-320-detail.png) | [旧](v11-evidence/v10-ja-320-follow-entry.png) [新](v11-evidence/v11-ja-320-follow-entry.png) | [旧](v11-evidence/v10-ja-320-review.png) [新](v11-evidence/v11-ja-320-review.png) |
| EN 1280 | [旧](v11-evidence/v10-en-1280-entry.png) [新](v11-evidence/v11-en-1280-entry.png) | [旧](v11-evidence/v10-en-1280-negotiation.png) [新](v11-evidence/v11-en-1280-negotiation.png) | [旧](v11-evidence/v10-en-1280-circle.png) [新](v11-evidence/v11-en-1280-circle.png) | 同一画面 | [旧](v11-evidence/v10-en-1280-detail.png) [新](v11-evidence/v11-en-1280-detail.png) | [旧](v11-evidence/v10-en-1280-follow-entry.png) [新](v11-evidence/v11-en-1280-follow-entry.png) | [旧](v11-evidence/v10-en-1280-review.png) [新](v11-evidence/v11-en-1280-review.png) |
| EN 390 | [旧](v11-evidence/v10-en-390-entry.png) [新](v11-evidence/v11-en-390-entry.png) | [旧](v11-evidence/v10-en-390-negotiation.png) [新](v11-evidence/v11-en-390-negotiation.png) | [旧](v11-evidence/v10-en-390-circle.png) [新](v11-evidence/v11-en-390-circle.png) | [新](v11-evidence/v11-en-390-organization.png) | [旧](v11-evidence/v10-en-390-detail.png) [新](v11-evidence/v11-en-390-detail.png) | [旧](v11-evidence/v10-en-390-follow-entry.png) [新](v11-evidence/v11-en-390-follow-entry.png) | [旧](v11-evidence/v10-en-390-review.png) [新](v11-evidence/v11-en-390-review.png) |
| EN 320 | [旧](v11-evidence/v10-en-320-entry.png) [新](v11-evidence/v11-en-320-entry.png) | [旧](v11-evidence/v10-en-320-negotiation.png) [新](v11-evidence/v11-en-320-negotiation.png) | [旧](v11-evidence/v10-en-320-circle.png) [新](v11-evidence/v11-en-320-circle.png) | [新](v11-evidence/v11-en-320-organization.png) | [旧](v11-evidence/v10-en-320-detail.png) [新](v11-evidence/v11-en-320-detail.png) | [旧](v11-evidence/v10-en-320-follow-entry.png) [新](v11-evidence/v11-en-320-follow-entry.png) | [旧](v11-evidence/v10-en-320-review.png) [新](v11-evidence/v11-en-320-review.png) |

### 測定条件と結果

[操作スクリプト](../../../scripts/capture-phase-a.mjs) が両コミットを別々の一時ディレクトリに展開し、同じ依存ロックでビルドした。Chrome 159.0.8154.60、Node.js 24.22.2、DPR 1、動きを抑える設定、各版の既定配色で比較。標準色の変更も比較に含む。[撮影台帳](v11-evidence/comparison-manifest.json) にSHA、ファイル寸法、操作数、各バンドルと画像のSHA-256を収録した。

手動経路で why-01 → UC-013 → W1 → R1・R2 を選択。提案に同意。繁忙度と充足度は未確認。両依頼に架空例の回答を入力し、G1で進め、双方が目的を確認し同じ計画版18を承認。計画と観察の共有なし。2027年1月4日と31日の架空観察を記録した。自動デモは別の操作履歴であり、手動経路の版番号とは異なる。

| 幅×高さ（CSS px） | 日本語の図の高さ 旧→新 | 英語の図の高さ 旧→新 | 日本語の結果上端 旧→新 | 英語の結果上端 旧→新 |
|---|---:|---:|---:|---:|
| 1280×960 | 968→623 | 1064→623 | 1245→295 | 1341→295 |
| 390×844 | 1580→705 | 1964→705 | 1807→272 | 2237→329 |
| 320×768 | 1826→796 | 2224→860 | 2053→364 | 2496→405 |

図の高さは承認後の図本体を計測し、06や画像の余白を含まない。狭い画面では旧版は両側、新版は本人側1枚。組織側は390pxで日英とも728px、320pxで日819px・英952px。狭い画面では縦スクロールが必要な場合がある。結果上端は文書の先頭から最新の振り返りまでの距離。

言語選択から双方承認まで全条件で **54操作**。詳細の開閉と観察2回まで含めると旧版は76操作、新版はPCで76、モバイルで77。両半円を見るために1回切り替えた。クリック、チェック、選択、フィールド入力、Escapeを各1回とし、スクロール・撮影は除いた。測定したのは画面上の距離とスクリプトの操作数。人の所要時間や理解度は未測定。

## 機能の受入結果

| 基準 | 結果 | 確認内容 |
|---|---|---|
| EC-A01 | 自動試験通過 | 日英各1280・390・320px。PCは両側を01から順にTab移動。狭い幅は片側01〜05と共通06。左右タッチ、縦移動での誤切替防止、ボタン、矢印キー、ページ表示、共通WHYと同意の維持。 |
| EC-A02 | 自動試験通過 | 全36ケースの固定ラベル対応。番号・役割の読み上げ用名称、出所・原文・状態・版・担当・期日、変更後の否定条件、Escape後のフォーカス復帰。共有範囲と受け手を切り替え、人事の項目制限、撤回、本人メモと未共有の条件・観察が組織画面に出ないことを確認。 |
| EC-A03 | 比較・開発者確認済み、初見者は未実施 | 比較画像76枚を作成。組織への依頼と引受、確認された共通目的と組織側の未確認事項、提供報告の差、次の担当を画像で点検。初見者の読順と意味の理解は別途確認が必要。 |
| EC-A04 | 自動試験通過 | UC-013の10段階を同一画面で日英とも完走。Playwrightの仮想時計で自動進行、停止、再開、前へ、再実演、詳細閲覧、手動への破棄を検証。モバイルでは承認の前後で本人から組織へ切替。 |

主なテストは [固定ラベル](../../../tests/domain/circle-keywords.test.ts)、[読順・半円・原文・共有・参加](../../../tests/e2e/circle-enterprise.spec.ts)、[自動デモ](../../../tests/e2e/circle-autoplay.spec.ts)、[選択と保留](../../../tests/e2e/circle-selection.spec.ts)、[観察別の権限](../../../tests/e2e/circle-followup-history.spec.ts)、[既存ケース](../../../tests/e2e/circle-model.spec.ts)。36件は手動で選択できるカタログと日英ラベルの網羅を確認した。全分岐を36件で手操作した実績はない。

| 追加のブラウザ画像11枚 | 内容 |
|---|---|
| 自動デモ | [日本語PC・円](v11-evidence/autodemo-ja-diagram.png)／[完了](v11-evidence/autodemo-ja-follow-up.png)・[英語390px・組織](v11-evidence/autodemo-en-diagram.png)／[完了](v11-evidence/autodemo-en-follow-up.png) |
| CSS拡大 200% | [日本語1280](v11-evidence/product-ja-1280-zoom200.png)・[390](v11-evidence/product-ja-390-zoom200.png)／[英語1280](v11-evidence/product-en-1280-zoom200.png)・[390](v11-evidence/product-en-390-zoom200.png) |
| 回帰 | UC-008 [条件未確認](v11-evidence/uc008-conditions-unconfirmed.png)・[条件記入](v11-evidence/uc008-conditions-specified.png)／UC-034 [相違する実施報告](v11-evidence/uc034-follow-up-reports.png) |

[追加画像の台帳](v11-evidence/browser-manifest.json) は撮影元コミット、寸法、SHA-256を記録。CIも実行ごとに同じ11種類を別ファイルとして保存する。

## デザインの確認と残る判断

- [設計書の公開資料分析](../enterprise-v2/DESIGN_SYSTEM.md) に沿い、章と番号、主題・要約・原文の階層、細い罫線、単一のアクセント、本人と組織の対応を採用した。図はHACI用に描いた。参照企業のロゴ・書体・写真・コピーは使用していない。
- Phase Aで操作できる「本人の提案／組織の回答／本人の選択／フォロー」を進行表示に使う。組織画面は中立色。個人の6色設定は本人側の見た目だけに反映。半円は図の表示領域が704px未満になると切り替わり、拡大時にも1列に流れる。
- 相対輝度から計算した白背景とのコントラスト比は、本文15.98、補助文字6.99、既定アクセント・フォーカス7.37、操作境界4.20。任意6色の各アクセントと対応する淡色の最小比は4.61。日英の3幅でCSS拡大200%時の文字枠と横方向のはみ出し、動きを抑える設定、キーボード順、操作名を試験した。包括的なアクセシビリティ監査や規格適合認定は行っていない。
- **未実施**　実機スマートフォン、Safari、スクリーンリーダーの音声出力は今回のChrome自動試験の範囲外。タッチはChromiumの入力イベントで検証した。初見者の参加は0人。初見者には説明前に読み始めた箇所と追った順を記録してもらい、その後、本人の希望、部署が引き受けた内容、未確認事項、次の担当と行動、振り返りで変わった条件を自分の言葉で説明できるかを別に確かめる。

## 背景処理の再利用と次工程の境界

[由来・接続・採否のCSV](v1.1-background-provenance.csv) は [再利用規約 v2](../REUSE_POLICY.md) に従う。v1.0の `2e91cf53a3c6f982d92c52b2bb523b0edda26c8c` と実装版 `00a22bf390893371891b965f0d31807d2e3d62bf` の間で、以下の比較に差分がないことを確認した。呼出し元と試験をCSVに対応づけた。

```sh
git diff --exit-code 2e91cf5 00a22bf -- src/domain src/demo src/circle/model.ts src/circle/catalog.ts
```

- **そのまま使用**　既存のケース取得、引受条件の判定、最終選択、同一版承認、同意・撤回・権限、観察ごとの投影、再生制御。UC-008の回答期限と決定権限、UC-034の学習保留、UC-003等の非共有経路も維持した。
- **改修・追加**　`CircleApp`、`Organization`、`CircleDiagram`、`CircleGuide`、`FollowUp`、`ProductReview` とCSSを改修した。`circleReading` が既存の判定を画面用に並べ、`Enrollment` が任意参加を受け付ける。`keywords` は既存IDと短い日英文を結び、`demoConditions` は固定の依頼IDと回答全文が一致する2件だけに短い引受文を表示する。自由記述を変更したら担当と原文への案内を使う。共有・承認の内容は短縮文に置き換えない。
- **計測対象外**　画面、DOMを操作するガイド、表示変換、固定文・辞書、型、テスト、CI、文書、画像、依存物、ビルド出力を除外。背景処理だけの実行範囲を重複なく計数する分母が未確定のため、分子・分母・率はすべて `null`（N/A）。旧計測器・旧報告と参照ソースは凍結したまま。既知の条件判定の欠落があるv0.7のエンジンは接続していない。

**Phase Bは受入確認と別途の開始指示を待つ。** 面談背景、調整サークル、双方の実行マイルストン、観察、学習資産、任意の個人AI向けデータ持出しを1ケースで追う設計。本人の力の変化と、使用者が支援を続けられるようになったかを、それぞれの目的と共通目的に照らして時系列で確かめる。本人の記録と組織へ共有できる比較を区別し、健康支援と任意参加を切り離す。今回はこのケース管理や持出し機能を接続していない。実データ、実認証、DB、外部AI、実送信、査定は対象外。ローカルの役割切替は表示する項目を確かめるためのデモであり、本番の認可機構は備えていない。

## 検証手順とローカル結果

```sh
npm ci
npm test
npm run build
npx playwright install chromium
HACI_CIRCLE_CAPTURE=1 npm run test:e2e -- --workers=1
HACI_CAPTURE_OUTPUT="$(mktemp -d)" node scripts/capture-phase-a.mjs 00a22bf390893371891b965f0d31807d2e3d62bf
```

手元のChromeで確認する場合は `HACI_CHROME` に実行ファイルを指定する。撮影には新旧両コミットのGit履歴が必要。CIの保存先は `circle-alter-preview` と `circle-alter-evidence`。比較画像はこの報告に固定し、CIによる再撮影分は `test-results/circle-v11` に分けて旧版の証拠を保護する。

| 対象 | 結果 |
|---|---|
| 公開ファイルだけのVitest | 125件成功、非公開資料を要する3件スキップ。日英の短縮ラベル等を4件追加。 |
| 既存の非公開フィクスチャを使ったローカルVitest | 139件成功。非公開資料の有無により生成されるテスト数が変わる。公開CIに資料を含めない。 |
| 型チェックと本番ビルド | 成功。既存の別画面用TrajectoryCanvasに500 kB超のVite警告あり。比較撮影の新版とビルドのJS・CSSのSHA-256が全件一致。 |
| CircleのChromium試験 | 36件成功。新規のEC-A01/02に8件。自動デモ3件を含む。追加画像11枚を保存。 |
| 全体Chromium試験 | 15d8ce9で68件すべて成功（1ワーカー、5.6分）。初回の59f49bcでは67件成功。旧v0.4英語ガイドのAT-02/07が比較表示を待つ5秒でタイムアウトした。15d8ce9では撮影と並行せず、旧テストの待ち時間・判定を変えずに全件再実行した。タイムアウトの原因は特定していない。 |

上表はローカル結果。**CIで判明した表示差**　[初回のActions実行](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/runs/49825723488) では67件成功。英語1280pxで組織が記入した任意の引受文を用いるテストの図が720.09pxになり、上限700pxを超えた。比較画像の固定回答とは入力が異なる。記録上、01・04・05でキーワードの折返しが増えていた。修正版では、PCの矢印を見出しと同じ行に配置してその下の幅をキーワードに戻し、上下余白を調整した。文字サイズとテストの基準は維持した。修正版の手元で、日英各17幅（320〜1440px）での詳細の開閉と版・共有状態の維持、印刷用の原文10項目と本人メモの非表示も確認した。

提出コミットのGitHub Actions結果は[AlterブランチのCI履歴](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/workflows/ci.yml?query=branch%3Aalter%2Fcircle-model)で確認できる。Pagesの配信対象はmainに限定される。
