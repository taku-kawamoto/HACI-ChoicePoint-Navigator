# HACI v2.0 — Case & portable follow-up data contract
設計契約、未実装。既存のCircleStateを廃止する指示ではない。実装時に現行の型・関数・テストと対応づける。実例はすべて架空。企業内本番は別承認。

## 1. 識別子と参照
tenant_id / account_id / role_assignment_id / case_id / episode_id / template_id / purpose_id / plan_revision / request_id / commitment_id / milestone_id / indicator_id / observation_id / asset_id / consent_id / event_id を区別する。既存UC-013はtemplate_id、相談者のエピソード固有のIDと別。推測可能な連番・健康区分をURLに露出しない。表示番号01〜06は読順でありデータの永続IDではない。時刻はISO 8601＋タイムゾーン、観測日と記録日時、期日と実施時刻を別に保存。
各レコードに tenant_id、case_id、権限・目的・分類、作成主体、記録時刻、状態／確認者、出所、revisionを持たせる。臨床参照の存在も公開しない。共有は対象レコードの投影として生成し、アクセス可能な生データのコピーを部門側に広げない。

## 2. エンティティ
| Entity | 主なフィールド | 役割 |
|---|---|---|
| ClinicalEpisode | episode_id, referral_route, interview_type, assessed_by, legal_route, record_ref, policy_basis, date, access_class | 面談に至る経緯と保健記録。専門職用の分離保管。法定経路を別運用 |
| Case | case_id, template_id, account_ref, assigned_participants, lifecycle, visible_context_projection_ref, current_plan_revision | 任意調整のケース。必要最小の背景・選択ポイントへの参照 |
| PurposeAnchor | purpose_id, side(worker/org/shared), wording, confirmed_by, confirmation_state, revision, linked_purpose_ids | 本人と使用者の独立した目的、共通候補。変更は版を更新 |
| CircleDraft | case_id, selected_why/how/what, free_notes, requests, choice, revision | 既存の本人選択・交渉 |
| OrgContext | context_revision, task_scope, period, workload_1_5|null, staffing_1_5|null, current_response | 部署の自己報告。可否を自動算出しない |
| Response | request_id, intent, actual_commitment, request_to_worker, alternative, required_conditions, authority, owner, starts_at, response_due_at, review_due_at, confirmation_state | 依頼と引受を分離。原文をコピーして条件充足扱いにしない |
| PlanRevision | revision, purpose_ids, selected_goal, commitments, proposed_conditions, approvers, status | 目的確認・双方承認と実施を分離。合意された版を固定 |
| Milestone | milestone_id, purpose_id, plan_revision, owner_ref, action, depends_on[], planned_at, due_at, review_at, status, observation_spec_ids[] | 両側の実行計画と依存条件 |
| IndicatorDefinition | indicator_id, version, subject_side, aspect, wording, unit, allowed_values, observation_window, source_rule | 選択した観点。必要時に改版する。統合能力点を持たない |
| Observation | observation_id, milestone_id, purpose_id, plan_revision, context_revision, indicator_id/version, observed_at, reference_period, reporter_role, value, unit, evidence_refs, uncertainty, next_choice | 観測者と事実。本人／部署別で保持 |
| LearningAsset | asset_id, side, purpose_id, source_observation_refs, title, version, classification, review_state, applicability, reuse_event_refs | 本人の学習資産と組織の手順資産を区別。非機密な再利用資産は別審査 |
| ShareGrant | grant_id, grantor, recipient, purpose, resource_id, resource_revision, field_allowlist, valid_from/until, status, revocation_event | 項目・宛先・版・目的の限定。開発／フォロー／外部持出を混ぜない |
| CaseEvent | event_id, actor_ref, event_type, target_ref, prior_rev, new_rev, occurred_at, recorded_at, reason, provenance | 変更と意思決定の履歴 |
| PortableExport | export_id, alias_ids, schema_version, allowed_fields, preview_hash, recipient_class, approved_at, expires_at, limitations, local_receipt | 本人が選んだ外部引継ぎ。社内ID・権限を渡さない |
ClinicalEpisode、保健記録の内容と参照は権限管理のある分離層。Caseに直接raw_note等を複製しない。

## 3. 状態機械と重要な不変条件
Case lifecycle：draft → context_confirmed → negotiating → selected/proposed → approved_plan（必要な場合のみ）→ active_followup → reviewed → replan/closed。private, hold, stop, no_followup, declined は有効な分岐。健康確保経路の状態をこれで終了させない。
Response intent（yes/conditional/no/unknown）≠ 必要条件記載 ≠ 双方承認 ≠ 実施報告 ≠ 実施の確認。本人再選択が変われば図のWHAT、依存条件、承認・共有版を更新。古い承認で新しい計画を有効にしない。署名・法的雇用契約の成立をデモ表示しない。
実行状態：予定／条件待ち／実施中／実施との報告／一部／未提供／未確認／保留／終了。担当者の報告と他者確認は別イベント。観測は reported, observed, verified, unavailable 等の証拠状態、報告者、元の観測日を持つ。自己報告を実証済み事実に昇格させない。
観測の本人比較には共有権限を条件にしない（本人に閲覧権限のある記録のみ）。同一対象・意味・単位・期間定義、時点順序、版互換性をチェック。組織文脈・計画が変わった場合は変更注記＋並列表示で、同じ介入の効果として差分を断定しない。組織向けは各観測ごとに権限投影後、必要な両時点・項目が揃う場合だけ比較。現行 compareObservations() の共有範囲比較をそのまま本人比較に適用しない。
イベントは通常の変更を追記で保持し、訂正は原観測への訂正イベント。利用停止・開示・削除等の権利に対応し、法定保存／保全措置と任意情報の削除を規程に沿って区別。永久保存を要件にしない。監査に健康本文を複製しない。

