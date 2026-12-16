import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { gallery } from '../demo/gallery';
import type { Language } from '../services/questions';
import { ChoiceCard, CirclePalette, tones } from './Appearance';
import { circleCases, whyGroups, type CatalogCase } from './catalog';
import { CircleGuide } from './CircleGuide';
import { CircleDiagram } from './CircleDiagram';
import { FollowUp } from './FollowUp';
import { OrgContextFields, OrgReplyFields, ResponseSummary, orgContextQuestions, orgContextTitle, orgReplyQuestions, orgReplyTitle } from './Organization';
import { ScopeControls, type ShareValues } from './Sharing';
import {
  addObservation, assessResponse, chooseGoal, circleDepartment, confirmPurpose, decidePlan, editDraft, evaluatePlan, goalAvailability,
  newCircle, projectCircle, requiredIds, setConsent, setFollowup, setOrgContext, setResponse,
  type Choice, type CirclePlanText, type CircleState, type ObservationInput, type CircleDraft, type OrgContext, type OrgResponse,
} from './model';
import { choiceCopy, screenTitles, translation, type Step } from './text';
import { Enrollment } from './Enrollment';
import { demoConditions } from './demoConditions';
import './circle.css';

type Mode = 'guided' | 'hands-on';
type EntryStep = 'language' | 'rationale' | 'intro';
const demoCase = circleCases.find(item => item.id === 'UC-013')!;
const caseById = new Map(circleCases.map(item => [item.id, item]));
const whyById = new Map(whyGroups.map(item => [item.id, item]));
const previewFields = ['goal', 'milestone', 'deliverable'] as const;
type OptionalField = typeof previewFields[number];

const workerSteps = ['why', 'how', 'what', 'request'] as const;
const phases: Step[] = [...workerSteps, 'proposal', 'org-context', 'org-reply', 'choice', 'diagram', 'follow-up'];

function CircleProgress({ step, lang }: { step: Step; lang: Language }) {
  const t = translation(lang);
  const worker = workerSteps.findIndex(value => value === step);
  const active = step === 'proposal' ? 0 : step === 'org-context' || step === 'org-reply' ? 1 : step === 'follow-up' ? 3 : 2;
  const names = worker >= 0
    ? [t('WHY · 目的', 'WHY · Aim'), t('HOW · 方法', 'HOW · Method'), t('WHAT · 行動', 'WHAT · Action'), t('組織への依頼', 'Request')]
    : [t('本人の提案', 'Proposal'), t('組織の回答', 'Department reply'), t('本人の選択', 'Worker’s choice'), t('フォロー', 'Follow-up')];
  return <ol className="circle-progress" aria-label={t('現在の進み方', 'Progress')}>
    {names.map((name, index) => <li key={name} aria-current={index === (worker >= 0 ? worker : active) ? 'step' : undefined}>{name}</li>)}
  </ol>;
}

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
    <div className="circle-hint">{t('いまのWHY', 'Current WHY')} · {whyById.get(group)?.statement[lang]}</div>
    <div className="circle-cases">
      {matching.map(candidate => <article className="circle-card circle-case-card" key={candidate.id} data-testid="circle-case-card" data-case-id={candidate.id}
        data-selected={chosen && item.id === candidate.id}>
        <p className="circle-eyebrow">{t('架空ケース', 'Fictional case')}</p>
        <div className="circle-case-heading">
          <h2>{candidate.method[lang]}</h2>
          <button type="button" aria-pressed={chosen && item.id === candidate.id} onClick={() => onPick(candidate.id)}>
            {chosen && item.id === candidate.id ? t('選択中 ✓', 'Selected ✓') : t('この方法を選ぶ', 'Choose this method')}
          </button>
        </div>
        <p>{candidate.description[lang]}</p>
        <dl className="circle-benefits">
          <div><dt>{t('本人にとって', 'For the worker')}</dt><dd>{candidate.source.workerPriority[lang]}</dd></div>
          <div><dt>{t('組織にとって · 仮説', 'For the organization · hypothesis')}</dt><dd>{candidate.orgValue[lang]}</dd></div>
        </dl>
        <details><summary>{t('背景・出典・分かっていないこと', 'Context, sources and open questions')}</summary>
          <p>{candidate.id}</p><p>{candidate.source.context[lang]}</p>
          <p>{candidate.source.research.scope[lang]}</p>
          <p>{candidate.source.research.unanswered[lang]}</p>
          <ul>{candidate.source.research.links.map(link => <li key={link.sourceId}>
            <a href={gallery.sources[link.sourceId].url} target="_blank" rel="noreferrer">{gallery.sources[link.sourceId].title}</a>
          </li>)}</ul>
        </details>
      </article>)}
    </div>
    <div className="circle-actions circle-case-pages">
      <button type="button" disabled={visiblePage === 0} onClick={() => setPage(value => value - 1)}>{t('前の3件', 'Previous three')}</button>
      <span aria-live="polite">{visiblePage + 1} / {pages}</span>
      <button type="button" disabled={visiblePage + 1 >= pages} onClick={() => setPage(value => value + 1)}>{t('次の3件', 'Next three')}</button>
      {keyIndex >= 0 && Math.floor(keyIndex / 3) !== visiblePage && <button type="button" onClick={() => setPage(Math.floor(keyIndex / 3))}>
        {t('選択したカードへ', 'Show the selected card')}
      </button>}
    </div>
    <button type="button" className="circle-link-button" aria-pressed={all} onClick={() => { setAll(value => !value); setPage(0); }}>
      {all ? t('この目的に近い事例', 'Cases related to this aim') : t('全36件を比較する', 'Compare all 36 cases')}
    </button>
    <details><summary>{t('ケース番号から探す', 'Find a case by number')}</summary>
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
    </details>
  </>;
}

