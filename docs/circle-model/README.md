# HACI Circle Model — Alter v0.8

産業保健面談を起点に、本人の希望と部署が提供できる条件を一つの図にまとめる架空デモです。本人・組織それぞれの現状と次の案を読み、合意した場合も保留・非共有を選んだ場合も、実施や変化を確認する観点を選べます。

2026-12-16の監査で見つかった、最終目標と図の不一致、組織向けフォローの時点混在を修正しました。[監査指摘への修正と検証](reports/audit-fixes.md)から、対象アプリcommitと追加した回帰試験を確認できます。

## 起動する

`alter/circle-model` をチェックアウトし、Node.js 22.12以上で既存アプリを起動します。CIはNode.js 24を使用します。

```sh
npm ci
npm run dev
```

Viteの起動先URLに `?model=circle` を付けます。既定のポートでは [http://localhost:5173/?model=circle](http://localhost:5173/?model=circle) です。言語を選び、WHY・HOW・WHATの説明から「自動デモを見る」または「自分で操作する」へ進みます。画面上部の既存モデルへのリンクで、これまでのデモに戻れます。

自動デモはUC-008を9段階で実演し、目的・操作・結果を示しながら図と架空フォローまで進みます。一時停止・再開・前へ・最初から・一段ずつの進行を選べます。「自分で操作する」へ切り替えると、デモの回答や観察を引き継がずに始めます。未確認の条件が残る例なので、保留も結果として表示し、改善したという架空の結論を足しません。

- UC-008では本人への早期報告の依頼を入力し、最終決定者と回答期限が未確認に残ることを見ます。
- UC-034では代案を選び、組織の報告と本人が受け取った条件の違い、WB、学習、次の選択を並べます。
- UC-003・006・010では共有しない、UC-036では終了する選択を試せます。計画の共有同意と観察の共有同意は別に操作します。

GitHub Pagesの従来モデルはmainから配信されています。Circle v0.8の納品先は `alter/circle-model` です。自動デモの公開・検証情報は [autodemo-release.md](reports/autodemo-release.md) を参照してください。

## 検証する

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

`tests/domain/circle-model.test.ts` と `tests/e2e/circle-model.spec.ts` が新しい状態と導線を確認します。画像の再取得には `HACI_CIRCLE_CAPTURE=1 npm run test:e2e -- tests/e2e/circle-model.spec.ts` を使います。実行結果は[検証記録](reports/validation.md)に記載します。

独立試作の参照テストは、試作を一時ディレクトリへコピーし、元のCommonJS実行形式を指定すると再現できます。アーカイブの実行結果は試作の記録です。改訂版の受入結果は本体のドメインテストとブラウザーテストで確認します。

```sh
circle_archive_dir=$(mktemp -d)
cp -R docs/circle-model/reference/prototype-v07/. "$circle_archive_dir"
printf '%s\n' '{"type":"commonjs"}' > "$circle_archive_dir/package.json"
node --test "$circle_archive_dir/tests/domain.test.cjs"
```

## 仕様と既存コードの使用

- [改訂要件とCM-01〜18](REQUIREMENTS_v0.8.md)
- [実装指示](CODEX_PROMPT.md)と[トークンの計測規約](REUSE_POLICY.md)
- [モジュール別の使用・改修理由](reuse-inventory.csv)
- [計測設定](reuse-manifest.json)と[再利用報告](reports/reuse-report.md)。報告から対象アプリcommit、分子・分母および再計算コマンドを確認できます。
- [v0.7参照ソースと36ケース](reference/prototype-v07/README.md) · [人事調整との差分監査](reference/HR_Coordination_Audit.md) · [フォローと状態遷移の提案](reference/Followup_State_Transition_Proposal.md)

本体の固定基準はmainの `623156bcb96af3904f5bf6c8e54f79c2bc72ff4b` です。独立試作の固定基準は `8c9c7aa76190ac9efb19ca6f81eeddf0151a7365` と同梱スナップショットの各ファイルのハッシュです。
