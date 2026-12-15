import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Playback, type PlaybackSnapshot } from '../demo/playback';
import { tourSteps, type TourOperation, type TourStep } from '../demo/tourScript';
import { comparisonUrl, tourTarget, workspaceAdapter } from '../demo/tourDOM';
import { tutorialContent, tutorialOverview, tutorialPanes } from '../demo/tutorialContent';
import type { Language } from '../services/questions';
import { Workspace } from '../Workspace';
import type { CaseSession } from '../demo/caseRecap';

type Tour = Playback<TourOperation, TourStep>;
const waiting: PlaybackSnapshot = { status: 'ready', phase: 'idle', index: 0, target: null, error: null, locale: 'ja' };
const emptySubscribe = () => () => {};
const intro = () => waiting;

const strings = {
  ja: {
    title: '操作チュートリアル', guide: '架空ケースを模擬操作', pause: '一時停止', resume: '再開', previous: '前へ', next: '次へ', restart: '最初から',
    hands: 'ハンズオンへ', modes: 'モード選択', action: '何を選ぶか', why: 'なぜ選ぶか', choices: '他の選択肢', result: '画面の変化', judge: '誰が判断するか',
    pair: '収録した架空ケースの操作前後', before: '操作前', after: '操作後', open: '原寸画像を開く',
    running: '操作を実演中', paused: '停止中', completed: '完了', error: '確認エラー',
    completedText: '案内はここまでです。今の計画、支援の選択、共有範囲を振り返れます。',
    errorText: 'この手順の画面を確認できませんでした。この手順を再試行できます。',
    imageError: '比較画像を読み込めませんでした。', targetError: '案内の対象が画面に見つかりませんでした。',
    stateError: '操作後の画面が期待した状態と一致しませんでした。',
    retry: 'この手順を再試行', comparing: '前後の画面を比較しています。', roleGuide: '役割と振り返りを読む',
    purpose: '目的', operation: '操作', outcome: '結果', execute: '操作を見る', verified: '画面の変化を確認済み',
    pending: '操作後に結果を確認します。', preparing: '操作する場所を準備しています…', verifying: '操作後の画面を確認しています…',
    details: '選択肢・判断する人を読む', screenshots: '前後のスクリーンショットを見る',
    overview: '画面の見方', overviewKicker: 'はじめに · 4つの画面', start: '1操作ずつ見てみる', autoplay: '自動で最後まで見る',
    readerNote: '「操作を見る」で実演し、結果で止まります。読み終えたら「次へ」。',
    autoplayNote: '自動再生も選べます。いつでも一時停止できます。',
    input: '入力', selection: '選択', output: '出力', boundary: 'DEMO · 架空データ · 模擬AI · 未検証',
    reader: '1操作ずつ', auto: '自動再生', waiting: 'あなたの操作待ち', finish: 'このケースを振り返る', close: '説明を閉じる', reopen: '説明を再表示',
  },
  en: {
    title: 'Interactive walkthrough', guide: 'A simulated walkthrough of a fictional case', pause: 'Pause', resume: 'Resume', previous: 'Previous', next: 'Next', restart: 'Start over',
    hands: 'Switch to hands-on', modes: 'Mode selection', action: 'What is selected', why: 'Why this choice', choices: 'Other options', result: 'What changes on screen', judge: 'Who decides',
    pair: 'Recorded before and after screens from the fictional case', before: 'Before', after: 'After', open: 'Open full-size image',
    running: 'Showing the action', paused: 'Paused', completed: 'Complete', error: 'Verification error',
    completedText: 'The tour is complete. Review the current plan, support choices and sharing limits.',
    errorText: 'The screen could not be verified for this step. You can retry this step.',
    imageError: 'The comparison images could not be loaded.', targetError: 'The highlighted control could not be found.',
    stateError: 'The screen after the action did not match the expected state.',
    retry: 'Retry this step', comparing: 'The before and after screens are ready to compare.', roleGuide: 'Roles and follow-up',
    purpose: 'Purpose', operation: 'Action', outcome: 'Result', execute: 'Show the action', verified: 'Screen change verified',
    pending: 'The result will be checked after the action.', preparing: 'Finding the control…', verifying: 'Checking the changed screen…',
    details: 'Other options and who decides', screenshots: 'View before and after screenshots',
    overview: 'How the screen works', overviewKicker: 'Start here · Four panes', start: 'Go one action at a time', autoplay: 'Play the full demo automatically',
    readerNote: 'Choose “Show the action”. The demo stops at the result. Read it, then choose “Next”.',
    autoplayNote: 'You can also choose autoplay and pause at any time.',
    input: 'Input', selection: 'Choice', output: 'Output', boundary: 'DEMO · Synthetic data · Mock AI · Unvalidated',
    reader: 'One action at a time', auto: 'Autoplay', waiting: 'Waiting for you', finish: 'Review this case', close: 'Close explanation', reopen: 'Show explanation again',
  },
};

