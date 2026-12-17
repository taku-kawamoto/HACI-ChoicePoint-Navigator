import source from '../../docs/circle-model/enterprise-v2/fixtures/r3/uc013.synthetic.json';
import { translation, type Copy } from '../circle/text';
import type { Language } from '../services/questions';
import type { Account } from './case';
import {
  describe,
  percentage,
  statusLabel,
  type Decision,
  type Delivery,
  type GoalKey,
  type Side,
  type Status,
} from './cycles';
import type { Activity, Metric, Period, TrendGoal } from './trend';

const keys: GoalKey[] = ['trial', 'slot', 'cover', 'task'];
const resources: GoalKey[] = ['slot', 'cover', 'task'];
const decisions: Record<string, { choice: Decision; text: Copy }> = {
  continue: {
    choice: 'maintain',
    text: ['次の周期にも試行を続けることを選んだ。', 'The worker chose to continue the trial.'],
  },
  request_reduction: {
    choice: 'reduce',
    text: [
      '職場の引受範囲を確かめ、次の目標を小さくしたい。',
      'The worker requested a smaller target and a review of cover.',
    ],
  },
  hold_increase: {
    choice: 'maintain',
    text: ['追加の負荷は保留し、今の上限を維持する。', 'The worker deferred any increase and kept the current limit.'],
  },
  finish: {
    choice: 'close',
    text: ['今回のフォローを終了することを選んだ。', 'The worker chose to finish this follow-up.'],
  },
};

type SourcePeriod = (typeof source.periods)[number];
type Entry = { state: string; value: number | null; recorded: string } | null;

export const r3ReviewDates = source.periods.map((p) => ({ number: p.number, day: p.day, end: p.end }));

function metric(entry: Entry, target: number, asOf: string): Metric | null {
  if (!entry || entry.recorded > asOf) return null;
  if (!Object.hasOwn(statusLabel, entry.state)) throw new Error('Unsupported R3 observation state');
  return { state: entry.state as Status, actual: entry.value, percent: percentage(entry.value, target, 'count') };
}

function delivery(stage: string | null, viewer: Side): Delivery | null {
  if (viewer !== 'O' || stage === null) return null;
  if (stage === 'planned' || stage === 'offered' || stage === 'delivered') return stage;
  throw new Error('Unsupported R3 delivery event');
}

function goalAt(p: SourcePeriod, key: GoalKey, viewer: Side, asOf: string, withdrawn: boolean): TrendGoal {
  const g = p.goals[key];
  // Normalization checks the case, recipient, purpose, field set, observation and plan.
  // The read model enforces the exclusive end date at this simulated viewing instant.
  const window = g.shareWindow;
  const workerShared =
    viewer === 'O' &&
    key === 'slot' &&
    window !== null &&
    window[0] <= asOf &&
    asOf < window[1] &&
    !(withdrawn && p.day === 56);
  const W = viewer === 'W' || workerShared ? metric(g.W, g.target, asOf) : null;
  const O = viewer === 'O' ? metric(g.O, g.target, asOf) : null;
  const previous = source.periods[p.number - 2];
  return {
    key,
    owner: key === 'trial' ? 'worker' : 'coordinator',
    unit: 'count',
    target: g.target,
    dependencies: key === 'trial' ? resources : [],
    W,
    O,
    delivery: delivery(g.delivery, viewer),
    gap: W?.actual != null && O?.actual != null ? Math.abs(W.actual - O.actual) : null,
    changed: !!previous && (previous.revision !== p.revision || previous.goals[key].target !== g.target),
  };
}

export function r3Periods(viewer: Account, asOfPeriod: number, withdrawn = false): Period[] {
  if (viewer !== 'W' && viewer !== 'O') return [];
  const asOf = r3ReviewDates.find((p) => p.number === asOfPeriod)?.end;
  if (!asOf) return [];
  return source.periods
    .filter((p) => p.end <= asOf)
    .map((p) => {
      const goals: Period['goals'] = {};
      for (const key of keys) goals[key] = goalAt(p, key, viewer, asOf, withdrawn);
      return {
        number: p.number,
        day: p.day,
        start: p.start,
        end: p.end,
        revision: p.revision,
        contextRevision: p.contextRevision,
        goals,
      };
    });
}

export function r3Checkpoints(viewer: Account, asOfPeriod: number) {
  const asOf = r3ReviewDates.find((p) => p.number === asOfPeriod)?.end;
  return viewer === 'O' && asOf ? source.checkpoints.filter((item) => item.recorded <= asOf) : [];
}

export function r3Activity(p: Period, viewer: Side, lang: Language): Activity {
  const t = translation(lang);
  const actions = keys.flatMap((key) => {
    const g = p.goals[key]!;
    const own = g[viewer];
    if (!own) return [];
    return [
      {
        key,
        observedAt: '',
        notes: [t('報告欄', 'Report entry') + ' · ' + describe({ ...own, target: g.target, unit: g.unit }, lang)],
      },
    ];
  });
  if (viewer !== 'W') return { actions, choices: [] };
  const stored = source.periods.find((period) => period.number === p.number);
  const d = stored && decisions[stored.workerDecision];
  if (!d) throw new Error('Unsupported R3 review choice');
  return { actions, choices: [{ decision: d.choice, reason: t(...d.text), changes: '' }] };
}
