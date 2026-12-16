import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { DemoBrand, LanguageEntry } from '../components/LanguageEntry';
import { gallery } from '../demo/gallery';
import type { Language } from '../services/questions';
import palette from '../../docs/circle-model/reference/palette.json';
import { circleCases, whyGroups, type CatalogCase } from './catalog';
import { CircleGuide } from './CircleGuide';
import { FollowUp } from './FollowUp';
import { contextLabels, OrgContextFields, OrgReplyFields, ResponseSummary } from './Organization';
import { ScopeControls, type ShareValues } from './Sharing';
import {
  addObservation, assessResponse, chooseGoal, circleDepartment, confirmPurpose, decidePlan, editDraft, evaluatePlan, goalAvailability,
  newCircle, projectCircle, requiredIds, setConsent, setFollowup, setOrgContext, setResponse,
  type Choice, type CirclePlanText, type CircleState, type ObservationInput,
} from './model';
import { choiceCopy, screenTitles, translation, type Step, type Translate } from './text';
import './circle.css';

type Mode = 'guided' | 'hands-on';
type EntryStep = 'language' | 'rationale' | 'intro';
const demoCase = circleCases.find(item => item.id === 'UC-008')!;
const caseById = new Map(circleCases.map(item => [item.id, item]));
const whyById = new Map(whyGroups.map(item => [item.id, item]));
const previewFields = ['goal', 'milestone', 'deliverable'] as const;
type OptionalField = typeof previewFields[number];

const demoPurpose = {
  ja: '本人の希望と組織の条件を確かめ、実施後に見直す。',
  en: 'Check the worker’s wishes and the department’s conditions, then review what happened.',
};

const phases: Step[] = ['why', 'how', 'what', 'request', 'org-context', 'org-reply', 'choice', 'diagram', 'follow-up'];

function proposalValues(item: CatalogCase, state: CircleState, lang: Language, fields: readonly OptionalField[]): ShareValues {
  const selected = item.requests.filter(request => state.draft.requestIds.includes(request.id));
  if (!selected.length) return {};
  const purpose = whyById.get(state.draft.whyId)?.statement[lang] ?? item.why[lang];
  const actions = item.whatOptions.filter(option => state.draft.whatIds.includes(option.id)).map(option => option.label[lang]).join(' / ');
  return {
    conditions: selected.map(request => `${request.id} · ${request.role[lang]} · ${request.question[lang]}`).join('\n'),
    ...(fields.includes('goal') ? { goal: purpose } : {}),
    ...(fields.includes('milestone') ? { milestone: item.method[lang] } : {}),
    ...(fields.includes('deliverable') && actions ? { deliverable: actions } : {}),
  };
}

function CaseCards({ lang, group, item, chosen, onPick }: {
  lang: Language; group: string; item: CatalogCase; chosen: boolean; onPick: (id: string) => void;
}) {
  const t = translation(lang);
  const [all, setAll] = useState(false);
  const [page, setPage] = useState(0);
  const pool = all ? circleCases : circleCases.filter(candidate => candidate.whyGroupId === group);
  const pages = Math.ceil(pool.length / 3);
  const keyIndex = chosen ? pool.findIndex(candidate => candidate.id === item.id) : -1;
  const visiblePage = Math.min(page, Math.max(0, pages - 1));
  const matching = pool.slice(visiblePage * 3, visiblePage * 3 + 3);
  return <>
    <label>{t('架空ケースを選ぶ（全36件）', 'Choose a fictional case (all 36)')}
      <select data-testid="case-select" value={chosen ? item.id : ''} onChange={event => {
        if (!event.target.value) return;
        const selected = circleCases.findIndex(candidate => candidate.id === event.target.value);
        setAll(true);
        setPage(Math.floor(selected / 3));
        onPick(event.target.value);
      }}>
        <option value="">{t('ケース未選択', 'No case selected')}</option>
        {circleCases.map(candidate => <option key={candidate.id} value={candidate.id}>{candidate.id} · {candidate.title[lang]}</option>)}
      </select>
    </label>
    <div className="circle-actions">
      <button type="button" aria-pressed={all} onClick={() => { setAll(value => !value); setPage(0); }}>
        {all ? t('この目的に近い事例', 'Cases related to this aim') : t('全36件を比較する', 'Compare all 36 cases')}
      </button>
      <button type="button" disabled={visiblePage === 0} onClick={() => setPage(value => value - 1)}>{t('前の3件', 'Previous three')}</button>
      <span aria-live="polite">{visiblePage + 1} / {pages}</span>
      <button type="button" disabled={visiblePage + 1 >= pages} onClick={() => setPage(value => value + 1)}>{t('次の3件', 'Next three')}</button>
      {keyIndex >= 0 && Math.floor(keyIndex / 3) !== visiblePage && <button type="button" onClick={() => setPage(Math.floor(keyIndex / 3))}>
        {t('選択したカードへ', 'Show the selected card')}
      </button>}
    </div>
    <div className="circle-cases">
      {matching.map(candidate => <article key={candidate.id} data-testid="circle-case-card" data-case-id={candidate.id}>
        <h2>{candidate.id} · {candidate.title[lang]}</h2>
        <p>{candidate.description[lang]}</p>
        <p>{candidate.source.workerPriority[lang]}</p>
        <details><summary>{t('出典と分かっていないこと', 'Sources and open questions')}</summary>
          <p>{candidate.source.research.scope[lang]}</p>
          <p>{candidate.source.research.unanswered[lang]}</p>
          <ul>{candidate.source.research.links.map(link => <li key={link.sourceId}>
            <a href={gallery.sources[link.sourceId].url} target="_blank" rel="noreferrer">{gallery.sources[link.sourceId].title}</a>
          </li>)}</ul>
        </details>
        <button type="button" aria-pressed={chosen && item.id === candidate.id} onClick={() => onPick(candidate.id)}>
          {chosen && item.id === candidate.id ? t('選択中', 'Selected') : t('この方法を選ぶ', 'Choose this method')}
        </button>
      </article>)}
    </div>
  </>;
}

