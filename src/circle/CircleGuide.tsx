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
    purpose: ['勤務内で学びたい希望から始めます。', 'Start with the wish to learn during paid work.'],
    operation: ['「無理なく学ぶ」を選びます。', 'Select learning without overload.'],
    result: ['本人の希望です。組織の合意ではありません。', 'This is the worker’s wish, not department agreement.'],
    target: '[data-goal-id="why-01"]',
  },
  how: {
    purpose: ['使える学習時間を整える方法を比べます。', 'Compare ways to secure usable learning time.'],
    operation: ['勤務内の学習枠を整える事例を選びます。', 'Choose the case about protected learning time.'],
    result: ['時間・減らす仕事・引継ぎ容量を一緒に確認します。', 'Check time, work to remove and cover capacity together.'],
    target: '[data-testid="circle-case-card"][data-case-id="UC-013"]',
  },
  what: {
    purpose: ['今回の行動を小さく選びます。', 'Choose a small action for this round.'],
    operation: ['教材一単元で要点を確かめます。', 'Choose to work through one unit.'],
    result: ['条件が整うまでは実行の約束ではありません。', 'Execution remains conditional on the required arrangements.'],
    target: '[data-testid="worker-action"][value="UC-013-W1"]',
  },
  request: {
    purpose: ['部署に頼むことを分けます。', 'Separate the requests to the department.'],
    operation: ['学習枠と教材・質問先の2件を選びます。', 'Select learning time and materials with a question contact.'],
    result: ['共有前に、誰に何を示すかを確認します。', 'Review who may see which fields before sharing.'],
    target: '[data-testid="worker-request"][value="UC-013-R2"]',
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
    purpose: ['部署自身の引受を具体化します。', 'Make the department’s own actions explicit.'],
    operation: ['架空の上司と教育担当が担当・日付・条件を回答します。', 'Simulate the manager and training lead specifying owners, dates and conditions.'],
    result: ['R1は勤務内30分と代替担当、R2は教材と質問先。本人への依頼とは別です。', 'R1 provides paid time and cover; R2 provides material and a contact. Requests to the worker remain separate.'],
    target: '[data-testid="org-request-status"] [data-value="yes"]', outcome: '[data-testid="org-commitment"]',
  },
  choice: {
    purpose: ['回答を読んで本人が選びます。', 'The worker chooses after reading the reply.'],
    operation: ['この架空例では一単元を学ぶ範囲で進めます。', 'In this simulation, proceed with one unit.'],
    result: ['まだ計画未承認。保留や見送りも選べます。', 'The plan is still unapproved. Holding or declining is also valid.'],
    target: '[data-testid="final-choice"] [data-value="proceed"]',
  },
  diagram: {
    purpose: ['01から左右を比べ、03の目的と05の行動を確認します。', 'Compare the two sides from 01. Check the aim at 03 and actions at 05.'],
    operation: ['架空の操作を実演：目的確認→本人承認→組織承認。', 'Simulated actions: confirm purpose, worker approval, then department approval.'],
    result: ['06に次の担当を表示。計画の共有・実施は別です。番号を選ぶと停止して詳細を読めます。', '06 shows the owners. Sharing and delivery remain separate. Select a number to pause and inspect.'],
    target: '[data-testid="circle-figure"]',
  },
  'follow-up': {
    purpose: ['組織の実施と本人の変化を別々に確かめます。', 'Review delivery and personal experience separately.'],
    operation: ['本人がフォローを選び、1月4日と31日の架空観察を記録します。', 'The worker opts in and records fictional observations for Jan 4 and Jan 31.'],
    result: ['部署は提供と報告、本人は一部提供と回答。学習は試行、負担は変化なし。効果の実証ではありません。', 'The department reports delivery; the worker reports partial delivery. Learning was tried, burden unchanged. This does not prove benefit.'],
    target: '[data-testid="circle-guide-followup-intro"]', outcome: '[data-testid="circle-product-review"]',
  },
};

