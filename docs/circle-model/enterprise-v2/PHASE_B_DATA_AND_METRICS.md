# Phase B — 役割別業務・データ契約・指標
本書は DATA_CONTRACT.md と MILESTONE_REFRAMING_SPEC.md のB追加。実装は架空データのみ。主体の同意とアクセス範囲は別に照合し、臨床・法定支援の経路は別運用。

## 1. 情報フロー／権限（機能テスト用）
| 情報・操作 | W本人 | H担当保健師 | O指定調整者 | A決裁者 | R人事/改善 | X運用監査 |
|---|---|---|---|---|---|---|
| D0 面談経緯・健康記録 | 開示手続 | 担当・職務範囲 | 不可 | 不可 | 不可 | 原則不可 |
| D1 本人の原文・整理案・私的観測 | 自分の作成・確認 | 別権限/本人許可 | 不可 | 不可 | 不可 | 本文不可 |
| D2 共有調整情報・議題・合意・観測 | 自分への共有＋同意管理 | 目的範囲 | 担当/項目/版/期限 | 決裁に必要な項目 | ケース原文不可 | 監査イベントのみ |
| D3 職場運用・担当者の私的学び | 許可された返答 | 担当/必要範囲 | 自分の担当記録 | 担当決裁 | 許可済み運用項目 | メタデータのみ |
| D4 審査済み手順・集計 | 許可された公開範囲 | 同左 | 同左 | 同左 | 集計・資産の管理 | 集計規程監査 |
| D5 持出許可済み投影 | 選択/確認/出力 | 原則不可 | 原則不可 | 原則不可 | 不可 | 出力イベントのみ |
原則は拒否。D3の私的な管理者学びは別権限を持つ。法定健康確保の必要情報はこの任意開発フローに転記せず、企業規程に沿う別経路。本人の共有撤回後に組織に必要な業務記録が存在する場合は、独立した根拠と目的で保管・開示を管理し、撤回で履行や法定義務を消さない。検索件数・一覧・URL・印刷・キャッシュから機微を推知させない。試作のrole切替は本番認可の証明でない。

## 2. 追加エンティティ（型・参照を明示）
全て既存の tenant_id, case_id, episode_id, template_id, actor_ref, classification, provenance, created_at, revision を適宜継承。記録・観測・予定時刻を分離。
| Entity | 主なフィールド |
|---|---|
| ContextDraft | context_id, side, source_kind(text/simulated_transcript), original_ref, current, issue, desired_change, constraints[], available_resources[], choice_point, status(draft/confirmed/rejected), confirmer, revision |
| ChoiceEvent | choice_id, offered_option_ids[], catalog_version, picked_ids[], mode(single/multiple), reason_codes[], selected_at, phase, decision(accept/change/hold/decline/no_share), confirmed_by |
| NegotiationSnapshot | snapshot_id, plan_revision, purpose_versions, request/response_refs[], worker_choice_ref, grant_refs[], approval_state, stage(pre_meeting/post_meeting), content_hash |
| MeetingAgenda | agenda_id, snapshot_ref, item_id, type(agreement/difference/unknown/authority/next_action), source_refs[], draft_status, role_projection, confirmed_by |
| MeetingOutcome | meeting_id, agenda_id, occurrence_status(planned/held/deferred/not_held), attendee_roles[], agenda_outcomes[], revised_snapshot_ref, confirmations[], reason |
| Cycle | cycle_id, start_day, end_day, start_date, review_date, status, plan_revision, purpose_refs[], predecessor_cycle_id |
| Goal | goal_id, cycle_id, side, purpose_id, action, actor_ref, depends_on[], indicator_version, target_value|null, unit, denominator, definition, period, owner, review_at |
| RatingObservation | rating_id, goal_id, plan_revision, context_revision, reporter, perspective(self/other), reference_period, state(reported/unobserved/no_opportunity/not_applicable/declined/not_entered), actual_value|null, unit, evidence_refs[], achieved_text, obstacle_text, classification, share_grant_ref|null |
| ReframeProposal | proposal_id, based_on_observation_ids[], barrier_ids[], old_goal_ids[], proposed_goal_changes[], condition_changes[], decision, accepted_by[], next_plan_revision|null |
| Barrier | barrier_id, type, source_observation_ref, confirmed_state, action_owner, response, closed_at|null |
| SupportAsset | asset_id, owner_side, kind(worker_learning/manager_learning/department_procedure), purpose_id, applicability, approved_scope, evidence_refs, version, state(candidate/confirmed/tested/reuse_verified), reuse_event_refs[] |
| AggregateRecord | metric_id, definition_version, cohort_key, period, numerator, denominator, missing_count, suppressed, source_batch_id, classification=D4, synthetic |
| AssistEvidence | choice_id/metric_id, cohort_definition, window, count, denominator, selection_mode, uncertainty, missingness, suppression_reason, synthetic, evidence_type |
| ExperienceFeedback | question_version, reporter=worker, stage(pre/post), answer|null, state, optional, classification=D1 or separately approved research |
承認・同意・実施の状態機械は既存規約を継承。サイクルは draft→conditions_pending→agreed→active→reviewed→reframed/closed。hold/decline/private/stopは有効分岐。面談が開催されなかったことを開催済みにしない。旧版は参照、変更に再承認。AI案は draft、観測の事実確定や決裁を代行しない。

