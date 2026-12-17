import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Assets } from '../../src/enterprise/AssetViews';
import { describe, it, expect } from 'vitest';
import {
  demoCase,
  newCase,
  grant,
  choose,
  current,
  context,
  saveContext,
  type Account,
} from '../../src/enterprise/case';
import { demoTimeline, shareObservation } from '../../src/enterprise/cycles';
import {
  createAssets,
  demoAssets,
  recordLearning,
  reviewLearning,
  selectLearningPhrase,
  advanceProcedure,
} from '../../src/enterprise/assets';
import {
  projectLearningSheet,
  teachingD4Release,
  type LearningSheetInput,
} from '../../src/enterprise/learningSheet';

const now = '2026-12-17T12:05:00Z';
function demo(role: Account, lang: 'ja' | 'en' = 'en'): LearningSheetInput {
  const s = demoCase(lang, 'approved');
  return {
    s,
    role,
    lang,
    now,
    assets: demoAssets(s.id),
    timeline: demoTimeline(s.template, s.id, current(s)!.revision, 6),
  };
}
const marker = 'PRIVATE_SENTINEL';
describe('FINAL-AT03/05/07–13 · learning sheet boundaries', () => {
  for (const lang of ['en', 'ja'] as const) {
    it(lang + ' · reads actual goals, original and revised terms, evidence and separate reports', () => {
      const w = projectLearningSheet(demo('W', lang))!.sheet;
      const o = projectLearningSheet(demo('O', lang))!.sheet;
      expect(w.title).not.toBe(o.title);
      expect(w.points.map((p) => p.target)).toEqual([4, 4, 4, 3, 3, 3]);
      expect(w.points.at(-1)?.own?.value).toBe(3);
      expect(o.points[3].own?.value).not.toBe(o.points[3].peer?.value);
      expect(o.points[3].peer?.value).not.toBeNull();
      expect(w.points[0].own?.value).toBe(3);
      expect(w.golden.map((r) => r.label).join(' ')).toMatch(/WHY.*HOW.*WHAT/);
      expect(w.negotiations.map((r) => r.text).join(' ')).toMatch(/条件付き|条件を確認したうえで対応|Conditional/i);
      expect(w.learning.map((r) => r.text).join(' ')).toMatch(/教材を試す方法|try the learning materials/);
      expect(o.learning.map((r) => r.text).join(' ')).toMatch(/学習枠の前|alternate cover/);
      expect(o.learning.map((r) => r.text).join(' ')).toMatch(/試した記録|Approach tried/);
    });
  }
  it('blocks unauthorized recipients, rejects stale or cross-case timelines and changed grants', () => {
    const input = demo('O'),
      s = input.s!;
    for (const role of ['H', 'A', 'X', 'outside'] as const)
      expect(projectLearningSheet({ ...input, role })).toBeNull();
    expect(projectLearningSheet({ ...input, day: '2027-07-01' })).toBeNull();
    expect(projectLearningSheet({ ...input, s: { ...s, accessPaused: true } })).toBeNull();
    expect(projectLearningSheet({ ...input, s: { ...s, id: 'wrong' } })).toBeNull();
    const t = input.timeline!;
    for (const timeline of [
      { ...t, caseId: 'wrong' },
      { ...t, planRevision: 9 },
      { ...t, privateOnly: true },
    ])
      expect(projectLearningSheet({ ...input, timeline })!.sheet.points).toEqual([]);
    const off = grant(s, 'W', s.grants[0], false);
    expect(projectLearningSheet({ ...input, s: off })).toBeNull();
    const old = projectLearningSheet(input)!;
    const replacement = grant(off, 'W', s.grants[0]);
    const revised = projectLearningSheet({ ...input, s: replacement })!;
    expect(revised.scopeKey).not.toBe(old.scopeKey);
    expect(revised.sheet.points).toEqual([]);
    const c = context(s, 'W')!;
    expect(
      projectLearningSheet({ ...input, s: saveContext(s, 'W', { ...c, revision: c.revision + 1 }) }),
    ).toBeNull();
  });
  it('omits private markers from both projections, drops a withdrawn peer report and preserves explicit zero', () => {
    const input = demo('O'),
      s = input.s!,
      timeline = input.timeline!;
    for (const c of s.contexts) {
      c.original = marker;
      c.note = marker;
    }
    s.choices[0].reason = marker;
    for (const c of timeline.cycles)
      for (const g of c.goals)
        for (const records of Object.values(g.observations))
          for (const r of records) {
            r.achieved = marker;
            r.evidence = marker;
            r.obstacle = marker;
          }
    const g = timeline.cycles[3].goals.find((g) => g.key === 'slot')!,
      peer = g.observations.W.at(-1)!;
    peer.actual = 0;
    const before = projectLearningSheet(input)!;
    expect(before.sheet.points[3].peer?.value).toBe(0);
    const changed = projectLearningSheet({
      ...input,
      timeline: shareObservation(timeline, 4, 'W', 'slot', peer.id, false),
    })!;
    expect(changed.sheet.points[3].peer).toBeNull();
    expect(before.scopeKey).not.toEqual(changed.scopeKey);
    for (const role of ['O', 'W'] as const)
      expect(JSON.stringify(projectLearningSheet({ ...input, role })!.sheet)).not.toMatch(
        /PRIVATE_SENTINEL|OBS-\d|desk-|P-W-1|P-O-1/,
      );
  });
  it('separates an empty slot, an explicit missing state and zero, and preserves a revoked grant lineage', () => {
    const input = demo('O'),
      t = input.timeline!,
      cycle = t.cycles[3],
      g = cycle.goals.find((v) => v.key === 'slot')!;
    const prior = projectLearningSheet(input)!;
    const wd = shareObservation(t, 4, 'W', 'slot', g.observations.W.at(-1)!.id, false);
    const wt = shareObservation(wd, 4, 'W', 'slot', g.observations.W.at(-1)!.id, true);
    const after = projectLearningSheet({ ...input, timeline: wt })!;
    expect(after.sheet).toEqual(prior.sheet);
    expect(after.scopeKey).not.toBe(prior.scopeKey);
    for (const [state, expected] of [
      ['unobserved', 'Not observed'],
      ['not_needed', 'Not needed'],
      ['declined', 'Declined for now'],
      ['partial', 'Partially provided'],
      ['not_due', 'Not yet due'],
    ] as const) {
      const r = g.observations.O.at(-1)!;
      r.actual = null;
      r.state = state;
      expect(projectLearningSheet(input)!.sheet.points[3].own).toEqual({ value: null, state: expected });
    }
    g.observations.O = [];
    expect(projectLearningSheet(input)!.sheet.points[3].own).toBeNull();
  });
  it('labels a guided ending independently of a decision and discloses a report discrepancy only with both reports', () => {
    const input = demo('O');
    const guided = projectLearningSheet({ ...input, demonstrationEnded: true })!.sheet;
    expect(guided.closure).toContain('Fictional demo ended');
    expect(projectLearningSheet(input)!.sheet.closure).not.toContain('demo');
    expect(guided.activity.find((l) => l.label === 'Differences between reports')?.text).toMatch(/Day56.*2.*3/);
    const t = input.timeline!,
      peer = t.cycles[3].goals.find((g) => g.key === 'slot')!.observations.W.at(-1)!;
    expect(
      projectLearningSheet({
        ...input,
        timeline: shareObservation(t, 4, 'W', 'slot', peer.id, false),
      })!.sheet.activity.find((l) => l.label === 'Differences between reports')?.text,
    ).not.toMatch(/D(?:ay)?56/);
  });
  it('keeps unshared choice and consultation closures private without minting a completed process', () => {
    const s = newCase('UC-013', 'en');
    for (const k of ['private', 'hold', 'decline', 'stop', 'consult'] as const) {
      const data = { s: choose(s, 'W', k, marker), role: 'W' as const, lang: 'en' as const, now };
      const w = projectLearningSheet(data)!.sheet;
      expect(w.points).toEqual([]);
      expect(w.closure).not.toMatch(/completed/i);
      expect(JSON.stringify(w)).not.toContain(marker);
      expect(projectLearningSheet({ ...data, role: 'O' })).toBeNull();
    }
    for (const consultationExit of ['deferred', 'declined'] as const)
      expect(projectLearningSheet({ s, role: 'W', lang: 'en', now, consultationExit })!.sheet.closure).toMatch(
        /deferred|declined/i,
      );
  });
  it('includes only own reviewed learning and separate procedural stage, with no proof invented', () => {
    const d = demo('O');
    let a = recordLearning(createAssets(d.s!.id), 'O', marker);
    const personal = projectLearningSheet({ ...d, assets: a })!.sheet;
    expect(JSON.stringify(personal.learning)).not.toContain(marker);
    expect(personal.learning.map((r) => r.text).join(' ')).toContain('Approach to explore');
    a = reviewLearning(a, 'O');
    a = advanceProcedure(a, 'O', 'candidate');
    const out = projectLearningSheet({ ...d, assets: a })!.sheet;
    expect(JSON.stringify(out)).not.toContain(marker);
    expect(out.learning.map((r) => r.text).join(' ')).toMatch(/Reviewed|confirmed/i);
    expect(out.learning.map((r) => r.text).join(' ')).not.toMatch(/Use in another case recorded/);
    expect(
      projectLearningSheet({ ...d, role: 'W', assets: a })!
        .sheet.learning.map((r) => r.text)
        .join(' '),
    ).not.toMatch(/Approach to explore|coordinator entry/i);
  });
  it('permits a safe phrase only for a reviewed, current author entry and invalidates a prior preview', () => {
    const input = demo('W');
    let assets = recordLearning(createAssets(input.s!.id), 'W', marker);
    expect(selectLearningPhrase(assets, 'W', 1, 'conditions')).toBe(assets);
    assets = reviewLearning(assets, 'W');
    const initial = projectLearningSheet({ ...input, assets })!;
    expect(selectLearningPhrase(assets, 'O', 2, 'cover')).toBe(assets);
    expect(selectLearningPhrase(assets, 'W', 2, 'cover')).toBe(assets);
    expect(selectLearningPhrase(assets, 'W', 1, 'conditions')).toBe(assets);
    assets = selectLearningPhrase(assets, 'W', 2, 'conditions');
    const selected = projectLearningSheet({ ...input, assets })!;
    expect(selected.sheet.learning[0].text).toContain('Identified work conditions');
    expect(selected.scopeKey).not.toBe(initial.scopeKey);
    expect(JSON.stringify(selected)).not.toContain(marker);
    expect(JSON.stringify(projectLearningSheet({ ...input, role: 'O', assets }))).not.toContain(
      'Identified work conditions',
    );
    expect(
      projectLearningSheet({ ...input, assets: selectLearningPhrase(assets, 'W', 3, '') })!.sheet.learning[0].text,
    ).not.toContain('Identified work conditions');
  });
  it('requires independent organization permission and review on the same D4 template version', () => {
    const input = { role: 'R' as const, lang: 'en' as const, now };
    for (const d4Release of [
      { ...teachingD4Release, ownerAuthorizedVersion: null },
      { ...teachingD4Release, separatelyReviewedVersion: null },
      { ...teachingD4Release, templateVersion: 2 },
    ]) {
      const available = projectLearningSheet({ ...input, d4Release })!.sheet;
      expect(available.golden).toEqual([]);
      expect(available.activity.length).toBeGreaterThan(0);
      expect(projectLearningSheet({ ...input, d4Release: { ...d4Release, batch: null } })).toBeNull();
    }
    expect(
      projectLearningSheet({ ...input, d4Release: { ...teachingD4Release, batch: null } })!.sheet.activity,
    ).toEqual([]);
  });
  it('keeps R3 separate, applies observation windows, uses only the viewed date/role and distinguishes withdrawal', () => {
    const input = { role: 'O' as const, lang: 'en' as const, now, r3Review: { period: 4, withdrawn: false } };
    const s = projectLearningSheet(input)!;
    expect(s.sheet.points).toHaveLength(4);
    expect(s.sheet.points[3].peer?.value).toBe(2);
    expect(s.sheet.points[3].own?.value).toBe(3);
    expect(s.sheet.points[3].delivery).not.toBeNull();
    const off = projectLearningSheet({ ...input, r3Review: { period: 4, withdrawn: true } })!;
    expect(off.sheet.points[3].peer).toBeNull();
    expect(off.scopeKey).not.toBe(s.scopeKey);
    expect(projectLearningSheet({ ...input, s: demo('O').s })).toBeNull();
    expect(projectLearningSheet({ ...input, role: 'R' })).toBeNull();
    expect(projectLearningSheet({ ...input, r3Review: { period: 0, withdrawn: false } })).toBeNull();
  });
  it('rechecks the dashboard authorization separately for metrics and the procedure, including empty state', () => {
    const html = (d4Release: typeof teachingD4Release) =>
      renderToStaticMarkup(
        createElement(Assets, {
          role: 'R',
          lang: 'en',
          guided: false,
          value: createAssets('aggregate'),
          onChange: () => {},
          d4Release,
        }),
      );
    const without = { ...teachingD4Release, ownerAuthorizedVersion: null };
    expect(html(without)).toContain('pb-metric-M-ASSET');
    expect(html(without)).not.toContain('Reviewed support practices');
    const noMetrics = { ...teachingD4Release, batch: null };
    expect(html(noMetrics)).toContain('Reviewed support practices');
    expect(html(noMetrics)).not.toContain('pb-metric-M-ASSET');
    const empty = html({ ...without, batch: null });
    expect(empty).toContain('pb-hr-empty');
    expect(empty).not.toMatch(/pb-metric-|Reviewed support practices/);
  });
  it('rekeys an existing R3 worker preview after own withdrawal or a change of viewpoint/as-of, without changing the worker’s own record', () => {
    const inW = { role: 'W' as const, lang: 'en' as const, now, r3Review: { period: 4, withdrawn: false } };
    const before = projectLearningSheet(inW)!;
    const after = projectLearningSheet({ ...inW, r3Review: { period: 4, withdrawn: true } })!;
    expect(after.sheet).toEqual(before.sheet);
    expect(after.scopeKey).not.toBe(before.scopeKey);
    expect(projectLearningSheet({ ...inW, role: 'O' })?.scopeKey).not.toBe(before.scopeKey);
    expect(projectLearningSheet({ ...inW, r3Review: { period: 3, withdrawn: false } })?.scopeKey).not.toBe(
      before.scopeKey,
    );
  });
  it('projects only separately reviewed D4 examples for HR, with independent aggregates and a real empty state', () => {
    const h = projectLearningSheet({ role: 'R', lang: 'en', now })!;
    const data = demo('R');
    data.assets = recordLearning(data.assets!, 'O', marker);
    expect(projectLearningSheet(data)).toEqual(h);
    expect(JSON.stringify(h.sheet)).toContain('78/120');
    expect(JSON.stringify(h.sheet)).not.toMatch(/UC-013|desk-|PRIVATE_SENTINEL|6\/8/);
    expect(projectLearningSheet({ ...data, d4Available: false })).toBeNull();
    expect(projectLearningSheet({ role: 'W', lang: 'en', now })).toBeNull();
  });
});
