import type { ReactNode } from 'react';
import type { Language } from '../services/questions';
import type { CatalogCase } from './catalog';
import type { CirclePlanText, CircleState } from './model';
import { contextLabels } from './Organization';
import { choiceCopy, translation } from './text';
import './circle-diagram.css';

type DiagramProps = {
  item: CatalogCase;
  lang: Language;
  state: CircleState;
  planText: CirclePlanText;
  commitments: readonly string[];
  preview?: boolean;
  printable?: boolean;
};

function RingRow({ name, left, right }: { name: string; left: ReactNode; right: ReactNode }) {
  return <div className="circle-ring-row">
    <h3 className="circle-ring-label">{name}</h3>
    {left}
    {right}
  </div>;
}

function RingCell({ label, children, testId }: { label: string; children: ReactNode; testId?: string }) {
  return <div className="circle-ring-cell" data-testid={testId}>
    <span className="circle-ring-caption">{label}</span>
    {children}
  </div>;
}

function List({ items, empty }: { items: readonly string[]; empty: string }) {
  return items.length > 0 ? <ul>{items.map((item, index) => <li key={index}>{item}</li>)}</ul> : <p>{empty}</p>;
}

export function CircleDiagram({ item, lang, state, planText, commitments, preview = false, printable = false }: DiagramProps) {
  const t = translation(lang);
  const { purpose, goal, actions } = planText;
  const { busy, capacity, action } = contextLabels(state.context, item, lang);
  const worker = t('本人', 'Worker');
  const organization = t('組織', 'Department');
  const privateDraft = state.draft.noShare || item.personOnlyRoute;
  const sharedPurpose = !privateDraft && (['worker', 'organization'] as const).every(actor =>
    state.purpose[actor]?.revision === state.revision && state.purpose[actor]?.text === purpose);
  const choice = state.choice.kind ? t(...choiceCopy[state.choice.kind]) : t('未選択', 'Not selected');
  const proceeding = state.choice.kind === 'proceed';
  const pendingReview = state.choice.kind === 'change' || state.choice.kind === 'alternative';
  const chosenGoal = state.choice.goalId
    ? proceeding ? goal : `${t('目標の候補', 'Candidate goal')} · ${goal}` : '';
  const initialActions = item.whatOptions.filter(option => state.draft.whatIds.includes(option.id)).map(option => option.label[lang]);
  const requested = privateDraft ? [] : item.requests.filter(request => state.draft.requestIds.includes(request.id));
  const organizationNext = proceeding ? commitments
    : pendingReview ? [t('選んだ候補への組織の再確認待ち', 'Department review of the chosen candidate is pending')]
    : [t('共同計画の実行は選択していません', 'Joint execution has not been selected')];
  const organizationUnconfirmed = !state.context.busy && !state.context.staffing;
  const purposeStatus = privateDraft ? t('自分の目的', 'Personal purpose')
    : sharedPurpose ? t('双方が確認した目的文', 'Purpose wording confirmed by both')
    : t('共通WHYの候補', 'Candidate shared WHY');
  const purposeDetail = privateDraft ? t('本人の目的 · 共有なし', 'Personal purpose · no sharing')
    : sharedPurpose ? t('目的文の確認済み（デモ） · 計画承認は別', 'Purpose wording confirmed in the demo · plan approval is separate')
    : t('本人の提案 · 双方の確認待ち', 'Worker’s proposal · awaiting confirmation by both');

  return <div className="circle-diagram" data-testid="circle-diagram"
    data-phase={preview ? 'proposal' : 'final'} data-printable={printable}>
    <figure className="circle-figure" data-testid="circle-figure" aria-label={t('本人と組織のゴールデンサークル', 'Worker and department Golden Circle')}>
      <figcaption className="circle-figure-caption">{t(
        '左は本人、右は組織。上は現状、下は次の案です。',
        'Worker on the left, department on the right. Current situation above, next proposals below.',
      )}</figcaption>
      <div className="circle-actors">
        <div><strong>{worker}</strong><small>{t('望む変化・自分で選ぶ行動', 'Desired change and chosen actions')}</small></div>
        <div><strong>{organization}</strong><small>{t('必要な調整・引き受ける条件', 'Work adjustments and conditions')}</small></div>
      </div>
      <p className="circle-ring-direction">{t('いまを知る', 'Current situation')} <span>WHAT → HOW → WHY</span></p>
      <RingRow name="WHAT"
        left={<RingCell label={t('本人のいまの状況', 'Worker’s current situation')}><p>{item.current.what[lang]}</p></RingCell>}
        right={<RingCell label={t('組織の状況', 'Department’s situation')}>
          {organizationUnconfirmed ? <p>{t('組織の見解は未確認', 'Department’s perspective unconfirmed')}</p>
            : <p>{t('繁忙度', 'Workload')} {busy} ／ {t('充足度', 'Staffing')} {capacity}</p>}
        </RingCell>} />
      <RingRow name="HOW"
        left={<RingCell label={t('本人のいまの進め方', 'Worker’s current approach')}><p>{item.current.how[lang]}</p></RingCell>}
        right={<RingCell label={t('組織のいまの対応', 'Department’s current response')}>
          <p>{privateDraft ? t('照会なし', 'No consultation requested') : [action, state.context.note].filter(Boolean).join(' · ')}</p>
        </RingCell>} />
      <div className="circle-current-why">
        <p><strong>WHY · </strong>{item.current.why[lang]}</p>
        <small>{t('事例の背景。組織の動機は未確認。', 'Fictional case background. The department’s motivation is unconfirmed.')}</small>
      </div>
      <p className="circle-ring-direction">{t('次をつくる', 'Next proposals')} <span>WHY → HOW → WHAT</span></p>
      <section className="circle-purpose-core" data-testid="circle-purpose" data-confirmed={sharedPurpose} aria-label={purposeStatus}>
        <span>WHY · {purposeStatus}</span>
        <p>{purpose}</p>
        <small>{purposeDetail}</small>
      </section>
      <RingRow name="HOW"
        left={<RingCell label={preview || proceeding ? t('本人が選んだ方法', 'Worker’s selected method') : t('本人が検討した方法', 'Worker’s method considered')}>
          <p>{item.method[lang]}</p>
        </RingCell>}
        right={<RingCell label={t('組織への依頼先', 'Department contacts for the requests')}>
          <List items={requested.map(request => `${request.role[lang]} · ${request.subject[lang]}`)}
            empty={privateDraft ? t('本人の整理で完了します。', 'The worker can complete this privately.')
              : t('依頼先はまだ選んでいません。', 'No department contact selected.')} />
        </RingCell>} />
      <RingRow name="WHAT"
        left={<RingCell label={preview ? t('本人の行動案', 'Worker’s proposed actions') : t('今回、本人が選んだこと', 'Worker’s choice for this round')} testId="circle-worker-next">
          {preview ? <List items={initialActions} empty={t('行動案は未選択です。', 'No actions selected.')} />
            : <>
              <p><strong>{choice}</strong></p>
              {chosenGoal && <p>{chosenGoal}</p>}
              {pendingReview && <p>{t('組織の再確認待ち', 'Department review pending')}</p>}
              {proceeding && actions.length > 0 && <List items={actions} empty="" />}
            </>}
        </RingCell>}
        right={<RingCell label={preview ? t('組織にお願いしたいこと', 'What the worker requests from the department') : t('組織側の次の案', 'Department’s next proposal')} testId="circle-organization-next">
          {preview ? <List items={requested.map(request => request.question[lang])}
            empty={t('今回は組織への依頼なし。', 'No request to the department this round.')} />
            : <List items={organizationNext} empty={t('引受の記載なし', 'No commitment recorded')} />}
        </RingCell>} />
      <p className="circle-figure-note">
        {item.id} · {preview ? t('依頼案', 'Request proposal') : t('計画', 'Plan')} v{preview ? state.requestRevision : state.revision}
        {' · '}{t('架空ケース・模擬回答', 'Fictional case and simulated replies')}
      </p>
    </figure>
    {printable && <div className="circle-print-actions">
      <button type="button" data-testid="circle-print" onClick={() => window.print()}>
        {t('図を印刷・PDF保存', 'Print or save the circle as PDF')}
      </button>
    </div>}
    {(state.draft.whyNote.trim() || state.draft.whatNote.trim() || (!preview && initialActions.length > 0)) &&
      <details className="circle-note circle-initial-intent" data-testid="circle-initial-intent">
        <summary>{preview ? t('本人だけの補足', 'Worker’s private notes')
          : t('再選択前の行動候補と補足', 'Initial action candidates and notes')}</summary>
        {!preview && <p>{t('再選択前に入力した希望です。今回の選択は上のWHATで確認できます。', 'These wishes were entered before the final choice. The WHAT above shows the current choice.')}</p>}
        {!preview && initialActions.length > 0 && <ul>{initialActions.map(action => <li key={action}>{action}</li>)}</ul>}
        {state.draft.whyNote && <p>{t('目的への補足', 'Note on purpose')} · {state.draft.whyNote}</p>}
        {state.draft.whatNote && <p>{t('行動への補足', 'Note on actions')} · {state.draft.whatNote}</p>}
      </details>}
  </div>;
}
