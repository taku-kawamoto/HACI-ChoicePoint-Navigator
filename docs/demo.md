# HACI v0.4 デモガイド

[公開デモ](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/)

本人が学びたいことと部署の仕事をつなぎ、試せる育成計画を考えるデモです。**Choice Point** は選択が生まれる局面、**Foothold** は本人と部署の両方に価値があり、実行条件を確認できる仕事の候補です。例では、本人のデータ分析学習と部署の月次集計の引き継ぎを、架空データを用いたテンプレート試作で結びつけます。

## AI自動デモ

最初に「日本語」または「English」を選び、次に「AI自動デモを見る」を選びます。最初のポップアップは、本人の目標、キャリア軌道マップ、根拠と意思決定、項目別比較・分布の4画面の役割を説明します。

標準のチュートリアルでは、**目的を読む → 操作の実演を選ぶ → 確認済みの結果を見る → 次へ**と進みます。操作する場所へスクロールし、スポットライトと矢印で具体的なボタンや選択欄を示します。操作前と操作後の説明、短い「入力 → 操作 → 出力」が、何が変わったかを伝えます。読み終わる前に次へ進むことはありません。詳しい理由・判断主体と、収録済みの前後画像は展開して読めます。[チュートリアルの要件](tutorial.md)

連続自動再生を選ぶと、従来どおり自動で実演し、確認を通過した手順の比較表示を8秒以上維持します。操作バーから停止・再開・前後移動・最初からを選べます。Escでも一時停止できます。再生中の言語変更は現在位置で停止し、案内と画像が選択言語に変わります。

| 手順 | 実演する操作 | 主な確認点 |
| --- | --- | --- |
| D1 根拠と希望 | 開始時の根拠を開き、ウェルビーイングの優先順位を上げ、架空例文の根拠候補を本人として確認する | 先頭の問いが変わる。候補と確認済みの例文を区別する。 |
| D2 足場の条件 | 学習枠未確約と勤務時間条件の衝突を順に選ぶ | 条件付きと未成立を区別する。どちらも本人の承認操作は出ない。 |
| D3 同じ版への承認 | 条件を揃え、本人、部署の順で同じ版を承認する | 片側承認から双方承認に変わる。6か月は合意した計画の時点。 |
| D4 共有範囲 | 直属上司向けに育成計画の3項目を共有し、上司と人事を切り替える | 目標・マイルストーン・振り返り日のみが直属上司に表示される。人事には共有項目がない。 |
| D5 振り返り | Beforeを固定し、もう一方を合意した計画から架空観測へ変更する | 計画と架空の観測を分け、異なる時点は並置する。 |
| D6 任意の支援 | 自己管理に社内・部署AIを追加する | 支援カードと計画版が変わる。旧版の同意では出力できない。 |

自動デモは架空の承認・同意を独立した状態で実演し、ファイルを自動出力しません。「ハンズオンへ」で手動画面に切り替えられます。同じタブですでに手動で編集した計画がある場合は、その計画に戻ります。

## 面接用のハンズオン（約3分）

1. **0:00–0:45　根拠を見る。** 言語を選び、「ハンズオンで操作する」を開きます。Beforeの原文・スパン・確認主体を開き、ウェルビーイングを上位へ動かして、働き方の条件を聞く質問に変わることを示します。
2. **0:45–1:45　足場を比較。** 本人は分析を学びたい。部署は月次集計を引き継ぎたい。学習枠未確約を選んで承認可否を見せ、すべて確認済みに戻します。本人が承認し、組織の折衝画面で部署も同じ版を承認します。
3. **1:45–3:00　支援・共有プレビュー。** 本人に戻り、直属上司と育成計画を選択します。目標・マイルストーン・振り返り日の共有に同意し、直属上司のプレビューを開きます。人事へ切り替えると共有なしと分かります。時間があれば、Beforeと合意した計画・架空観測の違いを比較表で示します。

「誰が受け取り、判断し、振り返るか」の説明では、本人・面談者・上司・人事・社内／部署AI・Personal AIの役割と、振り返りで確認することを読めます。面談者への共有例は産業保健師の権限で、本人が面談中に自分の画面を見せる行為とは区別します。

X・Y・Zは架空ケースの可視化用の暫定指標で、時点は別に指定します。WebGL非対応時も、比較表、3×5分布、ノードボタンを使えます。画面の操作結果、架空の実施記録、将来の実運用で調べる支援効果はそれぞれ別です。このデモから因果効果や実運用での妥当性は確認できません。

## English walkthrough

Choose **English**, then **Watch the AI-guided demo** or **Try it yourself**. The guided mode first explains the four panes, then walks through **purpose → operation → verified result**. In its default tutorial, choose when to watch an action and when to move on. A spotlight identifies the relevant control. Reasons and recorded before/after screens can be expanded separately. Continuous autoplay is also available. Use **Pause**, **Resume**, **Previous**, **Next**, **Start over**, or **Switch to hands-on**. Press Escape to pause.

For a three-minute interview, show the **Before** evidence and move **Wellbeing** up to change the mock question. In **Compare footholds**, show why unconfirmed learning time blocks approval. Restore the resources and have the worker and authorized department representative approve the same revision. In **Support & sharing**, grant consent to the direct manager for **Goal**, **Milestone**, and **Review date**. Compare the manager and HR views. The agreed plan and the later fictional observation remain separate. Browser role previews demonstrate the prototype’s sharing logic for synthetic data.

## 比較画像の再撮影 / Recapture

リポジトリ直下で実行します。Chromiumをセットアップ済みならブラウザのインストールは不要です。

```sh
npm ci
npm run build
npx playwright install chromium
node --experimental-strip-types scripts/capture-v04.mjs
npm run build
```

スクリプトはビルド済みの画面をハンズオンで実際に操作し、期待状態を確認してから同じパネルを前後で撮影します。日英それぞれ9組、計36枚のPNGとマニフェストを `public/comparisons/` に保存します。マニフェストにはビルド識別子、架空ケース、操作と期待状態、表示幅、画像ハッシュ、代替テキストが入ります。2回目のビルドで画像を静的配信に含めます。 [収録マニフェスト](../public/comparisons/manifest.json)
