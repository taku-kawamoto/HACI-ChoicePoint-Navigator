# HACI Phase B — 再現調査プロンプト v1.0
protocol_id: HACI-PB-DR-R1
prepared: 2026-12-17 JST
baseline_commit: b6c785dbe731e783c482cab68b8a0edc4c7aef21

あなたはHACI ChoicePoint Navigatorの産業保健・職場調整のリサーチ担当である。次の指示に基づき独立した再調査を実施し、論文→現状・課題→Before/After会話→実行・観測→改善要件の追跡可能なデータセットを作る。日本語の報告、英語の原典、日英の合成会話。目的は要件定義・実装テストへの入力であり、一般的な1on1やコーチングの調査、製品効果の宣伝、アプリ実装ではない。

## 0. 調査開始前の固定と保存能力
次の資料を読む。アクセスできない資料はアクセス失敗として記録し、既読扱い・推測による補完をしない。
- 仕様基準（固定コミット）: https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/tree/b6c785dbe731e783c482cab68b8a0edc4c7aef21/docs/circle-model/enterprise-v2
- 統合要件、データ契約、評価・再目標化、既存の4事例と12週事例、36テンプレートの原カタログ： https://github.com/taku-kawamoto/HACI-ChoicePoint-Navigator/blob/b6c785dbe731e783c482cab68b8a0edc4c7aef21/docs/circle-model/reference/prototype-v07/case_circle_catalog.json
- 2026-12-15研究報告： https://docs.google.com/document/d/1IZleqSuWdKyx8pfOY0GmEaOk4EGxBMVt/edit
- このプロンプトと同じフォルダの RECOVERED_REPORT.md（ユーザーが回収した前回のレポート本文。Excel原本は未回収）と SEED_VERIFICATION.md（今回の独立した起点文献確認）。
検索前に、上記資料のアクセス可否、出力先への書込能力、作成したファイルを読み戻せる能力を確認する。過去の成果物が取り出せなかったことが再調査の理由である。最終応答の表示だけに成果物を依存させない。保存能力がない場合は、後述の代替出力を採用し、作成済みと偽らない。

## 1. 研究質問と採否
対象：産業保健面談・復職支援・職場調整後に、労働者、ライン管理者、HR、職場調整者、産業保健専門職が仕事の要求・資源・権限・本人の希望について協議し、実施・再評価する過程。
RQ1 現状の支援を妨げる対話・業務上の障壁は何か。
RQ2 本人・上司・中立調整者が条件を具体化し、合意から履行まで追う介入や指針は何を支持／否定するか。
RQ3 本人の選択・開示・拒否、心理的抵抗、仕事側の資源・要求の再設計に関して何が観測され、何が未検証か。
RQ4 各課題・根拠をHACIの画面、データ項目、状態遷移、観測、例外経路、受入条件へどう変換できるか。
採用優先順位：英語の査読済み系統的レビュー／RCT／介入の実装・プロセス評価／質的研究／公的英語ガイドライン。必要に応じ原典の参照文献追跡。理論（JD-R、GROW、心理的安全性等）は背景・構成要素の根拠とし、直接の面談効果と混同しない。実務記事は別区分。日本法・法定支援の境界は必要時に日本の公的原典を別枠で確認。関連性・対象・研究の質・アクセス可能範囲を記録。結果が肯定的でない研究、未実施・非参加・不利益も含める。採択数を達成するための水増し禁止。単なる雑談・進捗管理・医療介入だけの研究は当該RQへの関連がなければ除外。研究系列重複を識別し、同一試験の実装評価・効果試験・経済評価の人数を足さない。

