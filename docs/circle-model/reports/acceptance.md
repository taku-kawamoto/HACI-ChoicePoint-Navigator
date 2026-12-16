# Circle Model v0.8 受入確認

## UC-008の監査再現

同梱されたv0.7の `responseReady` は、対応可能を選び、実施担当者・実施時期・確認時期が入力されていれば `true` を返した。「衝突を早めに知らせてほしい」という回答で、最終決定者と回答期限を記入しない例でも再現した。

改訂版の試験では、この回答を「自由回答あり・条件未確認」と表示し、未確認の決定権限・回答期限を個別に残す。本人への依頼と組織自身の引受を別々に表示する。元の希望や依頼文で空欄を埋めない。 [改訂版のドメイン試験](../../../tests/domain/circle-model.test.ts) · [ブラウザー試験](../../../tests/e2e/circle-model.spec.ts)

## 試作参照と既存モデル

同梱v0.7をルートの ESM 設定が及ばない一時ディレクトリにコピーして、同梱試験12件を明示実行した。ルートで直接実行すると、旧 `require` が `engine.js` の CommonJS としての公開関数を得られないため、11件が実行時エラーになる。試作は同梱時のまま保存した。下記12件の合格は改訂版の受入件数に含めない。

```sh
circle_archive_test_dir=$(mktemp -d)
cp -R docs/circle-model/reference/prototype-v07 "$circle_archive_test_dir/"
node --test "$circle_archive_test_dir/prototype-v07/tests/domain.test.cjs"
```

先行実行では既存モデルのブラウザー試験が32件合格した。既存の比較画像は撮影元のv0.5（`623156b`）の記録を検証し、現在のビルドも別途読み込めることを確かめる。 [既存比較画像の来歴](../../../public/comparisons/manifest.json)

## 改訂版のブラウザー確認と撮影

対象アプリは `c21c7ef7199aeee58adf5778049d0efdaea32ed0`。確定ビルドのコピーを配信し、`npm run test:e2e` で既存32件とCircle追加8件の計40件が合格した。

公開前の静的ビルドをローカルで起動し、`?model=circle` の日英入口、ガイドと手動の分離、UC-008の承認と共有、UC-003／006／010の本人だけの整理、UC-034の代案と報告の不一致、UC-036の停止、36IDとケース切替を操作した。計画だけの同意で観察を共有できず、観察2の追加後も観察1に対する共有結果が維持されることを確認した。

390pxの Chromium で、動きの軽減を有効にし、Tabとキーボード操作だけでUC-036の停止まで進めた。別のブラウザー操作で、CSSの表示倍率を200%にした状態でUC-008の入口からフォローの記録までたどり、各画面の横幅が収まることを確認した。6色の選択肢と、部署画面に本人側の配色が継承されないことも確認した。

撮影は2026年12月16日15:35 JST、Chrome 159.0.8154.60、英語の手動モードで行った。ビューポート幅1280px、高さ720pxから画面の全体を記録した。Circleバンドルは `CircleApp-CfAWXh1S.js`、SHA-256は `012747b64a31276ec925ecca6f5a5cddf4a3facb1704ce52e42ad3c1ae1e3e7d`。

| 画面 | サイズ | SHA-256 |
| --- | --- | --- |
| [UC-008 早期報告の依頼のみ](evidence/uc008-conditions-unconfirmed.png) | 1280 × 1545 | `ef38893a0a5ffe4c7f802b673d1735990ccc5a61d32c4c4c522d9a752644fca1` |
| [UC-008 同じ事例で組織の引受・権限・回答期限を記載した質問](evidence/uc008-conditions-specified.png) | 1280 × 1627 | `39061a083d4b85d10cf9bab8dc48eb63dc094c00620e0785d3e6b1689c3a0ae9` |
| [UC-034 フォローで部署と本人の報告が不一致](evidence/uc034-follow-up-reports.png) | 1280 × 1976 | `0c12decdd23a860f2a07a036510fe0faa774bf8169971776d3ed95f624335d24` |

```sh
npm run build
npx playwright install chromium
HACI_CIRCLE_CAPTURE=1 npm run test:e2e -- tests/e2e/circle-model.spec.ts
```

初見の人による理解確認と実地効果は未検証。確認環境は Chromium であり、スマートフォン実機やSafariは未確認。
