import { describe, expect, it } from 'vitest';
import { introduction, caseLabel, workerOrder, matchesCase, moveScene } from '../../src/enterprise/intro';
import { templates } from '../../src/enterprise/scenarios';

describe('Enterprise introduction · orientation is not a case session', () => {
  it('uses the same three templates in both languages and introduces operations before choices', () => {
    expect(workerOrder.slice(0, 3)).toEqual(['UC-007', 'UC-035', 'UC-013']);
    expect([...workerOrder].sort()).toEqual([...templates].sort());
    for (const lang of ['ja', 'en'] as const) {
      const scenes = introduction(lang);
      expect(scenes).toHaveLength(11);
      expect([...new Set(scenes.map((v) => v.subject))]).toEqual(['overview', 'A', 'B', 'C', 'manager', 'hr', 'start']);
      for (const frame of scenes) {
        for (const label of [frame.title, frame.text, frame.actor, frame.prompt, frame.answer]) {
          expect(label.trim()).toMatch(/[a-zA-Zぁ-ん一-龠ァ-ヶ]/);
          expect(label).not.toMatch(/PAIR-|UC-\d|undefined|null/);
        }
      }
    }
  });
  it('never wraps a manual step into an action or another case', () => {
    expect(moveScene(0, -1, 11)).toBe(0);
    expect(moveScene(10, 1, 11)).toBe(10);
    expect(moveScene(1, 1, 11)).toBe(2);
  });
  it('keeps visual numbers stable after filtering and supports old references for the worker', () => {
    for (const lang of ['ja', 'en'] as const) {
      for (const id of workerOrder) {
        const label = caseLabel(id, lang);
        expect(label).not.toMatch(/PAIR-|UC-|^\d+$/);
        expect(workerOrder.filter((key) => matchesCase(key, label, lang))).toEqual([id]);
      }
      expect(workerOrder.filter((key) => matchesCase(key, 'PAIR-002', lang))).toEqual(['UC-013']);
      expect(workerOrder.filter((key) => matchesCase(key, 'UC-035', lang))).toEqual(['UC-035']);
    }
  });
});
