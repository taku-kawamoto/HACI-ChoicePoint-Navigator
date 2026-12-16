import { describe, expect, it } from 'vitest';
import { circleCases } from '../../src/circle/catalog';
import { gallery } from '../../src/demo/gallery';

describe('CM-10 Circle case and source correspondence', () => {
  it('binds each of the 36 stable IDs to its research record and localized operational choices', () => {
    const expectedIds = Array.from({ length: 36 }, (_, index) => `UC-${String(index + 1).padStart(3, '0')}`);
    expect(circleCases.map(item => item.id).sort()).toEqual(expectedIds);
    for (const entry of circleCases) {
      expect(entry.source).toBe(gallery.cases.find(record => record.caseId === entry.id));
      expect(entry.source.research.links.length).toBeGreaterThan(0);
      expect(entry.source.research.unanswered.ja).not.toBe('');
      expect(entry.source.research.unanswered.en).not.toBe('');
      for (const action of entry.whatOptions) expect(action.label.en.trim()).not.toBe('');
      for (const request of entry.requests) expect(request.subject.en.trim()).not.toBe('');
      for (const goal of entry.goalOptions) expect(goal.label.en.trim()).not.toBe('');
    }
  });

  it('keeps the UC-001 proposed 30-minute resource distinct from a committed work plan', () => {
    const sampleCase = circleCases.find(item => item.id === 'UC-001');
    expect(sampleCase?.source.resources.ja).toContain('勤務内30分');
    expect(sampleCase?.source.resources.en).toContain('30-minute slot during work');
    expect(sampleCase?.requests.find(request => request.id === 'UC-001-R1')?.question.ja).toContain('調整できますか');
  });
});
