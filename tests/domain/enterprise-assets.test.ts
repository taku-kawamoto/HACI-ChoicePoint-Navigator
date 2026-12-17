import { describe, expect, it } from 'vitest';
import {
  addBarrier, advanceProcedure, assetReport, availableMetrics, createAssets, demoAssets, issueFile, learningFor,
  previewFile, projectMetric, recordLearning, reviewLearning, validFile, type Metric, type Selection,
} from '../../src/enterprise/assets';

describe('PB-AT08 · purpose-linked learning, procedures and D4 operations', () => {
  it('keeps worker, coordinator, department and HR views distinct', () => {
    const worker = recordLearning(createAssets('internal_id'), 'W', 'private worker note');
    const both = recordLearning(worker, 'O', 'coordinator only');
    const revised = reviewLearning(both, 'W');
    expect(learningFor(revised, 'W').map(a => a.state)).toEqual(['candidate', 'confirmed']);
    expect(learningFor(revised, 'W').every(a => a.purposeId === 'P-W-1')).toBe(true);
    expect(learningFor(revised, 'O')).toMatchObject([{ purposeId: 'P-O-1', state: 'candidate', classification: 'D3' }]);
    expect(learningFor(revised, 'R')).toEqual([]);
    expect(recordLearning(revised, 'R', 'no')).toBe(revised);
    expect(assetReport(revised, 'W', 'en').join(' ')).not.toMatch(/coordinator only|internal_id/);
    expect(assetReport(revised, 'O', 'en').join(' ')).not.toContain('private worker');
    expect(assetReport(revised, 'R', 'en')).toEqual(assetReport(createAssets('x'), 'R', 'en'));
    expect(assetReport(revised, 'X' as 'W', 'en')).toEqual([]);
  });

  it('requires review, a trial and a distinct verified reuse record', () => {
    const start = createAssets('case-one');
    expect(advanceProcedure(start, 'W', 'candidate')).toBe(start);
    expect(advanceProcedure(start, 'O', 'tested')).toBe(start);
    const trial = demoAssets('case-one');
    expect(trial.procedure.map(r => r.state)).toEqual(['candidate', 'confirmed', 'tested']);
    expect(advanceProcedure(trial, 'O', 'reuse_verified')).toBe(trial);
    expect(advanceProcedure(trial, 'O', 'reuse_verified', { caseId: 'case-one', applied: true })).toBe(trial);
    expect(advanceProcedure(trial, 'O', 'reuse_verified', { caseId: 'case-two', applied: false })).toBe(trial);
    const reused = advanceProcedure(trial, 'O', 'reuse_verified', { caseId: 'case-two', applied: true });
    expect(reused.procedure.at(-1)).toMatchObject({ state: 'reuse_verified', version: 4, reuse: { caseId: 'case-two' } });
    expect(trial.procedure.at(-1)?.state).toBe('tested');
    expect(assetReport(reused, 'R', 'ja')).toEqual(assetReport(trial, 'R', 'ja'));
  });

  it('retains multiple organizational barriers and handling without inferring worker or manager ability', () => {
    const empty = createAssets('a');
    const state = addBarrier(empty, 'O', ['knowledge', 'authority', 'resources'], 'ask');
    expect(state.barriers).toMatchObject([{ reasons: ['knowledge', 'authority', 'resources'], response: 'ask' }]);
    expect(addBarrier(state, 'W', ['knowledge'], 'ask')).toBe(state);
    expect(addBarrier(state, 'O', ['no_share' as 'resources'], 'ask')).toBe(state);
    expect(assetReport(state, 'O', 'en').join(' ')).toContain('authority');
    expect(assetReport(state, 'W', 'en')).toEqual(assetReport(empty, 'W', 'en'));
  });

  const metric: Metric = { kind: 'rate', denominator: 120, numerator: 78, missing: 12 };
  it('keeps missing cases in the denominator and never derives HR metrics from a live case', () => {
    expect(projectMetric(metric)).toEqual({ value: 65, denominator: 120, numerator: 78, missing: 12 });
    expect(availableMetrics('en').some(r => r.result === null)).toBe(true);
    expect(availableMetrics('ja').every(r => r.synthetic && r.period && r.definition)).toBe(true);
  });

  it.each([{ denominator: 0 }, { denominator: 8 }, { numerator: 9 }, { missing: 3 }, { numerator: 102 },
    { numerator: 111 }, { missing: -1 }, { numerator: NaN }, { unsafeSlice: true }])
  ('withholds small or unsafe cells, complements and malformed data %o', patch => {
    expect(projectMetric({ ...metric, ...patch })).toBeNull();
  });
});

