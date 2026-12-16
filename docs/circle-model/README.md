# HACI Circle Model — Alter

産業保健面談の後に、本人の希望と組織が提供する条件をすり合わせ、一つのサークル図と任意のフォローへつなぐ架空デモです。

## 次の実装：v0.9の要件と指示

**UI/UXは、ここで制作したv0.7サークルサイトに統一します。既存コードの再利用は適合する背景処理を対象とし、使用率を高める目標は置きません。**

- [REQUIREMENTS_v0.9.md](REQUIREMENTS_v0.9.md)：参照画面、配色、一問一答、サークル、自動デモ、フォロー、UI-01〜14。
- [CODEX_PROMPT.md](CODEX_PROMPT.md)：次のCodexタスクへそのまま渡す実装指示。
- [IntentDiff：UIと再利用範囲の訂正](intentdiff/2026-12-16-ui-reuse-scope.md)：意図、成果物との差、原因、是正、残る確認。
- [REUSE_POLICY.md](REUSE_POLICY.md)：v2。背景処理の由来記録と、目標にしない使用率。
- [参照サイト](https://haci-v06-action-preview.dappledlime.chatgpt.site/)と[固定ソース](reference/prototype-v07/README.md)。Siteへログインできなくても同梱コードで参照できます。

**現時点で完成したのはv0.9の要件・指示・記録です。v0.9のUI実装・試験・公開はまだ行っていません。** 旧v0.8の画面や合格件数を、v0.9の完了証拠にはしません。

## 現行実装：v0.8自動デモ

- [現行プレビュー](https://haci-circle-alter.dappledlime.chatgpt.site/?model=circle)：本人のChatGPTログインを要するプレビュー。v0.9のデザイン基準ではありません。
- アプリcommit：`ce34295e33bcbea5ead989111d659aa6c03b2f74`。
- CI・配信元commit：`d8ead577961b17a04ff10a490e074cfbf33db1b7`。
- [CI 49773878134](https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/actions/runs/49773878134)：単体120件合格・3件スキップ、画面53件合格、ビルド成功。
- [自動デモの実装記録](reports/autodemo-release.md)と[監査修正](reports/audit-fixes.md)。公開と試験の実績は対象版のものです。

代表UC-008の自動デモと、36ケースの手動操作があります。本人の希望、組織の回答、本人の再選択、図、架空フォローへ進みます。条件未確認、保留、非共有、変化なしを正当な結果として扱います。この機能をv0.9の新UIにも維持します。

## 起動と確認

最新のAlterを取得して、リポジトリの既存環境で実行します。

```sh
npm ci
npm run dev
```

表示されたVite URLに `?model=circle` を付けます。既定ポートなら http://localhost:5173/?model=circle です。v0.9実装後は入口も同じ新デザインに統一します。

```sh
npm test
npm run build
npm run test:e2e
```

ブラウザーのセットアップは実行環境の既存CI・設定に従います。動作試験と参照UIとの比較は別に報告し、未実行の項目は未確認と記載します。

## 履歴として残すもの

- [要件v0.8](REQUIREMENTS_v0.8.md)：継承する状態分離・共有・改版・フォローの契約。
- [旧Codex指示](reference/CODEX_PROMPT_v0.8_2026-12-16.md)と[旧再利用規約v1.1](reference/REUSE_POLICY_v1.1_2026-12-16.md)：原文保存。
- [旧再利用レポート](reports/reuse-report.md)、[旧manifest](reuse-manifest.json)、[旧対応表](reuse-inventory.csv)：旧測定範囲の結果。背景処理限定の新指標へ流用しません。
- [人事調整との差分監査](reference/HR_Coordination_Audit.md)、[フォロー設計](reference/Followup_State_Transition_Proposal.md)。

作業先はalter/circle-modelです。main、参照サイト、既存の履歴を保存し、公開先の変更はコードのpushと区別します。
