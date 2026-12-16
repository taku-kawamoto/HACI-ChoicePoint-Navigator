import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from 'react';
import { Playback, type PlaybackSnapshot } from '../demo/playback';
import type { Language } from '../services/questions';
import { screenTitles, translation, type Copy, type Step } from './text';

export const guidedSteps = ['why', 'how', 'what', 'request', 'org-context', 'org-reply', 'choice'] as const;
const steps = guidedSteps.map(id => ({ id, prepare: [], after: [], operation: { target: id } }));
type Action = typeof steps[number]['operation'];
type Walkthrough = Playback<Action, typeof steps[number]>;
const waiting: PlaybackSnapshot = { status: 'ready', phase: 'idle', index: 0, target: null, error: null, locale: 'ja' };
const emptySubscribe = () => () => {};
const initial = () => waiting;

const examples: readonly Copy[] = [
  ['安心して働ける条件を選びます。', 'Choose workable conditions.'],
  ['UC-008の、依頼の衝突を扱う方法を選びます。', 'Choose UC-008 and explore competing work requests.'],
  ['不明な依頼条件を一件整理します。', 'Choose to clarify one request.'],
  ['最終決定者と回答期限を尋ね、依頼だけに同意します。', 'Ask who decides and by when, then consent to share the request.'],
  ['組織の繁忙度と充足度は未確認として残します。', 'Leave workload and staffing unconfirmed.'],
  ['部署の模擬回答では、本人に早めの報告を依頼します。', 'In the department’s simulated reply, ask the worker to report conflicts early.'],
  ['決定権限と回答期限が未確認のため、本人は保留を選びます。', 'With authority and the response deadline unconfirmed, the worker chooses to hold.'],
];

export function CircleGuide({ lang, target, onStage, onSample, onReset, onFinish, onHands }: {
  lang: Language; target: RefObject<HTMLElement | null>;
  onStage: (step: Step) => void; onSample: (step: Step) => void; onReset: () => void;
  onFinish: () => void; onHands: () => void;
}) {
  const latest = useRef({ onStage, onSample, onReset });
  useEffect(() => { latest.current = { onStage, onSample, onReset }; }, [onStage, onSample, onReset]);
  const [engine, setEngine] = useState<Walkthrough | null>(null);
  const snapshot = useSyncExternalStore(engine?.subscribe ?? emptySubscribe, engine?.getSnapshot ?? initial);
  const t = translation(lang);

  useEffect(() => {
    const playback = new Playback<Action, typeof steps[number]>(steps, {
      reset: async signal => { await Promise.resolve(); signal.throwIfAborted(); latest.current.onReset(); },
      find: (id, signal) => {
        signal.throwIfAborted();
        latest.current.onStage(id as Step);
        if (!target.current) throw new Error('Circle question unavailable');
        return target.current;
      },
      position: () => {},
      perform: action => latest.current.onSample(action.target),
      verify: (step, signal) => {
        signal.throwIfAborted();
        if (target.current?.dataset.guideApplied !== step.id) throw new Error('Circle example was not applied');
      },
      compare: async () => {},
    }, { locale: lang, manualAdvance: true });
    setEngine(playback);
    playback.start();
    const stop = (event: KeyboardEvent) => { if (event.key === 'Escape') playback.pause(); };
    window.addEventListener('keydown', stop);
    return () => { window.removeEventListener('keydown', stop); playback.dispose(); };
  }, [lang, target]);

  const showing = snapshot.phase === 'comparison';
  const last = snapshot.index === steps.length - 1;
  const waitingForAction = snapshot.status === 'paused';
  const advanceLabel = snapshot.phase === 'prompt'
    ? t('この例を操作する', 'Apply this example')
    : showing && last ? t('サークルを開く', 'Open the circle')
    : showing ? t('次の問いへ', 'Next question') : t('再開', 'Resume');

  return <aside className="circle-guide" aria-label={t('模擬ガイド', 'Simulated guide')} data-testid="circle-guide"
    data-phase={snapshot.phase} data-status={snapshot.status}>
    <div aria-live="polite">
      <strong>{t('模擬ガイド', 'Simulated guide')} · {snapshot.index + 1} / {steps.length}</strong>
      <p>{showing ? t('表示された結果を確認します。', 'Review the result on screen.') : t(...examples[snapshot.index])}</p>
      {snapshot.status === 'error' && <p role="alert">{t('この手順を確認できませんでした。', 'This step could not be verified.')}</p>}
    </div>
    <div className="circle-actions">
      <button type="button" onClick={() => engine?.previous()} disabled={!snapshot.index || !waitingForAction}>{t('前へ', 'Previous')}</button>
      <button type="button" onClick={() => engine?.pause()} disabled={snapshot.status !== 'running'}>{t('一時停止', 'Pause')}</button>
      <button type="button" data-testid="circle-guide-run" disabled={!waitingForAction && snapshot.status !== 'error'} onClick={() => {
        if (snapshot.status === 'error') engine?.retry();
        else if (showing && last) onFinish();
        else engine?.resume();
      }}>{snapshot.status === 'error' ? t('再試行', 'Retry') : advanceLabel}</button>
      <button type="button" data-testid="circle-hands-switch" onClick={onHands}>{t('手動へ切り替える', 'Switch to hands-on')}</button>
    </div>
    <span className="visually-hidden">{t(...screenTitles[guidedSteps[snapshot.index]])}</span>
  </aside>;
}
