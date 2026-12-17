import { WatchThinkDo } from './WatchThinkDo';
import { periodLabel } from './cycles';
import { useEffect, useRef, useState } from 'react';
import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import type { Side } from './cycles';
import { r3Activity, r3Checkpoints, r3Periods, r3ReviewDates } from './r3';
import { Brand } from './Brand';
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
    <div className={'circle-app pb r3-review' + (viewer === 'O' ? ' circle-organization' : '')}>
      <header className="pb-top">
        <Brand />
        <button data-testid="r3-close" onClick={close}>
          {origin === 'demo' ? t('元のデモに戻る', 'Return to the original demo') : t('入口に戻る', 'Return to start')}
        </button>
      </header>
      <main className="pb-main">
        <h1 ref={title} tabIndex={-1}>
          {t("勤務時間内の研修を振り返る", "Review 12 weeks of learning during working hours")}
        </h1>
        <p>
          {t(
            '架空のCさんの勤務内研修です。確認日時点の目標、本人・職場それぞれの報告と提供記録を見比べます。',
            'Explore on-duty learning with Person C, a fictional worker. Compare the agreed targets, each party’s reports and the delivery log as of the selected date.',
          )}
        </p>
        <WatchThinkDo lang={lang}
          watch={t('選んだ日付までに確認できる目標と報告。', 'The goals and reports visible as of the selected date.')}
          think={t('新しい期間で目標や提供条件はどう変わりましたか？', 'How did the target or support conditions change across periods?')}
          action={t('確認日を選び、グラフと行動履歴を見比べます。', 'Choose a review date and compare the chart with the activity history.')} />
        <details className="pb-meta"><summary>{t('事例の出所', 'Case source')}</summary>UC-013 · R3</details>
        <div className="pb-tools pt-record-filters">
          <label>
            {t("体験する立場", "Demo role")}
            <select
              data-testid="r3-role"
              value={viewer}
              onChange={(e) => setViewer(e.target.value === 'O' ? 'O' : 'W')}
            >
              <option value="W">{t("本人", "Employee")}</option>
              <option value="O">{t("職場の調整担当", "Workplace coordinator")}</option>
            </select>
          </label>
          <label>
            {t('記録を確認する日', 'View records as of')}
            <select
              className="r3-date-target"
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
                  {periodLabel(p.day, lang)} · {p.end}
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
            {t('Day56の研修枠の共有を撤回した場合を見る', 'Explore withdrawal of the Day56 slot report')}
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
            <h2 id="pb-day30-detail" tabIndex={-1} ref={checkpointHeading}>{t("Day30 · 支援の実施確認", "Day30 · Support review")}</h2>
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
            "これはR3の架空事例です。支援による効果は検証していません。", "This fictional example comes from the R3 dataset. The effects of support have not been evaluated.",
          )}
        </small>
      </main>
    </div>
  );
}
