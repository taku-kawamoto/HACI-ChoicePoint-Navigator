import { describe, expect, it } from 'vitest';
import { createAssets } from '../../src/enterprise/assets';
import {
  access,
  choose,
  context,
  demoCase,
  grant,
  newCase,
  projection,
  safeFields,
  saveContext,
  suggest,
  type Case,
  type Context,
  type Side,
} from '../../src/enterprise/case';
import {
  choiceLabel,
  validPicks,
  contextDraft,
  contextFields,
  contextRows,
  displayPick,
  fieldOptions,
  togglePick,
  type Picks,
} from '../../src/enterprise/choices';
import { report } from '../../src/enterprise/report';
import { templates } from '../../src/enterprise/scenarios';

const picked: Picks = {
  current: ['routine', 'interrupted'],
  issue: ['time'],
  desired: ['focus'],
  constraints: ['hours'],
  available: ['material'],
  point: ['slot'],
};
const scope = { recipient: 'O', use: 'meeting', fields: ['request'], from: '2027-01-04', until: '2027-04-30' } as const;
function confirm(s: Case, c: Context) {
  return saveContext(s, c.side, { ...c, status: 'confirmed' });
}
function share(s: Case) {
  return grant(choose(s, 'W', 'request', 'Consider an adjustment'), 'W', { ...scope, fields: ['request'] });
}

describe('PB B01 · private choice labels and explicit review', () => {
  it('toggles multiple answers independently and keeps uncertainty exclusive and reversible', () => {
    const a = togglePick({}, 'current', 'routine');
    const b = togglePick(a, 'current', 'interrupted');
    expect(b.current).toEqual(['routine', 'interrupted']);
    expect(togglePick(b, 'current', 'routine').current).toEqual(['interrupted']);
    const c = togglePick(b, 'current', 'undecided');
    expect(c.current).toEqual(['undecided']);
    expect(togglePick(c, 'current', 'undecided').current).toEqual([]);
    expect(togglePick(c, 'current', 'routine')).toEqual(a);
    expect(a.current).toEqual(['routine']);
  });

  it.each(['ja', 'en'] as const)('renders every field for each side and template as words in %s', (lang) => {
    for (const id of templates)
      for (const role of ['W', 'O'] as Side[]) {
        const s = newCase(id, lang);
        const answers: Picks = {};
        for (const key of contextFields) {
          const options = fieldOptions(s, role, key);
          expect(options.length).toBeGreaterThanOrEqual(3);
          expect(new Set(options.map((o) => o.id)).size).toBe(options.length);
          expect(options.map((o) => o.id)).toContain('undecided');
          for (const { id, label } of options) {
            expect(label).not.toBe(id);
            expect(label).toMatch(lang === 'ja' ? /[ぁ-んァ-ン一-龯]/ : /[a-z]/i);
            expect(displayPick(s, role, key, id)).toBe(label);
          }
          answers[key] = [options[0].id];
        }
        const c = contextDraft(s, role, answers);
        const prior = saveContext(s, role === 'W' ? 'O' : 'W', c);
        expect(prior).toBe(s);
        const saved = context(confirm(s, c), role)!;
        expect(saved.status).toBe('confirmed');
        expect(contextRows(saved, lang)).toHaveLength(6);
        const visibleHeading = role === 'W'
          ? (lang === 'ja' ? '今の働き方' : 'Current working conditions')
          : (lang === 'ja' ? '職場の状況' : 'Workplace context');
        expect(contextRows(saved, lang)[0]).toBe(visibleHeading + ' · ' + saved.current);
        expect(saved.original.split('\n')[0]).toBe((lang === 'ja' ? '現状' : 'Current situation') + ' · ' + saved.current);
        for (const key of contextFields) expect(saved[key]).toBe(fieldOptions(s, role, key)[0].label);
        expect(saved.original).toContain(saved.point);
        expect(saved.original).not.toContain('undefined');
      }
  });

  it.each(['ja', 'en'] as const)('keeps all six labels and the note in the owner’s report only, %s', (lang) => {
    const s = newCase('UC-013', lang);
    const c = contextDraft(s, 'W', picked, 'PRIVATE_W');
    expect(c.current).toContain(lang === 'ja' ? '問い合わせ' : 'inquiries');
    expect(c.current).not.toMatch(/routine|interrupted/);
    const saved = confirm(s, c);
    expect(projection(saved, 'O', 'meeting')).toEqual({});
    const shared = share(saved);
    expect(projection(shared, 'O', 'meeting')).toEqual({ request: safeFields(shared).request });
    const org = Object.fromEntries(contextFields.map((k) => [k, [fieldOptions(shared, 'O', k)[0].id]]));
    const own = contextDraft(shared, 'O', org, 'PRIVATE_O');
    const done = confirm(shared, own);
    const rows = (role: Parameters<typeof report>[1]) =>
      report(done, role, [], createAssets(s.id))
        .map((r) => r.text)
        .join(' ');
    for (const key of contextFields) {
      expect(rows('W')).toContain(c[key]);
      expect(rows('O')).toContain(own[key]);
    }
    expect(rows('W')).toContain('PRIVATE_W');
    expect(rows('O')).toContain('PRIVATE_O');
    for (const role of ['O', 'R', 'H', 'X', 'A', 'outside'] as const) expect(rows(role)).not.toContain('PRIVATE_W');
    expect(rows('W')).not.toContain('PRIVATE_O');
    expect(rows('W')).not.toMatch(/ · (request|meeting|aim)( · |$)/);
    expect(rows('W')).toContain(lang === 'ja' ? '職場と働く条件を相談する' : 'Discuss adjustments with the workplace');
    const revision = contextDraft(done, 'W', { ...picked, desired: ['undecided'] });
    const changed = confirm(done, revision);
    expect(context(changed, 'W')!.desired).toBe(lang === 'ja' ? 'まだ決めていない' : 'Not sure yet');
    expect(access(changed, 'O', 'meeting')).toBeUndefined();
    expect(context(done, 'W')!.desired).toBe(c.desired);
  });

  it.each(['0', '1', '１２', '③', '1 / 2', '1, 2, 3', '  ٢  '])(
    'cannot confirm a number-only text or correction %s',
    (input) => {
      const s = newCase('UC-013', 'ja');
      const text = { ...suggest(s, 'W', 'text', input), issue: '確認中', desired: '未定' };
      expect(confirm(s, text)).toBe(s);
      const reviewed = demoCase('ja', 'worker');
      expect(choose(reviewed, 'W', 'request', input)).toBe(reviewed);
      expect(saveContext(s, 'W', { ...text, status: 'rejected' })).not.toBe(s);
      const sample = context(demoCase('ja', 'worker'), 'W')!;
      for (const key of contextFields) expect(confirm(s, { ...sample, [key]: input })).toBe(s);
      expect(confirm(s, { ...sample, available: '30分の枠' })).not.toBe(s);
    },
  );

  it.each(['0', 'unknown', 'toString', '__proto__', '1', 'PRIVATE_ID'])(
    'flags missing or malformed IDs without treating %s as an answer',
    (id) => {
      const s = newCase('UC-013', 'ja');
      const c = contextDraft(s, 'W', { ...picked, current: [id] });
      expect(c.current).toContain('選び直し');
      expect(c.original).not.toContain(id);
      expect(confirm(s, c)).toBe(s);
      expect(share(confirm(s, c))).toBe(s);
    },
  );

  it('does not interpret a scalar field, index or another role’s key as a selection', () => {
    const s = newCase('UC-013', 'en');
    for (const current of [0, 1, '1', 'routine', [1], ['serving']]) {
      const draft = contextDraft(s, 'W', { ...picked, current } as Picks);
      expect(draft.current).toBe('Select a valid option again');
      expect(confirm(s, draft)).toBe(s);
    }
  });

  it('translates meeting, consent, response and authority states with a safe fallback', () => {
    const s = demoCase('ja', 'approved');
    s.feedback.push({ stage: 'pre', expression: 'yes', refusal: 'missing_key' });
    const words = report(s, 'W', [], createAssets(s.id))
      .map((r) => r.text)
      .join(' ');
    expect(words).toContain('面談実施（模擬）');
    expect(words).toContain('そう思う');
    expect(words).toContain('要確認');
    expect(words).toContain('担当の権限内');
    expect(words).not.toMatch(/missing_key|\b(request|yes|meeting|conditional|pre|post|pending|held|delegated)\b/);
  });

  it('blocks omitted, ambiguous or changed values and does not carry rejected details to the other side', () => {
    const s = newCase('UC-013', 'en');
    const c = contextDraft(s, 'W', picked);
    for (const current of [[], ['routine', 'routine'], ['undecided', 'routine']]) {
      expect(confirm(s, contextDraft(s, 'W', { ...picked, current }))).toBe(s);
    }
    expect(confirm(s, { ...c, issue: 'different answer' })).toBe(s);
    const rejected = saveContext(s, 'W', { ...c, status: 'rejected' });
    expect(share(rejected)).toBe(rejected);
    expect(report(rejected, 'O', [], createAssets(s.id))).toHaveLength(0);
    expect(contextDraft(rejected, 'W', picked).revision).toBe(2);
  });
});