function Diagram({ item, lang, state, planText, commitments }: {
  item: CatalogCase; lang: Language; state: CircleState; planText: CirclePlanText; commitments: readonly string[];
}) {
  const t = translation(lang);
  const { purpose, goal, actions } = planText;
  const c = contextLabels(state.context, item, lang);
  const confirmations = (['worker', 'organization'] as const).map(actor =>
    state.purpose[actor]?.revision === state.revision && state.purpose[actor]?.text === purpose);
  const both = confirmations.every(Boolean);
  const next = state.choice.kind ? t(...choiceCopy[state.choice.kind]) : t('未選択', 'Not selected');
  const proceeding = state.choice.kind === 'proceed';
  const pendingReview = state.choice.kind === 'change' || state.choice.kind === 'alternative';
  const chosenGoal = state.choice.goalId
    ? proceeding ? goal : `${t('目標の候補', 'Candidate goal')} · ${goal}` : '';
  const displayGoal = [next, chosenGoal, pendingReview ? t('組織の再確認待ち', 'Department review pending') : '']
    .filter(Boolean).join(' · ');
  const organizationNext = proceeding ? commitments.join(' / ') || t('引受の記載なし', 'No commitment recorded')
    : pendingReview ? t('選んだ候補への組織の再確認待ち', 'Department review of the chosen candidate is pending')
    : t('共同計画の実行は選択していません', 'Joint execution has not been selected');
  const initialActions = item.whatOptions.filter(option => state.draft.whatIds.includes(option.id)).map(option => option.label[lang]);
  function sector(title: string, side: string, rows: [string, string][]) {
    return <section><h2>{title} · {side}</h2><dl className="circle-list">
      {rows.map(([key, value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}
    </dl></section>;
  }
  return <div className="circle-diagram" data-testid="circle-diagram">
    <p>{t('左は本人、右は組織。上は現状（WHAT → HOW → WHY）、下は次の案（WHY → HOW → WHAT）です。', 'Worker on the left, department on the right. Current situation above (WHAT → HOW → WHY), next proposals below (WHY → HOW → WHAT).')}</p>
    <div className="circle-sectors">
      {sector(t('現状', 'Current situation'), t('本人', 'Worker'), [
        ['WHAT', item.current.what[lang]], ['HOW', item.current.how[lang]], ['WHY', item.current.why[lang]],
      ])}
      {sector(t('現状', 'Current situation'), t('組織', 'Department'), [
        ['WHAT', `${t('繁忙度', 'Workload')} ${c.busy} ／ ${t('充足度', 'Staffing')} ${c.capacity}`],
        ['HOW', [c.action, state.context.note].filter(Boolean).join(' · ')],
        ['WHY', t('現状の動機は未確認', 'Present motivation unconfirmed')],
      ])}
      <div className="circle-shared-purpose" data-testid="circle-purpose" data-confirmed={both}>
        <strong>{both ? t('双方が確認した目的文', 'Purpose wording confirmed by both') : t('共通WHYの候補', 'Candidate shared WHY')}</strong>
        <p>{purpose}</p>
      </div>
      {sector(t('次の案', 'Next proposal'), t('本人', 'Worker'), [
        ['WHY', [purpose, state.draft.whyNote].filter(Boolean).join(' · ')],
        ['HOW', proceeding ? item.method[lang] : `${t('検討した方法', 'Method considered')} · ${item.method[lang]}`],
        ['WHAT', [displayGoal, ...(proceeding ? actions : [])].filter(Boolean).join(' · ')],
      ])}
      {sector(t('次の案', 'Next proposal'), t('組織', 'Department'), [
        ['WHY', confirmations[1] ? purpose : t('未確認', 'Unconfirmed')],
        ['HOW', t('選択された依頼ごとに条件を確認', 'Check the conditions of each selected request')],
        ['WHAT', organizationNext],
      ])}
    </div>
    {(initialActions.length > 0 || state.draft.whatNote.trim()) && <details className="circle-note" data-testid="circle-initial-intent">
      <summary>{t('再選択前の行動候補と補足', 'Initial action candidates and notes')}</summary>
      <p>{t('再選択前に入力した希望です。今回の選択は上のWHATで確認できます。', 'These wishes were entered before the final choice. The WHAT above shows the current choice.')}</p>
      {initialActions.length > 0 && <ul>{initialActions.map(action => <li key={action}>{action}</li>)}</ul>}
      {state.draft.whatNote && <p>{state.draft.whatNote}</p>}
    </details>}
  </div>;
}

function Palette({ t, value, onChange }: { t: Translate; value: string; onChange: (color: string) => void }) {
  const labels = [['ブルー', 'Blue'], ['ティール', 'Teal'], ['グリーン', 'Green'],
    ['アンバー', 'Amber'], ['ローズ', 'Rose'], ['バイオレット', 'Violet']] as const;
  return <fieldset className="circle-palette"><legend>{t('画面の色（任意）', 'Display color (optional)')}</legend>
    <p>{t('色は本人画面の表示設定です。', 'Color is a display preference for the worker view.')}</p>
    <div className="circle-actions">{palette.colors.map((entry, index) => <button key={entry.id} type="button" aria-pressed={value === entry.id}
      style={{ '--swatch': entry.onDark.hex } as CSSProperties} onClick={() => onChange(value === entry.id ? '' : entry.id)}>
      {t(labels[index][0], labels[index][1])}
    </button>)}</div>
  </fieldset>;
}

export default function CircleApp() {
  const [lang, setLang] = useState<Language>('ja');
  const [step, setStep] = useState<Step | EntryStep>('language');
  const [mode, setMode] = useState<Mode | null>(null);
  const [color, setColor] = useState('');
  const [state, setState] = useState(() => newCircle(demoCase));
  const [chosen, setChosen] = useState(false);
  const [proposalSelection, setProposalSelection] = useState<OptionalField[]>(['goal']);
  const [formChoice, setFormChoice] = useState<Choice | ''>('');
  const [formGoal, setFormGoal] = useState('');
  const [formAlternative, setFormAlternative] = useState('');
  const [example, setExample] = useState<Step | ''>('');
  const questionRoot = useRef<HTMLElement>(null);
  const shell = useRef<HTMLElement>(null);
  const item = caseById.get(state.caseId)!;
  const t = translation(lang);
  const group = whyById.get(state.draft.whyId);
  const purpose = group?.statement[lang] ?? item.why[lang];
  const selectedRequests = item.requests.filter(request => state.draft.requestIds.includes(request.id));
  const candidateGoal = item.goalOptions.find(option => option.id === state.choice.goalId);
  const goalActions = item.whatOptions.filter(option => candidateGoal?.whatOptionIds.includes(option.id)).map(option => option.label[lang]);
  const requiredRequests = new Set([...(candidateGoal?.requiresRequestIds ?? []), ...requiredIds(item, candidateGoal?.whatOptionIds ?? [])]);
  const planCommitments = selectedRequests.filter(request => requiredRequests.has(request.id)).flatMap(request => {
    const response = assessResponse(request.id, state.responses[request.id]);
    return response.status === 'specified' ? [response.commitment] : [];
  });
  const planText: CirclePlanText = { purpose, goal: candidateGoal?.label[lang] ?? purpose, actions: goalActions };
  const approval = evaluatePlan(state, item, planText);
  const proposal = projectCircle(state, item, 'proposal', circleDepartment);
  const canReviewRequests = Boolean(proposal.fields.conditions);
  const orgSide = step === 'org-context' || step === 'org-reply';
  const guided = mode === 'guided';
  const scheme = palette.colors.find(entry => entry.id === color)?.onDark.hex;
  const initialEntry = step === 'language' || step === 'rationale' || step === 'intro';
  const next = (value: Step | EntryStep) => setStep(value);

  useLayoutEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useLayoutEffect(() => {
    shell.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [step]);

  function reset(which = demoCase, carry?: Pick<CircleState['draft'], 'whyId' | 'whyNote'>) {
    setState(editDraft(newCircle(which), carry ?? { whyId: '', whyNote: '' }));
    setFormChoice(''); setFormGoal(''); setFormAlternative(''); setProposalSelection(['goal']); setExample('');
  }

  function start(nextMode: Mode) {
    reset();
    setChosen(false); setMode(nextMode); next('why');
  }

  function pick(id: string) {
    const selected = caseById.get(id)!;
    if (chosen && selected.id === item.id) return;
    reset(selected, chosen ? { whyId: selected.whyGroupId, whyNote: '' }
      : { whyId: state.draft.whyId || selected.whyGroupId, whyNote: state.draft.whyNote });
    setChosen(true);
  }

  function sample(target: Step) {
    flushSync(() => {
      setExample(target);
      if (target === 'why') setState(current => editDraft(current, { whyId: 'why-02' }));
      if (target === 'how') setChosen(true);
      if (target === 'what') setState(current => editDraft(current, { whatIds: ['UC-008-W1'] }));
      if (target === 'request') setState(current => {
        const selected = editDraft(current, { requestIds: ['UC-008-R2'] });
        return setConsent(selected, demoCase, 'proposal', circleDepartment, proposalValues(demoCase, selected, lang, ['goal']));
      });
      if (target === 'org-context') setState(current => setOrgContext(current, { busy: null, staffing: null, currentAction: '1' }));
      if (target === 'org-reply') setState(current => setResponse(current, demoCase, 'UC-008-R2', {
        status: 'yes', owner: t('チームリーダー', 'Team lead'), startDate: '2027-01-05',
        workerRequest: t('依頼の衝突を早めに知らせてください。', 'Please report conflicting requests early.'),
      }));
      if (target === 'choice') {
        setFormChoice('hold'); setFormGoal('UC-008-G2');
        setState(current => chooseGoal(current, demoCase, 'hold', 'UC-008-G2'));
      }
      if (target === 'follow-up') setState(current => {
        if (current.observations.length > 0) return current;
        const followup = setFollowup(current, 'wellbeing', {
          wellbeing: t('仕事の負担', 'Workload burden'), learning: '', period: '2027-01',
        });
        const baseline: ObservationInput = {
          phase: 'baseline', at: '2027-01-04', organization: 'unknown', workerDelivery: 'unknown',
          wellbeing: 'unknown', learning: 'unanswered', learningEvidence: '', learningArtifact: '', next: null,
        };
        return addObservation(addObservation(followup, baseline), {
          ...baseline, phase: 'followup', at: '2027-01-31', organization: 'not_delivered', workerDelivery: 'not_delivered',
          wellbeing: 'unchanged', next: 'hold',
        });
      });
    });
  }

  const goBack = () => {
    if (step === 'choice' && !canReviewRequests) next('request');
    else if (step === 'why') next('intro');
    else if (!initialEntry) next(phases[phases.indexOf(step) - 1]);
  };
  function finishChoice() {
    if (!formChoice) return;
    const alternative = formChoice === 'alternative' ? formAlternative : '';
    const updated = chooseGoal(state, item, formChoice, formGoal || undefined, alternative || undefined);
    setState(updated);
    if (updated.choice.kind === formChoice && updated.choice.goalId === (formGoal || null) &&
      (!alternative || updated.choice.alternative?.requestId === alternative)) next('diagram');
  }

  if (step === 'language') return <div className="circle-app">
    <LanguageEntry version="Circle v0.8" descriptions={demoPurpose} onLanguage={selection => { setLang(selection); next('rationale'); }} />
  </div>;

  let content: ReactNode;
  let advance: (() => void) | undefined;
  let canAdvance = true;

  switch (step) {
    case 'rationale':
      content = <><h1 tabIndex={-1}>{t('面談から、その先の調整へ', 'From consultation to workplace coordination')}</h1>
        <div className="circle-cases">
          <article><h2>WHY</h2><p>{t('本人が望む変化や、維持したいことを確かめます。', 'Identify what the worker wants to change or maintain.')}</p></article>
          <article><h2>HOW</h2><p>{t('本人の依頼と部署の回答を並べ、誰が条件を整えられるかを確認します。', 'Put the request and department reply side by side to see who can put the conditions in place.')}</p></article>
          <article><h2>WHAT</h2><p>{t('今回の選択を図にして、あとで条件の実施と本人の変化を振り返ります。', 'Map the decision, then review delivery and the worker’s experience.')}</p></article>
        </div>
        <button className="primary" type="button" data-testid="why-start-case" onClick={() => next('intro')}>{t('1つのケースで試す', 'Try one case')}</button>
        <a href="?">{t('従来のChoice Point Navigatorへ', 'Open the original Choice Point Navigator')}</a>
      </>;
      break;
    case 'intro':
      content = <div data-testid="mode-selection">
        <h1 tabIndex={-1}>{t('お話ししてくださり、ありがとうございます。', 'Thank you for taking the time to talk.')}</h1>
        <p>{t('架空の本人と部署が、希望、条件、次の選択を整理します。', 'See a fictional worker and department review needs, conditions and next steps.')}</p>
        <Palette t={t} value={color} onChange={setColor} />
        <div className="circle-columns">
          <section className="circle-note"><h2>{t('自動デモを見る', 'Watch the automatic demo')}</h2><p>{t('約90秒で、UC-008の希望・模擬回答・本人の再選択から、図と架空フォローまで進みます。途中で止めて確認できます。', 'In about 90 seconds, watch UC-008 move from wishes and a simulated reply to the worker’s choice, circle and fictional follow-up. Pause whenever you want.')}</p>
            <button className="primary" data-testid="enter-guided" type="button" onClick={() => start('guided')}>{t('自動デモを見る', 'Watch the automatic demo')}</button></section>
          <section className="circle-note"><h2>{t('自分で操作する', 'Hands-on')}</h2><p>{t('36件の架空ケースから選び、自分で入力を試せます。', 'Choose from 36 fictional cases and try the controls.')}</p>
            <button data-testid="enter-hands-on" type="button" onClick={() => start('hands-on')}>{t('自分で操作する', 'Try it yourself')}</button></section>
        </div>
      </div>;
      break;
    case 'why':
      content = <>
        <div className="circle-options">{whyGroups.map(option => <div className="circle-option" key={option.id}><button data-testid="worker-goal" data-goal-id={option.id}
          type="button" aria-pressed={state.draft.whyId === option.id}
          onClick={() => setState(current => editDraft(current, { whyId: option.id }))}>
          <strong>{option.label[lang]}</strong><span>{option.statement[lang]}</span>
        </button></div>)}</div>
        <label>{t('架空ケースへの補足（任意）', 'Fictional note (optional)')}
          <textarea maxLength={200} value={state.draft.whyNote} onChange={event => setState(current => editDraft(current, { whyNote: event.target.value }))} />
        </label>
      </>;
      advance = () => next('how');
      canAdvance = Boolean(group);
      break;
    case 'how':
      content = <CaseCards lang={lang} group={state.draft.whyId} item={item} chosen={chosen} onPick={pick} />;
      advance = () => next('what');
      canAdvance = chosen;
      break;
    case 'what': {
      const toggleAction = (id: string, enabled: boolean) => setState(current => editDraft(current,
        { whatIds: enabled ? [...current.draft.whatIds, id] : current.draft.whatIds.filter(value => value !== id) }));
      content = <>
        <p>{item.method[lang]}</p>
        {item.whatOptions.map(option => <label className="circle-checkbox" key={option.id}>
          <input data-testid="worker-action" type="checkbox" value={option.id} checked={state.draft.whatIds.includes(option.id)}
            onChange={event => toggleAction(option.id, event.target.checked)} />
          {option.label[lang]}
        </label>)}
        <label>{t('今回の行動への補足（任意）', 'Note on the action (optional)')}
          <textarea maxLength={200} value={state.draft.whatNote} onChange={event => setState(current => editDraft(current, { whatNote: event.target.value }))} />
        </label>
      </>;
      advance = () => next('request');
      break;
    }
    case 'request': {
      const needed = requiredIds(item, state.draft.whatIds);
      const fields = proposalValues(item, state, lang, proposalSelection);
      content = <>
        <label className="circle-checkbox"><input type="checkbox" data-testid="circle-no-share" disabled={item.personOnlyRoute} checked={state.draft.noShare}
          onChange={event => setState(current => editDraft(current, { noShare: event.target.checked }))} />
          {t('今回は組織に提示しない', 'Keep this private for now')}</label>
        {!state.draft.noShare && item.requests.map(request => <label className="circle-checkbox" key={request.id}>
          <input data-testid="worker-request" type="checkbox" value={request.id} checked={state.draft.requestIds.includes(request.id)}
            onChange={event => setState(current => editDraft(current, { requestIds: event.target.checked
              ? [...current.draft.requestIds, request.id] : current.draft.requestIds.filter(value => value !== request.id) }))} />
          <span><strong>{request.role[lang]} · {request.subject[lang]}</strong><br />{request.question[lang]}
            {needed.includes(request.id) && <small> · {t('選んだ行動に必要', 'Required for a selected action')}</small>}</span>
        </label>)}
        {!state.draft.noShare && selectedRequests.length > 0 && <div className="circle-neutral" data-guide-request-preview>
          <h2>{t('依頼の共有プレビュー', 'Preview the proposed request')}</h2>
          <p>{t('宛先 · 部署責任者 ／ 目的 · 調整への回答 ／ 依頼版', 'Recipient · department lead / purpose · respond to the request / request rev.')} {state.requestRevision}</p>
          <p className="circle-preline">{fields.conditions}</p>
          {previewFields.map((field, index) => <label key={field} className="circle-checkbox">
            <input type="checkbox" checked={proposalSelection.includes(field)} onChange={event => {
              setProposalSelection(current => event.target.checked ? [...current, field] : current.filter(key => key !== field));
              setState(current => setConsent(current, item, 'proposal', circleDepartment, {}, 'revoked'));
            }} />
            {[t('WHYを添える', 'Include the stated aim'), t('方法を添える', 'Include the method'), t('行動を添える', 'Include selected actions')][index]}
          </label>)}
          <ul>{previewFields.filter(field => fields[field]).map(field => <li key={field}>{fields[field]}</li>)}</ul>
          <button type="button" data-testid="proposal-share-consent" data-shared={canReviewRequests} onClick={() => setState(current =>
            setConsent(current, item, 'proposal', circleDepartment, fields, canReviewRequests ? 'revoked' : 'approved'))}>
            {canReviewRequests ? t('依頼の共有同意を撤回する', 'Withdraw request-sharing consent') : t('この範囲を部署へ示すことに同意', 'Consent to show these fields to the department')}
          </button>
          <p role="status">{canReviewRequests ? t('依頼の共有同意あり（デモ内）', 'Request-sharing consent recorded in demo') : t('依頼の共有同意なし', 'Request-sharing consent not granted')}</p>
        </div>}
      </>;
      advance = () => next(canReviewRequests ? 'org-context' : 'choice');
      break;
    }
    case 'org-context':
      content = <OrgContextFields context={state.context} item={item} lang={lang} change={patch => setState(current => setOrgContext(current, patch))} />;
      advance = () => next('org-reply');
      break;
    case 'org-reply':
      content = <>
        <div className="circle-neutral" data-testid="organization-preview">
          <p>{t('同意された依頼内容', 'Consented request content')}</p>
          {Object.values(proposal.fields).map((value, index) => <p className="circle-preline" key={index}>{value}</p>)}
        </div>
        {canReviewRequests && selectedRequests.map(request => <OrgReplyFields key={request.id} request={request} reply={state.responses[request.id]}
          lang={lang} change={patch => setState(current => setResponse(current, item, request.id, patch))} />)}
      </>;
      advance = () => next('choice');
      break;
    case 'choice': {
      const goal = item.goalOptions.find(option => option.id === formGoal);
      const goalReady = goal && goalAvailability(item, state, goal).enabled;
      const alternatives = selectedRequests.filter(request => state.responses[request.id]?.alternative.trim());
      const alternativeReady = alternatives.some(request => request.id === formAlternative) || (alternatives.length === 0 && Boolean(goal));
      content = <>
        {(canReviewRequests || selectedRequests.some(request => state.responses[request.id])) && selectedRequests.map(request => <ResponseSummary key={request.id} request={request} response={state.responses[request.id]} lang={lang} />)}
        <div className="circle-columns">
          <label>{t('本人の再選択', 'Worker’s next choice')}
            <select value={formChoice} data-testid="final-choice" onChange={event => setFormChoice(event.target.value as Choice | '')}>
              <option value="">{t('選んでください', 'Choose an option')}</option>
              {Object.entries(choiceCopy).map(([key, labels]) => <option key={key} value={key}>{t(...labels)}</option>)}
            </select>
          </label>
          <label>{t('今回の到達点', 'Goal for this round')}
            <select value={formGoal} data-testid="final-goal-option" onChange={event => setFormGoal(event.target.value)}>
              <option value="">{t('選択なし', 'No goal selected')}</option>
              {item.goalOptions.map(option => <option key={option.id} value={option.id}>{option.label[lang]}</option>)}
            </select>
          </label>
        </div>
        {formChoice === 'alternative' && alternatives.length > 0 && <label>{t('部署が提示した代案', 'Alternative offered by the department')}
          <select data-testid="final-alternative-option" value={formAlternative} onChange={event => setFormAlternative(event.target.value)}>
            <option value="">{t('代案を選択してください', 'Select an alternative')}</option>
            {alternatives.map(request => <option value={request.id} key={request.id}>{state.responses[request.id]?.alternative}</option>)}
          </select>
        </label>}
        {formChoice === 'proceed' && !goalReady && <p role="status">{t('目標に必要な行動と条件を確認してください。保留や条件変更も選べます。', 'Check the actions and conditions required for this goal. You can hold or request changes.')}</p>}
        {(formChoice === 'alternative' || formChoice === 'change') && <p>{t('候補を選んだあと、必要な条件を組織と再確認します。', 'The department will need to review the selected conditions again.')}</p>}
        <button type="button" onClick={() => next('why')}>{t('WHYを選び直す', 'Choose a different WHY')}</button>
      </>;
      advance = finishChoice;
      canAdvance = Boolean(formChoice && (formChoice !== 'proceed' || goalReady) && (formChoice !== 'alternative' || alternativeReady));
      break;
    }
    case 'diagram': {
      const agreed = approval?.status === 'approved';
      const ready = approval?.status === 'ready_for_approval';
      const currentWorkerPurpose = state.purpose.worker?.revision === state.revision && state.purpose.worker.text === purpose;
      const currentOrgPurpose = state.purpose.organization?.revision === state.revision && state.purpose.organization.text === purpose;
      content = <>
        <p data-testid="circle-revision" data-revision={state.revision}>{t('計画版', 'Plan revision')} {state.revision} ·
          {' '}{state.choice.kind ? t(...choiceCopy[state.choice.kind]) : t('未選択', 'Not selected')}</p>
        <Diagram item={item} lang={lang} state={state} planText={planText} commitments={planCommitments} />
        {state.choice.alternative && <section className="circle-note" data-testid="chosen-alternative">
          <h2>{t('本人が選んだ代案・組織の再確認待ち', 'Alternative chosen by the worker · department review pending')}</h2>
          <p>{state.choice.alternative.text}</p>
        </section>}
        {selectedRequests.length > 0 && !state.draft.noShare && selectedRequests.map(request =>
          <ResponseSummary request={request} response={state.responses[request.id]} key={request.id} lang={lang} />)}
        <section className="circle-note">
          <h2>{t('目的確認・共同計画の承認', 'Purpose confirmation and joint plan approval')}</h2>
          {canReviewRequests && proposal.fields.goal && <>
            <p>{t('本人と組織は、同じ目的文と計画版を別々に確認します。', 'The worker and department independently confirm the wording and the same plan revision.')}</p>
            <div className="circle-actions">
              <button type="button" data-testid="purpose-worker" disabled={currentWorkerPurpose} onClick={() => setState(current => confirmPurpose(current, 'worker', purpose))}>
                {currentWorkerPurpose ? t('本人が目的を確認済み', 'Worker confirmed purpose') : t('本人として目的を確認', 'Confirm purpose as worker')}
              </button>
              <button type="button" data-testid="purpose-organization" disabled={currentOrgPurpose} onClick={() => setState(current => confirmPurpose(current, 'organization', purpose))}>
                {currentOrgPurpose ? t('組織が目的を確認済み', 'Department confirmed purpose') : t('組織として目的を確認', 'Confirm purpose as department')}
              </button>
            </div>
          </>}
          {approval ? <>
            <p data-testid="circle-approval-status" data-status={approval.status}>{agreed
              ? t('双方が同じ版を承認済み', 'Both approved the same revision')
              : approval.status === 'revoked' ? t('合意を撤回済み', 'Approval withdrawn')
              : t('この共同計画は未承認', 'This joint plan is unapproved')}</p>
            <div className="circle-actions">
              <button type="button" data-testid="approve-worker" disabled={!ready || approval.workerApproved}
                onClick={() => setState(current => decidePlan(current, item, planText, 'worker'))}>{t('本人として承認', 'Approve as worker')}</button>
              <button type="button" data-testid="approve-organization" disabled={!ready || approval.organizationApproved}
                onClick={() => setState(current => decidePlan(current, item, planText, 'organization'))}>{t('組織として承認', 'Approve as department')}</button>
              {agreed && <button type="button" onClick={() => setState(current => decidePlan(current, item, planText, 'worker', 'revoke'))}>{t('合意を撤回', 'Withdraw approval')}</button>}
            </div>
          </> : <p>{t('この選択は共同計画の承認を必要としません。', 'This choice can be recorded without joint plan approval.')}</p>}
        </section>
        <ScopeControls lang={lang} item={item} state={state} scope="plan" enabled={agreed} change={setState}
          values={state.choice.kind === 'proceed'
            ? { goal: planText.goal, conditions: planCommitments.join(' / '), deliverable: planText.actions.join(' / ') } : {}}
          labels={{ goal: t('今回の目標', 'Goal for this round'), conditions: t('組織の引受', 'Department commitments'), deliverable: t('今回の行動', 'Selected actions') }} />
      </>;
      advance = () => next('follow-up');
      break;
    }
    case 'follow-up':
      content = <>
        {guided && <p className="circle-note" data-testid="circle-guide-followup-intro">
          {t('ここからは後日の架空記録です。この例は保留中なので、依頼した条件と本人の状態を再確認します。', 'The following observations are fictional later records. This case remains on hold, so they review the requested conditions and the worker’s experience.')}
        </p>}
        <div className={`circle-followup-content${guided ? ' circle-guided-followup' : ''}`}>
          <FollowUp key={state.caseId} lang={lang} item={item} state={state} change={setState}
            currentCircle={<details className="circle-note">
              <summary>{t('現在の図', 'Current circle')} · {t('計画版', 'Plan revision')} {state.revision}</summary>
              <Diagram item={item} lang={lang} state={state} planText={planText} commitments={planCommitments} />
            </details>} />
        </div>
      </>;
      break;
  }

  return <main ref={shell} className={`circle-app circle-shell${orgSide ? ' circle-organization' : ''}${guided ? ' circle-guided' : ''}`}
    style={scheme && !orgSide ? { '--circle-accent': scheme } as CSSProperties : undefined}>
    <header className="circle-header">
      <DemoBrand version="Circle v0.8" />
      <div className="circle-actions">
        <button className="quiet" type="button" onClick={() => { start('hands-on'); setMode(null); next('language'); }}>
          {t('言語を選び直す', 'Change language')}
        </button>
        {mode && <button className="quiet" type="button" data-testid="circle-modes" onClick={() => { setMode(null); next('intro'); }}>{t('モード選択', 'Mode selection')}</button>}
        {mode === 'hands-on' && chosen && <button className="quiet" type="button" data-testid="circle-reset-case" onClick={() => {
          reset(item, { whyId: item.whyGroupId, whyNote: '' }); setChosen(false); next('how');
        }}>{t('ケースを切り替える', 'Switch case')}</button>}
        <a href="?">{t('従来のモデルへ', 'Original model')}</a>
      </div>
    </header>
    {guided && <CircleGuide lang={lang} target={questionRoot} onReset={() => flushSync(() => { reset(); setChosen(false); })}
      onStage={value => flushSync(() => next(value))} onSample={sample} onHands={() => start('hands-on')} />}
    {initialEntry ? <div className="circle-onboarding">{content}</div> :
      <section ref={questionRoot} className="circle-screen" data-testid="circle-step" data-step={step} data-guide-applied={example}
        data-case-id={chosen ? item.id : undefined}>
        <p className="circle-step-name">{orgSide ? t('組織の入力', 'Department input') : t('本人の選択', 'Worker choices')}
          {chosen && <> · {item.id}</>}</p>
        <h1 tabIndex={-1}>{lang === 'ja' ? screenTitles[step][0] : screenTitles[step][1]}</h1>
        <fieldset disabled={guided} className="circle-stage-fields">{content}</fieldset>
        {!guided && <div className="circle-actions">
          <button type="button" className="quiet" data-testid="circle-back" onClick={goBack}>{t('戻る', 'Back')}</button>
          {advance && <button type="button" className="primary" data-testid="circle-next" disabled={!canAdvance} onClick={advance}>
            {step === 'diagram' ? t('フォローへ', 'Open follow-up') : t('次へ', 'Next')}
          </button>}
        </div>}
      </section>}
    <footer>{t('架空ケースの静的デモ · 状態はブラウザーのメモリ内にあります。', 'Static demo with fictional cases · State stays in browser memory.')}</footer>
  </main>;
}
