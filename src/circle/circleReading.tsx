import type { ReactNode } from 'react';
import type { Language } from '../services/questions';
import { whyGroups, type CatalogCase } from './catalog';
import { assessResponse, evaluatePlan, requiredIds, type CirclePlanText, type CircleState } from './model';
import { contextLabels, ResponseSummary } from './Organization';
import { choiceCopy, translation } from './text';
import { keywords, purposeKeyword } from './keywords';
import { demoConditions } from './demoConditions';

export interface DiagramProps {
  item: CatalogCase;
  lang: Language;
  state: CircleState;
  planText: CirclePlanText;
  preview?: boolean;
  printable?: boolean;
}

export type Side = 'worker' | 'organization';
export type ReadingCell = { label: string; words: string[]; source: string; detail: ReactNode };
export type Pair = Record<Side, ReadingCell> & { number: string; ring: string };

// Worker-facing reference only. Neither the department preview nor sharing consumes
// these rows. The two halves are reading positions, never a change of recipient.
export function circleReading({ item, state, lang, planText, preview }: DiagramProps) {
  const t = translation(lang);
  const { purpose, goal, actions } = planText;
  const { choice, draft, context, responses } = state;
  const words = keywords(item, lang);
  const unknown = t('未確認', 'Unconfirmed');
  const none = t('照会なし', 'Not consulted');
  const privateDraft = draft.noShare || item.personOnlyRoute;
  const requested = privateDraft ? [] : item.requests.filter(r => draft.requestIds.includes(r.id));
  const initial = item.whatOptions.filter(option => draft.whatIds.includes(option.id));
  const proceeding = !preview && choice.kind === 'proceed';
  const changing = choice.kind === 'change' || choice.kind === 'alternative';
  const selected = item.goalOptions.find(option => option.id === choice.goalId);
  const dependencies = new Set([...(selected?.requiresRequestIds ?? []), ...requiredIds(item, selected?.whatOptionIds ?? [])]);
  const applicable = proceeding ? requested.filter(r => dependencies.has(r.id)) : [];
  const specified = applicable.flatMap(request => {
    const reply = responses[request.id];
    return reply && assessResponse(request.id, reply).status === 'specified' ? [{ request, reply }] : [];
  });
  const approved = !preview && evaluatePlan(state, item, planText)?.status === 'approved';
  const sharedPurpose = requested.length > 0 && (['worker', 'organization'] as const).every(actor =>
    state.purpose[actor]?.revision === state.revision && state.purpose[actor]?.text === purpose);
  const purposeStatus = privateDraft || !requested.length ? t('本人の目的', 'Personal aim') : sharedPurpose
    ? t('双方が文面を確認', 'Wording confirmed by both') : t('共通目的の候補', 'Candidate shared aim');
  const shortPurpose = purposeKeyword(draft.whyId, lang) ?? purpose;
  const chosenAim = whyGroups.find(group => group.id === draft.whyId)?.label[lang] ?? shortPurpose;
  const chosen = choice.kind ? t(...choiceCopy[choice.kind]) : t('未選択', 'Not chosen');
  const waiting = t('回答待ち', 'Awaiting reply');
  const review = t('組織の再確認待ち', 'Department review pending');
  const unconfirmed = t('条件未確認', 'Conditions unconfirmed');
  const replyStatus = (id: string) => {
    switch (assessResponse(id, responses[id]).status) {
      case 'declined': return t('対応不可', 'Declined');
      case 'conditional': return t('条件変更案', 'Conditional');
      case 'specified': return t('条件記載済み', 'Specified');
      case 'missing': return waiting;
      default: return unconfirmed;
    }
  };
  const open = requested.filter(r => assessResponse(r.id, responses[r.id]).status !== 'specified');
  const planStatus = privateDraft ? t('非共有', 'Private') : preview ? t('依頼案', 'Request proposal')
    : !proceeding ? chosen : !dependencies.size ? t('本人の選択', 'Personal choice')
    : approved ? t('双方承認済み', 'Approved by both') : t('提案中・未承認', 'Proposed · unapproved');
  const { busy, capacity, action } = contextLabels(context, item, lang);
  const archive = t('架空のケース原文', 'Fictional case wording');
  const workerSource = t('本人の選択', 'Worker selection');
  const orgSource = requested.length ? t('組織の回答（架空）', 'Department reply (fictional)') : none;
  const contextSource = requested.length ? orgSource + ' · ' + t('状況版', 'Context rev.') + ' ' + state.orgContextVersion : none;
  const example = demoConditions(lang);
  const organizationActs = specified.map(({ request, reply }) => {
    const sample = example[request.id as keyof typeof example];
    return sample && sample.text === reply.commitment ? sample.label
      : request.role[lang] + ' · ' + t('引受原文あり', 'See original offer');
  });
  const noJoint = t('共同実行なし', 'No joint action');
  const workerWords = preview ? initial.map(option => words.actions[option.id]) : [proceeding ? t('提示条件で進む', 'Proceed on these terms') : chosen];
  if (!preview && selected) workerWords.push((proceeding ? '' : t('候補 · ', 'Candidate · ')) + words.goals[selected.id]);
  const orgWords = privateDraft ? [none] : preview ? [requested.length ? waiting : none]
    : proceeding && applicable.length ? [...organizationActs, ...applicable.filter(r =>
      assessResponse(r.id, responses[r.id]).status !== 'specified').map(r => replyStatus(r.id))]
    : [changing && requested.length ? review : noJoint];
  const pairs: Pair[] = [
    { number: '01', ring: 'WHAT',
      worker: { label: t('現状', 'Situation'), words: [words.what], source: archive, detail: item.current.what[lang] },
      organization: { label: t('繁忙度・充足度', 'Workload and staffing'), source: contextSource,
        words: [!requested.length ? none : !context.busy && !context.staffing ? unknown :
          t('繁忙度 ', 'Workload ') + (context.busy ?? unknown) + ' / ' + t('充足度 ', 'Staffing ') + (context.staffing ?? unknown)],
        detail: !requested.length ? none : <>{t('繁忙度', 'Workload')} · {busy}<br/>{t('人材充足度', 'Staffing')} · {capacity}</> } },
    { number: '02', ring: 'HOW',
      worker: { label: t('いまの進め方', 'Current priority'), words: [words.how], source: archive, detail: item.current.how[lang] },
      organization: { label: t('いまの対応', 'Current response'), source: contextSource,
        words: [!requested.length ? none : context.currentAction === '1' ? t('既存手順で個別調整', 'Case-by-case adjustment')
          : context.currentAction === '2' ? t('調整案の一部を試行中', 'Partial trial underway') : unknown],
        detail: !requested.length ? none : <>{action}{context.note && <p>{context.note}</p>}</> } },
    { number: '03', ring: 'WHY',
      worker: { label: t('本人の希望', 'Worker’s aim'), words: [chosenAim], source: workerSource + ' · ' + draft.whyId,
        detail: <><p>{purpose}</p><p>{purposeStatus}</p><p>{archive} · {item.current.why[lang]}</p></> },
      organization: { label: t('組織の支援目的', 'Support aim'), words: [privateDraft ? none : unknown],
        source: t('目的文の確認状況', 'Purpose confirmation'),
        detail: <>{t('組織が期待する変化', 'Department’s desired change')} · {privateDraft ? none : unknown}
          {!privateDraft && <p>{purposeStatus} · {purpose}</p>}</> } },
    { number: '04', ring: 'HOW',
      worker: { label: preview || proceeding ? t('選んだ方法', 'Selected method') : t('検討した方法', 'Method considered'),
        words: [words.method], source: archive, detail: <><p>{item.method[lang]}</p><p>{item.description[lang]}</p></> },
      organization: { label: t('本人からの依頼', 'Worker requests'), source: workerSource,
        words: requested.length ? requested.map(r => words.requests[r.id] + (!preview && assessResponse(r.id, responses[r.id]).status !== 'specified'
          ? ' · ' + replyStatus(r.id) : '')) : [none],
        detail: requested.length ? requested.map(r => <div key={r.id}>
          <p>{r.id} · {r.role[lang]} · {r.subject[lang]} · {r.question[lang]}</p>
          {responses[r.id] && !applicable.includes(r)
            ? <ResponseSummary request={r} response={responses[r.id]} lang={lang} />
            : <p>{replyStatus(r.id)}</p>}
        </div>) : none } },
    { number: '05', ring: 'WHAT',
      worker: { label: preview ? t('行動案', 'Proposed actions') : t('今回の選択', 'Decision'),
        words: workerWords.length ? workerWords : [t('未選択', 'Not selected')], source: workerSource,
        detail: preview ? (initial.length ? initial.map(option => <p key={option.id}>{option.id} · {option.label[lang]}</p>)
          : t('未選択', 'Not selected')) :
          <><p>{chosen}</p>{selected && <p>{selected.id} · {!proceeding && t('目標の候補 · ', 'Candidate goal · ')}{goal}</p>}
            {choice.alternative && <p>{choice.alternative.text}</p>}{changing && <p>{review}</p>}
            {proceeding && actions.map(value => <p key={value}>{value}</p>)}</> },
      organization: { label: preview ? t('回答状況', 'Reply status') : t('組織の引受', 'Department offer'),
        words: orgWords, source: orgSource,
        detail: <><p>{planStatus} · {t('実施は別途確認', 'Delivery checked separately')}</p>
          {applicable.length ? applicable.map(request => <ResponseSummary key={request.id} request={request} response={responses[request.id]} lang={lang} />)
            : orgWords.join(' / ')}</> } },
  ];
  const nextAction = preview ? (requested.length ? t('本人が共有範囲を確認', 'Worker checks sharing scope') : t('本人が次の行動を選択', 'Worker chooses the next action'))
    : approved ? t('担当者が条件を整える', 'Owners arrange the conditions')
    : proceeding && dependencies.size ? t('本人と組織が計画版を確認', 'Both sides review the plan revision')
    : changing && requested.length ? review : t('本人がフォローの有無を選択', 'Worker decides whether to follow up');
  return { pairs, sharedPurpose, shortPurpose, purposeStatus, planStatus, nextAction, approved, initial, specified,
    outstanding: open.map(r => words.requests[r.id] + ' · ' + replyStatus(r.id)) };
}
