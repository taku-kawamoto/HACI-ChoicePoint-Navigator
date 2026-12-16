import { useState, type ReactNode } from 'react';
import type { Language } from '../services/questions';
import type { CatalogCase } from './catalog';
import { assessResponse, evaluatePlan, type CirclePlanText, type CircleState } from './model';
import { ProductReview } from './ProductReview';
import { contextLabels, responseLabels } from './Organization';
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
  const [view, setView] = useState<'plan' | 'review'>('review');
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
  const approved = evaluatePlan(state, item, planText)?.status === 'approved';
  const organizationNext = preview ? [t('回答待ち', 'Awaiting reply')] : proceeding ? requested.filter(request => assessResponse(request.id, state.responses[request.id]).status === 'specified' && commitments.includes(state.responses[request.id]!.commitment.trim())).map(request => {
    const r = state.responses[request.id]!;
    return `${approved ? '' : t('提案中 · ', 'Proposed · ')}${r.commitment} · ${r.owner} · ${r.startDate}`;
  })
    : pendingReview ? [t('選んだ候補への組織の再確認待ち', 'Department review of the chosen candidate is pending')]
    : [t('共同計画の実行は選択していません', 'Joint execution has not been selected')];
  const organizationUnconfirmed = !state.context.busy && !state.context.staffing;
  const purposeStatus = privateDraft ? t('自分の目的', 'Personal purpose')
    : sharedPurpose ? t('双方が確認した目的文', 'Purpose wording confirmed by both')
    : t('共通WHYの候補', 'Candidate shared WHY');
  const purposeDetail = privateDraft ? t('本人の目的 · 共有なし', 'Personal purpose · no sharing')
    : sharedPurpose ? t('目的文の確認済み（デモ） · 計画承認は別', 'Purpose wording confirmed in the demo · plan approval is separate')
    : t('本人の提案 · 双方の確認待ち', 'Worker’s proposal · awaiting confirmation by both');

  const missing = [...new Set(requested.flatMap(request => {
    const assessment = assessResponse(request.id, state.responses[request.id]);
    if (assessment.status === 'declined') return [`${request.subject[lang]} · ${t('不可', 'Declined')} · ${state.responses[request.id]?.alternative || t('代案なし', 'no alternative')}`];
    return assessment.status === 'specified' ? [] : assessment.missing.map(key => t(...responseLabels[key]));
  }))];
  // Excerpts only use an original first sentence; the complete source remains in Details.
  const short = (value: string) => value.split(lang === 'ja' ? '。' : '. ')[0];
  const workerSummary = preview ? initialActions.join(' / ') || t('行動案を検討中', 'considering actions')
    : `${choice}${proceeding ? ` · ${goal}` : ''}`;
  const departmentSummary = privateDraft ? t('共有なし', 'no sharing')
    : organizationNext.length ? organizationNext.map(short).join(' / ') : t('回答待ち', 'awaiting reply');
  const nextOwners = requested.filter(request => commitments.includes(state.responses[request.id]?.commitment.trim() ?? ''))
    .map(request => `${state.responses[request.id]!.owner} · ${state.responses[request.id]!.startDate}`);
  const nextOwner = privateDraft || !proceeding ? t('本人が次の選択を決める・期限なし', 'worker chooses next; no deadline')
    : nextOwners.join(' / ') || t('未確認', 'unconfirmed');
  const unknown = missing.join(' / ') || (privateDraft ? t('照会なし', 'not consulted') : t('組織の期待する変化', 'department’s desired change'));
  return <div className="circle-diagram" data-testid="circle-diagram"
    data-unconfirmed={missing.length > 0} data-phase={preview ? 'proposal' : 'final'} data-printable={printable}>
    {state.observations.length > 0 && <div className="circle-view-switch" role="group" aria-label={t('計画と今回の確認', 'Plan and current review')}>
      <button type="button" data-testid="circle-view-plan" aria-pressed={view === 'plan'} onClick={() => setView('plan')}>{t('計画時', 'At planning')}</button>
      <button type="button" data-testid="circle-view-review" aria-pressed={view === 'review'} onClick={() => setView('review')}>{t('今回の確認', 'Current review')}</button>
    </div>}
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
        left={<RingCell label={t('本人のいまの状況', 'Worker’s current situation')}><p>{short(item.current.what[lang])}</p></RingCell>}
        right={<RingCell label={t('組織の状況', 'Department’s situation')}>
          {organizationUnconfirmed ? <p>{t('組織の見解は未確認', 'Department’s perspective unconfirmed')}</p>
            : <p>{t('繁忙度', 'Workload')} {busy} ／ {t('充足度', 'Staffing')} {capacity}</p>}
        </RingCell>} />
      <RingRow name="HOW"
        left={<RingCell label={t('本人のいまの進め方', 'Worker’s current approach')}><p>{short(item.current.how[lang])}</p></RingCell>}
        right={<RingCell label={t('組織のいまの対応', 'Department’s current response')}>
          <p>{privateDraft ? t('照会なし', 'No consultation requested') : [action, state.context.note].filter(Boolean).join(' · ')}</p>
        </RingCell>} />
      <div className="circle-current-why">
        <p><strong>WHY · </strong>{short(item.current.why[lang])}</p>
        <small>{t('事例の背景。組織の動機は未確認。', 'Fictional case background. The department’s motivation is unconfirmed.')}</small>
      </div>
      <p className="circle-ring-direction">{t('次をつくる', 'Next proposals')} <span>WHY → HOW → WHAT</span></p>
      <section className="circle-purpose-core" data-testid="circle-purpose" data-confirmed={sharedPurpose} aria-label={purposeStatus}>
        <span>WHY · {purposeStatus}</span>
        <p>{purpose}</p><small>{t('組織が期待する変化：未確認', 'Department’s desired change: unconfirmed')}</small><br />
        <small>{purposeDetail}</small><br /><small>{approved ? t('計画：双方承認済み · 実施は別', 'Plan: approved by both · delivery is separate') : t('計画：未承認', 'Plan: unapproved')}</small>
      </section>
      <RingRow name="HOW"
        left={<RingCell label={preview || proceeding ? t('本人が選んだ方法', 'Worker’s selected method') : t('本人が検討した方法', 'Worker’s method considered')}>
          <p>{item.method[lang]}</p>
        </RingCell>}
        right={<RingCell label={t('組織の調整手段', 'Department arrangements')}>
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
              {state.choice.alternative && <p>{state.choice.alternative.text}</p>}
              {pendingReview && <p>{t('組織の再確認待ち', 'Department review pending')}</p>}
              {proceeding && actions.length > 0 && <List items={actions} empty="" />}
            </>}
        </RingCell>}
        right={<RingCell label={preview ? t('組織にお願いしたいこと', 'What the worker requests from the department') : t('部署の具体的引受・提案', 'Department action / proposal')} testId="circle-organization-next">
          {preview ? <List items={requested.map(request => request.question[lang])}
            empty={t('今回は組織への依頼なし。', 'No request to the department this round.')} />
            : <List items={organizationNext} empty={t('引受の記載なし', 'No commitment recorded')} />}
        </RingCell>} />
      {state.observations.length > 0 && view === 'review' && <ProductReview state={state} lang={lang} />}
      <details className="circle-figure-note"><summary>{t('詳細を見る · 原文と版', 'Details · full wording and revision')}</summary><p>{item.current.what[lang]}</p><p>{item.current.how[lang]}</p><p>{item.current.why[lang]}</p><p>{goal}</p><List items={commitments} empty="" /><p>
        {item.id} · {preview ? t('依頼案', 'Request proposal') : t('計画', 'Plan')} v{preview ? state.requestRevision : state.revision}
        {' · '}{t('架空ケース・模擬回答', 'Fictional case and simulated replies')}
      </p></details>
    </figure>
    <p className="circle-action-summary" data-testid="circle-action-summary">
      {t('本人は', 'Worker: ')}{workerSummary}。{t('部署は', ' Department: ')}{departmentSummary}。
      {t('未確認は', ' Unconfirmed: ')}{unknown}。{t('次の担当', ' Next owner')}：{nextOwner}。
    </p>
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
