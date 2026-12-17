import { OperationStatus } from './OperationState';
import { useId, useState, type KeyboardEvent } from 'react';
import { translation, type Translate } from '../circle/text';
import {
  adjustments,
  decisions,
  deliveries,
  describe,
  goalLabel,
  dayLabel,
  periodLabel,
  levels,
  owners,
  type GoalKey,
  type Side,
} from './cycles';
import type { Activity, Period, TrendGoal } from './trend';
import { effectEvidence } from './assets';
import './trend.css';

interface Props {
  template: string;
  lang: 'ja' | 'en';
  role: Side;
  periods: Period[];
  current: Period;
  activity: Activity;
  select: (period: number) => void;
  onCheckpoint?: () => void;
  onNavigate?: (view: 'plan' | 'rate' | 'reframe', n: number) => void;
}

const unit = (g: TrendGoal, t: Translate) => (g.unit === 'minutes' ? t('分', ' min') : t('回', ' times'));
const target = (g: TrendGoal, t: Translate) => (g.unit === 'ordinal' ? t(...levels[g.target]) : g.target + unit(g, t));
const delivery = (g: TrendGoal, t: Translate) =>
  g.delivery ? t(...deliveries[g.delivery]) : t('未確認', 'Unconfirmed');
const value = (g: TrendGoal, side: Side, lang: Props['lang']) => {
  const m = g[side];
  return describe(m && { ...m, unit: g.unit, target: g.target }, lang);
};
function label(key: GoalKey, side: Side, t: Translate, viewer: Side) {
  if (key === 'trial' && side === 'O' && viewer === 'O') return t('職場から見た実施状況', 'Your observation of employee activity');
  if (key !== 'trial' && side === 'W' && viewer === 'W') return t('本人から見た支援の状況', 'Your observation of workplace support');
  if (key === 'trial')
    return side === 'W' ? t("本人の実施報告", "Employee activity report") : t("職場から見た実施状況", "Workplace's shared observation of activity");
  return side === 'W' ? t("本人から見た支援の状況", "Employee's shared observation of support") : t("職場の提供報告", "Workplace provision report");
}

function showsSeries(props: Props, goal: GoalKey, side: Side) {
  return side === props.role || props.periods.some(p => p.goals[goal]?.[side] != null);
}

// Each date is a single button. Chart ink, plain table and keyboard labels use
// the same approved points, even for zero, non-numeric and unavailable entries.
function Plot({
  props,
  goal,
  mobile,
  chooseResource,
}: {
  props: Props;
  goal: GoalKey;
  mobile: boolean;
  chooseResource?: (key: GoalKey) => void;
}) {
  const { lang, template, periods, current, select } = props;
  const t = translation(lang);
  const trial = goal === 'trial';
  const dependencies = current.goals.trial!.dependencies;
  const sides = (['W', 'O'] as const).filter(side => showsSeries(props, goal, side));
  const goals = periods.map((p) => p.goals[goal]!);
  const numeric = goals.every((g) => g.unit !== 'ordinal' && g.unit === goals[0].unit);
  const max = Math.max(...goals.map((g) => Math.max(g.target, g.W?.actual ?? 0, g.O?.actual ?? 0)));
  const name = goalLabel(template, goal, lang);
  function move(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    const pos = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: periods.length - 1 }[e.key];
    if (pos === undefined) return;
    e.preventDefault();
    if (!periods[pos]) return;
    select(periods[pos].number);
    e.currentTarget.parentElement?.querySelectorAll('button')[pos]?.focus();
  }
  return (
    <div className="pt-plot" data-mobile={mobile} data-testid={trial ? 'pb-trend-actions' : 'pb-trend-supply'}>
      <div className="pt-heading">
        <h3>{trial ? t('本人の取り組み', 'Worker activity') : t('職場の資源提供', 'Workplace provision')}</h3>
        {chooseResource && dependencies.length > 1 ? (
          <select
            data-testid="pb-trend-resource"
            aria-label={t('表示する資源', 'Resource to display')}
            value={goal}
            onChange={(e) => chooseResource(e.target.value as GoalKey)}
          >
            {dependencies.map((k) => (
              <option key={k} value={k}>
                {goalLabel(template, k, lang)}
              </option>
            ))}
          </select>
        ) : (
          <span>{name}</span>
        )}
      </div>
      <div className="pt-legend">
        <span>
          <i className="pt-rule" />
          {t('目標', 'Target')}
          {numeric && ' · ' + unit(goals[0], t).trim()}
        </span>
        {sides.map((side) => (
          <span key={side}>
            <i data-mark={side} />
            {label(goal, side, t, props.role)}
          </span>
        ))}
      </div>
      <div
        className="pt-bars"
        role="group"
        aria-label={name}
        style={{ gridTemplateColumns: 'repeat(' + periods.length + ',minmax(0,1fr))' }}
      >
        {periods.map((p, index) => {
          const g = goals[index];
          const description = [
            periodLabel(p.day, lang),
            p.end,
            name,
            t('目標', 'Target') + ' ' + target(g, t),
            ...sides.map((side) => label(goal, side, t, props.role) + ' ' + value(g, side, lang)),
          ].join(' · ');
          return (
            <button
              key={p.number}
              type="button"
              aria-pressed={current === p}
              aria-label={description}
              title={description}
              data-testid={(trial ? 'pb-trend-period-' : 'pb-trend-resource-period-') + p.number}
              onKeyDown={(e) => move(e, index)}
              onClick={() => select(p.number)}
            >
              {numeric ? (
                <span className="pt-plot-area" aria-hidden="true">
                  {sides.map((side) => {
                    const actual = g[side]?.actual;
                    return (
                      <span className="pt-channel" key={side}>
                        {actual != null && (
                          <span
                            data-mark={side}
                            className="pt-column"
                            data-zero={actual === 0}
                            style={{ height: (100 * actual) / max + '%' }}
                          />
                        )}
                      </span>
                    );
                  })}
                  <span className="pt-limit" style={{ bottom: (100 * g.target) / max + '%' }}>
                    <b>{g.target}</b>
                  </span>
                </span>
              ) : (
                <span className="pt-level">{target(g, t)}</span>
              )}
              <span className="pt-numbers" aria-hidden="true">
                {sides.map((side) => (
                  <span key={side} data-actor={side}>
                    {numeric ? (g[side]?.actual ?? (g[side] ? '◇' : '—')) : value(g, side, lang)}
                  </span>
                ))}
              </span>
              <span className="pt-day">{dayLabel(p.day)}</span>
            </button>
          );
        })}
      </div>
      {!numeric && (
        <small>
          {t(
            '単位が異なる場合や段階の評価は、数値の高さに換算しません。',
            'Stages and different units are shown as labels without a common scale.',
          )}
        </small>
      )}
    </div>
  );
}

