# v0.7 Circle試作の参照スナップショット

独立したSite試作の手書きソースと36ケースを、GitHubだけで参照できるように保存しています。mainへ統合済みのアプリではありません。

- source commit：`8c9c7aa76190ac9efb19ca6f81eeddf0151a7365`
- 元のプレビュー：<https://haci-v06-action-preview.dappledlime.chatgpt.site/>
- ファイルの由来・SHA-256：[SOURCE.json](SOURCE.json)
- 操作データ：[case_circle_catalog.json](case_circle_catalog.json)
- 手書きUI・条件判定：`dist/app.js`、`dist/engine.js`
- 旧試験：`tests/domain.test.cjs`

ここでの `dist` は独立試作で手書きしたソースの保存場所です。本体のViteビルド出力へコピーせず、必要な責務をReact / TypeScriptへ移植・接続してください。データJSとJSONは同一カタログの参照形式であり、二つの独立した36ケースではありません。

## 既知の監査指摘

`responseReady` の入力有無の確認だけでは依頼条件への回答が保証されません。UC-008では、本人へ早期報告を求める回答を、最終決定者・回答期限の提供と扱わないでください。回答本文が空の場合の原依頼文へのフォールバック、要約での `targetObject` の転記も修正対象です。

既知の欠陥を含む参照資料なので、スナップショット自体を書き換えて解消したことにせず、移植先と新しい受入試験で修正します。

旧 `.test.cjs` は現在の本体Vitest設定（`tests/**/*.test.ts`）には含まれません。旧試験の成功だけで改訂要件の充足と報告しないでください。

このフォルダ自体は本体実行コードの再利用率の分母に含めません。実際に移植・接続した対象コードだけを対応表で参照します。
