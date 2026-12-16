# Phase B / R2 統合契約　2026-12-17

この文書は受領した[実装指示](PHASE_B_R2_IMPLEMENTATION_ORDER.md)を [Phase B統合要件](PHASE_B_INTEGRATED_REQUIREMENTS.md) に追加する実装用の差分。別紙 HACI_PhaseB_R2_Integrated_Requirements.md は添付に存在せず未照合。以下は開発側記録。INT-ATの原文や研究表を復元したものではない。

仕様基準 b6c785dbe731e783c482cab68b8a0edc4c7aef21 以後の変更は研究回収記録と目次。着手時のAlter 37787e98db191d2f94606d16388853b1ffbf45e7 に両者を維持。Phase Aの36件と直接入口を保ち、企業向けは独立した架空セッションで扱う。

- [受入条件](PHASE_B_CODEX_PROMPT.md)・[計測](PHASE_B_DATA_AND_METRICS.md)・[権限と持出し](DATA_CONTRACT.md)・[見直し](MILESTONE_REFRAMING_SPEC.md) を継承。P・O・Sの目的確認と担当者の決裁、同じ版の承認、同意、提供、観測を分ける。
- R2-N11 は宛先、目的、版、項目、期限と撤回を照合する。議題や検索・印刷も許可された情報から作る。非共有のまま進める。
- R2-N14 は支援知識、決裁権限、資源を変えうる業務条件として記録する。担当者の能力点に換算しない。
- R2-N17 は履行プロセスと本人の変化を別に読む。予定・提供可能・提供の記録と二人の報告は独立。報告だけで履行や効果を確定しない。
- UC-013のD14〜84は6周期に本人の教材、時間枠、代替担当、業務の延期・再配分を置く。24目標×2観測欄。D30確認は独立。6週・12週の本人報告は任意。期間はデモ設定。既存[12週例](fixtures/UC-013-phase-b-12weeks.synthetic.json)は各周期2目標。新たな2目標の観測内容を研究実績から補完しない。
- [R1回収](research/runs/HACI-PB-DR-R1-20261217/RECOVERY_MANIFEST.json)・[原典との対応](research/r2-audit/README.md)・[開発用データ](development/) を区別。R1の77発話とR11・14・17の原文は未取得。R2の追加3要件は別契約。
- 添付、ローカルの作業資料・ダウンロード、接続済みGoogle Driveの名称・HACIフォルダ、GitHubの対象リポジトリのブランチ・履歴・リリースを確認した。研究ID HACI-PB-DR-R2-20261217 の実ファイルを確認できず、ZIPハッシュ、JSON・Excel・CSV・manifestの整合、実データのスキーマ・件数・鍵・日英発話・根拠対応、PHASE_B_CODEX_REQUIREMENTS_R2.md と別紙INT-AT01〜12の原文突合は個別にBLOCKED。アプリの試験結果を研究表の検証には用いない。