const resultTargets: Record<string, string> = {
  'goal-priority': 'question-current', 'evidence-confirmation': 'sample-confirmed',
  'learning-time': 'foothold-status', 'work-hours-conflict': 'foothold-status', 'same-revision': 'foothold-status',
  'consent-preview': 'share-json', 'role-preview': 'role-fields', 'observed-after': 'comparison-kind', 'support-revision': 'share-version',
};

type SpotlightBox = { top: number; left: number; width: number; height: number };

/** Place the coach beside a control, or below it when the viewport is narrow. */
function useCoachPosition(root: RefObject<HTMLDivElement | null>, toolbar: RefObject<HTMLDivElement | null>,
  panel: RefObject<HTMLElement | null>, target: string | null, active: boolean, revision: string) {
  const [layout, setLayout] = useState<{ box: SpotlightBox | null; popup: CSSProperties }>({ box: null, popup: {} });
  useLayoutEffect(() => {
    if (!active) return;
    let frame = 0;
    function measure() {
      const ceiling = (toolbar.current?.getBoundingClientRect().bottom ?? 0) + 12;
      const element = target ? tourTarget(root.current, target) : null;
      const rect = element?.getBoundingClientRect();
      const width = Math.min(402, innerWidth - 24);
      const height = panel.current?.getBoundingClientRect().height ?? 320;
      let left = Math.max(12, innerWidth - width - 16);
      let top = ceiling + 12;
      let available = innerHeight - top - 12;
      let box: SpotlightBox | null = null;
      if (rect && rect.bottom > ceiling && rect.top < innerHeight && rect.right > 0 && rect.left < innerWidth) {
        box = { top: Math.max(ceiling - 8, rect.top - 5), left: Math.max(4, rect.left - 5),
          width: Math.min(innerWidth - 4, rect.right + 5) - Math.max(4, rect.left - 5),
          height: Math.min(innerHeight - 4, rect.bottom + 5) - Math.max(ceiling - 8, rect.top - 5) };
        const rightRoom = innerWidth - rect.right - 34;
        const leftRoom = rect.left - 34;
        if (innerWidth >= 800 && (rightRoom >= width || leftRoom >= width)) {
          left = rightRoom >= width ? rect.right + 22 : rect.left - width - 22;
          top = Math.min(Math.max(ceiling, rect.top - 6), Math.max(ceiling, innerHeight - height - 12));
          available = innerHeight - top - 12;
        } else {
          left = Math.min(Math.max(12, rect.left), innerWidth - width - 12);
          top = rect.bottom + 24;
          available = innerHeight - top - 12;
          if (available < 170 && rect.top - ceiling > 190) { available = rect.top - ceiling - 24; top = ceiling; }
        }
      }
      const next = { box, popup: { left, top, width, maxHeight: Math.max(120, available) } };
      setLayout(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    }
    function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); }
    const observer = new ResizeObserver(schedule);
    if (root.current) observer.observe(root.current);
    if (toolbar.current) observer.observe(toolbar.current);
    if (panel.current) observer.observe(panel.current);
    const currentTarget = target ? tourTarget(root.current, target) : null;
    if (currentTarget) observer.observe(currentTarget);
    const mutations = new MutationObserver(schedule);
    if (root.current) mutations.observe(root.current, { childList: true, subtree: true });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); mutations.disconnect();
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
    };
  }, [root, toolbar, panel, target, active, revision]);
  return layout;
}

