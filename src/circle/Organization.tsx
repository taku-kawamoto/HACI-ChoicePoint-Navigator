import type { ChangeEvent } from 'react';
import type { Language } from '../services/questions';
import type { CatalogCase } from './catalog';
import { assessResponse, emptyResponse, requestRequirements, type OrgContext, type OrgResponse, type ResponseField, type Scale } from './model';
import { localizedChoices, translation, type Copy, type Translate } from './text';
import './organization.css';

const workload: readonly Copy[] = [
  ['通常よりかなり少ない', 'Much lower than usual'], ['少ない', 'Lower than usual'],
  ['通常程度', 'Usual'], ['多い', 'Higher than usual'], ['かなり多い', 'Much higher than usual'],
];
const staffing: readonly Copy[] = [
  ['大幅不足', 'Substantial gap'], ['一部不足', 'Some gaps'], ['必要分を満たす', 'Meets needs'],
  ['少し余裕', 'Some spare capacity'], ['十分な余裕', 'Ample capacity'],
];

export const responseStatus = localizedChoices({
  yes: ['対応可能という意向', 'Willing to accommodate'],
  conditional: ['条件変更案', 'Proposed change to the conditions'],
  no: ['対応不可', 'Unable to accommodate'],
  unknown: ['未確認', 'Unconfirmed'],
});

export const responseLabels: Record<ResponseField, [string, string]> = {
  commitment: ['組織が引き受ける具体的な行動', 'Specific action the department will undertake'],
  workerRequest: ['本人への情報・行動の依頼', 'Information or action requested from the worker'],
  freeReply: ['自由回答', 'Free-text reply'],
  owner: ['実施担当者', 'Delivery owner'],
  startDate: ['実施開始日', 'Delivery start date'],
  reviewDate: ['再確認日', 'Review date'],
  authority: ['最終決定者と決定権限', 'Final decision-maker and authority'],
  responseDeadline: ['衝突の申告後に回答する期限', 'Deadline to reply after a conflict is reported'],
  scope: ['調整の具体的な範囲', 'Specific scope of the adjustment'],
  reason: ['対応できない理由・未確認の条件', 'Reason for declining or outstanding conditions'],
  alternative: ['提示できる代案', 'Alternative the department can consider'],
};

export function contextLabels(context: OrgContext, item: CatalogCase, lang: Language) {
  const t = translation(lang);
  const unknown = t('未確認', 'Unconfirmed');
  const busy = context.busy ? `${context.busy} · ${t(...workload[context.busy - 1])}` : unknown;
  const capacity = context.staffing ? `${context.staffing} · ${t(...staffing[context.staffing - 1])}` : unknown;
  const action = context.currentAction ? item.currentOptions[Number(context.currentAction) - 1]?.[lang] ?? unknown : unknown;
  return { busy, capacity, action };
}

export const orgContextQuestions = ['busy', 'staffing', 'currentAction'] as const;
export type OrgContextQuestion = typeof orgContextQuestions[number];

export function orgContextTitle(question: OrgContextQuestion, lang: Language) {
  const titles: Record<OrgContextQuestion, Copy> = {
    busy: ['いま、どのくらい忙しいですか？', 'How busy is the department now?'],
    staffing: ['必要な人材は足りていますか？', 'Does the department have the staffing it needs?'],
    currentAction: ['いま、どのように対応していますか？', 'How is the department responding now?'],
  };
  return translation(lang)(...titles[question]);
}

type Card = { value: string; title: string; description?: string };

function OrganizationChoices({ cards, id, label, selected, change, compact = false }: {
  cards: readonly Card[]; id: string; label: string; selected?: string;
  change: (value: string) => void; compact?: boolean;
}) {
  return <div className={`circle-org-options${compact ? ' compact' : ''}`}
    data-testid={id} role="group" aria-label={label}>
    {cards.map(card => <div className="circle-option-wrap" key={card.value}><button type="button" className="circle-org-option"
      data-value={card.value} aria-pressed={card.value === selected} onClick={() => change(card.value)}>
      <strong>{card.title}</strong>
      {card.description && <span>{card.description}</span>}
      {card.value === selected && <i aria-hidden="true">✓</i>}
    </button></div>)}
  </div>;
}

