# HACI Enterprise v2.3 — Phase B

## 3分で検品する

1. `/?model=enterprise` から日本語またはEnglishを選びます。「相談から成果物までの10工程」で全体を確認できます。
2. 手動版でCさんを選び、「架空の相談を試す」を開きます。本人と専門職の例を読み、次の画面へ持ち込む仕事上の希望だけを本人が選びます。職場への共有には工程03で別の同意が必要です。既に相談した・省略・保留・辞退も選べます。
3. 詳細デモの最後の場面「学習成果物の引渡し」で本人を選び、掲載内容のプレビュー、役割としての確認、PDF作成、ダウンロードの順に操作します。職場に切り替えると、新しい確認が必要です。二つのシートで目的、折衝、行動と報告、学びを見比べられます。
4. 手動版で人事を選ぶと、審査済みの手順と独立した架空集計を確認できます。人事には専用の組織学習サマリーがあります。R3の記録はその画面で表示する役割と時点から別のシートを生成できます。

## 実装と検証の境界

①は架空の任意の予防保健面談、②〜⑨は従来の調整と相互確認、⑩は各自が持ち帰る学習成果物です。相談原文の専門職向け領域と本人の機能的な希望を分けています。各PDFは許可済みの表示用データから個別に描画します。16:9の1ページに選択可能な日本語・英語テキストと報告の図表を配置します。仕上がりのプレビューは、同じ描画命令から端末内で生成します。PDFビューアを搭載しないブラウザでも、保存はダウンロードボタンを押したときに始まります。確認・生成・ダウンロード要求は別々に記録します。保存先はブラウザで確認できます。

R1/R2の未回収原本に依存する照合は引き続きBLOCKEDです。R3は独立に再構築した合成データです。ブラウザ自動試験、PDF実体・埋込フォント・描画の検査と、人間による初見理解や実機での検品は別に扱います。実データの記録、外部配布、Phase Cは対象外です。

| FINAL-AT | 検証内容 | 主な検証箇所 |
| --- | --- | --- |
| 01–04 | A/B/Cと10工程、相談の本人申告・体験・非参加、HのD0境界、機能条件の確認と別同意 | `enterprise-consultation.test.ts`・`enterprise-consultation.spec.ts` |
| 05–06 | 日英のW/O/R実PDF、960×540pt・1ページ、明示的な保存と長文・欠測 | `enterprise-learning-pdf.test.ts`・`enterprise-final-handoff.spec.ts`、非公開の描画・抽出記録 |
| 07–10 | P/O/S、関連する同一版・折衝・観測・学習資産の根拠、許可外情報混入の検査 | `enterprise-learning-sheet.test.ts`・`enterprise-learning-pdf.test.ts` |
| 11–14 | 人事の専用入口、D4審査、役割変更・撤回・版変更後の失効、保留・辞退等の終了経路 | `enterprise-learning-sheet.test.ts`・`enterprise-final-handoff.spec.ts` |
| 15–16 | 既存62項目の原文照合、R3読戻し、CI、検品版の操作とDrive保管物の再取得 | 既存受入試験、提出時の非公開照合表・成果物台帳・受領証 |

## English

Start with a voluntary fictional consultation. The worker decides what functional information to enter and separately consents to workplace sharing. The worker and the workplace can each confirm and generate a one-page learning sheet from their own permitted records. HR reviews screened organizational procedures and independent aggregates. A download request does not establish receipt or external delivery.

Run `npm ci`, `npm run build`, then `npm run preview` and open `/?model=enterprise` on the printed URL. The Alter CI workflow runs `npm test` and `npm run test:e2e`. The evidence package records what was generated, stored and independently read back. Final user acceptance remains a separate step.
