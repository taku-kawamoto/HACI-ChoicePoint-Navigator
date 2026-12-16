import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { Playback, type PlaybackSnapshot } from '../demo/playback';
import type { Language } from '../services/questions';
import { screenTitles, translation, type Copy, type Step } from './text';

export const guidedSteps = ['why', 'how', 'what', 'request', 'proposal', 'org-context', 'org-reply', 'choice', 'diagram', 'follow-up'] as const;
const steps = guidedSteps.map(id => ({ id, prepare: [], after: [], operation: { target: id } }));
type Action = typeof steps[number]['operation'];
type Walkthrough = Playback<Action, typeof steps[number]>;
const waiting: PlaybackSnapshot = { status: 'ready', phase: 'idle', index: 0, target: null, error: null, locale: 'ja' };
const emptySubscribe = () => () => {};
const initial = () => waiting;

const guidance: Record<Step, { purpose: Copy; operation: Copy; result: Copy; target: string; outcome?: string }> = {
  why: {
    purpose: ['本人が望む状態から始めます。', 'Start with the state the worker wants.'],
    operation: ['「仕事の条件を合わせる」を選びます。', 'Select workable conditions as the aim.'],
    result: ['本人の希望を選びました。共通の目的はまだ候補です。', 'The worker’s wish is selected. A shared purpose remains a candidate.'],
    target: '[data-goal-id="why-02"]',
  },
  how: {
    purpose: ['希望に合う方法を、架空ケースで確かめます。', 'Explore a method through a fictional case.'],
    operation: ['UC-008「依頼の衝突」のケースを選びます。', 'Select UC-008, about competing work requests.'],
    result: ['優先順位を本人だけで背負わず、部署に条件を尋ねる方法です。', 'The method asks the department to clarify priorities instead of leaving the worker to resolve them alone.'],
    target: '[data-testid="circle-case-card"][data-case-id="UC-008"]',
  },
  what: {
    purpose: ['今回扱う範囲を小さく選びます。', 'Choose a small scope for this round.'],
    operation: ['不明な依頼条件を一件選びます。', 'Choose one request with unclear conditions.'],
    result: ['まず条件を整理します。業務の実行は約束していません。', 'The selected action is to clarify conditions. No task delivery has been promised.'],
    target: '[data-testid="worker-action"][value="UC-008-W1"]',
  },
  request: {
    purpose: ['誰に何を尋ねたいかを、本人が選びます。', 'Let the worker choose who to ask and what to ask for.'],
    operation: ['部署責任者に最終決定者と回答期限を尋ねます。', 'Ask the department lead who decides and by when.'],
    result: ['組織への依頼を選びました。共有範囲は提案図のあとで確認します。', 'The request is selected. Review its sharing scope after seeing the proposed circle.'],
    target: '[data-testid="worker-request"][value="UC-008-R2"]',
  },
  proposal: {
    purpose: ['本人の提案と、部署に見せる範囲を確認します。', 'Review the worker’s proposal and what the department may see.'],
    operation: ['この架空例では、依頼とWHYを部署に示すことに同意します。', 'In this example, consent to show the request and WHY to the department.'],
    result: ['設問への回答に使う共有範囲を記録しました。計画と観察の共有も、それぞれ同意を確認します。', 'The consent covers this request. Plan and observation sharing each have their own consent.'],
    target: '[data-testid="proposal-share-consent"]',
  },
  'org-context': {
    purpose: ['部署の現状を、本人の希望とは別に確かめます。', 'Record department context separately from the worker’s wishes.'],
    operation: ['繁忙度・充足度は未確認のまま、現在の対応だけを選びます。', 'Leave workload and staffing unconfirmed and select the current response.'],
    result: ['未確認でも回答へ進めます。尺度から引受内容は決まりません。', 'Unconfirmed ratings do not prevent a reply or determine a commitment.'],
    target: '[data-testid="org-current"] [data-value="1"]',
  },
  'org-reply': {
    purpose: ['本人への依頼と、組織自身の引受を区別します。', 'Separate requests to the worker from department commitments.'],
    operation: ['部署の模擬回答として、衝突を早めに知らせてほしいと入力します。', 'Enter a simulated department request to report conflicts early.'],
    result: ['決定権限・回答期限・具体的な引受は未確認のままです。', 'Decision authority, a reply deadline and a specific commitment remain unconfirmed.'],
    target: '[data-testid="org-request-status"] [data-value="yes"]', outcome: '[data-testid="org-worker-request"]',
  },
  choice: {
    purpose: ['部署の回答を見て、本人が選び直します。', 'Let the worker reconsider after seeing the reply.'],
    operation: ['必要な条件が未確認のため「保留」を選びます。', 'Choose Hold because required conditions remain unconfirmed.'],
    result: ['保留を選びました。初回の行動を実行する約束にはなりません。', 'Hold is recorded. The initial action is not adopted as an execution commitment.'],
    target: '[data-testid="final-choice"] [data-value="hold"]',
  },
  diagram: {
    purpose: ['本人と部署の現状・次の案を、一つの図で確認します。', 'Review both sides’ current situation and next proposals in one circle.'],
    operation: ['下側のWHATで、本人が選んだ「保留」を確かめます。', 'Read the lower WHAT to see the worker’s choice to hold.'],
    result: ['共通WHYは候補のままです。計画承認や実施確認へ自動では進みません。', 'The shared WHY remains a candidate. Plan approval and delivery are separate checks.'],
    target: '[data-testid="circle-worker-next"]',
  },
  'follow-up': {
    purpose: ['後日の架空記録で、条件の実施と本人の変化を別々に見ます。', 'Use a later fictional observation to review delivery separately from the worker’s experience.'],
    operation: ['1月4日と1月31日の架空記録を追加します。', 'Add fictional observations dated January 4 and January 31.'],
    result: ['条件未提供・本人の変化なし・次も保留。改善したとは扱わず、観察も共有しません。', 'Conditions were not delivered, wellbeing was unchanged, and the next choice is Hold. These observations remain private.'],
    target: '[data-testid="circle-guide-followup-intro"]', outcome: '[data-observation-id="UC-008-O2"]',
  },
};

