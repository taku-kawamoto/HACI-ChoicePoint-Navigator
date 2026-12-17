import { describe, expect, it } from 'vitest';
import { demoTimeline } from '../../src/enterprise/cycles';
import { r3Activity, r3Checkpoints, r3Periods } from '../../src/enterprise/r3';
import { trendPeriods } from '../../src/enterprise/trend';
import fixture from '../../docs/circle-model/enterprise-v2/fixtures/r3/uc013.synthetic.json';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

describe('R3 synthetic review', () => {
  it('identifies the allowlisted fixture and checks every slot independently of the legacy timeline', () => {
    expect(fixture.datasetId).toBe('HACI-PB-REBUILD-R3-20261217');
    const url = new URL('../../docs/circle-model/enterprise-v2/fixtures/r3/', import.meta.url);
    const manifest = JSON.parse(readFileSync(new URL('projection-manifest.json', url), 'utf8'));
    const sha = createHash('sha256')
      .update(readFileSync(new URL('uc013.synthetic.json', url)))
      .digest('hex');
    expect(sha).toBe(manifest.normalized_sha256);
    const legacy = trendPeriods(demoTimeline('UC-013', 'legacy', 2, 6), 'O');
    const all = r3Periods('W', 6);
    expect(all.map((p) => p.goals.trial?.W?.actual)).toEqual([3, 4, 2, 2, 3, 3]);
    expect(all.map((p) => p.goals.trial?.target)).toEqual([4, 4, 4, 3, 3, 3]);
    expect(all[3].goals.slot?.W?.actual).toBe(2);
    expect(all.every((p) => Object.keys(p.goals).length === 4)).toBe(true);
    expect(legacy.every((p) => p.goals.task?.O === null && p.goals.cover?.O === null)).toBe(true);
    expect(r3Periods('O', 5)[4].goals.task?.O).toMatchObject({ actual: 4, percent: 133.3 });
    expect(r3Periods('O', 3)[2].goals.cover?.O).toMatchObject({ actual: 0, percent: 0 });
    expect(r3Periods('O', 6)[5].goals.trial?.O).toMatchObject({ actual: null, state: 'unobserved' });
    expect(all[0].goals.task?.W).toBeNull();
  });
  it('constructs each chart from only the authorized role, review date and active observation grant', () => {
    for (const role of ['A', 'H', 'R', 'X', 'outside'] as const) expect(r3Periods(role, 4)).toEqual([]);
    expect(r3Periods('W', 7)).toEqual([]);
    expect(r3Checkpoints('W', 3)).toEqual([]);
    expect(r3Checkpoints('O', 2)).toEqual([]);
    expect(r3Checkpoints('O', 3)).toEqual([
      {status: 'deferred', planned: '2027-02-03', held: null, minutes: null, recorded: '2027-02-03'},
      {status: 'held', planned: '2027-02-03', held: '2027-02-05', minutes: 18, recorded: '2027-02-05'},
    ]);
    const o = r3Periods('O', 4);
    expect(o).toHaveLength(4);
    expect(o[3].goals.slot).toMatchObject({ W: { actual: 2 }, O: { actual: 3 }, gap: 1 });
    expect(o[3].goals.trial?.W).toBeNull();
    expect(o[2].goals.slot?.W).toBeNull();
    expect(r3Periods('O', 5)[3].goals.slot?.W).toBeNull();
    const revoked = r3Periods('O', 4, true)[3];
    expect(revoked.goals.slot).toMatchObject({ W: null, O: { actual: 3 }, gap: null });
    expect(r3Activity(revoked, 'O', 'en').choices).toEqual([]);
    const worker = r3Periods('W', 4, true)[3];
    expect(worker.goals.slot).toMatchObject({ W: { actual: 2 }, O: null, delivery: null });
    expect(r3Activity(r3Periods('W', 3)[2], 'W', 'ja').choices[0].decision).toBe('reduce');
    expect(JSON.stringify(o)).not.toMatch(/R3-GRANT|R3-OBS|相談|utterance|source_basis|valid_until/);
  });
});
