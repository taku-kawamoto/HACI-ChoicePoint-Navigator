import type { Language } from '../services/questions';
import type { CatalogCase } from './catalog';
import { assessResponse, emptyResponse, requestRequirements, type OrgContext, type OrgResponse, type ResponseField, type Scale } from './model';
import { localizedChoices, translation, type Copy, type Translate } from './text';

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

export function OrgContextFields({ context, item, lang, change }: {
  context: OrgContext; item: CatalogCase; lang: Language; change: (patch: Partial<OrgContext>) => void;
}) {
  const t = translation(lang);
  const scale = (value: string): Scale => value ? Number(value) as Scale : null;
  return <>
    <div className="circle-note">
      <strong>{t('架空の対象部署', 'Fictional department')} · {item.id}</strong>
      <p>{item.method[lang]} · 2027-01-04 – 2027-01-31</p>
      <p>{t('同じ担当業務について、人員・役割・時間を含めて確認します。尺度は部署の自己申告です。', 'Report on the same work, including staffing, roles and available time. The ratings are the department’s own report.')}</p>
    </div>
    <div className="circle-columns">
      <label>{t('繁忙度', 'Workload')}
        <select data-testid="org-workload" value={context.busy ?? ''} onChange={event => change({ busy: scale(event.target.value) })}>
          <option value="">{t('未確認', 'Unconfirmed')}</option>
          {workload.map((labels, index) => <option key={index} value={index + 1}>{index + 1} · {t(...labels)}</option>)}
        </select>
      </label>
      <label>{t('人材充足度', 'Staffing capacity')}
        <select data-testid="org-staffing" value={context.staffing ?? ''} onChange={event => change({ staffing: scale(event.target.value) })}>
          <option value="">{t('未確認', 'Unconfirmed')}</option>
          {staffing.map((labels, index) => <option key={index} value={index + 1}>{index + 1} · {t(...labels)}</option>)}
        </select>
      </label>
    </div>
    <label>{t('現在の主な対応', 'Current main response')}
      <select data-testid="org-current" value={context.currentAction} onChange={event => change({ currentAction: event.target.value })}>
        <option value="">{t('未確認', 'Unconfirmed')}</option>
        {item.currentOptions.map((entry, index) => <option key={entry.en} value={index + 1}>{entry[lang]}</option>)}
      </select>
    </label>
    <label>{t('現在の対応への補足（任意）', 'Note on the current response (optional)')}
      <textarea maxLength={200} value={context.note} onChange={event => change({ note: event.target.value })} />
    </label>
  </>;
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
    {assessed.missing.length > 0 && <ul>{assessed.missing.map(key =>
      <li key={key} data-condition={key}>{t(...responseLabels[key])} · {t('未確認', 'Unconfirmed')}</li>)}</ul>}
  </div>;
}

export function OrgReplyFields({ request, reply = emptyResponse, lang, change }: {
  request: CatalogCase['requests'][number]; reply?: OrgResponse; lang: Language; change: (patch: Partial<OrgResponse>) => void;
}) {
  const t = translation(lang);
  const field = (key: ResponseField, test = 'org-condition') => <label key={key}>{t(...responseLabels[key])}
    <input data-testid={test} data-condition={key} type={key === 'startDate' || key === 'reviewDate' ? 'date' : 'text'}
      maxLength={180} value={reply[key]} onChange={event => change({ [key]: event.target.value })} />
  </label>;
  return <section className="circle-reply" data-request-id={request.id}>
    <h2>{request.id} · {request.role[lang]}</h2>
    <p>{request.question[lang]}</p>
    <label>{t('組織の対応意向', 'Department’s intent')}
      <select data-testid="org-request-status" value={reply.status} onChange={event => change({ status: event.target.value as OrgResponse['status'] })}>
        {Object.entries(responseStatus).map(([value, name]) => <option key={value} value={value}>{t(...name)}</option>)}
      </select>
    </label>
    {field('commitment', 'org-commitment')}
    {field('workerRequest', 'org-worker-request')}
    {field('freeReply', 'org-free-reply')}
    <div className="circle-columns">{requestRequirements(request.id).filter(key => key !== 'commitment').map(key => field(key))}</div>
    {field('reason', 'org-reason')}
    {field('alternative', 'org-alternative')}
    <ConditionReview id={request.id} reply={reply} t={t} />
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
