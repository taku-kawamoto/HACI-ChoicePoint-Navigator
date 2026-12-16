# Current Phase B entry (2026-12-17 JST)
For a newly authorized Phase B task, use [PHASE_B_CODEX_PROMPT.md](PHASE_B_CODEX_PROMPT.md). The original Phase A instructions below are historical. Phase A is accepted as a fictional pilot; Phase B requirements and synthetic fixtures have been specified, not implemented. No Phase C or publication authorized.

# Codex handoff — HACI Circle v1.1 / Enterprise v2.0
repository: taku-kawamoto/HACI-ChoicePoint-Navigator
branch: alter/circle-model
scope: 要件文書の次に実装する場合の指示。現在は未実装。

まずAGENTS.md、本フォルダ ENTERPRISE_CASE_REQUIREMENTS.md、DESIGN_SYSTEM.md、DATA_CONTRACT.md、fixtures、旧v1.0の受入報告、旧再利用規約、現行のsourceを読む。最新remoteを取得し、mainや他者の変更を上書きしない。基準はv1.0 HEAD 2e91cf53a3c6f982d92c52b2bb523b0edda26c8c。UIは新デザイン仕様を優先し、v0.7の円の意味、一問一答、本人の選択を維持。過去の旧指示のUI制約・再利用率目標・UC-008を主デモにするという記述を復活させない。
**最初の実装はAだけ。** Bは詳細設計済みの次工程だが、Aの確認後に明示された開始指示で着手する。Cは未承認。
A:
- 参照公開資料から抽出した情報階層、番号、単一アクセント、余白、文字組みの新デザイン。ブランド資産をコピーしない。
- CircleDiagramの状態から役割別の番号とキーワードを投影。01〜05の両側対応、06の次の一手、原文・条件・状態・版の詳細を実装。短い表示を生成するために自由文の意味・条件を削除しない。
- PC全体図、スマホ本人／組織の半円2枚。スワイプ・ボタン・キーボード・番号・ページ表示、共通目的の一貫性。全体の短いキーワード確認、詳細へのアクセス。390/320/1280px・200%・日英・reduced-motion。
- フォロー入口は本人が「ここまで／設定／後で」を選択。既存の任意フォローを保持しつつ、初期表示は結果・次の行動、計画の全円は参照できるようにする。実装をBのケース管理まで広げない。
- UC-013自動と36ケース手動を維持。自動が模擬であること、停止・再開・前へ・手動切替時の状態破棄。UC-008/034/003等の回帰、最終選択、承認、同意、非共有、観察ごとの投影の退行禁止。
- 既存の背景処理は適合部分を再利用し由来を記録。再利用率を上げない。UIは作り直せる。
- EC-A01〜04のテスト、既存CI、同ケース・同状態の比較画像（全体、半円1/2、詳細、フォロー入口／結果）、操作の実測を提出。実機・初見者が未実施ならそう記録。UIのスクリーンショットと解説を提出してAの実装を終了する。
B（別工程）：企業内架空アカウントとケースの権限別投影、面談背景、P/O/S目的、サークル→双方向マイルストン→時系列観測→レポート、任意持出JSONを既存UC-013で貫通。非健康情報の分離、本人の比較と組織向け共有比較の分離、職場の支援目的と手順資産、使用者側の学び、観測の根拠と不一致を維持。EC-B01〜10を確認。実データの取込、実LLM、実DB、実認証、外部送信・同期、通知、査定を行わない。試作の役割切替を本番認可と呼ばない。
報告：実装SHA、変更ファイル、確認した要件、画像と根拠、背景再利用の実績、残課題。実装と報告をAlterにcommit/pushし、main/既存Siteは保存。公開は別。Aの受入が済むまではB/Cに着手しない。開発者の自己評価と初見利用者・実効性を区別。

## Phase B 着手時の追加仕様（2026-12-17 JST）
[MILESTONE_REFRAMING_SPEC.md](MILESTONE_REFRAMING_SPEC.md) を必ず併読し、Phase Bについてこの追加仕様を適用する。Phase Aの番号付きサークルと企業向けデザインを保持。Phase Bの設計を追加しただけであり、実装開始の指示ではない。
