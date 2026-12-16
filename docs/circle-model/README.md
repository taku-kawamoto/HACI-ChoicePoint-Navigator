# HACI Circle Model — Alter v0.8

本人の希望と組織の調整条件を一つの図で確認し、実施後のウェルビーイング・学習の変化まで追う、HACIの別開発ラインです。

**現在の状態：改訂要件・再利用方針・Codex実装指示を格納した段階。v0.8のアプリ実装はまだありません。**

| 項目 | 内容 |
|---|---|
| 開発ブランチ | `alter/circle-model` |
| 本体の基準 | main `623156bcb96af3904f5bf6c8e54f79c2bc72ff4b` |
| 操作・表示の参照 | 独立v0.7試作 `8c9c7aa76190ac9efb19ca6f81eeddf0151a7365` |
| 作成日 | 2026-12-16（日本時間） |
| 今回の出口 | 別ブランチでの実装・検証・再利用記録。mainへの統合・公開切替は別の段階 |

## 読む順番

1. [改訂要件定義](REQUIREMENTS_v0.8.md)
2. [既存コードの再利用と使用率の記録規約](REUSE_POLICY.md)
3. [再利用候補の対応表](reuse-inventory.csv)
4. [Codexへ渡す実装指示](CODEX_PROMPT.md)

## 引継ぎ資料

- [計測設定](reuse-manifest.json)と[実装前の記録](reports/reuse-report.md)。使用率はN/Aです。
- [v0.7参照ソースと36ケース](reference/prototype-v07/README.md)。既知の監査指摘を含む参照資料です。
- [サークル要件の前版](reference/Golden_Circle_Requirements_v0.7.md)
- [人事調整との差分監査](reference/HR_Coordination_Audit.md)
- [フォローと状態遷移の提案](reference/Followup_State_Transition_Proposal.md)

Codexはこのブランチから作業を始め、既存のReact / TypeScript / Viteとドメイン層へ接続してください。設計・コード・試験の重複を避け、利用した出典と改修理由を記録します。
