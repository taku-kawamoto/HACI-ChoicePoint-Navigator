import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { Playback, type PlaybackSnapshot } from '../demo/playback';
import { tourSteps, type TourOperation, type TourStep } from '../demo/tourScript';
import { comparisonUrl, tourTarget, workspaceAdapter } from '../demo/tourDOM';
import type { Language } from '../services/questions';
import { Workspace } from '../Workspace';

type Tour = Playback<TourOperation, TourStep>;
const waiting: PlaybackSnapshot = { status: 'ready', phase: 'idle', index: 0, target: null, error: null, locale: 'ja' };
const emptySubscribe = () => () => {};
const intro = () => waiting;

const strings = {
  ja: {
    title: 'AI自動デモ', guide: '架空ケースを模擬操作', pause: '一時停止', resume: '再開', previous: '前へ', next: '次へ', restart: '最初から',
    hands: 'ハンズオンへ', modes: 'モード選択', action: '何を選ぶか', why: 'なぜ選ぶか', choices: '他の選択肢', result: '画面の変化', judge: '誰が判断するか',
    pair: '収録した架空ケースの操作前後', before: '操作前', after: '操作後', open: '原寸画像を開く',
    running: '再生中', paused: '停止中', completed: '完了', error: '確認エラー',
    completedText: '案内はここまでです。次は、本人の希望や共有範囲をハンズオンで試せます。',
    errorText: 'この手順の画面を確認できませんでした。この手順を再試行できます。',
    imageError: '比較画像を読み込めませんでした。', targetError: '案内の対象が画面に見つかりませんでした。',
    stateError: '操作後の画面が期待した状態と一致しませんでした。',
    retry: 'この手順を再試行', comparing: '前後の画面を比較しています。',
    roleGuide: '役割と振り返りを読む',
  },
  en: {
    title: 'AI-guided demo', guide: 'A simulated walkthrough of a fictional case', pause: 'Pause', resume: 'Resume', previous: 'Previous', next: 'Next', restart: 'Start over',
    hands: 'Switch to hands-on', modes: 'Mode selection', action: 'What is selected', why: 'Why this choice', choices: 'Other options', result: 'What changes on screen', judge: 'Who decides',
    pair: 'Recorded before and after screens from the fictional case', before: 'Before', after: 'After', open: 'Open full-size image',
    running: 'Playing', paused: 'Paused', completed: 'Complete', error: 'Verification error',
    completedText: 'You have reached the end. Try the worker’s goals or sharing limits in hands-on mode.',
    errorText: 'The screen could not be verified for this step. You can retry this step.',
    imageError: 'The comparison images could not be loaded.', targetError: 'The highlighted control could not be found.',
    stateError: 'The screen after the action did not match the expected state.',
    retry: 'Retry this step', comparing: 'The before and after screens are ready to compare.',
    roleGuide: 'Roles and follow-up',
  },
};