## 3. 指標辞書（提案・測定契約）
D0/14〜84、D30履行確認は別。目標の達成率は actual/target×100（target>0、同じ単位・期間・意味・版の場合のみ）。100%超も実数と割合を区別し表示。ordinal は段階の意味のみ、任意の百分率へ変換しない。未観測等はnull＋状態。条件が異なれば変更注記・並列表示、因果効果にしない。
| ID | 指標 | 分子/分母・単位 | 欠測・留意点 |
|---|---|---|---|
| M-W-TRIAL | 本人の実践回数 | 実際の試行回数/合意回数 | 中断の有無など定義を先に確認。相手が見た分は別値 |
| M-O-SLOT | 職場が提供した条件 | 実際に利用可能だった枠/合意枠 | 予定しただけの枠は分子に含めない。双方の報告差保持 |
| M-O-RESP | 回答時間 | 依頼の受領から初回の内容ある回答までの時間 | 未回答は打切り/件数別掲。自動受領通知は回答としない |
| M-30 | 30日以内履行確認 | 30日以内に対象条件の実施確認ができたケース/起点時点で調整必要と確認された対象ケース | 対象は事前定義。未確認・非参加・撤回を状態別に集計できる範囲で明示。合意済み分母は別指標。架空デモと将来研究を区別 |
| M-REPLAN | 再折衝 | 再調整が必要と確認されたケースのうち新条件を双方が確認/同対象 | 保留・別経路・未確認を分ける。再合意を強制しない |
| M-ASSET | 手順資産の利用 | 別ケースで確認された手順再利用件数/再利用の適用機会として事前に定義された件数 | 下書き、試行、確認済み再利用を区別。機会不明なら率なし |
| M-BURDEN | 負担・工数 | 本人が任意選択した負担尺度、部署調整に要した分数、他者への業務移転記録 | 本人私的尺度はD1。他者へのしわ寄せを成果にしない |
| M-VOICE | 対話経験 | 希望を伝えたと感じた/拒否可能と感じた等の同一質問の前後段階 | 任意。評価尺度として未検証、欠測・拒否を0としない、個人査定なし |
| M-WB | WB | 任意の本人報告、研究で選んだ場合WHO-5等は正規仕様・利用条件別途確認 | 他者評価なし、臨床判定・スライダー点数への混合不可 |
| M-CHOICE | 将来の選択頻度 | 選択した適格ケース数/同選択肢を提示された適格ケース数 | 単一/複数選択区別、期間・母集団・欠測・バージョン明示。頻度は効果でない |
HRダッシュボードは組織単位のD4。閾値は本番審査まで未定、仮想表示の小集団は保守的な最小セル数10という試作ルールを設定し、補集合・繰返しクエリ・他の切り口との照合から推知できるときも秘匿。10以上が匿名性を保証するわけではない。実データの集計はB対象外。1ケースを組織集計の実測に使わない。

## 4. データの品質・研究接続
出典ID、原典URL、該当箇所、対象・研究方法、結果・不確実性、直接性、要件IDを保持。追加調査データの取込前に、source/evidence_id、case_id/template_id、pair_id、turn_id、before_after、actor_role、utterance、issue/repair、source_ids、synthetic/provenanceの対応を検証。知らないID、未確認出典、実在者情報、著作権に抵触する全文逐語録は拒否/隔離。対話本文は合成であると明示し、文献に掲載された会話だと表記しない。
新規fixtureはスキーマを実装時に検証。D1・D3は投影前の合成監査資料でも実画面には権限外表示しない。出力・持出は既存許可リストを適用。将来AIは許可済み集計の説明者で、数値・引用を捏造しない。研究計画は通常支援を維持し、既存報告の4条件比較（通常、本人AI、構造化部署調整、同調整+AI）を候補とする。効果量、信頼区間、欠測・参加選択の偏りは別研究。 
