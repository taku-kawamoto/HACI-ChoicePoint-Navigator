import { describe, expect, it } from 'vitest';
import {
  access,
  agenda,
  approval,
  authorize,
  choose,
  confirm,
  context,
  current,
  demoCase,
  grant,
  meeting,
  newCase,
  projection,
  propose,
  ready,
  sampleOffers,
  saveContext,
  suggest,
  visibleCases,
  type Scope,
} from '../../src/enterprise/case';
import { report } from '../../src/enterprise/report';
import { createAssets } from '../../src/enterprise/assets';
import { demoTimeline } from '../../src/enterprise/cycles';
import { scenario, templates } from '../../src/enterprise/scenarios';
import fixture from '../../docs/circle-model/enterprise-v2/development/scenarios.json';

const scope: Scope = { recipient: 'O', use: 'meeting', fields: ['request'], from: '2027-01-04', until: '2027-04-30' };
describe('PB-AT02/03/04/07/09/10/14 enterprise case boundaries', () => {
  it.each(['ja', 'en'] as const)('checks six fixed development pairs and both paths in %s', (lang) => {
    expect(fixture.synthetic).toBe(true);
    expect(fixture.cases.map((c) => c.template)).toEqual(['UC-025', 'UC-013', 'UC-007', 'UC-035', 'UC-024', 'UC-005']);
    fixture.cases.forEach((c, i) => {
      expect(c.pair).toBe('PAIR-00' + (i + 1));
      expect(c.sources.every((id) => /^(E0[1-8]|H0[1-3])$/.test(id))).toBe(true);
      const p = scenario(c.template, lang);
      expect(p.before).not.toBe(p.after);
      expect(p.item.requests.length).toBeGreaterThan(0);
      const pre = demoCase(lang, 'pre', c.template);
      expect(approval(pre)).toBeNull();
      expect(agenda(pre, 'W')).toHaveLength(6);
      expect(ready(choose(pre, 'W', 'hold', 'pause'), 'W')).toBe(false);
      const example = demoCase(lang, 'approved', c.template);
      expect(approval(example)?.status).toBe('approved');
      expect(current(example)?.hash).not.toBe(example.snapshots[0].hash);
      const off = grant(example, 'W', scope, false);
      expect(agenda(off, 'O')).toEqual([]);
      expect(visibleCases([off], 'O')).toEqual([]);
      expect(ready(choose(off, 'W', 'private', 'private path'), 'W')).toBe(true);
    });
  });
  it('keeps raw input and corrections private and prevents O from writing as W', () => {
    const blank = newCase('UC-013', 'en');
    const input = suggest(blank, 'W', 'text', 'SECRET');
    expect(input.desired).toBe('');
    expect(saveContext(blank, 'O', input)).toBe(blank);
    const rejected = saveContext(blank, 'W', { ...input, status: 'rejected' });
    expect(choose(rejected, 'W', 'request', 'reason')).toBe(rejected);
    const rework = saveContext(rejected, 'W', {
      ...input,
      revision: 2,
      status: 'confirmed',
      desired: 'SECRET',
      issue: 'SECRET',
    });
    const s = grant(choose(rework, 'W', 'request', 'SECRET'), 'W', scope);
    expect(context(s, 'O')).toBeUndefined();
    expect(s.contexts).toHaveLength(2);
    expect(Object.keys(projection(s, 'O', 'meeting'))).toEqual(['request']);
    expect(JSON.stringify(projection(s, 'O', 'meeting'))).not.toContain('SECRET');
    expect(agenda(s, 'O')).toHaveLength(0);
    expect(propose(s, 'O', 'Unconfirmed', 'Other', sampleOffers(s))).toBe(s);
  });
  it('binds records to assignment, recipient, field, purpose, date, context and decision revision', () => {
    const s = demoCase('ja', 'approved');
    expect(access(s, 'O', 'meeting', '2027-05-01')).toBeUndefined();
    expect(access(s, 'O', 'meeting', '2027-01-03')).toBeUndefined();
    expect(projection(s, 'O', 'consult')).toEqual({});
    expect(projection(s, 'H', 'consult')).toEqual({});
    expect(projection({ ...s, id: 'another' }, 'O', 'meeting')).toEqual({});
    expect(grant(s, 'O', scope)).toBe(s);
    expect(grant(s, 'W', { ...scope, recipient: 'A', use: 'resource', fields: ['aim'] })).toBe(s);
    const h = grant(s, 'W', { ...scope, recipient: 'H', use: 'consult' });
    expect(projection(h, 'H', 'consult')).toHaveProperty('request');
    expect(access(grant(h, 'W', scope, false), 'H', 'consult')).toBeDefined();
    const revoked = grant(s, 'W', scope, false);
    for (const state of [
      revoked,
      grant(revoked, 'W', scope),
      choose(s, 'W', 'alternative', 'change'),
      { ...s, accessPaused: true },
      saveContext(s, 'W', { ...context(s, 'W')!, revision: 2 }),
    ]) {
      expect(current(state)).toBeUndefined();
      expect(agenda(state, 'O', s.snapshots[0])).toEqual([]);
      expect(ready(state, 'O')).toBe(false);
    }
  });
  it('new snapshot invalidates agreement, accepts only explicit same-version human signatures', () => {
    const initial = demoCase('en', 'approved');
    const before = propose(initial, 'O', 'Support', 'Shared', sampleOffers(initial));
    expect(confirm(before, 'W', 'plan', 2)).toBe(before);
    const old = current(before)!;
    const held = initial.snapshots[1].meeting!;
    const after = meeting(
      before,
      'W',
      held,
      sampleOffers(before, true).map((o) => ({ ...o, authority: 'external' })),
      'New shared',
    );
    expect(old).toEqual(after.snapshots[2]);
    expect(approval(after)?.workerApproved).toBe(false);
    const agreed = confirm(confirm(after, 'W', 'purpose', 4), 'O', 'purpose', 4);
    expect(confirm(agreed, 'W', 'plan', 4)).toBe(agreed);
    expect(authorize(agreed, 'A', 4)).toBe(agreed);
    const allowed = authorize(grant(agreed, 'W', { ...scope, recipient: 'A', use: 'resource' }), 'A', 4);
    expect(confirm(allowed, 'H', 'plan', 4)).toBe(allowed);
    const signed = confirm(allowed, 'W', 'plan', 4);
    expect(ready(signed, 'W')).toBe(false);
    expect(ready(confirm(signed, 'O', 'plan', 4), 'W')).toBe(true);
  });
  it('limits separate authority to a reviewed term and invalidates access after revision or withdrawal', () => {
    const first = demoCase('en', 'organization');
    const given = sampleOffers(first);
    given[1].authority = 'external';
    const pre = propose(first, 'O', 'Support', 'Shared', given);
    const terms = sampleOffers(pre, true);
    terms[0].resource = 'WORKPLACE_ONLY';
    terms[1].resource = 'RESERVED';
    const record = current(demoCase('en', 'post'))!.meeting!;
    expect(meeting(pre, 'W', { ...record, time: '25:00' }, terms, 'Joint')).toBe(pre);
    const post = meeting(pre, 'W', record, terms, 'Joint');
    expect(current(post)?.offers[1].authority).toBe('external');
    const consent: Scope = { ...scope, recipient: 'A', use: 'resource' };
    const allowed = grant(post, 'W', consent);
    const restricted = JSON.stringify(report(allowed, 'A', [], createAssets(allowed.id)));
    expect(restricted).toContain('RESERVED');
    expect(restricted).not.toContain('WORKPLACE_ONLY');
    for (const x of [
      grant(allowed, 'W', consent, false),
      grant(allowed, 'W', scope, false),
      propose(allowed, 'O', 'New', 'Proposal', given),
    ]) {
      expect(visibleCases([x], 'A')).toHaveLength(0);
      expect(authorize(x, 'A', 2)).toBe(x);
    }
  });
  it('preserves unresolved agenda and never turns a deferral into a held meeting', () => {
    const pre = demoCase('ja', 'pre');
    const rec = current(demoCase('ja', 'post'))!.meeting!;
    const deferred = meeting(pre, 'W', { ...rec, state: 'deferred' }, sampleOffers(pre, true), 'Shared');
    expect(current(deferred)?.meeting).toMatchObject({ date: '', attendees: [], state: 'deferred' });
    expect(approval(deferred)).toBeNull();
    expect(current(deferred)?.offers).toEqual(current(pre)?.offers);
    expect(current(deferred)?.meeting?.change).toBe('');
    expect(agenda(deferred, 'O', current(pre))).toEqual([]);
    expect(meeting(pre, 'W', { ...rec, date: '2028-02-19' }, sampleOffers(pre, true), 'Shared')).toBe(pre);
    const after = meeting(
      pre,
      'W',
      { ...rec, results: { ...rec.results, resource: 'pending' } },
      sampleOffers(pre, true),
      'Shared',
    );
    expect(approval(confirm(confirm(after, 'O', 'purpose', 2), 'W', 'purpose', 2))?.status).toBe(
      'conditional_missing_resource',
    );
  });
  it('does not disclose private text or lack of participation in listings, reports or event metadata', () => {
    const s = demoCase('en', 'approved');
    const timelines = [demoTimeline(s.template, s.id, 2, 6)];
    const assets = createAssets(s.id);
    s.contexts[0].original = 'SECRET';
    s.contexts[0].issue = 'SECRET';
    s.choices[0].reason = 'SECRET';
    for (const role of ['O', 'H', 'A', 'R', 'X', 'outside'] as const) {
      expect(JSON.stringify(report(s, role, timelines, assets))).not.toContain('SECRET');
      if (role !== 'H')
        expect(JSON.stringify(report(s, role, timelines, assets))).not.toContain('voluntary consultation');
    }
    expect(report(grant(s, 'W', scope, false), 'O', timelines, assets)).toEqual([]);
    expect(report(s, 'outside', timelines, assets)).toEqual([]);
    expect(report(s, 'W', timelines, assets).some((r) => r.cycle === 6)).toBe(true);
    expect(
      visibleCases(
        templates.map((id) => newCase(id, 'ja')),
        'O',
      ),
    ).toEqual([]);
  });
  it.each(['UC-003', 'UC-006'])('%s can continue without workplace participation', (id) => {
    const blank = newCase(id, 'en');
    expect(choose(blank, 'W', 'request', 'ask')).toBe(blank);
    expect(ready(choose(blank, 'W', 'private', 'only me'), 'W')).toBe(true);
    expect(visibleCases([choose(blank, 'W', 'decline', 'no')], 'O')).toEqual([]);
  });
});

it('R1-AT05 withholds plan approval when an offer has no duration', () => {
  const s = demoCase('en', 'approved');
  expect(approval(s)?.status).toBe('approved');
  const snap = current(s)!;
  for (const offer of snap.offers) expect(offer.duration).toBeTruthy();
  const missing = structuredClone(s);
  delete current(missing)!.offers[0].duration;
  expect(approval(missing)?.status).not.toBe('approved');
});
