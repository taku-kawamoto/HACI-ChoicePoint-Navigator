import type { Language, Localized } from '../services/questions';

export type TourCondition = {
  target: string;
  kind: 'exists' | 'missing' | 'text' | 'value' | 'checked' | 'disabled' | 'attribute';
  value?: string | Localized | boolean;
  name?: string;
  negate?: boolean;
};
export type TourOperation = {
  target: string;
  kind: 'click' | 'select' | 'check';
  value?: string;
  expect?: readonly TourCondition[];
};
export type TourStep = {
  id: string;
  section: 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D6';
  title: Localized;
  targetLabel: Localized;
  what: Localized;
  why: Localized;
  alternatives: Localized;
  result: Localized;
  judge: Localized;
  captureTarget: string;
  prepare: readonly TourOperation[];
  operation: TourOperation;
  after: readonly TourOperation[];
  expect: readonly TourCondition[];
  beforeAlt: Localized;
  afterAlt: Localized;
};

const bilingual = (ja: string, en: string): Localized => ({ ja, en });
const click = (target: string, ...expect: TourCondition[]): TourOperation => ({ target, kind: 'click', expect });
const select = (target: string, value: string, ...expect: TourCondition[]): TourOperation => ({ target, kind: 'select', value, expect });
const present = (target: string): TourCondition => ({ target, kind: 'exists' });
const absent = (target: string): TourCondition => ({ target, kind: 'missing' });
const value = (target: string, expected: string): TourCondition => ({ target, kind: 'value', value: expected });
const text = (target: string, expected: string | Localized, negate = false): TourCondition => ({ target, kind: 'text', value: expected, negate });
const checked = (target: string, expected: boolean): TourCondition => ({ target, kind: 'checked', value: expected });
const disabled = (target: string, expected: boolean): TourCondition => ({ target, kind: 'disabled', value: expected });
const attr = (target: string, name: string, expected: string): TourCondition => ({ target, kind: 'attribute', name, value: expected });
const stage = (name: string): TourCondition => attr('evidence-stage', 'data-stage', name);
const approval = (name: string): TourCondition => attr('foothold-status', 'data-status', name);
const approvedFields = ['"goal"', '"milestone"', '"reviewDate"'] as const;
const excludedFields = ['"deliverable"', '"resource"', '"conditions"', '"followUp"'] as const;

export function tourImagePath(id: string, lang: Language, phase: 'before' | 'after'): string {
  return `comparisons/${lang}/${id}-${phase}.png`;
}

