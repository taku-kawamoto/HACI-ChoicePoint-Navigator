# HACI — Choice Point Navigator v0.4

HACIは、本人が選んだ学習目標と部署が提供できる機会を、期限・責任者・成果物のある小さな実践につなぐ研究プロトタイプです。産業保健師・HRBP・組織開発の3職種を、同一の架空ケースで比較します。

[Webデモを開く](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [日本語の構想概要](docs/HACI_Concept_Overview_JA.md) · [English concept overview](docs/HACI_Concept_Overview_EN.md) · [English README](README.md)

最初に日本語か英語を選び、AI自動デモとハンズオンを切り替えます。自動デモは独立した架空ケースを操作し、実画面の前後、判断主体、選択理由を表示します。途中で停止・再開、前後移動、ハンズオンへの切替ができます。 [公開デモ](https://taku-kawamoto.github.io/HACI-ChoicePoint-Navigator/) · [v0.4受入結果](docs/acceptance-report.md)

## 実演できること

- 目標の選択・順位に応じて模擬AIの質問が変わり、架空回答の原文と根拠候補を確認できます。
- 本人の希望、部署の提案、双方が承認した計画、後日の観測記録を区別して比較できます。X・Y・Zは未校正の可視化指標です。
- 足場の成立条件を確認し、本人と部署の双方が同じ版を承認します。支援は6種類から選択・併用でき、不利用も選べます。
- 宛先・目的・版・選択項目・本人同意を照合し、許可された情報だけをJSON／Markdownで出力します。

## 起動

Node.js 22.12以上で `npm ci`、`npm run dev` を実行します。操作は[面接用3分デモ](docs/demo.md)に沿って確認できます。

本デモは架空データ・模擬AIに限定しています。ロール切替はブラウザ内の権限デモです。本番認証、実データ、医療判断、人事査定、報酬連動は未実装です。日英の概念概要は当初の構想を維持し、公開実装を先に示す改訂版です。原本への履歴リンクも掲載しています。実装と検証の詳細は[検証結果](docs/validation.md)に記載します。