function exampleApplied(root: HTMLElement, stage: Step) {
  const value = (id: string) => root.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-testid="${id}"]`)?.value;
  switch (stage) {
    case 'why': return root.querySelector('[data-goal-id="why-02"]')?.getAttribute('aria-pressed') === 'true';
    case 'how': return root.dataset.caseId === 'UC-008' &&
      root.querySelector('[data-case-id="UC-008"]')?.getAttribute('data-selected') === 'true';
    case 'what': return root.querySelector<HTMLInputElement>('[value="UC-008-W1"]')?.checked;
    case 'request': return root.querySelector<HTMLInputElement>('[value="UC-008-R2"]')?.checked;
    case 'proposal': return root.querySelector<HTMLElement>('[data-testid="proposal-share-consent"]')?.dataset.shared === 'true';
    case 'org-context': return root.querySelector('[data-testid="org-current"] [data-value="1"]')?.getAttribute('aria-pressed') === 'true';
    case 'org-reply': return Boolean(value('org-worker-request')) &&
      root.querySelector<HTMLElement>('[data-testid="circle-condition-review"]')?.dataset.status === 'free_unconfirmed';
    case 'choice': return root.querySelector('[data-testid="final-choice"] [data-value="hold"]')?.getAttribute('aria-pressed') === 'true' &&
      root.querySelector('[data-testid="final-goal-option"] [data-value="UC-008-G2"]')?.getAttribute('aria-pressed') === 'true';
    case 'diagram': return root.querySelector<HTMLElement>('[data-testid="circle-purpose"]')?.dataset.confirmed === 'false' &&
      !root.querySelector('[data-testid="approve-organization"]');
    case 'follow-up': return root.querySelectorAll('[data-observation-id]').length === 2 &&
      Boolean(root.querySelector('[data-observation-id="UC-008-O2"]')) &&
      root.querySelector<HTMLElement>('[data-testid="follow-up-share-preview"]')?.dataset.fields === '';
  }
}

export function CircleGuide({ lang, target, onStage, onSample, onReset, onHands }: {
  lang: Language; target: RefObject<HTMLElement | null>;
  onStage: (step: Step) => void; onSample: (step: Step) => void; onReset: () => void;
  onHands: () => void;
}) {
  const latest = useRef({ onStage, onSample, onReset });
  useEffect(() => { latest.current = { onStage, onSample, onReset }; }, [onStage, onSample, onReset]);
  const [engine, setEngine] = useState<Walkthrough | null>(null);
  const [manual, setManual] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const highlighted = useRef<{ element: HTMLElement; tabIndex: string | null } | null>(null);
  const positionKey = useRef('');
  const snapshot = useSyncExternalStore(engine?.subscribe ?? emptySubscribe, engine?.getSnapshot ?? initial);
  const t = translation(lang);
  const stage = guidedSteps[snapshot.index];
  const copy = guidance[stage];

  function clearTarget() {
    const previous = highlighted.current;
    if (!previous) return;
    delete previous.element.dataset.circleGuideTarget;
    if (previous.tabIndex === null) previous.element.removeAttribute('tabindex');
    else previous.element.setAttribute('tabindex', previous.tabIndex);
    highlighted.current = null;
  }

  function locate(id: Step, result = false) {
    const selectors = guidance[id];
    const element = target.current?.querySelector<HTMLElement>(result ? selectors.outcome ?? selectors.target : selectors.target);
    if (!element || !element.getClientRects().length) return null;
    if (element.matches(':disabled')) {
      return element.closest<HTMLElement>('.circle-option-wrap, label, [data-guide-request-preview]') ?? element.parentElement;
    }
    return element.closest<HTMLElement>('[data-testid="circle-case-card"]') ?? element;
  }

  function position(element: HTMLElement, id: Step, moveFocus = true) {
    if (highlighted.current?.element !== element) {
      clearTarget();
      highlighted.current = { element, tabIndex: element.getAttribute('tabindex') };
    }
    element.dataset.circleGuideTarget = id;
    element.tabIndex = -1;
    if (moveFocus) element.focus({ preventScroll: true });
    const clearance = (panel.current?.getBoundingClientRect().height ?? 0) + 24;
    window.scrollTo({ top: Math.max(0, window.scrollY + element.getBoundingClientRect().top - clearance), behavior: 'instant' });
  }

  useLayoutEffect(() => {
    if (snapshot.status === 'error') { clearTarget(); return; }
    if (snapshot.phase !== 'prompt' && snapshot.phase !== 'comparison') return;
    const element = locate(stage, snapshot.phase === 'comparison');
    const key = `${snapshot.index}:${snapshot.phase}:${lang}`;
    if (element) position(element, stage, key !== positionKey.current);
    positionKey.current = key;
  }, [snapshot.phase, snapshot.index, snapshot.status, manual, lang]);

  useEffect(() => {
    const playback = new Playback<Action, typeof steps[number]>(steps, {
      reset: async signal => { await Promise.resolve(); signal.throwIfAborted(); clearTarget(); latest.current.onReset(); },
      find: (id, signal) => {
        signal.throwIfAborted();
        latest.current.onStage(id as Step);
        const element = locate(id as Step);
        if (!element) throw new Error('Circle demonstration target unavailable');
        return element;
      },
      position: (element, signal) => { signal.throwIfAborted(); position(element, target.current!.dataset.step as Step); },
      perform: action => latest.current.onSample(action.target),
      verify: (step, signal) => {
        signal.throwIfAborted();
        const root = target.current;
        if (!root || root.dataset.guideApplied !== step.id || !exampleApplied(root, step.id)) throw new Error('Circle example was not applied');
      },
      compare: (step, _locale, signal) => {
        signal.throwIfAborted();
        if (!locate(step.id, true)) throw new Error('Circle demonstration result unavailable');
      },
    }, { locale: lang, promptMs: 2000, compareMs: 8000, manualAdvance: false });
    setEngine(playback);
    playback.start();
    const stop = (event: KeyboardEvent) => { if (event.key === 'Escape') playback.pause(); };
    window.addEventListener('keydown', stop);
    return () => { window.removeEventListener('keydown', stop); playback.dispose(); clearTarget(); };
  }, [lang, target]);

  const showing = snapshot.phase === 'comparison';
  const last = snapshot.index === steps.length - 1;
  const waitingForAction = snapshot.status === 'paused';
  const completed = snapshot.status === 'completed';
  const advanceLabel = !manual ? t('再開', 'Resume') : snapshot.phase === 'prompt'
    ? t('この例を操作する', 'Apply this example')
    : showing && last ? t('デモを終える', 'Finish demo')
    : showing ? t('次の問いへ', 'Next question') : t('再開', 'Resume');

  return <aside ref={panel} className="circle-guide" aria-label={t('架空の自動デモ', 'Fictional automatic demo')} data-testid="circle-guide"
    data-phase={snapshot.phase} data-status={snapshot.status} data-index={snapshot.index} data-stage={stage} data-mode={manual ? 'manual' : 'auto'}>
    <div aria-live="polite">
      <strong>{t('架空の使用例・自動デモ', 'Fictional example · automatic demo')} · {snapshot.index + 1} / {steps.length}</strong>
      {!showing && <p data-testid="circle-guide-purpose"><b>{t('目的', 'Purpose')}</b> · {t(...copy.purpose)}</p>}
      <p data-testid="circle-guide-operation"><b>{t('操作', 'Action')}</b> · {t(...copy.operation)}</p>
      {showing && <p data-testid="circle-guide-result"><b>{t('結果', 'Result')}</b> · {t(...copy.result)}</p>}
      {completed && <p role="status">{t('デモは完了しました。結果を見直すか、自分で操作できます。', 'The demo is complete. Review the results or try it yourself.')}</p>}
      {snapshot.status === 'error' && <p role="alert">{t('この手順を確認できませんでした。', 'This step could not be verified.')}</p>}
    </div>
    <div className="circle-actions">
      <button type="button" data-testid="circle-guide-previous" onClick={() => engine?.previous()} disabled={!snapshot.index || snapshot.phase === 'rebuilding'}>{t('前へ', 'Previous')}</button>
      <button type="button" data-testid="circle-guide-pause" onClick={() => engine?.pause()} disabled={snapshot.status !== 'running'}>{t('一時停止', 'Pause')}</button>
      <button type="button" data-testid="circle-guide-run" disabled={!waitingForAction && snapshot.status !== 'error'} onClick={() => {
        if (snapshot.status === 'error') engine?.retry();
        else engine?.resume();
      }}>{snapshot.status === 'error' ? t('再試行', 'Retry') : completed ? t('再生完了', 'Completed') : advanceLabel}</button>
      <button type="button" data-testid="circle-guide-restart" onClick={() => engine?.restart()} disabled={!engine}>{t('最初から', 'Restart')}</button>
      <button type="button" data-testid="circle-hands-switch" onClick={() => { engine?.dispose(); clearTarget(); onHands(); }}>{t('自分で操作する', 'Try it yourself')}</button>
    </div>
    <label className="circle-checkbox"><input type="checkbox" data-testid="circle-guide-manual" checked={manual} onChange={event => {
      const value = event.target.checked;
      if (value) engine?.pause();
      engine?.setManualAdvance(value);
      setManual(value);
      if (!value && engine?.getSnapshot().status === 'paused') engine.resume();
    }} />{t('一段ずつ進める', 'Advance one step at a time')}</label>
    <span className="visually-hidden">{t(...screenTitles[guidedSteps[snapshot.index]])}</span>
  </aside>;
}
