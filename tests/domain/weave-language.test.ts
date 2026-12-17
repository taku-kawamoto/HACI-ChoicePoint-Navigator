import { describe, expect, it } from 'vitest';
import { deliveries, describe as observation, periodLabel, statusLabel } from '../../src/enterprise/cycles';

describe('TPO-AT09/10 · dates and observation wording', () => {
  for (const lang of ['ja', 'en'] as const) {
    it('preserves the meaning of missing, observed zero, partial and above-target values in ' + lang, () => {
      const index = lang === 'ja' ? 0 : 1;
      const value = { target: 4, unit: 'count' as const };
      expect(observation(null, lang)).toBe('—');
      expect(observation({ ...value, state: 'unobserved', actual: null }, lang)).toBe(statusLabel.unobserved[index]);
      expect(observation({ ...value, state: 'reported', actual: 0 }, lang)).toContain('0/4');
      expect(observation({ ...value, state: 'partial', actual: 2 }, lang)).toContain(statusLabel.partial[index]);
      expect(observation({ ...value, state: 'reported', actual: 5 }, lang)).toContain('125%');
      const labels = [...Object.values(statusLabel), ...Object.values(deliveries)].map(pair => pair[index]);
      expect(new Set(labels).size).toBe(labels.length);
    });
  }
  it('uses exact elapsed days when a date falls between weekly checkpoints', () => {
    expect(periodLabel(14, 'ja')).toBe('2週目（D14）');
    expect(periodLabel(84, 'en')).toBe('Week 12 (D84)');
    expect(periodLabel(30, 'en')).toBe('Day 30 (D30)');
    expect(periodLabel(15, 'ja')).toBe('15日目（D15）');
  });
});