function exampleApplied(root: HTMLElement, stage: Step) {
  const value = (id: string) => root.querySelector<HTMLInputElement | HTMLSelectElement>(`[data-testid="${id}"]`)?.value;
  switch (stage) {
    case 'why': return root.querySelector('[data-goal-id="why-01"]')?.getAttribute('aria-pressed') === 'true';
    case 'how': return root.dataset.caseId === 'UC-013' &&
      root.querySelector('[data-case-id="UC-013"]')?.getAttribute('data-selected') === 'true';
    case 'what': return root.querySelector<HTMLInputElement>('[value="UC-013-W1"]')?.checked;
    case 'request': return root.querySelector<HTMLInputElement>('[value="UC-013-R2"]')?.checked;
    case 'proposal': return root.querySelector<HTMLElement>('[data-testid="proposal-share-consent"]')?.dataset.shared === 'true';
    case 'org-context': return root.querySelector('[data-testid="org-current"] [data-value="1"]')?.getAttribute('aria-pressed') === 'true';
    case 'org-reply': return Boolean(value('org-commitment')) &&
      root.querySelector<HTMLElement>('[data-testid="circle-condition-review"]')?.dataset.status === 'specified';
    case 'choice': return root.querySelector('[data-testid="final-choice"] [data-value="proceed"]')?.getAttribute('aria-pressed') === 'true' &&
      root.querySelector('[data-testid="final-goal-option"] [data-value="UC-013-G1"]')?.getAttribute('aria-pressed') === 'true';
    case 'diagram': return root.querySelector<HTMLElement>('[data-testid="circle-purpose"]')?.dataset.confirmed === 'true' &&
      root.querySelector<HTMLElement>('[data-testid="circle-approval-status"]')?.dataset.status === 'approved';
    case 'follow-up': return root.querySelectorAll('[data-observation-id]').length === 2 &&
      Boolean(root.querySelector('[data-observation-id="UC-013-O2"]')) &&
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
    if (element && (snapshot.status !== 'paused' || key !== positionKey.current)) {
      position(element, stage, key !== positionKey.current);
    }
    if (key !== positionKey.current) panel.current?.querySelector('[aria-live]')?.scrollTo(0, 0);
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
    const pauseOnInspect = (event: Event) => {
      if (event instanceof KeyboardEvent && !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      if (event.target instanceof Element && event.target.closest('.circle-diagram, .circle-view-switch')) playback.pause();
    };
    const events = ['click', 'touchstart', 'keydown'];
    events.forEach(name => document.addEventListener(name, pauseOnInspect, true));
    window.addEventListener('keydown', stop);
    return () => {
      events.forEach(name => document.removeEventListener(name, pauseOnInspect, true));
      window.removeEventListener('keydown', stop);
      playback.dispose();
      clearTarget();
    };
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
      <strong>{t('自動デモ（架空）', 'Simulated demo')} · {snapshot.index < 5 ? t('本人の希望', 'Worker’s wish') : snapshot.index < 7 ? t('組織の回答', 'Department reply') : t('合意・フォロー', 'Agreement and follow-up')}</strong>
      {!showing && <p data-testid="circle-guide-purpose"><b>{t('目的', 'Purpose')}</b> · {t(...copy.purpose)}</p>}
      <p data-testid="circle-guide-operation"><b>{t('操作', 'Action')}</b> · {t(...copy.operation)}</p>
      {showing && <p data-testid="circle-guide-result"><b>{t('結果', 'Result')}</b> · {t(...copy.result)}</p>}
      {completed && <p role="status">{t('デモ終了。手動で試すこともできます。', 'Demo complete. Try hands-on mode to start fresh.')}</p>}
      {snapshot.status === 'error' && <p role="alert">{t('この手順を確認できませんでした。', 'This step could not be verified.')}</p>}
    </div>
    <div className="circle-actions">
      <button type="button" data-testid="circle-guide-previous" onClick={() => engine?.previous()} disabled={!snapshot.index || snapshot.phase === 'rebuilding'}>{t('前へ', 'Back')}</button>
      {snapshot.status === 'running' && <button type="button" data-testid="circle-guide-pause" onClick={() => engine?.pause()} >{t('一時停止', 'Pause')}</button>}
      {snapshot.status !== 'running' && <button type="button" data-testid="circle-guide-run" disabled={!waitingForAction && snapshot.status !== 'error'} onClick={() => {
        if (snapshot.status === 'error') engine?.retry();
        else engine?.resume();
      }}>{snapshot.status === 'error' ? t('再試行', 'Retry') : completed ? t('再生完了', 'Completed') : advanceLabel}</button>}
      <button type="button" data-testid="circle-guide-restart" onClick={() => engine?.restart()} disabled={!engine}>{t('最初から', 'Restart')}</button>
      <button type="button" data-testid="circle-hands-switch" onClick={() => { engine?.dispose(); clearTarget(); onHands(); }}>{t('手動へ', 'Hands-on')}</button>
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