function GuideArrow({ root, toolbar, target }: {
  root: RefObject<HTMLDivElement | null>; toolbar: RefObject<HTMLDivElement | null>; target: string;
}) {
  const [position, setPosition] = useState<{ top: number; left: number; direction: 'down' | 'up' | 'right' } | null>(null);
  useLayoutEffect(() => {
    let frame = 0;
    function measure() {
      const box = tourTarget(root.current, target)?.getBoundingClientRect();
      const ceiling = toolbar.current?.getBoundingClientRect().bottom ?? 0;
      if (!box || box.top < ceiling || box.bottom > innerHeight || box.right <= 0 || box.left >= innerWidth) { setPosition(null); return; }
      if (box.top >= ceiling + 34) setPosition({ top: box.top - 29, left: box.left + box.width / 2 - 10, direction: 'down' });
      else if (box.left >= 31) setPosition({ top: box.top + box.height / 2 - 10, left: box.left - 27, direction: 'right' });
      else setPosition({ top: box.bottom + 5, left: box.left + box.width / 2 - 10, direction: 'up' });
    }
    function schedule() { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); }
    const observer = new ResizeObserver(schedule);
    if (root.current) observer.observe(root.current);
    if (toolbar.current) observer.observe(toolbar.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule); measure();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule);
    };
  }, [root, toolbar, target]);
  return position && <span className={`tour-arrow ${position.direction}`} data-testid="guide-arrow"
    data-target={target} aria-hidden="true" style={{ top: position.top, left: position.left }} />;
}

function containFocus(event: ReactKeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') return;
  const focusable = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], [tabindex="0"]'));
  const first = focusable[0]; const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
}

