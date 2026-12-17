import { describe, expect, it } from 'vitest';
import pilot from '../../docs/circle-model/enterprise-v2/fixtures/UC-013-phase-b-12weeks.synthetic.json';
import {
  approveCycle, approved, canObserve, compareVisible, createTimeline, demoTimeline, describe as describeValue,
  isOpen, observationNotes, observe, percentage, portableCounts, projectObservation, propose, recordD30, recordWellbeing,
  revise, selectTrack, shareObservation, summary, supply, supplyPending, timelineReport,
  type Checkpoint, type Input, type Spec, type Status,
} from '../../src/enterprise/cycles';

const initial = () => selectTrack(createTimeline('UC-013', 'case-1', 3), 'W', 'both');
const active = () => approveCycle(approveCycle(initial(), 1, 'W', 3), 1, 'O', 3);
const record = (actual: number | null, state: Status = 'reported'): Input => ({
  actual, state, observedAt: '2027-01-18', achieved: 'secret-1', obstacle: 'secret-2', evidence: 'secret-3',
});
const edit: Spec = { key: 'trial', target: 5, owner: 'worker', unit: 'count', definition: 'test' };
const checkpoint: Checkpoint = {
  scheduled: '2027-02-03', performed: '', by: '', result: 'pending',
  delay: '', unresolved: '', minutes: null, transferred: ''
};