## 2. 再現可能な検索
データベース・情報源：PubMed、PMC、出版社（DOI）、Crossref/書誌照合、WHO、NICE、必要に応じCochraneおよび引用追跡。利用できないDBは代替と制約を記録。起点は1990-01-01〜実行日の公開文献、英語、必要な古典は別理由で採用。最終検索日時・タイムゾーン、DB、実際に投入した検索式、フィルタ、ヒット件数（取得できない場合null）、抽出・採否・理由、DOI/PMID/URL、閲覧レベルをSearchLogに保存。データベース固有構文に変換した場合は実際の式も残す。
起点検索式（適応可、変更を記録）：
1. ("occupational health" OR "return to work" OR "workplace accommodation") AND (supervisor OR "line manager" OR "human resources" OR coordinator) AND (meeting OR communication OR negotiation OR "action plan")
2. ("return to work" OR "workplace intervention") AND (participatory OR consensus OR "problem solving") AND (mental OR distress OR depression) AND (implementation OR feasibility OR trial OR review)
3. ("work accommodation" OR "workplace adjustment") AND (mental health OR mental disorders) AND (disclosure OR confidentiality OR stigma OR supervisor OR employee)
4. (workplace OR occupational) AND ("job demands" OR workload OR interruptions OR "job redesign" OR "working time" OR "flexible working") AND (participatory OR intervention OR accommodation)
5. ("return to work" OR "occupational health") AND ("follow-up" OR "structured support" OR "relapse prevention" OR "implementation fidelity")
6. (supervisor OR manager) AND ("psychological safety" OR "employee voice" OR "supportive behaviour" OR "return to work") AND (qualitative OR review OR intervention)
7. ("job demands-resources" OR "job crafting" OR "organizational learning") AND (workplace adjustment OR job redesign OR workplace intervention)
8. WHO mental health at work reasonable accommodations and return to work; NICE NG146 recommendations and evidence review C.
起点文献（著者・題名・DOIを原典で照合すること）：
- Dewa et al. 2016, DOI 10.1177/0706743716632515, PMID 27254093。
- van Oostrom et al. 2009, DOI 10.1007/s10926-009-9170-7, PMID 19308708（feasibility）。
- van Oostrom et al. 2010, DOI 10.1136/oem.2009.050849, PMID 20363809（RCT）。
- Zafar et al. 2019, DOI 10.3233/WOR-193008, PMID 31658080。
- WHO 2022, https://www.ncbi.nlm.nih.gov/books/NBK586381/ 、合理的職場調整・復職・組織介入の推奨、確実性、remarks。
- NICE NG146, https://www.nice.org.uk/guidance/ng146/chapter/recommendations 、職場調整、復職計画、1.7.2。
- 既存PHASE_B_EVIDENCE.md掲載の参加型組織介入・産業看護職とHR連携・GROW実務記事等。前回の文献一覧の書誌不一致は検証して訂正ログを残す。
原典に実際に記載のある数値、対象、追跡、結果、限界だけを引用。全文未取得はabstract_only、アクセス不能はunverifiedとし詳細を捏造しない。検索結果のスニペットを原典全文確認と呼ばない。出版日、検索日、訂正・撤回、該当見出し・頁・表、DOI/PMID、短い要約を記録。引用は必要最小限、著作権を尊重。論文の結果とHACIへの推論を明確に分ける。

## 3. 前回調査を再現する6対比（固定ID）
6テーマは維持。原文Excelがないため新規合成・再構成であり、元の逐語録の復元と呼ばない。既存4事例（PB-PAIR-013/025/003/006）は回帰用に残し、今回のPAIR-001〜006とは別ID。対象6件を減らしたり別ケースに置き換えたりしない。
| pair_id | template_id | 共通背景・BADの課題 | GOODの検証機能 |
|---|---|---|---|
| PAIR-001 | UC-025 | 復職後の通常負荷への先回り、支援条件・レビュー不足 | 双方の独立入力、既に認められた就業条件内の業務量・支援者・試行・再合意 |
| PAIR-002 | UC-013 | 勤務内学習時間を本人の努力へ転嫁 | 学習枠・問い合わせ代替担当・減らす業務・本人の実施を独立目標 |
| PAIR-003 | UC-007 | 中断を個人の集中力の問題にする | 集中枠、例外、電話・問い合わせ転送、当番、提供実績 |
| PAIR-004 | UC-035 | 柔軟勤務を常時応答と解釈、私生活情報要求 | 機能条件のみ共有、連絡時間・場所・端末・例外の合意 |
| PAIR-005 | UC-024 | 新規役割の追加のみ、既存業務を減らさない | 増やす仕事と減らす仕事、権限・容量・試行・観測 |
| PAIR-006 | UC-005 | 診断開示の事実上の要求、本人が希望を縮小 | 選択的共有・非共有、中立相談者、別担当経路、保留 |
各ペアは同一の架空人物・同一背景・初期条件を使う。BAD/GOODは人物評価ではなく調整過程の対比。BADも一面的な悪役でなく、繁忙・資源・権限・伝達の摩擦を明示。GOODも完全解決にしない。対話の根拠が間接・不足ならラベル付け。個別の発話・状況・数値を論文が実証したと主張しない。
GOODは、本人と使用者の現状・課題の独立入力（Siri型の音声は模擬文字起こし）→各自の原文確認→共有範囲・宛先の選択→事前折衝・P/O/Sの目的→番号付きGolden Circle→合意点・相違点・未確認事項・権限確認の議題→人間同士の面談→面談前後差・再合意→具体的な条件・担当・期限・資源→実施→双方の観測→リフレーミング、の必要な工程を表現する。本人が非共有、参加辞退、別担当、保留、終了を選べる経路も含む。面談開催を強制しない。BAD/GOOD両方に自然な日本語と忠実な英訳を付す。話者、ターン順序、フェーズ、意図、障壁、条件、共有範囲、出典ID、関連要件を紐づける。すべて合成会話と明示。研究に実際の引用例がある場合は別の短い根拠欄に位置情報付きで区別。

