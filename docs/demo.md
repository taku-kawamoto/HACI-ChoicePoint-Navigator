# HACI v0.5 3分デモ / Three-minute walkthrough

[公開デモ / Open the demo](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [操作前後画像 / Comparison images](../public/comparisons/manifest.json)

## 日本語

1. **0:00–0:35　WHYから始める。** 日本語を選び、面談で分かった課題を部署の実行と本人との再確認につなげる理由を読む。「1つのケースで試す」を選び、架空の月次集計ケースを開く。本人は分析を学びたく、部署は集計を引き継ぎたい。勤務内の学習時間、非機密の見本データ、レビュー担当が条件になる。
2. **0:35–1:40　本人の優先事項と、今の条件で試せるかを見る。** 実演では目的を読み、操作を実演して結果を確認する。ハンズオンでは優先順位を動かし、模擬質問が変わることを確認する。「学習枠未確約」を選ぶと、足場は条件付きになり承認できない。条件を戻せば、本人、部署の順に同じ版を承認できる。デモでは保留のまま先に進んでもよい。
3. **1:40–2:20　支援と共有を選び、総括を見る。** 必要なら任意の支援を選ぶ。条件や支援を変えると改版する。共有を実演する場合は、改めて双方が現行版を承認し、本人が直属上司・育成目的・目標／マイルストーン／振り返り日を選んで同意する。上司と人事のプレビューを比べる。総括で実際に選んだ優先事項、版・判断、支援、共有可否を読む。
4. **2:20–3:00　ギャラリーからフォローのWHYへ。** 36候補のうち気になる1件を開く。説明を読めることと、3Dに表示できるための証拠が揃うことは別。最後のフォロー例で、本人は練習したが部署が学習枠を提供しなかったと確認する。面談者は再合意の論点、本人は続行・変更・保留、上司は調整、部署は資源と業務条件の見直しを判断できる。

ガイドでは矢印と必要なスクロールで操作対象を示します。読み終えたら進む方式が標準で、連続自動再生は任意です。停止・再開・前後移動、Esc、説明の再表示が使えます。デモの承認・同意はハンズオンの状態から独立しています。 [チュートリアルの設計](tutorial.md)

## English

1. **0:00–0:35 — Start with WHY.** Choose English and read how HACI connects an issue raised in a consultation with departmental delivery and review with the worker. Choose **Try one case**. The worker wants to learn data analysis and the department wants a reusable monthly reporting handover. Worktime, non-confidential sample data and a reviewer make the trial possible.
2. **0:35–1:40 — Check priorities and feasibility.** In the guided walkthrough, read the purpose, play the action, and inspect the result. In hands-on, change a priority to see a different simulated question. Set learning time to unconfirmed and check why this blocks approval. With confirmed conditions, the worker and the department can approve the same revision. A held plan can still proceed to the recap.
3. **1:40–2:20 — Choose support and sharing, then review.** Support is optional. Changing the plan or support creates a new revision. To show sharing, have both sides approve the current revision and grant permission for the direct manager to see the goal, milestone and review date for development. Compare the manager and HR previews. Read the actual priorities, current revision and decisions, support and sharing outcome in the recap.
4. **2:20–3:00 — Browse one candidate, then read why follow-up matters.** Each of the 36 explanations is available independently of coordinate eligibility. Finish with the fictional worker who practiced even though the department failed to provide promised learning time. The interviewer and worker review the case, the supervisor coordinates priorities and the department reassesses resources. The four-condition study and 30-day delivery measure are proposals for future testing.

The guided mode highlights the action with an arrow and scrolls to the target when needed. Choose when to advance or use continuous autoplay. Pause, resume, use Escape or reopen the explanation. Guided approvals and consent do not carry into hands-on. [Tutorial design](tutorial.md)

## 主要な操作前後 / Four recorded decisions

| 操作 / Action | 日本語 | English | 判断できること / Decision |
| --- | --- | --- | --- |
| 優先事項と質問 / Priority and question | [前](../public/comparisons/ja/goal-priority-before.png) · [後](../public/comparisons/ja/goal-priority-after.png) | [Before](../public/comparisons/en/goal-priority-before.png) · [After](../public/comparisons/en/goal-priority-after.png) | 本人が優先事項を変えると、最初の模擬質問が変わる。 / The worker’s priority changes the first simulated question. |
| 学習時間 / Learning time | [前](../public/comparisons/ja/learning-time-before.png) · [後](../public/comparisons/ja/learning-time-after.png) | [Before](../public/comparisons/en/learning-time-before.png) · [After](../public/comparisons/en/learning-time-after.png) | 学習枠が未確約なら承認できない。部署が提供可否を確認する。 / Unconfirmed time blocks approval. The department checks what it can provide. |
| 同一版の承認 / Same-revision approval | [前](../public/comparisons/ja/same-revision-before.png) · [後](../public/comparisons/ja/same-revision-after.png) | [Before](../public/comparisons/en/same-revision-before.png) · [After](../public/comparisons/en/same-revision-after.png) | 本人と部署が同じ版を承認した時点で合意になる。 / The plan is agreed when both parties approve the same revision. |
| 共有同意 / Sharing consent | [前](../public/comparisons/ja/consent-preview-before.png) · [後](../public/comparisons/ja/consent-preview-after.png) | [Before](../public/comparisons/en/consent-preview-before.png) · [After](../public/comparisons/en/consent-preview-after.png) | 本人が宛先・目的・項目を選び、許可された項目をプレビューで確認する。 / The worker scopes permission by recipient, purpose and fields, then reviews the resulting preview. |

## 比較画像の再撮影 / Recapture

```sh
npm ci
npm run build
npx playwright install chromium
node --experimental-strip-types scripts/capture-v04.mjs
npm run build
npm run test:e2e
```

既存のキャプチャコマンドで、v0.5のビルドを実際にハンズオンで操作します。主要な選択の前後を日英各9組収録し、マニフェストにビルドのハッシュ、ケースID、モード、操作、表示幅、撮影時刻、画像の整合性情報と代替テキストを残します。収録画像は予め撮った例で、現在のセッションで選んだ結果は総括に表示されます。

The existing capture command operates the v0.5 build and records nine actual hands-on pairs per language. The manifest records the entry bundle hash, case ID, mode, action, viewport, capture time, image integrity and alt text. The recap reflects the current session, independently of the recorded examples. [Capture manifest](../public/comparisons/manifest.json)