describe('B04–06 · reciprocal milestones', () => {
  it('PB-AT06 binds the existing pilot by ID and leaves the extra 12 development goals unobserved', () => {
    const t = demoTimeline('UC-013', 'C', 7, 6);
    expect(t.cycles).toHaveLength(6);
    const goals = t.cycles.flatMap(c => c.goals);
    expect(new Set(goals.map(g => g.id)).size).toBe(24);
    expect(goals.flatMap(g => Object.values(g.observations))).toHaveLength(48);
    expect(goals.flatMap(g => Object.values(g.observations).flat())).toHaveLength(24);
    for (const c of t.cycles) {
      const source = pilot.cycles[c.number - 1];
      expect(c.start).toBe(source.period.start);
      expect(c.end).toBe(source.period.end);
      expect(c.goals[0].dependencies).toEqual(c.goals.slice(1).map(g => g.id));
      expect(c.revision).toBe(c.number + 6);
      expect(approved(t, c)).toBe(true);
      for (const g of c.goals) {
        expect(c.purposeIds).toContain(g.purposeId);
        if (g.source === 'development') {
          expect(g.observations).toEqual({ W: [], O: [] });
          continue;
        }
        const origin = source.goals.find(goal => goal.id === g.id)!;
        expect(g.target).toBe(origin.target);
        for (const rating of Object.values(g.observations).flat()) {
          const row = source.observations.find(o => o.id === rating.id)!;
          expect([rating.state, rating.actual, rating.goalId, rating.perspective]).toEqual([row.state, row.actual, row.goal_id, row.perspective]);
        }
      }
    }
    expect(t.cycles.map(c => c.goals[0].target)).toEqual([4, 4, 4, 3, 3, 3]);
    expect(t.cycles[2].decisions[0].decision).toBe('reduce');
    expect(t.cycles[5].goals[0].observations.O[0]).toMatchObject({ state: 'unobserved', actual: null });
    expect(t.cycles[5].decisions[0].decision).toBe('close');
    expect(portableCounts(t)).toEqual([3, 4, 2, 2, 3, 3]);
    expect(t.wellbeing.map(w => w.state)).toEqual(['declined', 'unobserved']);
    expect(t.checkpoints[0]).toMatchObject({ scheduled: '2027-02-03', performed: '', minutes: null, result: 'reported' });
    expect(demoTimeline('UC-025', 'case', 1, 6).cycles.flatMap(c => c.goals).every(g => g.source === 'development' && !g.observations.W.length)).toBe(true);
  });

  it('PB-AT04 agreement does not establish resource delivery and a change needs two new approvals', () => {
    const t = active();
    expect(supplyPending(t.cycles[0])).toBe(true);
    expect(revise(t, 1, 'O', 3, '2027-01-18', edit)).toBe(t);
    expect(revise(t, 1, 'W', 3, '2027-01-18', { ...edit, target: 0 })).toBe(t);
    const revised = revise(t, 1, 'W', 3, '2027-01-20', edit);
    expect(revised.history[0]).toEqual(t.cycles[0]);
    expect(revised.cycles[1].start).toBe('2027-01-20');
    expect(revised.cycles[0].approvals).toEqual([]);
    expect(approveCycle(revised, 1, 'O', 3)).toBe(revised);
    expect(observe(revised, 1, 'O', 'slot', 4, record(2))).toBe(revised);
    expect(approved(revised, revised.cycles[0])).toBe(false);
    const a = approveCycle(revised, 1, 'W', 4);
    expect(approved(a, a.cycles[0])).toBe(false);
    const b = approveCycle(a, 1, 'O', 4);
    expect(approved(b, b.cycles[0])).toBe(true);
    const w = observe(b, 1, 'W', 'slot', 4, record(null, 'not_provided'));
    const o = observe(w, 1, 'O', 'slot', 4, record(4));
    expect(o.cycles[0].goals[1].supply).toHaveLength(0);
    expect(supply(o, 1, 'W', 'slot', 'delivered')).toBe(o);
    const tracked = supply(supply(o, 1, 'O', 'slot', 'planned'), 1, 'O', 'slot', 'offered');
    const result = supply(tracked, 1, 'O', 'slot', 'delivered');
    expect(result.cycles[0].goals[1].supply.map(s => s.stage)).toEqual(['planned', 'offered', 'delivered']);
    expect(result.cycles[0].goals[1].observations).toEqual(o.cycles[0].goals[1].observations);
    expect(result.cycles[0].goals[0].observations.W).toHaveLength(0);
    expect(revise(result, 1, 'W', 4, '2027-01-20', edit)).toBe(result);
  });

  it('PB-AT05 stores zero separately from each missing state and keeps over-target and ordinal semantics', () => {
    const t = active();
    expect(percentage(3, 4, 'count')).toBe(75);
    expect(percentage(5, 4, 'count')).toBe(125);
    expect(percentage(0, 4, 'count')).toBe(0);
    expect(percentage(null, 4, 'count')).toBeNull();
    expect(percentage(1, 0, 'count')).toBeNull();
    expect(percentage(3, 4, 'ordinal')).toBeNull();
    expect(observe(t, 1, 'O', 'slot', 3, record(null))).toBe(t);
    expect(observe(t, 1, 'O', 'slot', 3, record(-1))).toBe(t);
    expect(observe(t, 1, 'O', 'trial', 3, record(null, 'partial'))).toBe(t);
    expect(observe(t, 1, 'O', 'slot', 3, record(0, 'unobserved'))).toBe(t);
    for (const state of ['partial', 'not_provided', 'unobserved', 'no_opportunity', 'not_applicable', 'declined', 'not_due'] as const) {
      const r = observe(t, 1, 'W', 'slot', 3, record(null, state));
      expect(projectObservation(r, 1, 'slot', 'W', 'W')).toMatchObject({ state, actual: null });
    }
    const v = observe(t, 1, 'W', 'trial', 3, record(5));
    expect(describeValue(projectObservation(v, 1, 'trial', 'W', 'W'), 'ja')).toBe('5/4回 · 125%');
    expect(projectObservation(v, 1, 'trial', 'O', 'O')).toBeNull();
  });

  it('PB-AT07/10 hides private notes, corrections, old grants and unauthorized comparison inputs', () => {
    const t = demoTimeline('UC-013', 'case', 1, 6);
    const a = projectObservation(t, 4, 'slot', 'O', 'O');
    const b = projectObservation(t, 4, 'slot', 'W', 'O');
    expect(compareVisible(a, b, 'pair')).toEqual({ kind: 'comparable', difference: -1 });
    expect(projectObservation(t, 4, 'slot', 'O', 'W')).toBeNull();
    expect(projectObservation(t, 4, 'trial', 'W', 'O')).toBeNull();
    expect(compareVisible(b, projectObservation(t, 5, 'slot', 'W', 'O'), 'sequence').kind).toBe('changed');
    expect(summary(t, t.cycles[3], 'ja')).toContain('3回と2回');
    const revoked = shareObservation(t, 4, 'W', 'slot', 'OBS-4-O-other', false);
    expect(summary(revoked, revoked.cycles[3], 'ja')).toBe('');
    expect(projectObservation(revoked, 4, 'slot', 'W', 'O')).toBeNull();
    expect(projectObservation(revoked, 4, 'slot', 'W', 'W')).toEqual(b);
    expect(projectObservation(revoked, 5, 'slot', 'W', 'O')).not.toBeNull();
    const corrected = observe(t, 4, 'W', 'slot', 4, record(1));
    expect(projectObservation(corrected, 4, 'slot', 'W', 'O')).toBeNull();
    expect(summary(corrected, t.cycles[3], 'en')).toBe('');
    expect(corrected.cycles[3].goals[1].observations.W[1].replaces).toBe('OBS-4-O-other');
    const shared = shareObservation(corrected, 4, 'W', 'slot', 'G4-O-W-2', true);
    expect(projectObservation(shared, 4, 'slot', 'W', 'O')?.actual).toBe(1);
    expect(projectObservation({ ...shared, caseId: 'another' }, 4, 'slot', 'W', 'O')).toBeNull();
    expect(summary(shared, shared.cycles[3], 'en')).toBe('');
    const serialized = JSON.stringify(timelineReport(shared, 'O', 'ja'));
    expect(serialized).not.toContain('secret-');
    expect(serialized).not.toContain('問い合わせが入り');
    expect(serialized).not.toContain('教材を3回試した');
  });

  it('keeps the pilot history bilingual without translating corrections or manual notes', () => {
    const t = demoTimeline('UC-013', 'case', 1, 6);
    for (const c of t.cycles) {
      for (const g of c.goals) {
        for (const entry of Object.values(g.observations).flat()) {
          expect(observationNotes(c, entry, 'ja')).toEqual([entry.achieved, entry.obstacle].filter(Boolean));
          const english = observationNotes(c, entry, 'en');
          expect(english).toHaveLength(entry.perspective === 'self' ? 2 : 0);
          expect(english.join(' ')).not.toMatch(/[ぁ-ゟァ-ヿ一-鿿]/);
        }
      }
    }
    const corrected = observe(t, 1, 'W', 'trial', 1, { ...record(1), achieved: '本人の訂正' });
    const c = corrected.cycles[0];
    expect(observationNotes(c, c.goals[0].observations.W[1], 'en')).toEqual(['本人の訂正', 'secret-2', 'secret-3']);
  });

  it('preserves access to history and withdrawal when action tracking stops, without allowing new grants', () => {
    const t = observe(active(), 1, 'W', 'slot', 3, record(2));
    const id = t.cycles[0].goals[1].observations.W[0].id;
    const shared = shareObservation(t, 1, 'W', 'slot', id, true);
    for (const choice of ['none', 'wellbeing'] as const) {
      const paused = selectTrack(shared, 'W', choice);
      expect(projectObservation(paused, 1, 'slot', 'W', 'O')?.actual).toBe(2);
      expect(observe(paused, 1, 'W', 'slot', 3, record(3))).toBe(paused);
      const withdrawn = shareObservation(paused, 1, 'W', 'slot', id, false);
      expect(projectObservation(withdrawn, 1, 'slot', 'W', 'W')?.actual).toBe(2);
      expect(projectObservation(withdrawn, 1, 'slot', 'W', 'O')).toBeNull();
      expect(shareObservation(withdrawn, 1, 'W', 'slot', id, true)).toBe(withdrawn);
      const resumed = selectTrack(withdrawn, 'W', 'learning');
      expect(projectObservation(resumed, 1, 'slot', 'W', 'O')).toBeNull();
    }
  });

  it('PB-AT07 computes deltas only for like measures and visible points in order', () => {
    const t = observe(active(), 1, 'W', 'trial', 3, record(3));
    const v = projectObservation(t, 1, 'trial', 'W', 'W')!;
    const next = { ...v, start: '2027-01-18', end: '2027-02-01', actual: 4 };
    expect(compareVisible(v, next, 'sequence')).toEqual({ kind: 'comparable', difference: 1 });
    expect(compareVisible(next, v, 'sequence').kind).toBe('changed');
    expect(compareVisible(null, next, 'sequence').kind).toBe('unavailable');
    for (const change of [{ caseId: 'other' }, { contextRevision: 3 }, { revision: 7 }, { target: 1 }, { definition: 'new' }, { unit: 'minutes' as const }, { end: '2027-02-02' }]) {
      expect(compareVisible(v, { ...next, ...change }, 'sequence').kind).toBe('changed');
    }
  });

  it('PB-AT06/09 preserves early stops, hold, re-approval and private continuation', () => {
    const t = active();
    expect(isOpen(t, t.cycles[1])).toBe(false);
    expect(propose(t, 1, 'O', 'reduce', 'why', 'change')).toBe(t);
    const pause = propose(t, 1, 'W', 'hold', 'wait', '');
    expect(canObserve(pause, pause.cycles[0])).toBe(false);
    const revised = propose(pause, 1, 'W', 'reduce', 'why', 'change');
    expect(revised.cycles[0].decisions.map(d => d.decision)).toEqual(['hold', 'reduce']);
    expect(revised.cycles[1].goals[0].target).toBe(3);
    expect(approved(revised, revised.cycles[1])).toBe(false);
    expect(revised.cycles[0].goals[0].target).toBe(4);
    expect(observe(revised, 2, 'W', 'trial', 4, record(0))).toBe(revised);
    const stopped = propose(t, 1, 'W', 'close', 'end', '');
    expect(isOpen(stopped, stopped.cycles[1])).toBe(false);
    expect(propose(stopped, 1, 'W', 'maintain', 'why', '')).toBe(stopped);
    const privatePlan = selectTrack(createTimeline('UC-003', 'C', 9, true), 'W', 'learning');
    const own = approveCycle(privatePlan, 1, 'W', 9);
    expect(approved(own, own.cycles[0])).toBe(true);
    expect(timelineReport(own, 'O', 'ja')).toEqual([]);
    expect(observe(own, 1, 'O', 'trial', 9, record(0))).toBe(own);
    expect(own.cycles[0].goals).toHaveLength(1);
    expect(portableCounts(own)).toEqual([]);
  });

  it('PB-AT04/10 carries forward reviewed terms without turning a private note into an approval', () => {
    const t = propose(active(), 1, 'W', 'change', 'Private reason', 'Private suggestion', 'cover');
    expect(t.cycles[1].adjustment).toBe('cover');
    expect(approved(t, t.cycles[1])).toBe(false);
    const agreed = approveCycle(approveCycle(t, 2, 'O', 4), 2, 'W', 4);
    const report = JSON.stringify(timelineReport(agreed, 'O', 'en'));
    expect(report).toContain('Confirm cover and capacity');
    expect(report).not.toContain('Private');
    expect(agreed.cycles[0].decisions[0].reason).toBe('Private reason');
    expect(agreed.cycles[0].decisions[0].changes).toBe('Private suggestion');
  });

  it('PB-AT05 corrects an ordinal response without using a percentage or touching its counterpart', () => {
    const initialPlan = initial();
    const level: Spec = { ...edit, key: 'cover', unit: 'ordinal', owner: 'manager' };
    expect(revise(initialPlan, 1, 'O', 3, '2027-01-18', level)).toBe(initialPlan);
    const first = revise(initialPlan, 1, 'O', 3, '2027-01-18', { ...level, target: 3 });
    const t = approveCycle(approveCycle(first, 1, 'O', 4), 1, 'W', 4);
    expect(observe(t, 1, 'O', 'cover', 4, record(4))).toBe(t);
    const revised = observe(observe(t, 1, 'O', 'cover', 4, record(1)), 1, 'O', 'cover', 4, record(2));
    const rating = projectObservation(revised, 1, 'cover', 'O', 'O');
    expect(describeValue(rating, 'en')).toBe('Partly implemented');
    expect(revised.cycles[0].goals[2].observations.W).toHaveLength(0);
    expect(revised.cycles[0].goals[2].observations.O).toHaveLength(2);
    expect(projectObservation(revised, 1, 'cover', 'O', 'W')).toBeNull();
    const shared = shareObservation(revised, 1, 'O', 'cover', revised.cycles[0].goals[2].observations.O[1].id, true);
    expect(projectObservation(shared, 1, 'cover', 'O', 'W')?.actual).toBe(2);
    expect(JSON.stringify(timelineReport(shared, 'W', 'en'))).not.toContain('secret-');
  });

  it('PB-AT06 separates planned D30, work time and optional private outcomes from the cycle reports', () => {
    const t = active();
    expect(recordD30(t, 'W', checkpoint)).toBe(t);
    expect(recordD30(t, 'O', { ...checkpoint, result: 'confirmed' })).toBe(t);
    const scheduled = recordD30(t, 'O', checkpoint);
    const performed = recordD30(scheduled, 'O', { ...checkpoint, performed: '2027-02-05', by: 'coordinator', delay: 'unavailable', minutes: 0, result: 'partial' });
    expect(performed.checkpoints.map(c => c.minutes)).toEqual([null, 0]);
    expect(performed.cycles).toEqual(t.cycles);
    expect(recordWellbeing(t, 'O', 42, 'worse')).toBe(t);
    const result = recordWellbeing(t, 'W', 84, 'worse');
    expect(result.wellbeing[0].state).toBe('worse');
    expect(JSON.stringify(timelineReport(result, 'O', 'en'))).not.toContain('worse');
    const declined = selectTrack(t, 'W', 'none');
    expect(canObserve(declined, declined.cycles[0])).toBe(false);
  });
});

