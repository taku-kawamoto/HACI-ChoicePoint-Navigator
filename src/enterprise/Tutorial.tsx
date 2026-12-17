import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import { availableMetrics } from './assets';
import { demoTimeline, projectObservation } from './cycles';
import { trendPeriods } from './trend';
import { introduction, moveScene } from './intro';
import { scenario } from './scenarios';
import { Brand } from './Brand';
import './tutorial.css';

type Run = 'demo' | 'hand';
type Callbacks = { lang: Language; start: (mode: Run) => void; exit: () => void };
function Mark({ kind }: { kind: string }) {
  const paths: Record<string, string> = {
    A: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M8 12h8m-4-4v8',
    B: 'M12 3a9 9 0 1 0 9 9a9 9 0 0 0-9-9M12 7v5l3 2',
    C: 'M3 5q4-2 9 1q5-3 9-1v14q-4-2-9 1q-5-3-9-1zM12 6v14',
    manager: 'M4 5h11M4 12h11M4 19h11M17 11l2 2 3-4',
    hr: 'M4 20V11h3v9zm7 0V4h3v16zm7 0v-7h3v7z',
    overview: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8',
    start: 'M4 12h16m-7-7 7 7-7 7',
  };
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[kind]} />
    </svg>
  );
}
export function IntroductionMap({ lang }: { lang: Language }) {
  const t = translation(lang);
  return (
    <div className="ux-map">
      {(['A', 'B', 'C'] as const).map((key, i) => (
        <div className="ux-map-row" key={key}>
          <Mark kind={key} />
          <strong>{t(key + 'さん', 'Person ' + key)}</strong>
          <span>{[t('業務調整', 'Workload'), t('ウェルビーイング', 'Wellbeing'), t('研修機会', 'Training')][i]}</span>
        </div>
      ))}
      <div className="ux-map-foot">
        <span>
          <Mark kind="manager" />
          {t('管理職', 'Manager')}
        </span>
        <span>
          <Mark kind="hr" />
          {t('人事', 'HR')}
        </span>
      </div>
    </div>
  );
}
function Sample({ lang, index }: { lang: Language; index: number }) {
  const t = translation(lang);
  function row(label: string, value: ReactNode, active = false) {
    return (
      <div key={label} className={'ux-example-row' + (active ? ' current' : '')}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    );
  }
  if (index === 0 || index === 10) return (
    <div className="ux-example">
      <b>{t('本人と職場の調整', 'How adjustment works')}</b>
      {row(t('事前整理', 'Prepare'), t('本人の希望・職場の条件', 'Employee priorities and workplace arrangements'))}
      {row(t('面談・合意', 'Meet and agree'), t('案と提供条件を確認', 'Check the plan and support terms'))}
      {row(t('提供・観測', 'Deliver and observe'), t('双方の学びを次の調整へ', 'Use each side’s learning to adjust again'), true)}
    </div>
  );
  if (index === 9) {
    const keys = ['M-30', 'M-ASSET'];
    const rows = availableMetrics(lang).filter((r) => keys.includes(r.id));
    return (
      <div data-testid="pb-tour-aggregate" className="ux-example">
        <b>{t('別に用意した架空の集計例', 'Separate fictional aggregate example')} · 2027 Q1</b>
        {rows.map((r) =>
          row(
            r.name,
            r.result ? (
              <>
                {r.result.value}
                {r.unit}{' '}
                <small>
                  {r.result.numerator !== null ? r.result.numerator + '/' : ''}
                  {r.result.numerator === null ? 'N = ' : ''}
                  {r.result.denominator} · {t('未確認', 'Missing')} {r.result.missing}
                </small>
              </>
            ) : (
              t('秘匿', 'Withheld')
            ),
            r.id === keys[0],
          ),
        )}
      </div>
    );
  }
  if (index === 7 || index === 8) {
    // This read-only rehearsal has its own fictional grants. It never reads a hands-on case.
    const sample = demoTimeline('UC-013', 'orientation', 2, 6);
    if (index === 8) {
      const workplace = projectObservation(sample, 4, 'slot', 'O', 'O');
      const shared = projectObservation(sample, 4, 'slot', 'W', 'O');
      return (
        <div className="ux-example">
          <b>{t('8週目（D56）· 勤務内の研修枠', 'Week 8 (D56) · Training slots')}</b>
          {row(
            t('職場の報告', 'Workplace report'),
            workplace?.actual == null ? '—' : workplace.actual + ' / ' + workplace.target,
          )}
          {row(
            t('本人が共有した観測', 'Shared observation'),
            shared?.actual == null ? '—' : shared.actual + ' / ' + shared.target,
            true,
          )}
          <small>
            {t('2つの記録を平均せず、当日の条件を確認します。', 'Keep both accounts. Review conditions on the day.')}
          </small>
        </div>
      );
    }
    const periods = trendPeriods(sample, 'W');
    const w = projectObservation(sample, 3, 'trial', 'W', 'W');
    const next = periods.find((p) => p.number === 4)?.goals.trial;
    return (
      <div className="ux-example" data-testid="pb-tour-review">
        <b>{t('6週目（D42）· 教材に取り組んだ回数', 'Week 6 (D42) · Training sessions')}</b>
        {row(
          t('本人の報告 / 目標', 'Reported / planned'),
          w?.actual == null ? '—' : w.actual + ' / ' + w.target + '　' + Math.round((w.actual / w.target) * 100) + '%',
        )}
        <div className="ux-mini-chart" role="list" aria-label={t('本人報告・目標（回）', 'Employee reports and targets (sessions)')}>
          {periods.map(p => {
            const goal = p.goals.trial!;
            const actual = goal.W?.actual;
            return <span role="listitem" key={p.day}>
              <small>D{p.day}</small>
              <span aria-hidden="true"><i style={{height: goal.target * 5}} />{actual != null && <b style={{height: actual * 5}} />}</span>
              <small>{actual ?? '—'}/{goal.target}</small>
            </span>;
          })}
        </div>
        {row(t('次の目標', 'Next goal'), next?.target == null ? '—' : next.target + t('回', ' sessions'), true)}
      </div>
    );
  }
  const person = index <= 3 ? 'UC-007' : index <= 5 ? 'UC-035' : 'UC-013';
  const s = scenario(person, lang);
  return (
    <div className="ux-example">
      <b>{s.title}</b>
      {index === 1 && (
        <>
          {row(t('本人が大切にしたい目的', 'What matters to the employee'), s.worker, true)}
          {row(t('職場が大切にしたい目的', 'What matters to the workplace'), s.org)}
        </>
      )}
      {index === 2 && (
        <>
          {row(t('職場が用意するもの', 'Provide'), s.resource, true)}
          {row(t('共通目的の案（WHY）', 'Proposed shared purpose (WHY)'), s.shared)}
          {row(t('後に回す仕事', 'Defer'), s.remove)}
        </>
      )}
      {index === 3 && (
        <>
          {row(t('合意', 'Agreement'), t('集中枠の代替当番', 'Backup for a focus block'))}
          {row(t('提供報告／本人の観測', 'Delivery report / observation'), t('未確認／未観測', 'Unconfirmed / not observed'), true)}
          {row(t('見直し例', 'Possible revision'), t('余力未確認日は保留', 'Defer when capacity is unknown'))}
        </>
      )}
      {index === 4 && (
        <>
          {row(t('本人が大切にしたい目的', 'What matters to the employee'), s.worker, true)}
          {row(t('職場が大切にしたい目的', 'What matters to the workplace'), s.org)}
        </>
      )}
      {index === 5 && (
        <>
          {row(t('職場の調整担当に共有', 'Shared with the workplace coordinator'), s.shared, true)}
          {row(t('本人だけの記録', 'Employee’s private record'), t('私的な事情・面談原文', 'Private reasons and transcript'))}
        </>
      )}
      {index === 6 && (
        <>
          {row(t('本人の取り組み', 'Employee activity'), t('勤務内に教材を試す', 'Try materials during work'))}
          {row(t('職場の支援目標', 'Workplace goals'), t('研修枠・代替当番・通常業務の延期／再配分', 'Training slots, backup cover and deferred or redistributed work'), true)}
        </>
      )}
    </div>
  );
}