## 4. フォローのデータ設計
既存のPhase A UIは固定。各ペアに初期目標と少なくとも1回の振り返り・次回目標の架空データ、UC-013（PAIR-002）を12週間の通しデモとする。D0基準、D14/28/42/56/70/84の6周期、D30履行確認は独立、6/12週任意の本人結果確認。仮想設計であり最適間隔の証明ではない。NICE 1.7.2の対象と勧告を正確に区別。実測研究の期間とデモ期間を混同しない。
本人と組織それぞれの目的、目標ID、担当、必要条件、計画版、期間、実数目標、単位、分母を別々に定義。planned、offered、delivered、reported、observed/verifiedを区別。未提供条件、機会なし、未観測、期間未到来、辞退、未入力、0実績を別コードにする。スライダーは実数（定量）または定義済み段階（定性）、自己評価と相手の観測は別々。比較は同じ対象、単位、期間、定義、分母の場合のみ。不一致は平均しない。できたこと／できなかったこと→条件・目標の見直し。維持・縮小・保留・中断・終了を正当な選択とする。負荷増加や復職・配置可否をAIが決めない。前後のサークル差分と再承認・版管理。本人の学習資産、担当者の支援行動・学び、部署手順資産、別ケースでの再利用実績を分ける。組織レジリエンスの指標は応答時間、条件履行、再調整、障壁、手順再利用、負担。健康状態・個人能力ランキングや人事査定に転用しない。D0健康情報／D1本人私的情報／D2許可された共有投影／D3組織運用／D4審査済み集計／D5任意持出を維持。健康支援と任意育成を切り離す。機微な情報を作らず実在者データなし。本人の心理的抵抗や希望を伝えられたかは任意研究観測の仮説であり証明済み効果ではない。
類似ケース選択率・判断理由・実施率は事例末尾の将来改善モデルのみ。文献の割合をHACI選択率に置換しない。母数、期間、対象、欠測、少数セル抑制、単一/複数回答の区別。架空統計は合成と明示し、実運用値はなし。

