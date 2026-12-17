import {
  approved,
  compareVisible,
  dayNumber,
  isOpen,
  observationNotes,
  percentage,
  projectObservation,
  proposalNote,
  type Cycle,
  type Decision,
  type Delivery,
  type GoalKey,
  type Side,
  type Spec,
  type Timeline,
  type Visible,
} from './cycles';

export type Metric = Pick<Visible, 'state' | 'actual'> & { percent: number | null };
export interface TrendGoal extends Omit<Spec, 'definition'> {
  W: Metric | null;
  O: Metric | null;
  dependencies: GoalKey[];
  delivery: Delivery | null;
  gap: number | null;
  changed: boolean;
}

export interface Period
  extends Pick<Cycle, 'number' | 'start' | 'end' | 'revision' | 'contextRevision' | 'adjustment'> {
  day: number;
  goals: Partial<Record<GoalKey, TrendGoal>>;
}

function accessible(t: Timeline, c: Cycle, viewer: Side) {
  return (viewer === 'W' || (viewer === 'O' && !t.privateOnly)) && isOpen(t, c) && approved(t, c);
}

function metric(value: Visible | null): Metric | null {
  if (!value) return null;
  return {
    state: value.state,
    actual: value.actual,
    percent: value.state === 'reported' ? percentage(value.actual, value.target, value.unit) : null,
  };
}

// Only approved terms and each viewer's current projections enter chart scales,
// labels, accessible names and table rows. No hidden-record or grant counters.
export function trendPeriods(t: Timeline, viewer: Side): Period[] {
  return t.cycles
    .filter((c) => accessible(t, c, viewer))
    .map((c, i, rows) => {
      const previous = rows[i - 1];
      const goals: Period['goals'] = {};
      for (const g of c.goals) {
        if (t.privateOnly && g.side !== 'W') continue;
        const w = projectObservation(t, c.number, g.key, 'W', viewer);
        const o = projectObservation(t, c.number, g.key, 'O', viewer);
        const pair = compareVisible(w, o, 'pair');
        const prior = previous?.goals.find((x) => x.key === g.key);
        const supply = g.side === 'O' ? g.supply.at(-1) : undefined;
        goals[g.key] = {
          key: g.key,
          unit: g.unit,
          owner: g.owner,
          target: g.target,
          W: metric(w),
          O: metric(o),
          dependencies: c.goals.filter((x) => g.dependencies.includes(x.id)).map((x) => x.key),
          delivery: supply?.actor === 'O' ? supply.stage : null,
          gap: pair.kind === 'comparable' ? Math.abs(pair.difference) : null,
          changed:
            !!prior &&
            (prior.target !== g.target ||
              prior.unit !== g.unit ||
              prior.definition !== g.definition ||
              prior.owner !== g.owner ||
              previous.revision !== c.revision ||
              previous.contextRevision !== c.contextRevision ||
              dayNumber(previous.end) - dayNumber(previous.start) !== dayNumber(c.end) - dayNumber(c.start)),
        };
      }
      return {
        number: c.number,
        day: dayNumber(c.end),
        start: c.start,
        end: c.end,
        revision: c.revision,
        contextRevision: c.contextRevision,
        adjustment: c.adjustment,
        goals,
      };
    });
}

export interface Activity {
  actions: { key: GoalKey; notes: string[]; observedAt: string }[];
  choices: { decision: Decision; reason: string; changes: string }[];
}

// Own, current notes are confined to the detail pane. A decision's basedOn
// references are historical pointers, never permission to replay old values.
export function trendActivity(t: Timeline, viewer: Side, n: number, lang: 'ja' | 'en'): Activity | null {
  const c = t.cycles[n - 1];
  if (!c || !accessible(t, c, viewer)) return null;
  return {
    actions: c.goals.flatMap((g) => {
      if (!projectObservation(t, n, g.key, viewer, viewer)) return [];
      const entry = g.observations[viewer].at(-1)!;
      return [{ key: g.key, notes: observationNotes(c, entry, lang), observedAt: entry.observedAt }];
    }),
    choices:
      viewer === 'W'
        ? c.decisions.map((d) => ({
            decision: d.decision,
            reason: c.fixture === undefined ? d.reason : proposalNote(c, lang),
            changes: d.changes,
          }))
        : [],
  };
}
