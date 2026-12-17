import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Cycles } from '../../src/enterprise/CycleViews';
import {
  approveCycle,
  createTimeline,
  demoTimeline,
  observe,
  propose,
  revise,
  selectTrack,
  shareObservation,
  supply,
  type Input,
} from '../../src/enterprise/cycles';
import { trendActivity, trendPeriods } from '../../src/enterprise/trend';

const pilot = () => demoTimeline('UC-013', 'session', 2, 6);
const draft = () => selectTrack(createTimeline('UC-013', 'session', 1), 'W', 'learning');
const entry = (actual: number | null, state: Input['state'] = 'reported'): Input => ({
  actual,
  state,
  observedAt: '2027-01-18',
  achieved: 'private note',
  obstacle: 'private obstacle',
  evidence: 'private evidence',
});

describe('Projected follow-up trends', () => {
  it('connects the D42 action and approved D56 reduction without exposing a workplace observation', () => {
    const t = pilot();
    const points = trendPeriods(t, 'W');
    expect(points.map((p) => p.day)).toEqual([14, 28, 42, 56, 70, 84]);
    expect(points.map((p) => p.goals.trial?.target)).toEqual([4, 4, 4, 3, 3, 3]);
    expect(points.map((p) => p.goals.trial?.W?.actual)).toEqual([3, 4, 2, 2, 3, 3]);
    expect(points[2].goals.trial?.W).toEqual({ state: 'reported', actual: 2, percent: 50 });
    expect(points[2].goals.trial?.dependencies).toEqual(['slot', 'cover', 'task']);
    expect(points[2].goals.slot).toMatchObject({ owner: 'manager', W: { actual: 2 }, O: null, delivery: null });
    expect(points[2].goals.cover).toMatchObject({ W: null, O: null, delivery: null });
    expect(points[3].goals.trial?.changed).toBe(true);
    const activity = trendActivity(t, 'W', 3, 'ja');
    expect(activity?.actions[0].notes).toContain('教材を2回試した。');
    expect(activity?.choices[0].decision).toBe('reduce');
    expect(activity?.choices[0].reason).toContain('本人の希望');
    expect(JSON.stringify(trendActivity(t, 'W', 3, 'en'))).not.toMatch(/[ぁ-ゟァ-ヿ一-鿿]/);
    expect(trendPeriods(demoTimeline('UC-013', 'session', 2, 3), 'W')).toHaveLength(3);
    expect(trendActivity(demoTimeline('UC-013', 'session', 2, 3), 'W', 4, 'ja')).toBeNull();
  });

  it('keeps the three provision series independent and recomputes chart and history after withdrawal', () => {
    const t = pilot();
    const points = trendPeriods(t, 'O');
    expect(points.map((p) => p.goals.slot?.target)).toEqual([4, 4, 4, 3, 3, 3]);
    expect(points.map((p) => p.goals.slot?.O?.actual)).toEqual([3, 4, 2, 3, 3, 3]);
    expect(points.map((p) => p.goals.slot?.W?.actual)).toEqual([2, 4, 2, 2, 3, 3]);
    expect(points.every((p) => p.goals.trial?.W === null)).toBe(true);
    expect(points[3].goals.slot?.gap).toBe(1);
    expect(points[5].goals.trial?.O).toEqual({ state: 'unobserved', actual: null, percent: null });
    const revoked = shareObservation(t, 4, 'W', 'slot', 'OBS-4-O-other', false);
    expect(trendPeriods(revoked, 'O')[3].goals.slot).toMatchObject({ W: null, O: { actual: 3 }, gap: null });
    expect(trendActivity(t, 'O', 3, 'ja')?.choices).toEqual([]);
    expect(JSON.stringify(trendActivity(revoked, 'O', 4, 'ja'))).not.toContain('教材を2回');
    expect(JSON.stringify(points)).not.toContain('OBS-');
  });

  it('never infers hidden records, reports, counts, delivery or a draft from an observation', () => {
    const t = approveCycle(approveCycle(draft(), 1, 'W', 1), 1, 'O', 1);
    const w = observe(t, 1, 'W', 'slot', 1, entry(2));
    expect(trendPeriods(w, 'O')).toEqual(trendPeriods(t, 'O'));
    expect(trendActivity(w, 'O', 1, 'en')).toEqual(trendActivity(t, 'O', 1, 'en'));
    const shared = shareObservation(w, 1, 'W', 'slot', w.cycles[0].goals[1].observations.W[0].id, true);
    const corrected = observe(shared, 1, 'W', 'slot', 1, entry(0));
    expect(trendPeriods(corrected, 'O')).toEqual(trendPeriods(t, 'O'));
    expect(trendPeriods(corrected, 'W')[0].goals.slot?.W).toMatchObject({ actual: 0, percent: 0 });
    const planned = supply(corrected, 1, 'O', 'slot', 'offered');
    const reduced = propose(planned, 1, 'W', 'reduce', 'private reason', 'private draft');
    const result = trendPeriods(reduced, 'O');
    expect(result).toHaveLength(1);
    expect(result[0].goals.slot).toMatchObject({ O: null, W: null, delivery: 'offered' });
    expect(JSON.stringify([result, trendActivity(reduced, 'O', 1, 'en')])).not.toContain('private');
    expect(trendPeriods(draft(), 'W')).toEqual([]);
    const personal = approveCycle(selectTrack(createTimeline('UC-013', 'a', -1, true), 'W', 'learning'), 1, 'W', 1);
    expect(trendPeriods(personal, 'O')).toEqual([]);
    expect(trendActivity(personal, 'O', 1, 'en')).toBeNull();
    expect(Object.keys(trendPeriods(personal, 'W')[0].goals)).toEqual(['trial']);
  });

  it('respects qualitative stages, over-target counts, missing resources and early hold', () => {
    const plan = revise(draft(), 1, 'O', 1, '2027-01-19', {
      key: 'slot',
      unit: 'ordinal',
      target: 3,
      owner: 'training',
      definition: '',
    });
    let t = approveCycle(approveCycle(plan, 1, 'W', 2), 1, 'O', 2);
    t = observe(t, 1, 'W', 'trial', 2, entry(5));
    t = observe(t, 1, 'W', 'slot', 2, entry(1));
    t = observe(t, 1, 'W', 'cover', 2, entry(null, 'not_provided'));
    t = propose(t, 1, 'W', 'hold', 'Need time', '');
    const [period] = trendPeriods(t, 'W');
    expect(period.day).toBe(15);
    expect(period.goals.slot?.W).toEqual({ actual: 1, state: 'reported', percent: null });
    expect(period.goals.trial?.W?.percent).toBe(125);
    expect(period.goals.cover?.W).toMatchObject({ actual: null, state: 'not_provided', percent: null });
    expect(trendActivity(t, 'W', 1, 'en')?.choices[0].decision).toBe('hold');
    expect(trendPeriods(t, 'W')).toHaveLength(1);
  });

  it('UX-AT11 keeps explicitly measured partial and undelivered resources distinct from unknown', () => {
    const open = approveCycle(approveCycle(draft(), 1, 'W', 1), 1, 'O', 1);
    for (const [state, actual, percent] of [
      ['partial', 2, 50], ['partial', null, null], ['not_provided', 0, 0],
      ['not_provided', null, null], ['not_needed', null, null],
    ] as const) {
      const changed = observe(open, 1, 'O', 'slot', 1, entry(actual, state));
      expect(trendPeriods(changed, 'O')[0].goals.slot?.O).toEqual({state, actual, percent});
    }
    expect(observe(open, 1, 'O', 'slot', 1, entry(2, 'not_provided'))).toBe(open);
  });

  it('renders accessible dates, D42 evidence and manual navigation without adding future guided controls', () => {
    const render = (guided: boolean, lang: 'ja' | 'en') =>
      renderToStaticMarkup(
        createElement(Cycles, {
          value: demoTimeline('UC-013', 'session', 2, guided ? 3 : 6),
          role: 'W',
          cycle: 3,
          view: 'timeline',
          privateOnly: false,
          lang,
          guided,
          onChange() {},
          onCycle() {},
          onNavigate() {},
        }),
      );
    const ja = render(false, 'ja');
    expect(ja).toContain('2/4回 · 50%');
    expect(ja).toContain('次の目標');
    expect(ja).toContain('pb-trend-reframe');
    expect(ja).toContain('pb-trend-table');
    const en = render(true, 'en');
    expect(en).toContain('2/4 times · 50%');
    expect(en).not.toMatch(/[ぁ-ゟァ-ヿ一-鿿]/);
    expect(en).toContain('pb-trend-period-3');
    expect(en).not.toContain('pb-trend-period-4');
    expect(en).not.toContain('pb-trend-reframe');
  });
});