export function AutoDemo({ lang, onLanguage, onModes, onHandsOn, captureSession, onRecap }: {
  lang: Language; onLanguage: (lang: Language) => void; onModes: () => void; onHandsOn: () => void;
  captureSession: RefObject<CaseSession | null>; onRecap: () => void;
}) {
  const root = useRef<HTMLDivElement>(null); const toolbar = useRef<HTMLDivElement>(null); const panel = useRef<HTMLElement>(null);
  const startButton = useRef<HTMLButtonElement>(null); const continueButton = useRef<HTMLButtonElement>(null);
  const reopenButton = useRef<HTMLButtonElement>(null);
  const [coachClosed, setCoachClosed] = useState(false);
  const entranceLanguage = useRef(lang);
  const [barHeight, setBarHeight] = useState(72);
  const [session, newSession] = useState(0);
  const [engine, setEngine] = useState<Tour | null>(null);
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [mode, setMode] = useState<'reader' | 'autoplay'>('reader');
  const snapshot = useSyncExternalStore(engine?.subscribe ?? emptySubscribe, engine?.getSnapshot ?? intro);
  const step = tourSteps[snapshot.index]; const copy = tutorialContent[step.id];
  const pane = tutorialPanes.find(item => item.id === copy.pane)!; const t = strings[lang];
  const completed = snapshot.status === 'completed'; const paused = snapshot.status === 'paused'; const errored = snapshot.status === 'error';
  const lastStep = snapshot.index === tourSteps.length - 1;
  const errorCause = snapshot.error?.startsWith('Comparison image') ? t.imageError :
    snapshot.error === 'Target did not appear' ? t.targetError : snapshot.error === 'Expected state did not appear' ? t.stateError : null;
  const comparison = !errored && snapshot.phase === 'comparison' && snapshot.locale === lang;
  const prompt = snapshot.phase === 'prompt';
  const activeTarget = errored || overviewOpen || coachClosed ? null : comparison ? resultTargets[step.id] : snapshot.target;
  const layout = useCoachPosition(root, toolbar, panel, activeTarget, !overviewOpen && !coachClosed, `${snapshot.index}:${snapshot.phase}:${lang}:${session}:${barHeight}`);

  useEffect(() => {
    const adapter = workspaceAdapter(() => root.current, () => toolbar.current, signal => {
      signal.throwIfAborted(); flushSync(() => newSession(current => current + 1));
    });
    const playback = new Playback(tourSteps, adapter, { locale: entranceLanguage.current, promptMs: 1700, compareMs: 8500, manualAdvance: true });
    setEngine(playback);
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') playback.pause();
    };
    const pauseForScroll = () => { if (playback.getSnapshot().phase === 'positioning') playback.pause(); };
    window.addEventListener('keydown', keyDown);
    window.addEventListener('wheel', pauseForScroll, { passive: true });
    window.addEventListener('touchmove', pauseForScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('wheel', pauseForScroll);
      window.removeEventListener('touchmove', pauseForScroll);
      playback.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    const bar = toolbar.current; if (!bar) return;
    const measure = () => setBarHeight(Math.ceil(bar.getBoundingClientRect().height));
    const observer = new ResizeObserver(measure); observer.observe(bar); measure();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
    if (comparison && activeTarget) {
      const target = tourTarget(root.current, activeTarget);
      if (target) {
        const ceiling = toolbar.current?.getBoundingClientRect().bottom ?? 0;
        window.scrollTo({ top: Math.max(0, window.scrollY + target.getBoundingClientRect().top - ceiling - 42), behavior: 'instant' });
      }
    }
  }, [snapshot.index, comparison, lang, activeTarget]);

  useEffect(() => {
    if (coachClosed) reopenButton.current?.focus({ preventScroll: true });
    else if (overviewOpen) startButton.current?.focus({ preventScroll: true });
    else if (mode === 'reader' && paused && (prompt || comparison)) continueButton.current?.focus({ preventScroll: true });
  }, [overviewOpen, coachClosed, engine, mode, paused, prompt, comparison]);

  useLayoutEffect(() => {
    for (const item of tutorialPanes) {
      const element = item.id === 'trajectory' ? root.current?.querySelector<HTMLElement>('.center') : tourTarget(root.current, item.id);
      if (!element) continue;
      element.dataset.tutorialPane = item.id;
      if (!overviewOpen && item.id === copy.pane) element.dataset.tutorialActivePane = item.id;
      else delete element.dataset.tutorialActivePane;
    }
  }, [session, copy.pane, overviewOpen, snapshot.phase]);

  function switchLanguage(next: Language) { engine?.changeLanguage(next); onLanguage(next); }
  function leave(callback: () => void) { engine?.dispose(); callback(); }
  function begin(nextMode: 'reader' | 'autoplay') {
    if (!engine) return;
    setMode(nextMode); setOverviewOpen(false); engine.setManualAdvance(nextMode === 'reader');
    if (engine.getSnapshot().status === 'ready') engine.start(); else engine.restart();
  }
  function showOverview() { engine?.pause(); setCoachClosed(false); setOverviewOpen(true); }
  function closeCoach() { engine?.pause(); setOverviewOpen(false); setCoachClosed(true); }
  function reopenCoach() {
    setCoachClosed(false);
    if (snapshot.status === 'ready') setOverviewOpen(true);
  }
  function review() { engine?.pause(); onRecap(); }
  function continueStep() {
    if (comparison) { if (lastStep) review(); else engine?.next(); }
    else if (paused) engine?.resume();
  }
  function openRoleGuide() {
    engine?.pause(); root.current?.querySelector('#role-guide')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return <div className="autodemo" style={{ '--tour-bar-height': `${barHeight}px` } as CSSProperties}>
    <div ref={toolbar} className="tour-toolbar" data-testid="guide-controls" data-status={snapshot.status} data-phase={snapshot.phase} data-step={step.id} data-mode={mode}>
      <div className="tour-heading"><strong>{t.title}</strong><span className="tour-count">{snapshot.index + 1} / {tourSteps.length}</span></div>
      <nav aria-label={lang === 'ja' ? '自動デモの操作' : 'Demo playback controls'}>
        <button type="button" onClick={() => engine?.previous()} disabled={!engine || overviewOpen || snapshot.index === 0}>{t.previous}</button>
        <button type="button" disabled={!engine || overviewOpen || coachClosed || completed || errored || snapshot.status === 'ready'}
          onClick={() => paused ? engine?.resume() : engine?.pause()}>{paused ? t.resume : t.pause}</button>
        <button type="button" onClick={() => engine?.next()} disabled={!engine || overviewOpen || coachClosed || lastStep || (mode === 'reader' && !comparison)}>{t.next}</button>
        <button type="button" onClick={() => engine?.restart()} disabled={!engine || overviewOpen}>{t.restart}</button>
        <button type="button" onClick={() => leave(onHandsOn)}>{t.hands}</button>
      </nav>
      <div className="tour-utilities">
        <button className="quiet" type="button" style={{ visibility: overviewOpen ? 'hidden' : undefined }}
          data-testid={overviewOpen ? undefined : 'case-recap'} onClick={review}>{lang === 'ja' ? '振り返り' : 'Review case'}</button>
        {coachClosed && <button ref={reopenButton} type="button" data-testid="tutorial-reopen" onClick={reopenCoach}>{t.reopen}</button>}
        <button className="quiet" type="button" onClick={showOverview}>{t.overview}</button>
        <div className="segmented" aria-label={lang === 'ja' ? '表示言語' : 'Language'}>
          <button type="button" aria-pressed={lang === 'ja'} onClick={() => switchLanguage('ja')}>日本語</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => switchLanguage('en')}>EN</button>
        </div>
        <button className="quiet" type="button" onClick={() => leave(onModes)}>{t.modes}</button>
      </div>
    </div>

    <div className="tour-workspace" data-testid="guide-workspace" ref={root} inert={overviewOpen ? true : undefined}
      onClickCapture={event => { if (event.nativeEvent.isTrusted) { event.preventDefault(); event.stopPropagation(); } }}
      onKeyDownCapture={event => { if (event.key !== 'Tab' && event.key !== 'Escape') event.preventDefault(); }}
      onChangeCapture={event => { if (event.nativeEvent.isTrusted) { event.preventDefault(); event.stopPropagation(); } }}>
      <Workspace key={session} guided lang={lang} onLanguage={switchLanguage} onModes={onModes} captureSession={captureSession} />
    </div>

    {overviewOpen ? <div className="tutorial-overview-scrim">
      <section className="tutorial-overview surface" role="dialog" aria-modal="true" aria-labelledby="tutorial-overview-heading" data-testid="tutorial-overview" onKeyDown={containFocus}>
        <div className="tutorial-overview-top"><p className="kicker">{t.overviewKicker}</p>
          <div className="segmented" aria-label={lang === 'ja' ? '案内の言語' : 'Tutorial language'}>
            <button type="button" aria-pressed={lang === 'ja'} onClick={() => switchLanguage('ja')}>日本語</button>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => switchLanguage('en')}>EN</button>
          </div>
        </div>
        <h2 id="tutorial-overview-heading">{tutorialOverview.title[lang]}</h2>
        <p className="tutorial-intro">{tutorialOverview.purpose[lang]}</p>
        <p className="tutorial-first-choice">
          {lang === 'ja' ? '最初の判断 · いま、何を大切にしたいですか？' : 'First decision · What matters most right now?'}
        </p>
        <ol className="tutorial-data-flow" aria-label={lang === 'ja' ? 'データの流れ' : 'Data flow'}>
          {(['input', 'operation', 'output'] as const).map((part, index) => <li key={part}>
            <span>{index === 0 ? t.input : index === 1 ? t.selection : t.output}</span><strong>{tutorialOverview.flow[part][lang]}</strong>
          </li>)}
        </ol>
        <p className="tutorial-layout-note">{tutorialOverview.layoutNote[lang]}</p>
        <div className="tutorial-pane-map">
          {tutorialPanes.map((item, index) => <article key={item.id} className={`tutorial-pane-card ${item.id}`} data-testid={`tutorial-pane-${item.id}`}>
            <h3><span>{index + 1}</span>{item.title[lang]}</h3><p>{item.description[lang]}</p>
          </article>)}
        </div>
        <p className="tutorial-boundary">{t.boundary}</p>
        <div className="tutorial-overview-actions">
          <div><button ref={startButton} className="primary" type="button" data-testid="tutorial-start" disabled={!engine} onClick={() => begin('reader')}>{t.start}</button><p>{t.readerNote}</p></div>
          <div><button type="button" data-testid="tutorial-autoplay" disabled={!engine} onClick={() => begin('autoplay')}>{t.autoplay}</button><p>{t.autoplayNote}</p></div>
        </div>
        <div className="actions">
          <button className="quiet" type="button" onClick={() => leave(onModes)}>{t.modes}</button>
          <button className="quiet" type="button" data-testid="case-recap" onClick={review}>{t.finish}</button>
          <button className="quiet" type="button" onClick={closeCoach}>{t.close}</button>
        </div>
      </section>
    </div> : !coachClosed && <>
      {layout.box && activeTarget && <div className="tutorial-spotlight" data-testid="tutorial-spotlight" data-target={activeTarget} data-pane={copy.pane} aria-hidden="true" style={layout.box} />}
      {snapshot.target && !comparison && !errored && <GuideArrow root={root} toolbar={toolbar} target={snapshot.target} />}
      <aside ref={panel} className="tour-panel surface" aria-labelledby="tour-step-heading" data-testid="guide-panel" style={layout.popup}>
        <p className="kicker"><span>{snapshot.index + 1} / {tourSteps.length} · {mode === 'reader' ? t.reader : t.auto}</span>
          <span className={paused ? 'tour-state paused' : 'tour-state'}>{errored ? t.error : completed ? t.completed : paused ? (mode === 'reader' ? t.waiting : t.paused) : t.running}</span></p>
        <button className="quiet tutorial-close" data-testid="tutorial-close" type="button" onClick={closeCoach}>{t.close}</button>
        <h2 id="tour-step-heading">{step.title[lang]}</h2>
        <p className="tutorial-pane-label">{pane.title[lang]}</p>
        <ol className="tutorial-phases" aria-label={lang === 'ja' ? '手順の流れ' : 'Step flow'}>
          <li className="done">1 {t.purpose}</li><li className={comparison ? 'done' : 'current'}>2 {t.operation}</li><li className={comparison ? 'current' : ''}>3 {t.outcome}</li>
        </ol>
        <p className="visually-hidden" role="status" aria-live="polite">
          {errored ? t.errorText : completed ? t.completedText : `${step.title[lang]}. ${comparison ? t.comparing : paused ? t.paused : ''}`}
        </p>
        {errored ? <div className="tour-message" role="alert">
          {errorCause && <p><strong>{errorCause}</strong></p>}<p>{t.errorText}</p>
          <div className="actions"><button type="button" onClick={() => engine?.retry()}>{t.retry}</button><button type="button" onClick={() => leave(onHandsOn)}>{t.hands}</button></div>
        </div> : <>
          <section className="tutorial-purpose" data-testid="tutorial-purpose"><h3>{t.purpose}</h3><p>{copy.purpose[lang]}</p></section>
          {comparison ? <section className="tutorial-result" data-testid="tutorial-result" aria-label={t.outcome}>
            <h3><span aria-hidden="true">✓</span> {t.verified}</h3>
            <dl className="tutorial-before-after"><dt>{t.before}</dt><dd>{copy.before[lang]}</dd><dt>{t.after}</dt><dd>{copy.after[lang]}</dd></dl>
            <p className="tutorial-result-flow"><span>{copy.flow.input[lang]}</span><span aria-hidden="true"> → </span><span>{copy.flow.operation[lang]}</span><span aria-hidden="true"> → </span><strong>{copy.flow.output[lang]}</strong></p>
          </section> : <section className="tutorial-operation" data-testid="tutorial-operation"><h3>{t.operation}</h3><p>{copy.action[lang]}</p>
            <p className="tutorial-pending">{prompt ? t.pending : paused ? t.paused : snapshot.phase === 'verifying' || snapshot.phase === 'loading-images' ? t.verifying : t.preparing}</p>
          </section>}
          <div className="tutorial-main-actions">
            <button type="button" className="quiet" onClick={() => engine?.previous()} disabled={snapshot.index === 0}>{t.previous}</button>
            <button ref={continueButton} type="button" className="primary" data-testid="tutorial-continue" disabled={!comparison && !paused} onClick={continueStep}>
              {comparison ? (lastStep ? t.finish : t.next) : prompt ? t.execute : t.resume}</button>
          </div>
          {comparison && <section className="tour-comparison" data-testid="guide-comparison" aria-label={t.pair}>
            <details key={`${step.id}:${lang}`} open={mode === 'autoplay'}><summary>{t.screenshots}</summary><p className="tutorial-image-note">{t.pair}</p>
              <div className="tour-pictures">{(['before', 'after'] as const).map(side => {
                const url = comparisonUrl(step.id, lang, side);
                return <figure key={side}><figcaption>{t[side]}</figcaption><img src={url} alt={(side === 'before' ? step.beforeAlt : step.afterAlt)[lang]} />
                  <a href={url} target="_blank" rel="noreferrer">{t.open} · {t[side]}</a></figure>;
              })}</div>
            </details>
          </section>}
          <details className="tutorial-details" key={`details:${step.id}`}><summary>{t.details}</summary>
            <p className="tour-target-label">{step.targetLabel[lang]}</p>
            <dl className="tour-explanation"><dt>{t.action}</dt><dd>{step.what[lang]}</dd><dt>{t.why}</dt><dd>{step.why[lang]}</dd>
              <dt>{t.choices}</dt><dd>{step.alternatives[lang]}</dd><dt>{t.result}</dt><dd>{step.result[lang]}</dd><dt>{t.judge}</dt><dd>{step.judge[lang]}</dd></dl>
            <button type="button" className="quiet" onClick={openRoleGuide}>{t.roleGuide}</button>
          </details>
          {(completed || (comparison && lastStep)) && <p className="tutorial-complete">{t.completedText}</p>}
          <p className="tutorial-boundary">{t.boundary}</p>
        </>}
      </aside>
    </>}
  </div>;
}