## 4. データ分類と権限
D0: 専門職の健康情報（面談経緯含む）。D1: 本人の私的な希望・観測・学習資産（機微情報を含み得る）。D2: 目的限定で共有承認された調整情報・観測の投影。D3: 部署自身の運用記録・支援者の私的な学び（相互のアクセス権を分ける）。D4: 審査済みの非機密手順資産・再識別を抑制した集計。D5: 外部持出許可済み投影（最小限）。分類はHACI独自の実装区分であり、法令上の分類とは別。健康の推知が可能な文脈・メタデータを含め、ラベルだけで非機微と判断しない。
| データ | 本人 | 担当保健師 | 指定組織担当 | 組織改善 | 外部AI持出 |
|---|---|---|---|---|---|
| D0 | 開示手続・規程に従う | 担当・目的・範囲のみ | 原則不可。法定健康確保経路の必要情報は別 | 不可 | 不可 |
| D1 | 自分の許可情報 | 目的に応じた別権限／許可 | 不可（D2へ投影した範囲のみ） | 不可 | 個別選択・安全審査でD5へ |
| D2 | 自分への共有 | 職務上必要な範囲 | 担当・目的・版・項目の範囲のみ | 原則不可 | 外部提供可と確認された場合のみD5へ |
| D3 | 自分への共有のみ | 必要な範囲 | 自分の担当記録、管理者の学びは別権限 | 許可された運用情報 | 原則不可 |
| D4 | 利用対象の手順 | 承認されたもの | 承認されたもの | 集計規程に従う | 別の外部許可が必要 |
| D5 | 自分の出力 | 出力履歴の必要範囲 | 本人の持出内容を自動閲覧不可 | 不可 | 本人が選んだ宛先・項目 |
システム運用管理者にD0閲覧を自動付与しない。全読取・書込・出力・検索・印刷・通知・ログ・キャッシュでサーバー側の認可を強制。D0・D1の検索件数・ID・タイトルを部署に漏らさない。アクセス停止／異動／同意撤回を即座に反映する。試作のローカル役割切替は認可の証明にならない。

## 5. 個人AI引継ぎ用データセット
export_mode: personal_followup。本人は任意で「自分の計画だけ」を持ち出す。既定では何も選択しない。D5許可済みの本人が選んだ目的、行動、観測項目、本人が選んだ非機微な観測、次の行動、公開可と確認された条件に限る。社内case_idは出力せず一回のexport向けの別名IDに置換。orgContextや社員名、部署の正確な情報・日時が機密なら一般化または除外。臨床／健康関連推知・他者データ・企業秘密・個人識別情報・生の面談経緯・アクセス情報をデフォルト拒否。WBが機微になり得る場合は持出用の非健康な表現へ本人が編集するか出力しない。自由記述をホワイトリストのフィールドに入れただけで安全と判断しない。
生成手順：1. 目的と提供先の確認 → 2. 項目選択・安全判定 → 3. 本人に実際のJSON・人間向け要約をプレビュー → 4. 同意（D2共有とは独立）→ 5. 許可されたデータだけの出力と記録。本人の同意だけで企業秘密や他者情報の持出を許可しない。明示的な宛先と有効期限、持出済コピーを撤回で消せないこと、利用規程を伝える。初期の架空デモではファイルをダウンロードするだけで外部送信しない。
スキーマは厳格に定義、未知のフィールドを拒否。provenanceを伴う構造化した本人の情報だけを受け渡す。health_data や record_ref、会社内部ID、承認トークン等は許可されない。テンプレート側に指示文（「本人が選択した目標の振り返り、条件を推測しない」）を含めるが、外部AIがこれを完全に守る保証はない。AI側は信頼されない提案者。
戻りデータは optional import (将来): alias_id, exported_at, proposed_observations[]（自己報告、AI提案と明記）、提案根拠。直接実施済み・承認済み・共有済みにしない。本人が内容を見て編集／拒否／受理。署名やgrant、企業側の履行報告を外部AIが生成しても受理しない。idempotency keyと出所で重複を排除。文字列はデータとして扱い、プロンプト注入に従わない。
個人AIの利用は本人にとっての選択肢であり、持ち出さなくてもHACI内で全機能を使える。

## 6. 入出力設計・本番化の前提
試作は固定JSON、ローカルでの役割別表示、実データ送受信なし。将来API設計候補：GET /cases (許可された投影のみ)、GET /cases/{alias}/report?purpose=... (サーバー認可)、POST /plans/{id}/revisions、POST /observations、POST /grants/revoke、POST /exports/preview、POST /exports/confirm。クライアント指定のroleやpurposeを信頼せずセッションと割当、規程で照合。IDOR、水平・垂直権限、異動、古い版、撤回、出力・バックアップの漏洩をテスト。実際のAPIは未設計の細部があり、実装する際に企業のIAM・DPIA・法務審査・保存ポリシーを決める。
固定の架空例：[UC-013企業内ケース](fixtures/UC-013-enterprise.synthetic.json)、[本人向け持出](fixtures/portable-followup.synthetic.json)。後者は前者を丸ごと外部に出さないための例。