it('INT-AT08 preserves the original D30 window and the reason for a deferred or unheld review', async () => {
  const {onTimeD30} = await import('../../src/enterprise/cycles');
  let history = createTimeline('UC-013', 'r3-check', 2);
  for (const result of ['pending','deferred','not_held'] as const) {
    history = recordD30(history,'O',{...checkpoint,result,delay: result==='pending'?'':'Cover unavailable'});
  }
  expect(history.checkpoints.map(x=>x.result)).toEqual(['pending','deferred','not_held']);
  const late: Checkpoint = {...checkpoint,scheduled:'2027-02-07', performed:'2027-02-06',by:'manager',result:'confirmed',minutes:null};
  expect(onTimeD30(late)).toBe(false);
  expect(onTimeD30({...late,performed:'2027-02-03'})).toBe(true);
  expect(onTimeD30({...late,performed:'',result:'deferred'})).toBe(false);
  expect(recordD30(history,'O',{...late,result:'not_held'})).toBe(history);
  expect(recordD30(history,'O',late).checkpoints.at(-1)?.minutes).toBeNull();
});

it('R1-AT06 retains conflicting 3/4 and 4/4 provision accounts with each reporter scope', () => {
  const planned = supply(active(), 1, 'O', 'slot', 'planned');
  const goal = planned.cycles[0].goals.find(g => g.key === 'slot')!;
  expect(goal.target).toBe(4);
  expect(goal.supply.map(e => e.stage)).toEqual(['planned']);
  expect(goal.observations).toEqual({ W: [], O: [] });
  const provided = observe(planned, 1, 'O', 'slot', 3, record(3));
  const reported = observe(provided, 1, 'W', 'slot', 3, record(4));
  const reportId = reported.cycles[0].goals.find(g => g.key === 'slot')!.observations.W[0].id;
  const shared = shareObservation(reported, 1, 'W', 'slot', reportId, true);
  const org = projectObservation(shared, 1, 'slot', 'O', 'O');
  const worker = projectObservation(shared, 1, 'slot', 'W', 'O');
  expect(org).toMatchObject({ actual: 3, target: 4, actor: 'O' });
  expect(worker).toMatchObject({ actual: 4, target: 4, actor: 'W' });
  expect(compareVisible(org, worker, 'pair')).toEqual({ kind: 'comparable', difference: 1 });
  expect(shared.cycles[0].goals.find(g => g.key === 'slot')!.supply.map(e => e.stage)).toEqual(['planned']);
});