export function OrgContextFields({ context, item, lang, change, question }: {
  context: OrgContext; item: CatalogCase; lang: Language; question: OrgContextQuestion;
  change: (patch: Partial<OrgContext>) => void;
}) {
  const t = translation(lang);
  const unknown = { value: '', title: t('未確認', 'Unconfirmed') };
  const current = question === 'currentAction';
  const options = current
    ? [item.currentOptions[0][lang], t('調整案の一部を試している', 'Trying part of this adjustment')]
      .map((title, index) => ({ value: String(index + 1), title }))
    : (question === 'busy' ? workload : staffing)
      .map((labels, index) => ({ value: String(index + 1), title: `${index + 1} · ${t(...labels)}` }));
  const testId = current ? 'org-current' : question === 'busy' ? 'org-workload' : 'org-staffing';
  const label = current ? t('現在の主な対応', 'Current main response')
    : question === 'busy' ? t('繁忙度', 'Workload') : t('人材充足度', 'Staffing capacity');

  return <div className="circle-org-question" data-org-question={question}>
    <div className="circle-org-summary">
      <strong>{t('架空の対象部署', 'Fictional department')} · {item.id}</strong>
      <p>{t('対象期間', 'Reference period')} · 2027-01-04 – 2027-01-31</p>
    </div>
    {!current && <p className="circle-org-description">
      {t('同じ担当業務の状況について、部署の見立てを選んでください。', 'Choose the department’s own assessment of the work in scope.')}
    </p>}
    <OrganizationChoices cards={[...options, unknown]} id={testId} label={label}
      selected={String(context[question] ?? '')} change={value => change(current
        ? { currentAction: value }
        : { [question]: value ? Number(value) as Scale : null })} compact={!current} />
    {current && <details className="circle-org-details">
      <summary>{t('現在の対応に補足を加える（任意）', 'Add a note about the current response (optional)')}</summary>
      <label className="circle-org-field">{t('現在の対応への補足', 'Note about the current response')}
        <textarea maxLength={200} value={context.note} onChange={event => change({ note: event.target.value })} />
      </label>
    </details>}
  </div>;
}

const assessmentLabels = localizedChoices({
  missing: ['回答なし・条件未確認', 'No reply · conditions unconfirmed'],
  intent_only: ['意向のみ・条件未確認', 'Intent only · conditions unconfirmed'],
  free_unconfirmed: ['自由回答あり・条件未確認', 'Free reply recorded · conditions unconfirmed'],
  specified: ['提案に必要条件を記載済み', 'Required conditions specified in the proposal'],
  conditional: ['条件変更案・本人の再選択待ち', 'Alternative conditions · awaiting worker’s choice'],
  declined: ['対応不可', 'Unable to accommodate'],
});

export function ConditionReview({ id, reply, t }: { id: string; reply?: OrgResponse; t: Translate }) {
  const assessed = assessResponse(id, reply);
  return <div className="circle-condition" data-testid="circle-condition-review" data-status={assessed.status}>
    <strong data-testid="condition-status">{t(...assessmentLabels[assessed.status])}</strong>
    {assessed.status !== 'declined' && assessed.missing.length > 0 && <ul>{assessed.missing.map(key =>
      <li key={key} data-condition={key}>{t(...responseLabels[key])} · {t('未確認', 'Unconfirmed')}</li>)}</ul>}
  </div>;
}

export type OrgReplyQuestion = 'intent' | ResponseField;

export function orgReplyQuestions(id: string, status?: OrgResponse['status']): OrgReplyQuestion[] {
  switch (status) {
    case 'yes':
      return ['intent', 'commitment', 'workerRequest', 'freeReply', ...requestRequirements(id).filter(key => key !== 'commitment')];
    case 'conditional':
      return ['intent', 'alternative', 'commitment', 'workerRequest', 'freeReply', ...requestRequirements(id).filter(key => key !== 'commitment')];
    case 'no':
      return ['intent', 'reason', 'alternative'];
    case 'unknown':
      return ['intent', 'workerRequest', 'freeReply'];
    default:
      return ['intent'];
  }
}

export function orgReplyTitle(question: OrgReplyQuestion, lang: Language) {
  const titles: Record<OrgReplyQuestion, Copy> = {
    intent: ['この調整は、できそうですか？', 'Could the department make this adjustment?'],
    commitment: ['組織は、どんな対応を引き受けますか？', 'What would the department undertake?'],
    workerRequest: ['本人に確認してほしいことは？', 'What would you ask the worker to do or clarify?'],
    freeReply: ['本人に補足することはありますか？', 'Is there anything you would add for the worker?'],
    owner: ['誰が実施を担当しますか？', 'Who would carry out the adjustment?'],
    startDate: ['いつから実施できますか？', 'When could the adjustment begin?'],
    reviewDate: ['いつ再確認しますか？', 'When would you check again?'],
    authority: ['最終的に誰が決めますか？', 'Who has authority to make the final decision?'],
    responseDeadline: ['衝突の報告後、いつまでに回答しますか？', 'When would you reply after a conflict is reported?'],
    scope: ['どの範囲を調整できますか？', 'What would the adjustment cover?'],
    reason: ['対応が難しい理由は何ですか？', 'What makes this adjustment difficult?'],
    alternative: ['提示できる代案はありますか？', 'Is there an alternative you could offer?'],
  };
  return translation(lang)(...titles[question]);
}

