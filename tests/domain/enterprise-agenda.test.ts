import { describe, expect, it } from 'vitest';
import { agenda, authorize, choose, confirm, current, demoCase, grant, meeting, propose, sampleOffers, type Scope } from '../../src/enterprise/case';
import { requestName, scenario } from '../../src/enterprise/scenarios';
import { agendaLabels } from '../../src/enterprise/choices';

describe.each(['ja', 'en'] as const)('UX-08 scoped agenda in %s', lang => {
  const t = (ja: string, en: string) => lang === 'ja' ? ja : en;
  const s = demoCase(lang, 'organization');
  const offers = sampleOffers(s);
  const catalog = scenario(s.template, lang).item.requests;
  const pre = propose(s, 'O', t('組織の提案', 'Workplace proposal'), t('共通案', 'Shared proposal'), [
    { ...offers[0], owner: '', due: '', authority: 'external', alternative: 'Option A' },
    { ...offers[1], intent: 'no', authority: 'pending', resource: 'Material', alternative: 'Option B' },
  ]);
  const snapshot = current(pre)!;
  const scope: Scope = { recipient: 'O', use: 'meeting', fields: ['request'], from: s.day, until: '2027-04-30' };

  it('resolves each record by its own ID and preserves missing fields in every relevant category', () => {
    const rows = agenda(pre, 'W');
    expect(rows.map(r => r.kind)).toEqual(Object.keys(agendaLabels));
    expect(agenda(pre, 'O')).toEqual(rows);
    const get = (kind: string) => rows.find(r => r.kind === kind)!;
    const first = catalog[0].subject[lang], second = catalog[1].subject[lang];
    expect(first).not.toBe(second);
    expect(get('difference').items).toMatchObject([
      { name: first, status: t('条件を確認したうえで対応', 'Conditional offer'), check: expect.stringContaining('Option A'), owner: t('担当未確認', 'Owner unconfirmed') },
      { name: second, status: t('この条件での対応は難しい', 'Cannot offer these terms'), check: expect.stringContaining('Option B'), owner: offers[1].owner },
    ]);
    expect(get('authority').items).toMatchObject([
      { name: first, status: t('別途決裁待ち', 'Awaiting separate approval') },
      { name: second, status: t('権限未確認', 'Authority unconfirmed') },
    ]);
    expect(get('resource').items.map(i => i.name)).toEqual([first]);
    expect(get('unknown').items).toMatchObject([{ name: first, check: expect.stringContaining(t('期限', 'due date')) }]);
    expect(get('alignment').wording).toContain(t('共通目的の案', 'Proposed shared purpose'));
    expect(get('next').wording).toContain(t('保留', 'defer'));
    for (const row of rows) {
      const visible = row.wording + row.items.map(({name, status, check, owner}) => [name, status, check, owner].join(' ')).join(' ');
      for (const request of catalog) expect(visible).not.toContain(request.id);
      expect(visible).not.toContain(snapshot.hash);
    }
    expect(requestName(s.template, 'unresolvable-request', lang)).toBe(t('依頼名未確認', 'Request name unconfirmed'));
  });

  it('rejects unassigned roles, revocation, expiration, altered choice and prior snapshots before name lookup', () => {
    for (const role of ['H', 'A', 'R', 'X', 'outside'] as const) expect(agenda(pre, role)).toEqual([]);
    for (const state of [grant(pre, 'W', scope, false), { ...pre, day: '2027-05-01' }, choose(pre, 'W', 'private', 'pause'), { ...pre, accessPaused: true }]) {
      expect(agenda(state, 'O', snapshot)).toEqual([]);
      expect(agenda(state, 'W', snapshot)).toEqual([]);
    }
    const revised = propose(pre, 'O', 'Workplace', 'Revised', offers);
    expect(agenda(revised, 'O', snapshot)).toEqual([]);
  });

  it('labels only same-version confirmations, external authority and the actual next decision', () => {
    const record = current(demoCase(lang, 'post'))!.meeting!;
    const post = meeting(pre, 'W', record, snapshot.offers, snapshot.shared);
    const rev = current(post)!.revision;
    const first = confirm(post, 'W', 'purpose', rev);
    const row = (s: typeof post, k: string) => agenda(s, 'O').find(x => x.kind === k)!;
    expect(row(first, 'alignment').wording).toContain(t('共通目的の案', 'Proposed shared purpose'));
    const both = confirm(first, 'O', 'purpose', rev);
    expect(row(both, 'alignment').wording).toContain(t('双方が確認した', 'confirmed by both'));
    const allowed = grant(both, 'W', { ...scope, recipient: 'A', use: 'resource' });
    expect(row(authorize(allowed, 'A', rev - 1), 'authority').items[0].status).toContain(t('別途決裁待ち', 'Awaiting'));
    expect(row(authorize(allowed, 'A', rev), 'authority').items[0].status).toBe(t('決裁確認済み', 'Authorized'));
    const held = meeting(pre, 'W', { ...record, state: 'deferred', next: '' }, snapshot.offers, snapshot.shared);
    expect(row(held, 'next').wording).toContain(t('保留', 'deferred'));
    expect(row(held, 'next').wording).toContain(t('担当未確認', 'Owner unconfirmed'));
  });
});
