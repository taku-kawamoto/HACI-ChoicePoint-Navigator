import { useEffect, useRef, useState } from 'react';
import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import type { Side } from './cycles';
import { r3Activity, r3Checkpoints, r3Periods, r3ReviewDates } from './r3';
import { SheetDelivery } from './SheetDelivery';
import { TrendView } from './TrendView';

export function R3Timeline({ lang, origin, close }: { lang: Language; origin: 'demo' | 'home'; close: () => void }) {
  const t = translation(lang);
  const [viewer, setViewer] = useState<Side>('W');
  const [through, setThrough] = useState(3);
  const [selected, select] = useState(3);
  const [withdrawn, withdraw] = useState(false);
  const periods = r3Periods(viewer, through, withdrawn);
  const current = periods.find((p) => p.number === selected) ?? periods[periods.length - 1];
  const checkpoints = r3Checkpoints(viewer, through);
  const checkpointHeading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);
  return (
    <div className={'circle-app pb' + (viewer === 'O' ? ' circle-organization' : '')}>
      <header className="pb-top">
        <span className="pb-brand">HACI Enterprise</span>
        <button data-testid="r3-close" onClick={close}>
          {origin === 'demo' ? t('元のデモに戻る', 'Return to the original demo') : t('入口に戻る', 'Return to start')}
        </button>
      </header>
      <main className="pb-main">
        <h1 ref={title} tabIndex={-1}>
          {t('R3 · 勤務内研修の12週間', 'R3 · Twelve weeks of on-duty learning')}
        </h1>
        <p>
          {t(
            '架空のCさんの勤務内研修です。確認日時点の目標、本人・職場それぞれの報告と提供記録を見比べます。',
            'Explore on-duty learning with Person C, a fictional worker. Compare the agreed targets, each party’s reports and the delivery log as of the selected date.',
          )}
        </p>
        <details className="pb-meta"><summary>{t('事例の出所', 'Case source')}</summary>UC-013 · R3</details>
        <div className="pb-tools">
          <label>
            {t('デモの視点', 'Demo viewpoint')}
            <select
              data-testid="r3-role"
              value={viewer}
              onChange={(e) => setViewer(e.target.value === 'O' ? 'O' : 'W')}
            >
              <option value="W">{t('本人', 'Worker')}</option>
              <option value="O">{t('職場調整担当', 'Workplace coordinator')}</option>
            </select>
          </label>
          <label>
            {t('記録を確認する日', 'View records as of')}
            <select
              data-testid="r3-asof"
              value={through}
              onChange={(e) => {
                const n = Number(e.target.value);
                setThrough(n);
                select(n);
              }}
            >
              {r3ReviewDates.map((p) => (
                <option key={p.number} value={p.number}>
                  D{p.day} · {p.end}
                </option>
              ))}
            </select>
          </label>
        </div>
        {viewer === 'W' && through === 4 && (
          <label>
            <input
              type="checkbox"
              data-testid="r3-revoke"
              checked={withdrawn}
              onChange={(e) => withdraw(e.target.checked)}
            />
            {t('D56の研修枠の共有を撤回した場合を見る', 'Explore withdrawal of the D56 slot report')}
          </label>
        )}
        <section className="pb-panel" data-testid="r3-projection" data-viewer={viewer}>
          <TrendView
            key={viewer + '/' + through}
            template="UC-013"
            lang={lang}
            role={viewer}
            periods={periods}
            current={current}
            activity={r3Activity(current, viewer, lang)}
            select={select}
            onCheckpoint={checkpoints.length ? () => checkpointHeading.current?.focus() : undefined}
          />
        </section>
        {checkpoints.length > 0 && (
          <section className="pb-panel" data-testid="r3-checkpoint">
            <h2 id="pb-day30-detail" tabIndex={-1} ref={checkpointHeading}>{t('D30 · 職場の提供確認', 'D30 · Workplace delivery checkpoint')}</h2>
            <ul>{checkpoints.map((entry) => (
              <li key={entry.recorded}>
                {entry.status === 'deferred'
                  ? t(`予定日 ${entry.planned} · 延期`, `Scheduled ${entry.planned} · Deferred`)
                  : t(`開催日 ${entry.held} · 調整時間 ${entry.minutes}分`, `Held ${entry.held} · Coordination time ${entry.minutes} minutes`)}
              </li>
            ))}</ul>
          </section>
        )}
        <SheetDelivery input={{role:viewer, lang, r3Review:{period:through, withdrawn}}} />
        <small>
          {t(
            'R3の新規合成例です。支援の効果は未検証です。',
            'New R3 synthetic example. Support effectiveness has not been evaluated.',
          )}
        </small>
      </main>
    </div>
  );
}