const intentOptions: Record<OrgResponse['status'], { title: Copy; description: Copy }> = {
  yes: { title: ['対応できる', 'Could accommodate'], description: ['引き受ける行動と必要な条件を確認する。', 'Describe the action and conditions you could offer.'] },
  conditional: { title: ['条件を変えればできる', 'Could accommodate with changes'], description: ['代わりにできる条件を伝える。', 'Describe the conditions you could offer instead.'] },
  no: { title: ['対応できない', 'Cannot accommodate'], description: ['難しい理由や代案を伝える。', 'Give the reason and any alternative.'] },
  unknown: { title: ['担当者への確認が必要', 'Need to check with the person responsible'], description: ['未確認の回答として本人に返す。', 'Return the request as unconfirmed.'] },
};

const textFieldIds: Partial<Record<ResponseField, string>> = {
  commitment: 'org-commitment', workerRequest: 'org-worker-request', freeReply: 'org-free-reply',
  alternative: 'org-alternative', reason: 'org-reason',
};

export function OrgReplyFields({ request, reply, lang, change, question, position }: {
  request: CatalogCase['requests'][number]; reply?: OrgResponse; lang: Language; question: OrgReplyQuestion;
  change: (patch: Partial<OrgResponse>) => void; position?: { index: number; total: number };
}) {
  const t = translation(lang);
  const value = reply ?? emptyResponse;
  const date = question === 'startDate' || question === 'reviewDate';
  const multiline = question === 'commitment' || question === 'workerRequest' || question === 'freeReply'
    || question === 'reason' || question === 'alternative';
  const field = question !== 'intent' ? {
    'data-testid': textFieldIds[question] ?? 'org-condition',
    'data-condition': question,
    value: value[question],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => change({ [question]: event.target.value }),
  } : null;

  return <section className="circle-org-question" data-request-id={request.id} data-org-question={question}>
    <div className="circle-org-summary">
      {position && <p className="circle-org-count">{t('組織への依頼', 'Department request')} · {position.index + 1} / {position.total}</p>}
      <strong>{request.role[lang]} ／ {request.subject[lang]}</strong>
      <p>{request.question[lang]}</p>
    </div>
    {question === 'intent' ? <OrganizationChoices
      cards={Object.entries(intentOptions).map(([value, option]) => ({
        value, title: t(...option.title), description: t(...option.description),
      }))}
      id="org-request-status" label={t('組織の対応意向', 'Department’s intent')}
      selected={reply?.status} change={status => change({ status: status as OrgResponse['status'] })} compact />
      : field && <>
        <label className="circle-org-field">{t(...responseLabels[question])}
          {multiline ? <textarea {...field} maxLength={600} /> : <input {...field} type={date ? 'date' : 'text'} maxLength={180} />}
        </label>
        <p className="circle-org-description">
          {requestRequirements(request.id).includes(question)
            ? t('決まっていない条件は空欄のまま次へ進めます。', 'Leave this blank if the condition is unconfirmed.')
            : t('補足は任意です。空欄のまま次へ進めます。', 'This information is optional. You can leave it blank.')}
        </p>
      </>}
    {question !== 'intent' && <details className="circle-org-details">
      <summary>{t('この依頼の記載状況', 'See what is recorded for this request')}</summary>
      <ConditionReview id={request.id} reply={reply} t={t} />
    </details>}
  </section>;
}

export function ResponseSummary({ request, response, lang }: {
  request: CatalogCase['requests'][number]; response?: OrgResponse; lang: Language;
}) {
  const t = translation(lang);
  const assessed = assessResponse(request.id, response);
  return <section className="circle-reply" data-request-id={request.id}>
    <h3>{request.id} · {request.subject[lang]}</h3>
    {response && <dl className="circle-list">
      <dt>{t('組織の対応意向', 'Department’s intent')}</dt><dd>{t(...responseStatus[response.status])}</dd>
      <dt>{assessed.status === 'specified' ? t(...responseLabels.commitment) : t('引受候補欄の記載', 'Text in the proposed commitment field')}</dt>
      <dd data-testid="commitment-summary">
        {response.commitment.trim() || t('記載なし', 'No commitment recorded')}</dd>
      {(['workerRequest', 'freeReply', 'owner', 'authority', 'responseDeadline', 'scope', 'startDate', 'reviewDate', 'reason', 'alternative'] as const)
        .filter(key => response[key].trim()).map(key => <div key={key}>
          <dt>{t(...responseLabels[key])}</dt><dd>{response[key]}</dd>
        </div>)}
    </dl>}
    <ConditionReview id={request.id} reply={response} t={t} />
  </section>;
}
