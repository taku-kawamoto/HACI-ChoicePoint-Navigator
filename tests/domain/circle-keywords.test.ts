import { describe, expect, it } from 'vitest';
import { circleCases, whyGroups } from '../../src/circle/catalog';
import { keywords, purposeKeyword } from '../../src/circle/keywords';

describe('EC-A02 · numbered Circle keywords', () => {
  it.each(['ja', 'en'] as const)('maps every fixed source ID to a complete %s label', lang => {
    expect(circleCases).toHaveLength(36);
    for (const item of circleCases) {
      const { what, how, method, goals, actions, requests } = keywords(item, lang);
      expect(Object.keys(goals)).toEqual(item.goalOptions.map(option => option.id));
      expect(Object.keys(actions)).toEqual(item.whatOptions.map(option => option.id));
      expect(Object.keys(requests)).toEqual(item.requests.map(request => request.id));
      const labels = [what, how, method, ...Object.values(goals), ...Object.values(actions), ...Object.values(requests)];
      for (const label of labels) {
        expect(label.trim()).toMatch(lang === 'ja' ? /[ぁ-んァ-ヶ一-龠]/ : /[a-z]/i);
        expect(label).not.toMatch(/…|\.\.\./);
      }
      for (const choices of [goals, actions, requests]) {
        expect(new Set(Object.values(choices)).size).toBe(Object.keys(choices).length);
      }
    }
    for (const group of whyGroups) expect(purposeKeyword(group.id, lang)).toBeTruthy();
    expect(purposeKeyword('unselected', lang)).toBeUndefined();
  });

  it('uses IDs rather than array positions and keeps a request distinct from any answer', () => {
    const item = circleCases.find(entry => entry.id === 'UC-013')!;
    const labels = keywords({ ...item, requests: [...item.requests].reverse() }, 'ja');
    expect(labels.requests['UC-013-R1']).toBe('学習枠・業務削減・代替担当');
    expect(labels.requests['UC-013-R2']).toBe('教材と質問先');
    expect(labels.goals['UC-013-G2']).toContain('だけ');
  });

  it('retains privacy, refusal and conditional choices in the overview', () => {
    const byCase = (id: string) => circleCases.find(item => item.id === id)!;
    expect(keywords(byCase('UC-003'), 'ja').goals['UC-003-G2']).toContain('記録も共有もしない');
    expect(keywords(byCase('UC-008'), 'en').requests['UC-008-R2']).toMatch(/decision maker.*deadline/i);
    expect(keywords(byCase('UC-034'), 'ja').goals['UC-034-G1']).toContain('学習は未定');
    expect(keywords(byCase('UC-036'), 'en').goals['UC-036-G3']).toMatch(/only if/i);
  });
});
