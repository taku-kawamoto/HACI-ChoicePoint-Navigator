import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { calculateAxis, formatProxy, hashSourceText } from '../../src/domain/axis';
import { referenceFrame } from '../../src/domain/referenceFrame';
import type { AxisItem, EvidenceRecord, ItemAssessment, ReferenceFrame, Review, StageScore } from '../../src/domain/types';

interface LegacyItem {
  itemId: string;
  weight: number;
  score: StageScore | null;
  review?: Review;
}

type NumericResult = {
  value: number | null;
  value_1dp?: number;
  coverage: number;
  numerator: number;
  observedWeight: number;
  totalWeight: number;
  includedItemIds: string[];
  missingItemIds: string[];
  renderable: boolean;
  distribution: number[] | null;
  medianStage: StageScore | null;
  medianBoundary: [StageScore, StageScore] | null;
};

type HistoricalCase = {
  case_id: string;
} & ({
  model: 'M1_M2';
  items: LegacyItem[];
  actual_version?: string;
  expected_version?: string;
  expected: NumericResult | { error: string; renderable: false };
} | {
  model: 'M4_GAS';
  scores: number[];
  weights: number[];
  rho: number;
  expected: { t_score: number };
});

const researchRoot = process.env.HACI_RESEARCH_ROOT;
const cases = researchRoot ? loadArchive(researchRoot) : [];

function loadArchive(root: string) {
  const input = JSON.parse(readFileSync(resolve(root, '07_demo_fixtures', 'hand_calc_cases.json'), 'utf8')) as HistoricalCase[];
  const caseIds = Array.from({ length: 12 }, (_, index) => `CASE-${String(index + 1).padStart(2, '0')}`);
  if (!Array.isArray(input) || input.length !== caseIds.length || input.some((entry, index) =>
    entry.case_id !== caseIds[index] || entry.model !== (index < 10 ? 'M1_M2' : 'M4_GAS'))) {
    throw new Error('The private research root does not contain the expected 12 hand calculation cases.');
  }
  return input;
}

function normalize(value: number | null, places = 6) {
  return value === null ? null : Number(value.toFixed(places));
}

function checkAxes(input: Extract<HistoricalCase, { model: 'M1_M2' }>) {
  // The archive tested isolated small item sets and its earlier positive-weight policy.
  // The app's fixed common frame and the current nonnegative rule are tested separately.
  const template: AxisItem = referenceFrame.axes.Y[0]!;
  const frame: ReferenceFrame = {
    ...referenceFrame,
    id: 'DEMO-ARCHIVE-REPLAY',
    version: input.expected_version ?? '0.3.0',
    weightPolicy: 'positive',
    axes: {
      ...referenceFrame.axes,
      Y: input.items.map(({ itemId, weight }) => ({ ...template, itemId, weight })),
    },
  };
  const sourceText = 'A synthetic review is attached to replay the original arithmetic.';
  const documentHash = hashSourceText(sourceText);
  const node = { stage: 'before', valueKind: 'observed', caseId: 'DEMO-ARCHIVE', asOf: frame.asOf } as const;
  const evidence: EvidenceRecord[] = [];
  const assessments: ItemAssessment[] = [];
  for (const [index, item] of input.items.entries()) {
    const source = { id: `DEMO-ARCHIVE-${index}`, sourceVersion: '1', annotationVersion: '1', documentHash };
    const review = item.review ?? 'confirmed';
    evidence.push({
      ...source, sourceId: source.id, sourceText, start: 0, end: [...sourceText].length, span: sourceText,
      kind: 'self-report', polarity: 'affirmative', tense: 'present', actor: 'self', review,
      reviewerRole: 'person', asOf: node.asOf, origin: 'synthetic-demo', dataClass: 'development-plan',
      caseId: node.caseId, provenanceIds: [],
    });
    assessments.push({
      itemId: item.itemId, axis: 'Y', score: item.score, valueKind: 'observed',
      referenceFrameVersion: input.actual_version ?? '0.3.0', rubricAnchorId: `${item.itemId}:${item.score}`,
      evidenceIds: [source.id], bindings: [source], review,
    });
  }

  const result = calculateAxis({ frame, axis: 'Y', node, assessments, evidence });
  if ('error' in input.expected) {
    const issue = result.issues.find(entry => entry.fatal);
    const error = issue?.code === 'frame_version_mismatch' ? 'VERSION_MISMATCH'
      : issue?.code === 'invalid_weight' ? `INVALID_WEIGHT:${issue.itemId}` : null;
    expect({ error, renderable: result.renderable }).toEqual(input.expected);
    return;
  }

  expect(result.issues.every(issue => !issue.fatal)).toBe(true);
  const actual: NumericResult = {
    value: normalize(result.value), coverage: normalize(result.coverage)!,
    numerator: result.numerator, observedWeight: result.observedWeight, totalWeight: result.totalWeight,
    includedItemIds: result.includedItemIds, missingItemIds: result.missingItemIds, renderable: result.renderable,
    distribution: result.distribution?.map(value => normalize(value)!) ?? null,
    medianStage: result.medianStage, medianBoundary: result.medianBoundary,
  };
  if (result.value !== null) actual.value_1dp = Number(formatProxy(result.value));
  expect(actual).toEqual(input.expected);
}

function checkGas(input: Extract<HistoricalCase, { model: 'M4_GAS' }>) {
  expect(input.scores.length).toBe(input.weights.length);
  const weights = input.weights.reduce((sum, weight) => sum + weight, 0);
  const squaredWeights = input.weights.reduce((sum, weight) => sum + weight ** 2, 0);
  const weightedScore = input.scores.reduce((sum, score, index) => sum + score * input.weights[index]!, 0);
  const denominator = (1 - input.rho) * squaredWeights + input.rho * weights ** 2;
  expect(denominator).toBeCloseTo(6.2, 12);
  expect({ t_score: normalize(50 + 10 * weightedScore / Math.sqrt(denominator), 4) }).toEqual(input.expected);
}

if (!researchRoot) {
  it.skip('private original hand calculation cases require HACI_RESEARCH_ROOT', () => {});
} else {
  it.each(cases)('research archive regression: $case_id', input => {
    if (input.model === 'M1_M2') checkAxes(input);
    else checkGas(input);
  });
}