function Detail({ props, resource }: { props: Props; resource?: GoalKey }) {
  const { current: p, periods, lang, role, activity, template, select, onNavigate } = props;
  const t = translation(lang);
  const index = periods.indexOf(p);
  const next = periods[index + 1];
  const limit = useId();
  const key = role === 'O' && resource ? resource : 'trial';
  const action = p.goals[key]!;
  const upcoming = next?.goals[key];
  const notes = activity.actions.find((x) => x.key === key);
  return (
    <section className="pt-detail" data-testid="pb-trend-detail" data-cycle={p.number}>
      <div className="pt-heading">
        <h3>
          {t("取り組みの記録", "Activity history")} · {periodLabel(p.day, props.lang)}
        </h3>
        <div className="pt-move">
          <button
            type="button"
            data-testid="pb-trend-prev"
            aria-label={t('前の周期', 'Previous period')}
            disabled={!index}
            aria-describedby={!index ? limit : undefined}
            onClick={() => select(periods[index - 1].number)}
          >
            ←
          </button>
          <button
            type="button"
            data-testid="pb-trend-next"
            aria-label={t('次の周期', 'Next period')}
            disabled={!next}
            aria-describedby={!next ? limit : undefined}
            onClick={() => select(next.number)}
          >
            →
          </button>
        </div>
      </div>
      {(!index || !next) && <OperationStatus t={t} state="readonly" id={limit}>
        {periods.length === 1 ? t('現在閲覧できる周期はこの一つです。', 'This is the only period currently available to review.')
          : !index ? t('閲覧できる最初の周期です。後の周期に進めます。', 'This is the first available period. You can move to a later period.')
            : t('閲覧できる最後の周期です。前の周期に戻れます。', 'This is the last available period. You can move to an earlier period.')}
      </OperationStatus>}
      <div aria-live="polite" aria-atomic="true">
        <small>
          {p.start} – {p.end}
        </small>
        <details className="pb-meta">
          <summary>{t('計画と条件の版', 'Plan and terms versions')}</summary>
          {t('計画', 'Plan')} v{p.revision} · {t('条件', 'Terms')} v{p.contextRevision}
        </details>
        <p>
          {goalLabel(template, key, lang)} · {t(...owners[action.owner])}
        </p>
        <div className="pt-score" data-testid="pb-trend-score">
          <strong>{value(action, role, lang)}</strong>
          {upcoming && (
            <span>
              {t('次の目標', 'Next target')} <b>{target(upcoming, t)}</b>
            </span>
          )}
        </div>
      </div>
      <p className="pt-notes">
        {t('実施記録', 'Recorded actions')} · {notes?.notes.length ? notes.notes.join(' ') : t('表示可能な記録なし', 'No visible action record')}
      </p>
      {activity.choices.map((choice, i) => (
        <div className="pt-choice" key={i}>
          <strong>
            {t('本人の選択', 'Worker choice')} · {t(...decisions[choice.decision])}
          </strong>
          <p>{t('選択理由', 'Reason for choice')} · {choice.reason}</p>
          {choice.changes && <p>{t('提案した条件', 'Proposed conditions')} · {choice.changes}</p>}
        </div>
      ))}
      {next?.adjustment && (
        <p>
          {t('次の条件', 'Next terms')} · {t(...adjustments[next.adjustment])}
        </p>
      )}
      {resource && (
        <div className="pt-depend">
          <strong>{t('必要な資源と提供記録', 'Resources and delivery log')}</strong>
          {p.goals.trial!.dependencies.map((k) => {
            const g = p.goals[k]!;
            return (
              <div key={k}>
                <span>
                  {goalLabel(template, k, lang)}
                  <small>{t(...owners[g.owner])}</small>
                </span>
                <b>{delivery(g, t)}</b>
              </div>
            );
          })}
          <small>
            {t(
              '提供記録は双方の報告と別です。未確認の条件は担当者と見直します。',
              'Delivery logs are separate from reports. Review unconfirmed terms with the owner.',
            )}
          </small>
        </div>
      )}
      {onNavigate && (
        <div className="pb-actions">
          <button type="button" data-testid="pb-trend-rate" onClick={() => onNavigate('rate', p.number)}>
            {t('観測を確認', 'Check entries')}
          </button>
          <button type="button" data-testid="pb-trend-reframe" onClick={() => onNavigate('reframe', p.number)}>
            {t('再調整を確認', 'Review adjustments')} →
          </button>
        </div>
      )}
    </section>
  );
}