export function Tutorial({ lang, exit, start }: Callbacks) {
  const t = translation(lang),
    scenes = introduction(lang);
  const [index, select] = useState(0),
    [auto, setAuto] = useState(false);
  const [intervalMs, speed] = useState(10000);
  const scene = scenes[index],
    last = index === scenes.length - 1;
  const heading = useRef<HTMLHeadingElement>(null);
  const sceneBody = useRef<HTMLDivElement>(null);
  const goto = (i: number) => {
    setAuto(false);
    select(moveScene(i, 0, scenes.length));
  };
  const advance = (delta: number) => goto(index + delta);
  useLayoutEffect(() => {
    // Reset only the scene body. Keep keyboard focus on the same heading or control.
    if (sceneBody.current) sceneBody.current.scrollTop = 0;
  }, [index]);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (!auto || last) return;
    const timer = setTimeout(() => {
      if (index === scenes.length - 2) setAuto(false);
      select(index + 1);
    }, intervalMs);
    const stop = () => setAuto(false);
    document.addEventListener('visibilitychange', stop);
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('focusin', stop);
    window.addEventListener('scroll', stop, { passive: true });
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', stop);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('focusin', stop);
      window.removeEventListener('scroll', stop);
    };
  }, [auto, index, intervalMs, last, scenes.length]);
  return (
    <div
      className="ux-tour"
      data-testid="pb-tour"
      data-source="synthetic_development_only"
      data-scene={index + 1}
      data-subject={scene.subject}
      data-status={last ? 'completed' : auto ? 'playing' : 'paused'}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          if (auto) setAuto(false);
          else exit();
          return;
        }
        if (e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLSelectElement) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          advance(e.key === 'ArrowRight' ? 1 : -1);
        }
        if (e.key === 'Home') {
          e.preventDefault();
          goto(0);
        }
      }}
    >
      <header className="pb-top">
        <Brand />
        <button data-testid="pb-tour-exit" className="quiet" onClick={exit}>
          {t('説明を閉じる', 'Exit tour')} ×
        </button>
      </header>
      <main className="ux-stage">
        <div className="ux-progress">
          <span>
            {t('場面', 'Scene')} {index + 1} / {scenes.length}
          </span>
          <div aria-hidden="true">
            {scenes.map((s, i) => (
              <i key={i} data-seen={i <= index} />
            ))}
          </div>
          <label>
            <span className="circle-sr">{t('場面を選ぶ', 'Go to scene')}</span>
            <select
              data-testid="pb-tour-menu"
              value={index}
              onFocus={() => setAuto(false)}
              onChange={(e) => goto(Number(e.target.value))}
            >
              {scenes.map((s, i) => (
                <option key={i} value={i}>
                  {i + 1} · {s.actor} — {s.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div ref={sceneBody} className="ux-scene">
          <section className="ux-caption" aria-live="polite" aria-atomic="true">
            <div className="ux-subject">
              <Mark kind={scene.subject} />
              {scene.actor}
            </div>
            <h1 ref={heading} tabIndex={-1}>
              {scene.title}
            </h1>
            <p>{scene.text}</p>
          </section>
          <section className="ux-tableau" aria-label={t('架空の表示例', 'Fictional example')}>
            <Sample lang={lang} index={index} />
          </section>
          <aside className="ux-hint">
            <strong>{scene.prompt}</strong>
            <span>{scene.answer}</span>
          </aside>
          {last && (
            <div className="ux-finish pb-actions">
              <button className="primary" data-testid="pb-tour-hand" onClick={() => start('hand')}>
                {t('自分で操作してみる', 'Explore a case yourself')} →
              </button>
              <button data-testid="pb-tour-demo" onClick={() => start('demo')}>
                {t('12週間の調整を見る', 'Follow a 12-week example')}
              </button>
            </div>
          )}
        </div>
        <nav className="ux-pager" aria-label={t('説明の操作', 'Tour controls')}>
          <button data-testid="pb-tour-back" disabled={!index} onClick={() => advance(-1)}>
            ← {t('前へ', 'Back')}
          </button>
          {!last && (
            <div className="ux-autoplay">
              <button data-testid="pb-tour-play" aria-pressed={auto} onClick={() => setAuto(!auto)}>
                {auto ? t('一時停止', 'Pause') : t('自動再生', 'Play')}
              </button>
              <select
                data-testid="pb-tour-speed"
                aria-label={t('1場面の表示時間', 'Time per scene')}
                value={intervalMs}
                onChange={(e) => speed(Number(e.target.value))}
              >
                {[7000, 10000, 15000].map((ms) => (
                  <option key={ms} value={ms}>
                    {ms / 1000}
                    {t('秒', 's')}
                  </option>
                ))}
              </select>
            </div>
          )}
          {last ? (
            <button data-testid="pb-tour-replay" onClick={() => goto(0)}>
              {t('最初から見る', 'Replay')}
            </button>
          ) : (
            <button data-testid="pb-tour-next" className="primary" onClick={() => advance(1)}>
              {t('次へ', 'Next')} →
            </button>
          )}
        </nav>
      </main>
    </div>
  );
}