it('keeps the three stories distinct across personal and workplace prompts', () => {
  for (const lang of ['ja', 'en'] as const) {
    const a = newCase('UC-007', lang),
      b = newCase('UC-035', lang),
      c = newCase('UC-013', lang);
    const ids = (s: Case, role: Side) => contextFields.flatMap((k) => fieldOptions(s, role, k).map((o) => o.id));
    expect(ids(a, 'W')).toContain('backup');
    expect(ids(a, 'O')).toContain('desk');
    expect(ids(b, 'W')).toContain('boundary');
    expect(ids(b, 'O')).toContain('evening');
    expect(ids(c, 'W')).toContain('material');
    expect(ids(c, 'W')).not.toContain('backup');
    expect(ids(a, 'W')).not.toContain('boundary');
    expect(ids(b, 'O')).not.toContain('material');
  }
});

describe('UX-AT06/09 · selection meaning and provenance', () => {
  for (const lang of ['ja', 'en'] as const) it(lang + ' preserves opt-out and requires complete translations', () => {
    const s = newCase('UC-013', lang);
    expect(choiceLabel(undefined, lang).available).toBe(false);
    expect(choiceLabel(['未定', ''], lang).available).toBe(false);
    expect(choiceLabel(['未定', 'Undecided'], lang).available).toBe(true);
    expect(validPicks(s, 'W', {}, 'point')).toBe(false);
    let answers = togglePick(picked, 'point', 'other');
    expect(answers.point).toEqual(['slot', 'other']);
    answers = togglePick(answers, 'point', 'hold');
    expect(answers.point).toEqual(['hold']);
    expect(togglePick(answers, 'point', 'hold').point).toEqual([]);
    for (const id of ['none', 'unresolved', 'declined', 'undecided']) {
      expect(validPicks(s, 'W', { point: [id] }, 'point')).toBe(true);
      expect(validPicks(s, 'W', { point: [id, 'slot'] }, 'point')).toBe(false);
    }
    const when = '2027-01-04T00:00:00Z';
    const saved = confirm(s, contextDraft(s, 'W', answers, '', when));
    expect(context(saved, 'W')).toMatchObject({ catalogVersion: 'context-v2.1', confirmedBy: 'W', selectedAt: when });
  });
});