function PeriodTable({ props, resource }: { props: Props; resource?: GoalKey }) {
  const { periods, current, lang, template, select } = props;
  const t = translation(lang);
  const heading = useId();
  const columns = [
    t('確認日', 'Review date'),
    t("本人の取り組みの目標", "Employee activity target"),
    ...(showsSeries(props, 'trial', 'W') ? [label('trial', 'W', t, props.role)] : []),
    ...(resource
      ? [
          ...(showsSeries(props, 'trial', 'O') ? [label('trial', 'O', t, props.role)] : []),
          t('提供目標', 'Provision target'),
          ...(showsSeries(props, resource, 'O') ? [label(resource, 'O', t, props.role)] : []),
          ...(showsSeries(props, resource, 'W') ? [label(resource, 'W', t, props.role)] : []),
          t('提供記録', 'Delivery log'),
        ]
      : []),
  ];
  return (
    <>
      <h3 className="pt-records-heading" id={heading}>
        {t('周期別の記録', 'Period records')}
        {resource && ' · ' + goalLabel(template, resource, lang)}
      </h3>
      <p className="pt-scroll-hint">{t('表を左右に動かして各項目を比較できます。', 'Scroll the table sideways to compare columns.')}</p>
      <div className="pt-table-scroll" role="region" aria-labelledby={heading} tabIndex={0}>
        <table className="pt-table" data-testid="pb-trend-table" aria-labelledby={heading}>
          <thead>
            <tr>
              {columns.map((header) => (
                <th scope="col" key={header}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {periods.map((p) => {
              const trial = p.goals.trial!;
              const g = resource && p.goals[resource];
              const cells = [
                target(trial, t),
                ...(showsSeries(props, 'trial', 'W') ? [value(trial, 'W', lang)] : []),
                ...(g
                  ? [
                    ...(showsSeries(props, 'trial', 'O') ? [value(trial, 'O', lang)] : []),
                    target(g, t),
                    ...(showsSeries(props, resource!, 'O') ? [value(g, 'O', lang)] : []),
                    ...(showsSeries(props, resource!, 'W') ? [value(g, 'W', lang)] : []),
                    delivery(g, t),
                  ]
                  : []),
              ];
              return (
                <tr key={p.number} data-selected={p === current}>
                  <th scope="row">
                    <button
                      type="button"
                      aria-pressed={p === current}
                      data-testid={'pb-period-' + p.number}
                      onClick={() => select(p.number)}
                    >
                      {periodLabel(p.day, props.lang)}
                    </button>
                    <small>{p.end}</small>
                  </th>
                  {cells.map((text, i) => (
                    <td key={i}>{text}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function TrendView(props: Props) {
  const { lang, current, periods } = props;
  const t = translation(lang);
  const [mobileSide, switchSide] = useState<Side>('W');
  const [resource, chooseResource] = useState<GoalKey>('slot');
  const resources = current.goals.trial!.dependencies;
  const key = resources.includes(resource) ? resource : resources[0];
  const g = key && current.goals[key];
  const id = useId();
  return (
    <div className="pt-view" data-testid="pb-trend" data-cycle={current.number}>
      <div className="pt-heading">
        <h2>{t("取り組みと支援の経過", "Progress and workplace support over time")}</h2>
        <span>
          {periods[0].start} – {periods[periods.length - 1].end}
        </span>
      </div>
      <p className="pb-muted">
        {t(
          "日付を選ぶと、その時点の目標、実施報告、確認した条件、次の調整を振り返れます。", "Select a date to review the goals, reported activity, support conditions and next steps at that point.",
        )}
      </p>
      <p className="pb-muted">{effectEvidence(lang)}</p>
      <div className="pt-period-nav" role="group" aria-label={t('周期と確認会', 'Periods and checkpoint')}>
        {periods.map(period => (
          <button key={period.number} type="button" aria-pressed={period.number === current.number}
            aria-label={periodLabel(period.day, lang)} title={periodLabel(period.day, lang)}
            data-testid={'pb-trend-tab-' + period.number} onClick={() => props.select(period.number)}>
            {dayLabel(period.day)}
          </button>
        ))}
        {props.onCheckpoint && <button type="button" data-testid="pb-trend-d30" aria-controls="pb-day30-detail"
          onClick={props.onCheckpoint}>{t("Day30 · 支援の実施確認", "Day30 · Support review")}</button>}
      </div>
      <div className="pt-content">
        <div className="pt-charts" id={id}>
          {g && (
            <div className="pt-switch" role="group" aria-label={t('グラフ切替', 'Chart selection')}>
              <button
                type="button"
                data-testid="pb-trend-worker"
                aria-pressed={mobileSide === 'W'}
                onClick={() => switchSide('W')}
              >
                {t("本人の実施報告", "Employee activity report")}
              </button>
              <button
                type="button"
                data-testid="pb-trend-workplace"
                aria-pressed={mobileSide === 'O'}
                onClick={() => switchSide('O')}
              >
                {t('資源の提供', 'Provision')}
              </button>
            </div>
          )}
          <Plot props={props} goal="trial" mobile={!g || mobileSide === 'W'} />
          {g && <Plot props={props} goal={key} mobile={mobileSide === 'O'} chooseResource={chooseResource} />}
          {g && (
            <div className="pt-pair" data-testid="pb-trend-provision" aria-live="polite">
              <strong>
                {periodLabel(current.day, props.lang)} · {goalLabel(props.template, key, lang)} · {t('目標', 'Target')} {target(g, t)}
              </strong>
              {(['W', 'O'] as const).filter(side => showsSeries(props, key, side)).map((side) => (
                <div key={side}>
                  <span>
                    <i data-mark={side} />
                    {label(key, side, t, props.role)}
                  </span>
                  <b>{value(g, side, lang)}</b>
                </div>
              ))}
              {g.gap !== null && g.gap > 0 && (
                <p>{t('報告に差があります。条件を再確認します。', 'Accounts differ. Recheck conditions.')}</p>
              )}
            </div>
          )}
          <small>
            {t(
              '— は表示できる記録なし、◇ は数値以外の状態です。0 は実績の報告値です。',
              '— means no visible entry. ◇ marks a status without a number. Zero is a reported value.',
            )}
          </small>
          {periods.some((p) => Object.values(p.goals).some((x) => x.changed)) && (
            <small>
              {t(
                '計画版や目標が異なるため、各周期を個別に読みます。',
                'Read periods separately when targets or plan versions change.',
              )}
            </small>
          )}
          {Object.values(current.goals).some(goal => goal.changed) && <p>{t("この時点で目標または条件を変更しています。", "The target or arrangements changed at this point.")}</p>}
        </div>
        <Detail props={props} resource={key} />
      </div>
      <div className="pt-records">
        <PeriodTable props={props} resource={key} />
        <button
          type="button"
          className="quiet"
          aria-controls={id}
          onClick={(e) => {
            const root = e.currentTarget.closest('.pt-view');
            root?.querySelector<HTMLButtonElement>('.pt-plot[data-mobile=true] button[aria-pressed=true]')?.focus();
          }}
        >
          {t('選択した周期のグラフへ戻る', 'Return to the selected period in the chart')} ↑
        </button>
      </div>
    </div>
  );
}
