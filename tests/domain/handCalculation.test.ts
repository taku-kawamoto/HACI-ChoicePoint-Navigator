import { expect, it } from 'vitest';
import { calculateAxis, formatProxy, hashSourceText } from '../../src/domain/axis';
import { referenceFrame } from '../../src/domain/referenceFrame';
import type { EvidenceRecord, ItemAssessment, StageScore } from '../../src/domain/types';

// Independent supplemental examples. These do not replace unavailable archive cases.
function calculated(scores: readonly (StageScore | null)[], weights: readonly number[]) {
  const frame = {
    ...referenceFrame,
    id: 'DEMO-ISOLATED-M1-M2',
    axes: { ...referenceFrame.axes, Y: referenceFrame.axes.Y.map((item, index) => ({
      ...item, weight: weights[index]!,
    })) },
  };
  const evidence: EvidenceRecord[] = [];
  const assessments: ItemAssessment[] = scores.map((score, index) => {
    const item = frame.axes.Y[index]!;
    const text = '本人が働き方の条件を確認した。';
    const id = `DEMO-MANUAL-${index}`;
    const source = { id, sourceVersion: '1', annotationVersion: '1', documentHash: hashSourceText(text) };
    evidence.push({
      ...source, sourceId: id, sourceText: text, start: 0, end: 2, span: '本人',
      kind: 'self-report', polarity: 'affirmative', tense: 'present', actor: 'self',
      review: 'confirmed', reviewerRole: 'person', asOf: '2026-12-15', origin: 'synthetic-demo',
      dataClass: 'development-plan', caseId: 'DEMO-MANUAL', provenanceIds: [],
    });
    return {
      itemId: item.itemId, axis: 'Y', score, valueKind: 'observed', referenceFrameVersion: frame.version,
      rubricAnchorId: `${item.itemId}:${score}`, evidenceIds: [id], bindings: [source],
      review: 'confirmed', rationale: 'Independent synthetic arithmetic case.',
    };
  });
  const node = { stage: 'before', valueKind: 'observed', caseId: 'DEMO-MANUAL', asOf: '2026-12-15' } as const;
  return calculateAxis({ frame, axis: 'Y', node, assessments, evidence });
}

const manualExamples = [
  { label: 'isolated weighted complete', scores: [1, 2, 3], weights: [1, 2, 1], expected: {
    coverage: 1, value: 2, distribution: [0, 0.25, 0.5, 0.25, 0], medianStage: 2, medianBoundary: null } },
  { label: 'isolated weighted partial', scores: [1, 2, null], weights: [1, 2, 1], expected: {
    coverage: 0.75, value: 5 / 3, distribution: [0, 1 / 3, 2 / 3, 0, 0], medianStage: 2, renderable: false } },
  { label: 'all missing', scores: [null, null, null], weights: [1, 1, 1], expected: {
    coverage: 0, value: null, distribution: null, medianStage: null, renderable: false } },
  { label: 'confirmed zero', scores: [0, 0, 0], weights: [1, 1, 1], expected: {
    coverage: 1, value: 0, distribution: [1, 0, 0, 0, 0], medianStage: 0, renderable: true } },
  { label: 'exact weighted boundary', scores: [1, 2, 4], weights: [2, 1, 1], expected: {
    coverage: 1, value: 2, distribution: [0, 0.5, 0.25, 0, 0.25], medianStage: 1, medianBoundary: [1, 2] } },
  { label: 'two populated extremes', scores: [0, 4, null], weights: [1, 1, 1], expected: {
    coverage: 2 / 3, value: 2, distribution: [0.5, 0, 0, 0, 0.5], medianStage: 0, medianBoundary: [0, 4] } },
  { label: 'upper extreme', scores: [4, 4, 4], weights: [1, 1, 1], expected: {
    coverage: 1, value: 4, distribution: [0, 0, 0, 0, 1], medianStage: 4, renderable: true } },
  { label: 'excluded zero weight', scores: [1, 4, 3], weights: [1, 0, 1], expected: {
    coverage: 1, value: 2, distribution: [0, 0.5, 0, 0.5, 0], medianStage: 1, medianBoundary: [1, 3] } },
  { label: 'isolated smallest positive weight', scores: [null, 3, null], weights: [0, Number.MIN_VALUE, 0], expected: {
    coverage: 1, value: 3, medianStage: 3, medianBoundary: null, renderable: false } },
  { label: 'missing zero-weight item is still unconfirmed', scores: [1, null, 3], weights: [1, 0, 1], expected: {
    coverage: 1, value: 2, medianStage: 1, renderable: false } },
] satisfies { label: string; scores: (StageScore | null)[]; weights: number[]; expected: Record<string, unknown> }[];

it.each(manualExamples)('independent hand check: $label', ({ scores, weights, expected }) => {
  expect(calculated(scores, weights)).toMatchObject(expected);
});

it('invalid weights stop arithmetic and all-zero weights have no denominator', () => {
  for (const weights of [[0, 0, 0], [-1, 1, 1], [NaN, 1, 1], [Infinity, 1, 1]]) {
    expect(calculated([1, 2, 3], weights)).toMatchObject({
      coverage: null, value: null, renderable: false, issues: [expect.objectContaining({ fatal: true })],
    });
  }
});

it('proxy rounds half-up for display only', () => {
  expect(formatProxy(1.25)).toBe('1.3');
  expect(formatProxy(5 / 3)).toBe('1.7');
  expect(formatProxy(null)).toBe('—');
});

it('checks the two published audit GAS expectations independently of XYZ', () => {
  const gasScore = (weightedScore: number) => 50 + 10 * weightedScore / Math.sqrt(6.2);
  expect(gasScore(1)).toBeCloseTo(54.0161, 4);
  expect(gasScore(-3)).toBeCloseTo(37.9517, 4);
});