export const tourSteps: readonly TourStep[] = [
  {
    id: 'goal-priority', section: 'D1', captureTarget: 'goals',
    title: bilingual('本人の優先順位から問いを選ぶ', 'Ask a question that follows the worker’s priorities'),
    targetLabel: bilingual('ウェルビーイングの優先度を上げる', 'Move up Wellbeing'),
    what: bilingual('「根拠を見る」で開始時点の原文・項目・確認主体を確認し、本人の模擬操作でウェルビーイングを上位にします。',
      'Open Before evidence to see the source, item and reviewer. Then, as the fictional worker, move Wellbeing to the top.'),
    why: bilingual('本人が今相談したいことから次の問いを選ぶためです。',
      'The next question should follow what the worker wants to discuss now.'),
    alternatives: bilingual('学習資産を先に確認する、別の質問を選ぶ、質問をスキップすることもできます。',
      'You can keep Learning assets first, choose another question or skip the current question.'),
    result: bilingual('先頭の模擬質問が、再利用したい知識・手順から、継続できる働き方の条件に変わります。',
      'The first mock question switches from reusable knowledge to working conditions that can sustain the effort.'),
    judge: bilingual('優先順位は本人が決め、面談者は理由と確認主体を見て次の問いを選びます。',
      'The worker sets priorities. The interviewer uses the rationale and reviewer information to choose the next question.'),
    prepare: [click('tab-evidence', stage('before')), click('evidence-source', attr('evidence-source-record', 'open', ''), attr('question-current', 'data-goal', 'learning'))],
    operation: click('goal-up-wellbeing'),
    after: [],
    expect: [attr('question-current', 'data-goal', 'wellbeing')],
    beforeAlt: bilingual('学習資産が最上位で、模擬質問は再利用したい知識や手順を尋ねている。',
      'Learning assets ranks first, and the mock question asks about knowledge or processes to reuse.'),
    afterAlt: bilingual('ウェルビーイングが最上位になり、模擬質問が継続できる働き方の条件を尋ねている。',
      'Wellbeing ranks first, and the mock question now asks about sustainable working conditions.'),
  },
  {
    id: 'evidence-confirmation', section: 'D1', captureTarget: 'reflection',
    title: bilingual('根拠候補を本人が確認する', 'Have the worker confirm an evidence candidate'),
    targetLabel: bilingual('本人として例文を確認', 'Confirm this sample as worker'),
    what: bilingual('架空の例文を読み込み、根拠候補を抽出してタグを選び、模擬の本人確認を行います。',
      'Load a fictional answer, find its evidence candidate, select the tag and confirm the sample as the fictional worker.'),
    why: bilingual('原文の意味と候補のタグが合うかを、確定の前に確かめるためです。',
      'The reviewer can check whether the candidate tag matches the source before confirming it.'),
    alternatives: bilingual('確認を保留する、原文を読み直す、質問をスキップすることもできます。',
      'You can leave the sample unconfirmed, revisit the source or skip the question.'),
    result: bilingual('候補の横に確認済みの表示が加わります。固定シナリオの軌道はこの例文で更新されません。',
      'The sample gains a confirmed label. This sample does not update the trajectory of the fixed scenario.'),
    judge: bilingual('模擬AIは候補を示し、例文の確認は本人が行います。',
      'Mock AI suggests a candidate. The worker confirms the sample.'),
    prepare: [click('load-sample'), click('extract-candidate', text('candidate-type', 'X-META-02'), absent('sample-confirmed')),
      select('candidate-tag', 'X-META-02', absent('sample-confirmed'))],
    operation: click('confirm-sample'),
    after: [],
    expect: [text('sample-confirmed', bilingual('確認済みの例文 · 1', 'Sample confirmed · 1'))],
    beforeAlt: bilingual('根拠の候補とタグ選択欄が表示され、本人にはまだ確認ボタンがある。',
      'The candidate and selected tag are visible, with confirmation still awaiting the worker.'),
    afterAlt: bilingual('例文に「確認済み」の表示が付いた。',
      'The sample has a confirmed label after the worker’s action.'),
  },
  {
    id: 'learning-time', section: 'D2', captureTarget: 'inspector',
    title: bilingual('学習枠の確約を確認する', 'Check whether learning time is committed'),
    targetLabel: bilingual('対照シナリオを選択 → 学習枠の確約なし', 'Compare condition examples → Learning time unconfirmed'),
    what: bilingual('「足場を比較」で、試作・架空教材・レビュー担当に加え、学習枠が未確約の場合を選びます。',
      'Compare footholds and select the case in which learning time is unconfirmed alongside the pilot, sample materials and reviewer.'),
    why: bilingual('本人の分析学習と部署の引き継ぎを結ぶ試作には、勤務内で試せる枠が必要です。',
      'The reporting-template pilot serves both parties when time is protected during scheduled work.'),
    alternatives: bilingual('勤務内の枠を確約する、期限や試作の範囲を見直す、承認を待つことができます。',
      'The department can commit a work-hours slot, revisit the deadline or pilot scope, or leave approval pending.'),
    result: bilingual('「条件付き・資源未確認」に変わり、本人の承認操作が表示されなくなります。',
      'The proposal becomes conditional, and the worker approval control is no longer offered.'),
    judge: bilingual('枠を提供できるかは、直属上司など部署の権限者が確認します。',
      'The manager or another authorized department representative confirms whether the time can be provided.'),
    prepare: [click('tab-foothold', approval('ready_for_approval'), present('worker-approve'))],
    operation: select('conditions', 'missing'),
    after: [],
    expect: [value('conditions', 'missing'), approval('conditional_missing_resource'), absent('worker-approve')],
    beforeAlt: bilingual('学習枠が確認済みで、本人として承認できる足場案。',
      'The proposal has confirmed learning time and offers a worker approval action.'),
    afterAlt: bilingual('学習枠が未確認になり、条件付きとなって本人の承認操作が消えた。',
      'Learning time is unconfirmed and the conditional proposal no longer offers worker approval.'),
  },
  {
    id: 'work-hours-conflict', section: 'D2', captureTarget: 'inspector',
    title: bilingual('勤務時間の条件を照合する', 'Check the working-hours condition'),
    targetLabel: bilingual('対照シナリオを選択 → 勤務時間外の活動と衝突', 'Compare condition examples → Conflicts with work-hours condition'),
    what: bilingual('学習枠が未確約の状態から、勤務時間外の活動が必須条件と衝突する例へ切り替えます。',
      'Switch from unconfirmed learning time to the case where after-hours work conflicts with a mandatory condition.'),
    why: bilingual('資源がまだ確認できない状態と、必須条件に合わない状態では、次に直すことが異なります。',
      'An unconfirmed resource and an unmet requirement call for different next actions.'),
    alternatives: bilingual('勤務内でできる形に組み直すか、この提案を保留します。',
      'Redesign the activity for work hours or leave the proposal on hold.'),
    result: bilingual('「条件が衝突・未成立」と表示され、承認できない理由が確認できます。',
      'The proposal shows a conflicting condition and explains why approval remains unavailable.'),
    judge: bilingual('勤務条件を本人と部署ですり合わせ、部署が変更できる条件を確認します。',
      'The worker and department review the work-hours requirement together. The department checks what it can change.'),
    prepare: [],
    operation: select('conditions', 'conflict'),
    after: [],
    expect: [value('conditions', 'conflict'), approval('invalid_conflict'), absent('worker-approve')],
    beforeAlt: bilingual('学習枠の未確約を示す条件付き状態。',
      'The proposal is conditional because learning time is unconfirmed.'),
    afterAlt: bilingual('勤務時間外の活動が必須条件と衝突し、足場が未成立となった状態。',
      'The after-hours activity conflicts with a mandatory condition, so the proposal remains unapproved.'),
  },
  {
    id: 'same-revision', section: 'D3', captureTarget: 'inspector',
    title: bilingual('本人と部署が同じ版を承認する', 'Approve the same revision on both sides'),
    targetLabel: bilingual('組織の折衝画面を開く', 'Open organization workspace'),
    what: bilingual('条件を揃え、架空の本人が承認したあと、組織の折衝画面で同じ版を部署として模擬承認します。',
      'Restore feasible conditions, have the fictional worker approve, then approve the same revision in the department workspace.'),
    why: bilingual('引き受ける本人と、時間・教材・担当者を提供する部署が、同じ成果物と条件を確認するためです。',
      'The worker and the department providing time, materials and a reviewer must commit to the same deliverable and conditions.'),
    alternatives: bilingual('本人は保留、却下、修正提案ができます。提案を直すと新しい版を両者が確認します。',
      'The worker can hold, reject or request a revision. Both parties check a new revision after changes.'),
    result: bilingual('本人画面に戻ると同一版に双方が承認済み。6か月の合意した計画を比較表で確認できます。',
      'Back in the worker view, both parties have approved the same revision. The six-month plan is available in the comparison table.'),
    judge: bilingual('本人は引き受けるかを決め、部署の権限者が資源の約束と同じ版の承認を行います。',
      'The worker decides whether to take on the assignment, and the authorized department representative commits resources and approves the same revision.'),
    prepare: [
      select('conditions', 'ready', approval('ready_for_approval'), text('foothold-version', 'v5')),
      click('worker-approve', approval('ready_for_approval'), disabled('worker-approve', true), text('foothold-version', 'v5')),
    ],
    operation: click('open-organization', value('role-select', 'manager'), text('role-revision', 'v5'), disabled('organization-approve', false)),
    after: [
      click('organization-approve', disabled('organization-approve', true), text('role-revision', 'v5')),
      click('return-worker', approval('approved')), click('horizon-6m', attr('horizon-6m', 'aria-pressed', 'true')),
      select('compare-b', 'nurse-negotiated-after'),
    ],
    expect: [approval('approved'), text('foothold-version', 'v5'), value('compare-b', 'nurse-negotiated-after')],
    beforeAlt: bilingual('本人が承認済みで、同じ版について部署の承認を待っている。',
      'The worker has already approved, and the same revision is awaiting department approval.'),
    afterAlt: bilingual('本人画面に戻り、双方が同じ版を承認したことを確認できる。',
      'The worker workspace shows both parties approved the same revision.'),
  },
  {
    id: 'consent-preview', section: 'D4', captureTarget: 'inspector',
    title: bilingual('本人が共有する項目を選ぶ', 'Let the worker choose what to share'),
    targetLabel: bilingual('この項目の共有に同意', 'Grant consent for selected fields'),
    what: bilingual('直属上司を宛先、育成計画を目的とし、目標・マイルストーン・振り返り日のみ模擬の共有同意を行います。',
      'As the fictional worker, grant the direct manager development-plan access to Goal, Milestone and Review date.'),
    why: bilingual('計画を双方が承認したあとも、誰に何を見せるかは本人が決めるためです。',
      'The worker still decides who sees which fields after both parties have approved the plan.'),
    alternatives: bilingual('項目を減らす、共有先や目的を変更する、同意を見送る、あとで撤回することができます。',
      'The worker can share fewer fields, change recipient or purpose, withhold consent or revoke it later.'),
    result: bilingual('同意前に無効だった出力が、選んだ3項目に限って有効になります。実演はプレビューまでです。',
      'Export becomes available for the three selected fields after consent. The guided demo stops at the preview.'),
    judge: bilingual('宛先・目的・項目・同意を決めるのは本人です。',
      'The worker chooses the recipient, purpose and fields and decides whether to consent.'),
    prepare: [click('tab-sharing'), select('share-recipient', 'manager', value('share-purpose', 'development'),
      attr('share-fields', 'data-selected', 'goal,milestone,reviewDate'), disabled('download-json', true), disabled('download-markdown', true))],
    operation: click('grant-share'),
    after: [],
    expect: [attr('share-json', 'data-fields', 'goal,milestone,reviewDate'),
      ...approvedFields.map(field => text('share-json', field)), ...excludedFields.map(field => text('share-json', field, true)),
      disabled('download-json', false), disabled('download-markdown', false)],
    beforeAlt: bilingual('直属上司と育成計画、3項目を選択済み。共有同意前のためJSONとMarkdownは無効。',
      'Direct manager, development purpose and three fields are selected. JSON and Markdown are disabled until consent.'),
    afterAlt: bilingual('共有同意後、目標・マイルストーン・振り返り日だけがJSONプレビューに表示された。',
      'After consent, only Goal, Milestone and Review date appear in the JSON preview.'),
  },
  {
    id: 'role-preview', section: 'D4', captureTarget: 'role-capture',
    title: bilingual('上司と人事の閲覧範囲を比べる', 'Compare manager and HR access'),
    targetLabel: bilingual('権限プレビュー → HR', 'Role preview → HR'),
    what: bilingual('直属上司の権限プレビューを開き、本人が許可した項目を確認してから人事へ切り替えます。',
      'Open the direct manager’s role preview, check the fields authorized by the worker, then switch to HR.'),
    why: bilingual('上司宛ての同意が、同じケースの人事にも届くかを確認するためです。',
      'Check how recipient-specific consent works when HR opens a view of the same case.'),
    alternatives: bilingual('人事に支援を相談する場合は、人事を宛先に役割と目的に適した項目を本人が別途選びます。',
      'If HR support is wanted, the worker can separately select HR and suitable fields for that purpose.'),
    result: bilingual('直属上司に見えた3項目が、人事ビューでは閲覧不可と表示されます。',
      'The three fields visible to the direct manager disappear in the HR view.'),
    judge: bilingual('共有は本人の選択です。人事は別途許可を受けた範囲で制度やメンターの候補を案内します。',
      'The worker controls sharing. HR can suggest programs or mentors within separately authorized access.'),
    prepare: [click('open-role-preview', value('role-select', 'manager'), attr('role-fields', 'data-fields', 'goal,milestone,reviewDate'),
      ...approvedFields.map(field => text('role-fields', field)), ...excludedFields.map(field => text('role-fields', field, true)), absent('role-no-fields'))],
    operation: select('role-select', 'hr'),
    after: [],
    expect: [value('role-select', 'hr'), attr('role-fields', 'data-fields', ''), present('role-no-fields'), ...approvedFields.map(field => text('role-fields', field, true))],
    beforeAlt: bilingual('直属上司の権限プレビューに許可済みの3項目が表示されている。',
      'The direct manager’s role preview displays the three authorized fields.'),
    afterAlt: bilingual('同じケースのHRビューには閲覧できる共有項目がない。',
      'The HR preview of the same case shows no shared fields.'),
  },
  {
    id: 'observed-after', section: 'D5', captureTarget: 'comparison',
    title: bilingual('合意した計画と架空の観測を比べる', 'Distinguish the agreed plan from fictional observations'),
    targetLabel: bilingual('比較対象 B → Observed After（架空の実施記録）', 'Compare B → Observed After'),
    what: bilingual('比較AをBeforeに固定し、Bを合意計画から架空の実施記録へ切り替え、その根拠も開きます。',
      'Keep Before as A, switch B from the negotiated plan to the fictional observations, and open their evidence.'),
    why: bilingual('3か月の試作、6か月の計画上のマイルストーン、12か月の架空観測を区別して振り返るためです。',
      'The review distinguishes a three-month pilot, a six-month planned milestone, and fixed fictional observations at twelve months.'),
    alternatives: bilingual('本人や部署の提案をBに選んで並べたり、Beyondで条件付きの可能性を確認したりできます。',
      'You can compare a personal or department proposal in B or explore a conditional Beyond scenario.'),
    result: bilingual('Bの分類が計画から観測に変わります。時点が異なるため比較表は並置表示になり、観測の根拠を確認できます。',
      'B switches from a plan to an observation. Because the dates differ, the table shows them side by side and you can inspect the observed source.'),
    judge: bilingual('本人・面談者・上司が、許可された範囲で試作、確保できた学習時間、レビューを確認します。',
      'The worker, interviewer and manager review the pilot, learning time and review milestones within authorized access.'),
    prepare: [click('return-worker'), select('compare-a', 'before'), select('compare-b', 'nurse-negotiated-after',
      text('comparison-b-kind', bilingual('希望・提案・計画', 'Aspiration / proposal / plan'))),
      click('inspect-nurse-negotiated-after', stage('negotiated-after')), click('evidence-source', attr('evidence-source-record', 'open', ''))],
    operation: select('compare-b', 'nurse-observed-after'),
    after: [click('horizon-12m', attr('horizon-12m', 'aria-pressed', 'true')),
      click('inspect-nurse-observed-after', stage('observed-after')), click('evidence-source', attr('evidence-source-record', 'open', ''))],
    expect: [value('compare-a', 'before'), value('compare-b', 'nurse-observed-after'),
      attr('comparison-kind', 'data-comparable', 'false'), text('comparison-b-kind', bilingual('観測・確認済み', 'Observed / reviewed')),
      stage('observed-after'), attr('evidence-source-record', 'open', '')],
    beforeAlt: bilingual('比較AにBefore、比較Bに合意した計画を開き、時点の違いから並置のみと表示されている。',
      'A is Before. B is the agreed plan, displayed side by side because the dates differ.'),
    afterAlt: bilingual('Beforeは固定され、Bが架空の実施記録へ変わり、観測・確認済みとして表示されている。',
      'Before remains fixed and B now displays the fictional record as observed and reviewed.'),
  },
  {
    id: 'support-revision', section: 'D6', captureTarget: 'inspector',
    title: bilingual('任意の支援を見直して版を更新する', 'Change optional support and review the new revision'),
    targetLabel: bilingual('社内・部署AIを追加', 'Add Internal / Department AI'),
    what: bilingual('自己管理に社内・部署AIを加え、支援カード・計画の版・共有可否の変化を確認します。',
      'Add Internal / Department AI to self-management, then check the support card, plan revision and sharing status.'),
    why: bilingual('支援によって次の行動や資源の候補が変わるため、現在の計画と共有範囲を見直します。',
      'Support changes what action or resource may be available, so the current plan and sharing scope need another review.'),
    alternatives: bilingual('自己管理、Personal AI、保健師、上司、HR／メンターとの併用や、追加支援を使わない選択もできます。',
      'The worker can combine self-management, Personal AI, nurse, manager or HR / mentor support, or decline additional support.'),
    result: bilingual('教材や手順の支援カードが加わり、計画は新版になります。旧版の同意では出力できません。',
      'A support card for materials and procedures appears, and the plan advances to a new revision. Previous consent no longer enables export.'),
    judge: bilingual('支援は本人が選択します。社内AIは候補を整理し、人が提供資源や採用を判断します。',
      'The worker chooses support. Internal AI can organize options, and people decide which resources to commit or use.'),
    prepare: [click('tab-sharing'), select('share-recipient', 'manager', text('share-version', 'v5'), disabled('download-json', false),
      checked('support-internal_ai', false))],
    operation: { target: 'support-internal_ai', kind: 'check' },
    after: [],
    expect: [checked('support-internal_ai', true), present('support-card-internal_ai'), text('share-version', 'v6'),
      disabled('download-json', true), disabled('download-markdown', true), text('share-json', '"goal"', true)],
    beforeAlt: bilingual('自己管理のみが選ばれ、同意済みの現行版で共有できる状態。',
      'Only self-management is selected, and the current approved revision allows the authorized share.'),
    afterAlt: bilingual('社内・部署AIの支援カードが加わり、新しい版では旧同意による共有出力が無効。',
      'An Internal / Department AI card is added and the new revision cannot be exported using the previous consent.'),
  },
];