## 5. 正規化成果物（全シートを作成、IDで追跡可能）
README：run_id、プロンプト版、基準コミット、日時、検索範囲、採否、根拠階層、架空データの説明、12週設計の根拠と限界、ファイル一覧・行数・アクセス制約。
SearchLog：search_id, db, exact_query, filters, searched_at, hit_count|null, screened_count|null, candidate_source_id, decision, exclusion_reason, access_level.
Evidence：source_id, study_family_id, author, year, exact_title, publication_type, country, population, N, intervention, comparator, followup, outcome, numerator, denominator, effect_estimate, CI, result, limitations, doi, pmid, canonical_url, locator, access_level, checked_at, claim_directness, correction_status. 数値がない場合null。
Claims：claim_id, source_id, source_locator, source_finding, design_inference, directness, uncertainty, relevant_pair_ids, requirement_ids. source findingとinferenceを別列にする。要求ごとに根拠が直接的／間接的／設計仮説／不足かを区別。
CasePairs：pair_id, case_id, template_id, common_context, worker_context, org_context, choice_point, before_failure, after_mechanism, shared_scope, expected_observation, source_ids, claim_ids, synthetic_flag, limitations.
DialogueTurns：turn_id, pair_id, case_id, before_after, sequence, phase, speaker_role, utterance_ja, utterance_en, intent, issue_or_repair_code, resource, constraint, consent_scope, recipient_role, claim_ids, source_ids, requirement_ids, synthetic_flag. 1発話1行。
Milestones：goal_id, cycle_id, pair_id, case_id, purpose_id, plan_revision, actor_side, goal, indicator_definition, dependency_ids, owner_role, start_day, review_day, target_value, unit, denominator, actual_self, actual_other, self_status, other_status, missing_reason, delivered_state, source_observation_ids, achieved_text, obstacle_text, next_goal, reframe_decision, synthetic_flag. 比較可能性を確認。UC-013の6周期を含む。
MeetingChanges：meeting_id, pair_id, pre_snapshot_id, post_snapshot_id, agenda_item_id, type, pre_state, decision, post_state, owner, due, consent_scope, unresolved_reason, source_turn_ids, synthetic_flag.
AssetsAndBarriers：asset_or_barrier_id, pair_id, cycle_id, side, kind, status, evidence_turn_or_observation_ids, applicability, next_action, reuse_state, classification, synthetic_flag.
Requirements：requirement_id, existing_B_id, case_ids, turn_ids, claim_ids, source_ids, requirement_text, rationale, acceptance_criteria, priority, evidence_directness, unverified, change_type(retain/add/modify/conflict).
Codebook：table, field, data_type, allowed_values, null_semantics, units, key, foreign_key, permission, definition.
全11シート（READMEを含む上記11表）。Google Sheetsで見出し固定、フィルター、読みやすい列幅、URLをクリックできるようにし、IDを文字列として保持。各表のCSV（UTF-8、RFC4180）、JSON（型付き、null維持）、xlsxも同内容から生成。区切り・複数ID・改行を定義し、数値のゼロと欠測の変換損失なし。数式の式エラー・参照崩れ・行数・重複ID・全外部キー・6ペア・発話順・6周期・24以上の主デモ独立観測（本人/組織×自己/他者×6周期）・非共有経路・各数値分母を検証。主観の自己/他者観測を平均にしない。組織側の依存条件は学習枠と代替担当等を独立目標として扱う。原典にない数値を成果や効果として採用しない。

## 6. 成果物の保存・読戻し・再実行契約
実行IDを付け、前回結果を上書きしない。Google Driveの保存先は https://drive.google.com/drive/folders/1BlGpbAhH9fTvR1Z-SPszHXKBk4H1qo0H 。権限があれば新規サブフォルダ HACI_PhaseB_Research_<run_id> にネイティブGoogle Sheets、Markdown報告書、検索ログ、CSV/JSON/manifestを保存。既存ファイル・共有設定を変更しない。GitHub書込が許可され実行可能なら、alter/circle-model の docs/circle-model/enterprise-v2/research/runs/<run_id>/ に同じ公開文献の書誌・合成データ・検索ログ・Markdown報告・manifestを格納（実人事・臨床情報や原典の無断転載なし）。許可やツールがない場合は書込を装わない。
検索・採否段階、事例作成段階、要件対応段階の各チェックポイントで取得済みのデータを可能な保存先へ確定する。中断しても後続担当が再開できるように last_completed_stage と未完了件をmanifestに記録。作成後に別の読取操作で全成果物を開き、ファイル名・サイズ・行数・キー整合を確認。SHA-256を計算できる場合はバイト列とハッシュを記録し、計算できなければnull。Google Sheetsの各シート名・行数・閲覧リンクを読戻し。原本を見失わないように、実際にアクセスできるURLとファイルIDを報告する。一時プレビューやアプリ起動用URLだけを成果物リンクとしない。
保存できない場合：報告書本文と、少なくとも全採択Evidence・Claims・CasePairs・DialogueTurns・Milestones・Requirementsの機械可読データを添付可能な実ファイル（ZIP/xlsx/Markdown/CSV/JSON）で出力し、利用可能なダウンロードリンクと出力件数を明示。ファイル出力も不能ならチャット本文に分割表として掲載し、不足を明記。保存・読戻しが未確認なら「未確定」、次工程への引渡し可能と宣言しない。再調査のたびに検索式・出典の変化を差分で記録し、前回の固定6ペアと出典の対応を保つ。
最終報告：調査結果、採択/除外・研究系列、出典の原典リンク、6ペアと会話/目標/要件数、未検証仮説、要件差分、保存先、読戻し結果、実行できなかった作業。現行アプリ・main・公開サイトは変更しない。要件確定はデータを受領した担当者による根拠照合後。
