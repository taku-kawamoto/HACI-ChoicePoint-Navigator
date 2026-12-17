# HACI — Choice Point Navigator v0.5

[Webデモを開く](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [English README](README.md) · [日本語の構想](docs/HACI_Concept_Overview_JA.md) · [English concept](docs/HACI_Concept_Overview_EN.md) · [3分間デモ](docs/demo.md)

**企業版 v2.4** · [HACI Circle をログインなしで体験する](https://weave-circle-v24-review.dappledlime.chatgpt.site/app/?model=enterprise) · [比較画像と検証結果](docs/circle-model/reports/external-review-2026-12-17/README.md)

産業保健師は既に、面談や支援、職場との調整、介入後の確認を担っています。HACIが調べたいのは、必要と確認した業務調整がどの条件なら部署で実行され、本人が次の選択をできるかです。

ベティ・ニューマンのシステムモデルを手がかりに、本人、対人関係、仕事と組織の条件を一緒に考えます。AIによる継続フォローでは、合意内容と実績を照らし、次に確かめることを整理する役割を想定しています。本人が希望すれば、学びと仕事を続けられる条件を一緒に整える。HACIは、そのための意思決定を架空ケースで試す研究プロトタイプです。 [設計背景と評価計画](docs/why.md#日本語)

## 実演できること

- 日本語／Englishを選び、**WHY／HOW／WHAT**を読んでから、月次集計の代表ケースをガイドかハンズオンで試せます。4ペインの目的、操作、確認した結果を順に案内します。停止・説明の再表示ができ、ガイドとハンズオンの状態は独立しています。
- 本人の優先事項、根拠、部署の資源と制約を確認し、双方が同じ版を承認するか選べます。任意の支援と、本人による目的別の共有同意は別の選択です。保留・辞退・共有なしでも次に進めます。
- Golden Circleの総括は、その場のケース、セッションと計画版を参照します。後日の架空観測と、現在の選択を区別して表示します。
- **36候補**すべての架空ケース説明と一次照合の範囲を閲覧できます。完全ケースゲート通過は**0件**、座標表示可能も**0件**です。各ケースに保留理由があり、既存の3職種の実演では、根拠が揃った場合のみ3Dを使い、WebGLなしでも項目表を利用できます。
- 最後に、本人が練習を進めても部署が約束した学習時間を提供しなかった架空例で、フォローの意味を確認できます。今後の4条件比較と30日実行率の算出方法も示します。 [ケースギャラリーと出典対応](docs/case-gallery.md) · [日英の前後画像と撮影来歴](public/comparisons/manifest.json)

## ローカル起動

CIはNode.js 24を使用します。ローカルは22.12以降で起動できます。

```sh
npm ci
npm run dev
```

Viteが表示するアドレスを開きます。実行中はローカル素材と架空データを使用し、APIキーは不要です。

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## 範囲と検証

このデモは、架空データと模擬AIで任意の育成支援を説明します。3Dは未校正の比較表示で、ロール切替はブラウザ内の権限プレビューです。健康相談そのもの、録音・音声解析、新規の自由文入力、実LLM、本番認証・認可、永続化、利用計測、査定・給与連携は対象外です。実地の効果と初見者による理解確認（AT-10）は未検証です。 [設計](docs/architecture.md) · [検証報告](docs/validation.md)