function GuideArrow({ root, toolbar, target }: {
  root: RefObject<HTMLDivElement | null>;
  toolbar: RefObject<HTMLDivElement | null>;
  target: string;
}) {
  const [position, setPosition] = useState<{ top: number; left: number; direction: 'down' | 'up' | 'right' } | null>(null);
  useLayoutEffect(() => {
    let frame = 0;
    function measure() {
      const box = tourTarget(root.current, target)?.getBoundingClientRect();
      const ceiling = toolbar.current?.getBoundingClientRect().bottom ?? 0;
      if (!box || box.top < ceiling || box.bottom > innerHeight || box.right <= 0 || box.left >= innerWidth) {
        setPosition(null);
        return;
      }
      if (box.top >= ceiling + 34) setPosition({ top: box.top - 29, left: box.left + box.width / 2 - 10, direction: 'down' });
      else if (box.left >= 31) setPosition({ top: box.top + box.height / 2 - 10, left: box.left - 27, direction: 'right' });
      else setPosition({ top: box.bottom + 5, left: box.left + box.width / 2 - 10, direction: 'up' });
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    }
    const observer = new ResizeObserver(schedule);
    if (root.current) observer.observe(root.current);
    if (toolbar.current) observer.observe(toolbar.current);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [root, toolbar, target]);
  return position && <span className={`tour-arrow ${position.direction}`} data-testid="guide-arrow"
    data-target={target} aria-hidden="true" style={{ top: position.top, left: position.left }} />;
}

export function AutoDemo({ lang, onLanguage, onModes, onHandsOn }: {
  lang: Language; onLanguage: (lang: Language) => void; onModes: () => void; onHandsOn: () => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const toolbar = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const entranceLanguage = useRef(lang);
  const [barHeight, setBarHeight] = useState(72);
  const [session, newSession] = useState(0);
  const [engine, setEngine] = useState<Tour | null>(null);
  const snapshot = useSyncExternalStore(engine?.subscribe ?? emptySubscribe, engine?.getSnapshot ?? intro);
  const step = tourSteps[snapshot.index];
  const t = strings[lang];
  const completed = snapshot.status === 'completed';
  const paused = snapshot.status === 'paused';
  const errored = snapshot.status === 'error';
  const errorCause = snapshot.error?.startsWith('Comparison image') ? t.imageError :
    snapshot.error === 'Target did not appear' ? t.targetError :
    snapshot.error === 'Expected state did not appear' ? t.stateError : null;
  const comparison = !errored && snapshot.phase === 'comparison' && snapshot.locale === lang;

  useEffect(() => {
    const adapter = workspaceAdapter(() => root.current, () => toolbar.current, signal => {
      signal.throwIfAborted();
      flushSync(() => newSession(current => current + 1));
    });
    const playback = new Playback(tourSteps, adapter, { locale: entranceLanguage.current, promptMs: 1700, compareMs: 8500 });
    setEngine(playback);
    const timer = setTimeout(() => playback.start(), 0);
    const keyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') playback.pause();
    };
    window.addEventListener('keydown', keyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', keyDown);
      playback.dispose();
    };
  }, []);

  useLayoutEffect(() => {
    const bar = toolbar.current;
    if (!bar) return;
    const measure = () => setBarHeight(Math.ceil(bar.getBoundingClientRect().height));
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    measure();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0;
  }, [snapshot.index, comparison, lang]);

  function switchLanguage(next: Language) {
    engine?.changeLanguage(next);
    onLanguage(next);
  }

  function leave(callback: () => void) {
    engine?.dispose();
    callback();
  }

  function openRoleGuide() {
    engine?.pause();
    root.current?.querySelector('#role-guide')?.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  return <div className="autodemo" style={{ '--tour-bar-height': `${barHeight}px` } as CSSProperties}>
    <div ref={toolbar} className="tour-toolbar" data-testid="guide-controls" data-status={snapshot.status} data-phase={snapshot.phase} data-step={step.id}>
      <div className="tour-heading">
        <strong>{t.title}</strong><span className="tour-count">{snapshot.index + 1} / {tourSteps.length}</span>
      </div>
      <nav aria-label={lang === 'ja' ? '自動デモの操作' : 'Demo playback controls'}>
        <button type="button" onClick={() => engine?.previous()} disabled={!engine || snapshot.index === 0}>{t.previous}</button>
        <button type="button" className="primary" disabled={!engine || completed || errored || snapshot.status === 'ready'}
          onClick={() => paused ? engine?.resume() : engine?.pause()}>{paused ? t.resume : t.pause}</button>
        <button type="button" onClick={() => engine?.next()} disabled={!engine || snapshot.index === tourSteps.length - 1}>{t.next}</button>
        <button type="button" onClick={() => engine?.restart()} disabled={!engine}>{t.restart}</button>
        <button type="button" onClick={() => leave(onHandsOn)}>{t.hands}</button>
      </nav>
      <div className="tour-utilities">
        <div className="segmented" aria-label={lang === 'ja' ? '表示言語' : 'Language'}>
          <button type="button" aria-pressed={lang === 'ja'} onClick={() => switchLanguage('ja')}>日本語</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => switchLanguage('en')}>EN</button>
        </div>
        <button className="quiet" type="button" onClick={() => leave(onModes)}>{t.modes}</button>
      </div>
    </div>

    <div className="tour-workspace" data-testid="guide-workspace" ref={root}
      onClickCapture={event => { if (event.nativeEvent.isTrusted) { event.preventDefault(); event.stopPropagation(); } }}
      onKeyDownCapture={event => { if (event.key !== 'Tab' && event.key !== 'Escape') event.preventDefault(); }}
      onChangeCapture={event => { if (event.nativeEvent.isTrusted) { event.preventDefault(); event.stopPropagation(); } }}>
      <Workspace key={session} guided lang={lang} onLanguage={switchLanguage} onModes={onModes} />
    </div>

    {snapshot.target && !comparison && !errored && <GuideArrow root={root} toolbar={toolbar} target={snapshot.target} />}

    <aside ref={panel} className="tour-panel surface" aria-labelledby="tour-step-heading" data-testid="guide-panel">
      <p className="kicker"><span>{step.section} · {t.guide}</span><span className={paused ? 'tour-state paused' : 'tour-state'}>
        {errored ? t.error : completed ? t.completed : paused ? t.paused : t.running}
      </span></p>
      <h2 id="tour-step-heading">{step.title[lang]}</h2>
      <p className="tour-target-label">{step.targetLabel[lang]}</p>
      <p className="visually-hidden" role="status" aria-live="polite">
        {errored ? t.errorText : completed ? t.completedText : `${step.title[lang]}. ${comparison ? t.comparing : paused ? t.paused : ''}`}
      </p>
      {errored ? <div className="tour-message" role="alert">
        {errorCause && <p><strong>{errorCause}</strong></p>}<p>{t.errorText}</p>
        <div className="actions"><button type="button" onClick={() => engine?.retry()}>{t.retry}</button>
          <button type="button" onClick={() => leave(onHandsOn)}>{t.hands}</button></div>
      </div> : <>
        {(completed || (comparison && snapshot.index === tourSteps.length - 1)) && <p className="tour-message">{t.completedText}</p>}
        <dl className="tour-explanation">
          <dt>{t.action}</dt><dd>{step.what[lang]}</dd>
          <dt>{t.why}</dt><dd>{step.why[lang]}</dd>
          <dt>{t.choices}</dt><dd>{step.alternatives[lang]}</dd>
          <dt>{t.result}</dt><dd>{step.result[lang]}</dd>
          <dt>{t.judge}</dt><dd>{step.judge[lang]}</dd>
        </dl>
        {comparison && <section className="tour-comparison" data-testid="guide-comparison" aria-label={t.pair}>
          <h3>{t.pair}</h3>
          <div className="tour-pictures">
            {(['before', 'after'] as const).map(side => {
              const url = comparisonUrl(step.id, lang, side);
              return <figure key={side}>
                <figcaption>{t[side]}</figcaption>
                <img src={url} alt={(side === 'before' ? step.beforeAlt : step.afterAlt)[lang]} />
                <a href={url} target="_blank" rel="noreferrer">{t.open} · {t[side]}</a>
              </figure>;
            })}
          </div>
        </section>}
        <button type="button" className="quiet" onClick={openRoleGuide}>{t.roleGuide}</button>
      </>}
    </aside>
  </div>;
}
