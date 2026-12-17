import { describe, expect, it } from 'vitest';
import { choose, demoCase, grant, newCase, type Account } from '../../src/enterprise/case';
import { createTimeline, demoTimeline, propose, selectTrack } from '../../src/enterprise/cycles';
import { finishSummary } from '../../src/enterprise/finish';

describe('UX-11 · actual session results and projection', () => {
  for (const lang of ['ja', 'en'] as const) {
    it(lang + ' · retains a private hold and its reason only for the worker', () => {
      const held = choose(newCase('UC-013', lang), 'W', 'hold', 'PRIVATE_REVIEW_NOTE');
      const mine = finishSummary(lang, 'W', held);
      expect(mine.held).toHaveLength(1);
      expect(mine.reason).toContain('PRIVATE_REVIEW_NOTE');
      expect(mine.done).toEqual([]);
      for (const role of ['O', 'A', 'H', 'outside', 'R', 'X'] as Account[]) {
        expect(JSON.stringify(finishSummary(lang, role, held))).not.toContain('PRIVATE_REVIEW_NOTE');
      }
    });
    it(lang + ' · shows unresolved request conditions and no fictitious approval', () => {
      const s = demoCase(lang, 'pre');
      const review = finishSummary(lang, 'O', s);
      expect(review.open.length).toBeGreaterThan(0);
      expect(review.done.join(' ')).not.toMatch(/双方承認|双方が同じ計画を承認|Both parties approved/);
      expect(JSON.stringify(review)).not.toContain(s.snapshots[0].hash);
      const revoked = grant(s, 'W', {recipient:'O', use:'meeting', fields:['request'], from:s.day, until:'2027-04-30'}, false);
      expect(finishSummary(lang, 'O', revoked)).toEqual(finishSummary(lang, 'O'));
      expect(finishSummary(lang, 'W', revoked).done.join(' ')).toMatch(/共有を撤回|Sharing withdrawn/);
    });
    it(lang + ' · carries the actual private period hold and close reasons through to exit', () => {
      const s = choose(newCase('UC-013', lang), 'W', 'private', 'Prefer a private plan.');
      const plan = selectTrack(createTimeline(s.template, s.id, -1, true), 'W', 'learning');
      const paused = propose(plan, 1, 'W', 'hold', 'PRIVATE_PAUSE', '');
      const review = finishSummary(lang, 'W', s, paused);
      expect(review.reason).toContain('PRIVATE_PAUSE');
      expect(review.held).toHaveLength(1);
      const closed = propose(paused, 1, 'W', 'close', 'PRIVATE_CLOSE', '');
      expect(finishSummary(lang, 'W', s, closed).reason).toContain('PRIVATE_CLOSE');
      expect(JSON.stringify(finishSummary(lang, 'O', s, closed))).not.toContain('PRIVATE_CLOSE');
    });
    it(lang + ' · scopes timeline observations to the current plan and case', () => {
      const s = demoCase(lang, 'approved');
      const timeline = demoTimeline(s.template, s.id, s.snapshots.length, 3);
      const scoped = finishSummary(lang, 'W', s, timeline);
      expect(scoped.done.join(' ')).toMatch(/観測状況|observation status/);
      const noTimeline = finishSummary(lang, 'W', s);
      expect(finishSummary(lang,'W',s,{...timeline,planRevision:99})).toEqual(noTimeline);
      expect(finishSummary(lang,'W',s,{...timeline,caseId:'another'})).toEqual(noTimeline);
      expect(finishSummary(lang,'O',s,{...timeline,privateOnly:true})).toEqual(finishSummary(lang,'O',s));
    });
  }
});