export default function CircleApp() {
  const [lang, setLang] = useState<Language>('ja');
  const [step, setStep] = useState<Step | EntryStep>('language');
  const [mode, setMode] = useState<Mode | null>(null);
  const [departmentView, setDepartmentView] = useState(false);
  const [color, setColor] = useState('');
  const [state, setState] = useState(() => newCircle(demoCase));
  const [chosen, setChosen] = useState(false);
  const [proposalSelection, setProposalSelection] = useState<OptionalField[]>(['goal']);
  const [formChoice, setFormChoice] = useState<Choice | ''>('');
  const [formGoal, setFormGoal] = useState('');
  const [formAlternative, setFormAlternative] = useState('');
  const [orgContextIndex, setOrgContextIndex] = useState(0);
  const [orgRequestIndex, setOrgRequestIndex] = useState(0);
  const [orgQuestionIndex, setOrgQuestionIndex] = useState(0);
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
  const scheme = tones.find(entry => entry.id === color) ?? { id: 'default', accent: '#6242A6', tint: '#F0EDF8' };
  const orgRequest = selectedRequests[orgRequestIndex];
  const reply = orgRequest ? state.responses[orgRequest.id] : undefined;
  const replyQuestions = orgRequest ? orgReplyQuestions(orgRequest.id, reply?.status) : [];
  const contextQuestion = orgContextQuestions[orgContextIndex];
  const replyQuestion = replyQuestions[orgQuestionIndex] ?? 'intent';
  const initialEntry = step === 'language' || step === 'rationale' || step === 'intro';
  const department = orgSide || departmentView;
  const showDiagram = step === 'diagram' || step === 'proposal';
  const next = (value: Step | EntryStep) => {
    setDepartmentView(false);
    setStep(value);
  };

  useLayoutEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useLayoutEffect(() => {
    shell.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [step, orgContextIndex, orgRequestIndex, orgQuestionIndex]);

  function reset(which = demoCase, carry?: Pick<CircleState['draft'], 'whyId' | 'whyNote'>) {
    setDepartmentView(false);
    setState(editDraft(newCircle(which), carry ?? { whyId: '', whyNote: '' }));
    setFormChoice(''); setFormGoal(''); setFormAlternative(''); setProposalSelection(['goal']); setExample('');
    setOrgContextIndex(0); setOrgRequestIndex(0); setOrgQuestionIndex(0);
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

  function updateDraft(patch: Partial<CircleDraft>) {
    setState(current => editDraft(current, patch));
  }

  function toggleDraft(key: 'requestIds' | 'whatIds', id: string, checked: boolean) {
    setState(current => editDraft(current, { [key]: checked
      ? [...new Set([...current.draft[key], id])] : current.draft[key].filter(value => value !== id) }));
  }

  function grantProposal(status: 'approved' | 'revoked') {
    setState(current => setConsent(current, item, 'proposal', circleDepartment,
      proposalValues(item, current, lang, proposalSelection), status));
  }

  function updateContext(patch: Partial<OrgContext>) {
    setState(current => setOrgContext(current, patch));
  }

  function updateReply(id: string, patch: Partial<OrgResponse>) {
    setState(current => setResponse(current, item, id, patch));
  }

  function commitChoice(kind: Choice, goal: string, alternative: string) {
    const updated = chooseGoal(state, item, kind, goal || undefined, alternative || undefined);
    setState(updated);
    return updated.choice.kind === kind && updated.choice.goalId === (goal || null) &&
      (!alternative || updated.choice.alternative?.requestId === alternative);
  }

  function sample(target: Step) {
    flushSync(() => {
      if (target === 'why') updateDraft({ whyId: 'why-01' });
      if (target === 'how') pick('UC-013');
      if (target === 'what') toggleDraft('whatIds', 'UC-013-W1', true);
      if (target === 'request') updateDraft({ requestIds: ['UC-013-R1', 'UC-013-R2'] });
      if (target === 'proposal') grantProposal('approved');
      if (target === 'org-context') updateContext({ currentAction: '1' });
      if (target === 'org-reply') {
        for (const id of ['UC-013-R1', 'UC-013-R2'] as const) updateReply(id, {
          status: 'yes', owner: id.endsWith('R1') ? t('所属上司・佐藤（架空）', 'Line manager Sato (fictional)') : t('教育担当・鈴木（架空）', 'Training lead Suzuki (fictional)'),
          startDate: '2027-01-05', reviewDate: '2027-01-31',
          commitment: demoConditions(lang)[id].text,
          workerRequest: t('学びたい一単元を選んでください。', 'Please choose one unit to study.'),
        });
        setOrgRequestIndex(0);
        setOrgQuestionIndex(orgReplyQuestions('UC-013-R1', 'yes').indexOf('commitment'));
      }
      if (target === 'choice') {
        setFormChoice('proceed'); setFormGoal('UC-013-G1');
        commitChoice('proceed', 'UC-013-G1', '');
      }
      if (target === 'diagram') setState(current => {
        // Only the labelled synthetic demonstration performs these separate operations.
        let result = confirmPurpose(confirmPurpose(current, 'worker', purpose), 'organization', purpose);
        result = decidePlan(result, item, planText, 'worker');
        return decidePlan(result, item, planText, 'organization');
      });
      if (target === 'follow-up') setState(current => {
        if (current.observations.length > 0) return current;
        const followup = setFollowup(current, 'both', {
          wellbeing: t('仕事の負担', 'Workload burden'), learning: t('一単元と作例', 'One unit and example'), period: '2027-01',
        });
        const baseline: ObservationInput = {
          phase: 'baseline', at: '2027-01-04', organization: 'unknown', workerDelivery: 'unknown',
          wellbeing: 'unknown', learning: 'not_started', learningEvidence: '', learningArtifact: '', next: null,
        };
        return addObservation(addObservation(followup, baseline), {
          ...baseline, phase: 'followup', at: '2027-01-31', organization: 'delivered', workerDelivery: 'partial',
          wellbeing: 'unchanged', learning: 'tried', learningEvidence: t('本人の架空報告・一単元を試した', 'Fictional worker report: tried one unit'), next: 'change',
        });
      });
      setExample(target);
    });
  }

  function nextRequest() {
    if (orgRequestIndex + 1 < selectedRequests.length) {
      setOrgRequestIndex(orgRequestIndex + 1);
      setOrgQuestionIndex(0);
    } else next('choice');
  }

  function goBack() {
    if (step === 'choice' && !canReviewRequests) next('proposal');
    else if (step === 'org-context' && orgContextIndex > 0) setOrgContextIndex(orgContextIndex - 1);
    else if (step === 'org-reply') {
      if (orgQuestionIndex > 0) setOrgQuestionIndex(orgQuestionIndex - 1);
      else if (orgRequestIndex > 0) {
        const previous = selectedRequests[orgRequestIndex - 1];
        setOrgRequestIndex(orgRequestIndex - 1);
        setOrgQuestionIndex(orgReplyQuestions(previous.id, state.responses[previous.id]?.status).length - 1);
      } else { setOrgContextIndex(orgContextQuestions.length - 1); next('org-context'); }
    } else if (step === 'why') next('intro');
    else if (!initialEntry) next(phases[phases.indexOf(step) - 1]);
  }

  function finishChoice() {
    if (formChoice && commitChoice(formChoice, formGoal, formChoice === 'alternative' ? formAlternative : '')) next('diagram');
  }

  let content: ReactNode;
  let advance: (() => void) | undefined;
  let canAdvance = true;

  switch (step) {
    case 'language':
      content = <div className="circle-intro" data-testid="language-selection">
        <p className="circle-eyebrow">Choice Point Navigator</p>
        <h1 tabIndex={-1}>HACI <span>Circle</span></h1>
        <p lang="ja">面談後、本人の希望を調整案にし、組織の回答とその後の変化を一枚で確かめます。</p><p lang="en">After a consultation, bring wishes, work adjustments and later changes into one circle.</p>
        <h2><span lang="ja">言語を選択</span> <span lang="en" className="circle-language-sub">/ Choose your language</span></h2>
        <div className="circle-entry-actions">
          {(['ja', 'en'] as const).map(selection => <button key={selection} type="button" aria-label={selection === 'ja' ? '日本語' : 'English'} lang={selection}
            onClick={() => { setLang(selection); next('rationale'); }}>{selection === 'ja' ? '日本語' : 'English'}</button>)}
        </div>
      </div>;
      break;
    case 'rationale':
      content = <div className="circle-intro">
        <p className="circle-eyebrow">{t('面談の、その先へ。', 'After the conversation')}</p>
        <h1 tabIndex={-1}>{t('希望と約束を、ひとつの円に。', 'Bring wishes and commitments into one circle.')}</h1>
        <p>{t('面談後、本人の希望を仕事の調整案にし、組織の回答とその後の変化を一枚で確かめます。', 'After a health consultation, turn the worker’s wishes into work adjustments and review the department’s reply and later changes in one circle.')}</p><details><summary>{t('この体験について', 'About this experience')}</summary><dl className="circle-rationale">
          <div><dt>WHY</dt><dd>{t('実現したいこと、維持したいことを確かめる。', 'Name what you want to change or maintain.')}</dd></div>
          <div><dt>HOW</dt><dd>{t('本人の依頼と、部署が整えられる条件を並べる。', 'Put the worker’s request beside the conditions the department can provide.')}</dd></div>
          <div><dt>WHAT</dt><dd>{t('今回の選択を図にし、実施と本人の変化を振り返る。', 'Map the choice and review delivery and the worker’s experience.')}</dd></div>
        </dl></details>
        <button className="primary" type="button" data-testid="why-start-case" onClick={() => next('intro')}>{t('1つのケースで試す', 'Try one case')}</button>
      </div>;
      break;
    case 'intro':
      content = <div className="circle-intro" data-testid="mode-selection">
        <p className="circle-eyebrow">{t('面談の、その先へ。', 'After the conversation')}</p>
        <h1 tabIndex={-1}>{t('体験方法を選んでください', 'Choose how to explore')}</h1>
        <p className="circle-small">{t('自動デモでは勤務内の学習枠を整え、実施後まで架空の操作を実演します。手動では36の架空ケースから選べます。', 'The demo simulates arranging paid learning time through follow-up. Hands-on mode offers all 36 fictional cases.')}</p>
        <div className="circle-entry-actions">
          <button className="primary" data-testid="enter-guided" type="button" onClick={() => start('guided')}>{t('自動デモを見る', 'Watch the automatic demo')}</button>
          <button data-testid="enter-hands-on" type="button" onClick={() => start('hands-on')}>{t('自分で操作する', 'Try it yourself')}</button>
        </div>
        <details><summary>{t('表示色を変える', 'Change display color')}</summary><CirclePalette lang={lang} value={color} onChange={setColor} /></details>
      </div>;
      break;
    case 'why':
      content = <>
        <p className="circle-subtext">{t('今の希望に近いものを一つ。あとで変えられます。', 'Choose what fits now. You can change it later.')}</p>
        <div className="circle-options circle-why-options">{whyGroups.map(option => <div className="circle-option-wrap" key={option.id}>
          <button className="circle-option" data-testid="worker-goal" data-goal-id={option.id}
            type="button" aria-pressed={state.draft.whyId === option.id} onClick={() => updateDraft({ whyId: option.id })}>
            <strong>{option.label[lang]}</strong><span className="circle-option-note">{option.statement[lang]}</span>
            {state.draft.whyId === option.id && <span className="circle-checkmark" aria-hidden="true">✓</span>}
          </button></div>)}</div>
        <details><summary>{t('自分の言葉で、目的を補う（任意）', 'Add the purpose in your own words (optional)')}</summary>
          <label>{t('架空ケースへの補足（任意）', 'Fictional note (optional)')}
            <textarea maxLength={600} value={state.draft.whyNote} onChange={event => updateDraft({ whyNote: event.target.value })} />
          </label>
        </details>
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
      content = <>
        <p>{item.method[lang]}</p>
        {item.whatOptions.map(option => <label className="circle-checkbox" key={option.id}>
          <input data-testid="worker-action" type="checkbox" value={option.id} checked={state.draft.whatIds.includes(option.id)}
            onChange={event => toggleDraft('whatIds', option.id, event.target.checked)} />
          <span><strong>{option.label[lang]}</strong>{lang === 'ja' && <small>{option.detail}</small>}</span>
        </label>)}
        <details><summary>{t('言い添えたいことがある（任意）', 'Add a note if you wish')}</summary>
          <label>{t('今回の行動への補足（任意）', 'Note on the action (optional)')}
            <textarea maxLength={600} value={state.draft.whatNote} onChange={event => updateDraft({ whatNote: event.target.value })} />
          </label>
        </details>
      </>;
      advance = () => next('request');
      break;
    }
    case 'request': {
      const needed = requiredIds(item, state.draft.whatIds);
      content = <>
        <p className="circle-subtext">{t('選んだ行動に必要な条件を、組織への依頼にまとめます。', 'Choose the conditions you want to ask the department to arrange.')}</p>
        {!state.draft.noShare && item.requests.map(request => <label className="circle-checkbox" key={request.id}>
          <input data-testid="worker-request" type="checkbox" value={request.id} checked={state.draft.requestIds.includes(request.id)}
            onChange={event => toggleDraft('requestIds', request.id, event.target.checked)} />
          <span><small>{request.role[lang]} · {request.subject[lang]}</small><strong>{request.question[lang]}</strong>
            {needed.includes(request.id) && <small>{t('選んだ行動に必要', 'Required for a selected action')}</small>}</span>
        </label>)}
        <label className="circle-checkbox">
          <input type="checkbox" data-testid="circle-no-share" disabled={item.personOnlyRoute} checked={state.draft.noShare}
            onChange={event => updateDraft({ noShare: event.target.checked })} />
          <span><strong>{t('今回は組織に提示しない', 'Keep this private for now')}</strong>
            <small>{t('本人の整理として先へ進めます。', 'Continue with a private reflection.')}</small></span>
        </label>
      </>;
      advance = () => next('proposal');
      break;
    }
    case 'proposal': {
      const fields = proposalValues(item, state, lang, proposalSelection);
      content = <>
        <CircleDiagram item={item} lang={lang} state={state} planText={planText} preview />
        <fieldset className="circle-stage-fields" disabled={guided}>
          {!state.draft.noShare && selectedRequests.length > 0 ? <section className="circle-neutral" data-guide-request-preview>
            <h2>{t('依頼の共有プレビュー', 'Preview the proposed request')}</h2>
            <p>{t('宛先 · 部署責任者 ／ 目的 · 調整への回答 ／ 依頼版', 'Recipient · department lead / purpose · respond to the request / request rev.')} {state.requestRevision}</p>
            <p className="circle-preline">{fields.conditions}</p>
            {previewFields.map((field, index) => <label key={field} className="circle-checkbox">
              <input type="checkbox" checked={proposalSelection.includes(field)} onChange={event => {
                setProposalSelection(current => event.target.checked ? [...current, field] : current.filter(key => key !== field));
                grantProposal('revoked');
              }} />
              {[t('WHYを添える', 'Include the stated aim'), t('方法を添える', 'Include the method'), t('行動を添える', 'Include selected actions')][index]}
            </label>)}
            <ul>{previewFields.filter(field => fields[field]).map(field => <li key={field}>{fields[field]}</li>)}</ul>
            <button type="button" data-testid="proposal-share-consent" data-shared={canReviewRequests}
              onClick={() => grantProposal(canReviewRequests ? 'revoked' : 'approved')}>
              {canReviewRequests ? t('依頼の共有同意を撤回する', 'Withdraw request-sharing consent') : t('この範囲を部署へ示すことに同意', 'Consent to show these fields to the department')}
            </button>
            <p role="status">{canReviewRequests ? t('依頼の共有同意あり（デモ内）', 'Request-sharing consent recorded in demo') : t('依頼の共有同意なし', 'Request-sharing consent not granted')}</p>
          </section> : <p className="circle-hint">{t('組織に示す依頼はありません。本人の整理を続けます。', 'Continue the worker’s reflection. There is no request to show the department.')}</p>}
        </fieldset>
      </>;
      advance = () => {
        if (canReviewRequests) { setOrgContextIndex(0); next('org-context'); }
        else next('choice');
      };
      break;
    }
    case 'org-context':
      content = <OrgContextFields context={state.context} item={item} lang={lang} change={updateContext} question={contextQuestion} />;
      advance = () => {
        if (orgContextIndex + 1 < orgContextQuestions.length) setOrgContextIndex(orgContextIndex + 1);
        else { setOrgRequestIndex(0); setOrgQuestionIndex(0); next('org-reply'); }
      };
      break;
    case 'org-reply':
      content = <>
        <details className="circle-neutral" data-testid="organization-preview">
          <summary>{t('同意された依頼内容', 'Consented request content')}</summary>
          {Object.values(proposal.fields).map((value, index) => <p className="circle-preline" key={index}>{value}</p>)}
        </details>
        {canReviewRequests && orgRequest && <OrgReplyFields request={orgRequest} reply={reply} lang={lang}
          question={replyQuestion} position={{ index: orgRequestIndex, total: selectedRequests.length }}
          change={patch => updateReply(orgRequest.id, patch)} />}
        {orgQuestionIndex < replyQuestions.length - 1 && <button type="button" data-testid="org-finish-request" className="circle-link-button" onClick={nextRequest}>
          {t('この依頼への回答をここまでにする', 'Finish this reply with the current answers')}
        </button>}
      </>;
      advance = () => orgQuestionIndex + 1 < replyQuestions.length ? setOrgQuestionIndex(orgQuestionIndex + 1) : nextRequest();
      break;
    case 'choice': {
      const goal = item.goalOptions.find(option => option.id === formGoal);
      const goalReady = goal && goalAvailability(item, state, goal).enabled;
      const alternatives = selectedRequests.filter(request => state.responses[request.id]?.alternative.trim());
      const alternativeReady = alternatives.some(request => request.id === formAlternative) || (alternatives.length === 0 && Boolean(goal));
      content = <>
        {(canReviewRequests || selectedRequests.some(request => state.responses[request.id])) && selectedRequests.map(request => <ResponseSummary key={request.id} request={request} response={state.responses[request.id]} lang={lang} />)}
        <div className="circle-options" role="group" aria-label={t('本人の再選択', 'Worker’s next choice')} data-testid="final-choice">
          {Object.entries(choiceCopy).map(([key, labels]) => <ChoiceCard key={key} value={key} active={formChoice === key}
            onClick={() => setFormChoice(key as Choice)}>{t(...labels)}</ChoiceCard>)}
        </div>
        {formChoice && <details className="circle-note" open>
          <summary>{t('今回の到達点（候補）', 'Goal for this round')}</summary>
          <div className="circle-options" role="group" aria-label={t('今回の到達点', 'Goal for this round')} data-testid="final-goal-option">
            {item.goalOptions.map(option => <ChoiceCard key={option.id} value={option.id} active={formGoal === option.id}
              onClick={() => setFormGoal(formGoal === option.id ? '' : option.id)}
              support={goalAvailability(item, state, option).enabled ? undefined : t('必要な行動または条件を確認してください', 'Actions or conditions need checking')}>
              {option.label[lang]}
            </ChoiceCard>)}
          </div>
        </details>}
        {formChoice === 'alternative' && alternatives.length > 0 && <div className="circle-options" role="group"
          aria-label={t('部署が提示した代案', 'Alternatives offered by the department')} data-testid="final-alternative-option">
          {alternatives.map(request => <ChoiceCard value={request.id} key={request.id} active={formAlternative === request.id}
            onClick={() => setFormAlternative(request.id)}>{state.responses[request.id]?.alternative}</ChoiceCard>)}
        </div>}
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
        <p hidden className="circle-result-version" data-testid="circle-revision" data-revision={state.revision}>{t('計画版', 'Plan revision')} {state.revision} ·
          {' '}{state.choice.kind ? t(...choiceCopy[state.choice.kind]) : t('未選択', 'Not selected')}</p>
        <CircleDiagram item={item} lang={lang} state={state} planText={planText} printable={!guided}
          key={guided && agreed ? 'guided-reply' : 'choice'} initialSide={guided && agreed ? 'organization' : 'worker'} />

        <fieldset className="circle-stage-fields" disabled={guided}>
          {state.choice.alternative && <section className="circle-note" data-testid="chosen-alternative">
            <h2>{t('本人が選んだ代案・組織の再確認待ち', 'Alternative chosen by the worker · department review pending')}</h2>
            <p>{state.choice.alternative.text}</p>
          </section>}
          <details><summary>{t('回答の原文・条件を見る', 'Read full replies and conditions')}</summary>{selectedRequests.length > 0 && !state.draft.noShare && selectedRequests.map(request =>
            <ResponseSummary request={request} response={state.responses[request.id]} key={request.id} lang={lang} />)}</details>
          <details className="circle-note" open={!agreed}>
            <summary>{t('目的確認・共同計画の承認', 'Purpose confirmation and joint plan approval')} · {agreed ? t('双方承認済み', 'Approved by both') : t('未承認／対象外', 'Unapproved / not applicable')}</summary>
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
          </details>
          <ScopeControls lang={lang} item={item} state={state} scope="plan" enabled={agreed} change={setState}
            values={state.choice.kind === 'proceed'
              ? { goal: planText.goal, conditions: planCommitments.join(' / '), deliverable: planText.actions.join(' / ') } : {}}
            labels={{ goal: t('今回の目標', 'Goal for this round'), conditions: t('組織の引受', 'Department commitments'), deliverable: t('今回の行動', 'Selected actions') }} />
        </fieldset>
        <Enrollment key={state.revision} lang={lang} guided={guided} onSetup={() => next('follow-up')} />
      </>;
      break;
    }
    case 'follow-up':
      content = <>
        {guided && <p className="circle-note" data-testid="circle-guide-followup-intro">
          {t('シミュレーション：部署の実施報告と本人の実感は別です。学習を試しても負担は変わらず、次は条件調整を選びます。', 'Simulation: delivery reports and personal experience are separate. Learning was tried, burden was unchanged, and the next choice is to adjust conditions.')}
        </p>}
        <div className={`circle-followup-content${guided ? ' circle-guided-followup' : ''}`}>
          <FollowUp guided={guided} departmentView={departmentView} onDepartmentChange={setDepartmentView} key={state.caseId} lang={lang} item={item} state={state} change={setState}
            currentCircle={<div className="circle-followup-artifact">
              <CircleDiagram item={item} lang={lang} state={state} planText={planText} />
            </div>} />
        </div>
      </>;
      break;
  }

  return <div className={`circle-app${department ? ' circle-organization' : ''}${guided ? ' circle-guided' : ''}`}
    data-tone={department ? 'neutral' : scheme.id} style={department ? undefined : { '--accent': scheme.accent, '--tint': scheme.tint } as CSSProperties}>
    <a className="circle-skip" href="#circle-main">{t('内容へ移動', 'Skip to content')}</a>
    <header className="circle-topbar">
      <a className="circle-brand" href="?model=circle"><span aria-hidden="true" /> HACI <small>Circle</small></a>
      {mode && <div className="circle-header-context">
        {chosen && !department && <span>{item.title[lang]}</span>}
        <strong>{department ? t('組織側', 'Department') : t('本人側', 'Worker')}</strong>
      </div>}
      <span className="circle-demo-badge">{t('DEMO · 架空ケース', 'DEMO · Fictional case')}</span>
    </header>
    <main id="circle-main" ref={shell}>
      {guided && <CircleGuide lang={lang} target={questionRoot} onReset={() => flushSync(() => { reset(); setChosen(false); })}
        onStage={value => flushSync(() => {
          if (value === 'org-context') setOrgContextIndex(orgContextQuestions.length - 1);
          if (value === 'org-reply') { setOrgRequestIndex(0); setOrgQuestionIndex(0); }
          next(value);
        })} onSample={sample} onHands={() => start('hands-on')} />}
      {initialEntry ? <section className="circle-entry-shell">{content}
        <svg className="circle-cover" viewBox="0 0 480 480" aria-hidden="true">
          <circle cx="240" cy="240" r="226" fill="none" stroke="currentColor" strokeDasharray="1 6" strokeWidth="2" />
          {[200, 146, 92].map((radius, index) => <g key={radius}>
            <circle cx="240" cy="240" r={radius} fill="white" stroke="currentColor" />
            <path d={`M240 ${240-radius}a${radius} ${radius} 0 0 ${index === 1 ? 0 : 1} 0 ${2*radius}Z`} fill="currentColor" opacity={0.12+index*0.12} />
          </g>)}
          <path d="M240 12V468M12 240H468" fill="none" stroke="currentColor" strokeDasharray="3 5"/>
          <circle cx="240" cy="240" r="44" fill="currentColor" />
          <g fill="currentColor">{[40, 94, 148, 332, 386, 440].map(y => <circle cx="240" cy={y} r="4" key={y} />)}</g>
          <g textAnchor="middle" fontWeight="650" fontSize="16" fill="currentColor">
            <text x="276" y="74">WHAT</text><text x="272" y="127">HOW</text><text x="240" y="246" fill="white">WHY</text>
          </g>
        </svg>
      </section> :
        <section ref={questionRoot}
          className={step === 'diagram' || step === 'proposal' || step === 'follow-up' ? 'circle-result-shell' : 'circle-question-shell'}
          data-testid="circle-step" data-step={step} data-guide-applied={example} data-case-id={chosen && !department ? item.id : undefined}
          data-org-question={orgSide ? (step === 'org-context' ? contextQuestion : replyQuestion) : undefined}>
          <CircleProgress step={step} lang={lang} />
          <h1 tabIndex={-1}>{departmentView ? t('組織への共有範囲', 'Department preview') : step === 'org-context' ? orgContextTitle(contextQuestion, lang)
            : step === 'org-reply' ? orgReplyTitle(replyQuestion, lang) : t(...screenTitles[step])}</h1>
          {chosen && !orgSide && !initialEntry && !['diagram', 'proposal', 'follow-up'].includes(step) && <p className="circle-wish" data-testid="worker-wish">{t('本人の希望', 'Worker’s wish')} · {purpose}</p>}
          <fieldset disabled={guided && !showDiagram && step !== 'follow-up'} className="circle-stage-fields">{content}</fieldset>
          {!guided && !departmentView && <div className="circle-nav">
            <button type="button" className="circle-link-button" data-testid="circle-back" onClick={goBack}>{t('← 戻る', '← Back')}</button>
            {advance && <button type="button" className="primary" data-testid="circle-next" disabled={!canAdvance} onClick={advance}>
              {step === 'request' ? t('サークルを確認する', 'Review the proposed circle')
                : t('次へ →', 'Next →')}
            </button>}
          </div>}
        </section>}
    </main>
    <footer className="circle-footer">
      <p>{t('架空の実演 · 効果は未検証', 'Fictional simulation · Outcomes untested')}</p>
      {step !== 'language' && <div className="circle-footer-actions">
        <button className="circle-link-button" type="button" onClick={() => { reset(); setChosen(false); setMode(null); next('language'); }}>
          {t('言語を選び直す', 'Change language')}
        </button>
        {mode && <button className="circle-link-button" type="button" data-testid="circle-modes" onClick={() => { setMode(null); next('intro'); }}>{t('モード選択', 'Mode selection')}</button>}
        {mode === 'hands-on' && chosen && <button className="circle-link-button" type="button" data-testid="circle-reset-case" onClick={() => {
          reset(item, { whyId: item.whyGroupId, whyNote: '' }); setChosen(false); next('how');
        }}>{t('ケースを切り替える', 'Switch case')}</button>}
      </div>}
      {mode && !department && <details><summary>{t('表示色を変える', 'Change display color')}</summary>
        <CirclePalette lang={lang} value={color} onChange={setColor} />
      </details>}
      <details><summary>{t('過去の版', 'Past versions')}</summary>
        <a href="?">{t('Choice Point Navigator v0.5', 'Choice Point Navigator v0.5')}</a>
        {' · '}<a href="https://haci-v06-action-preview.dappledlime.chatgpt.site/">{t('サークルの参照版 v0.7', 'Circle reference v0.7')}</a>
      </details>
    </footer>
  </div>;
}