describe('PB-AT10 · separate, revocable local permission, D5', () => {
  const selection: Selection = { role: 'W', template: 'UC-013', lang: 'ja', destination: 'device', goal: true,
    action: false, counts: [0, 2, 3], selected: [0, 2] };
  const now = Date.parse('2027-04-01T00:00:00.000Z');
  it('exports only the chosen fields and preserves self-reported zero', () => {
    const preview = previewFile(selection, now)!;
    expect(preview.data.fields).toEqual({ goal: expect.any(String), trials: [0, 3] });
    expect(preview.json).not.toMatch(/UC-013|case_id|record_ref|内部|department|coordinator|evidence_id/);
    expect(validFile(preview.data)).toBe(true);
    expect(previewFile(selection, now)?.data.export_alias).not.toEqual(preview.data.export_alias);
    expect(issueFile(preview, selection, preview.hash, now)).toBe(preview.json);
    expect(issueFile(preview, selection, null, now)).toBeNull();
    expect(issueFile(preview, selection, preview.hash, now + 86400000)).toBeNull();
    expect(issueFile(preview, selection, preview.hash, now - 1)).toBeNull();
    expect(issueFile(preview, { ...selection, destination: 'personal_ai' }, preview.hash, now)).toBeNull();
    expect(issueFile(preview, { ...selection, counts: [0, 2, 1] }, preview.hash, now)).toBeNull();
    expect(issueFile({ ...preview, json: preview.json + 'x' }, selection, preview.hash, now)).toBeNull();
    const first = { ...selection, counts: [3, 3], selected: [0] };
    const sameNumber = previewFile(first, now)!;
    expect(issueFile(sameNumber, { ...first, selected: [1] }, sameNumber.hash, now)).toBeNull();
  });
  it.each([{ destination: '' }, { destination: 'company' }, { role: 'O' }, { template: 'UC-005' },
    { goal: false, selected: [] }, { selected: [-1] }, { selected: [1, 1] }, { selected: [3] },
    { counts: [NaN] }, { counts: [-1, 0, 1] }, { counts: [null, 1, 2] }])
  ('rejects unsafe or empty selections %o', patch => {
    expect(previewFile({ ...selection, ...patch } as Selection)).toBeNull();
  });
  it.each(['ja', 'en'] as const)('INT-AT07 labels the evidence boundary in %s exports and reads earlier v1 files', lang => {
    const data = previewFile({ ...selection, lang })!.data;
    expect(data.effect_evidence).toContain(lang === 'ja' ? '未検証' : 'untested');
    const { effect_evidence, ...earlier } = data;
    expect(validFile(earlier)).toBe(true);
    expect(validFile({ ...data, effect_evidence: 'proven' })).toBe(false);
  });
  it('rejects unknown keys, free text in allowed fields, and malformed envelopes', () => {
    const data = previewFile({ ...selection, destination: 'personal_ai', action: true, lang: 'en' })!.data;
    expect(validFile(data)).toBe(true);
    for (const bad of [{ ...data, token: 'private' }, { ...data, fields: { ...data.fields, case_id: 'private' } },
      { ...data, fields: { goal: 'private' } }, { ...data, export_alias: 'UC-013' }, { ...data, synthetic: false },
      { ...data, fields: {} }, { ...data, fields: { trials: [null] } }, { ...data, generated_at: 'not-a-date' }, null]) {
      expect(validFile(bad)).toBe(false);
    }
  });
});
