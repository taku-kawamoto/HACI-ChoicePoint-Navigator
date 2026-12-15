import { describe, expect, it } from 'vitest';
import { buildCoordinateView, calculateAxis, checkComparable, hashSourceText } from '../../src/domain/axis';
import { axes, referenceFrame } from '../../src/domain/referenceFrame';
import type { Axis, EvidenceRecord, ItemAssessment, StageScore } from '../../src/domain/types';

const node = { stage: 'before', valueKind: 'observed', caseId: 'DEMO-SHARED', asOf: '2026-12-15' } as const;

function profile(axis: Axis, scores: readonly (StageScore | null)[]) {
  const evidence: EvidenceRecord[] = [];
  const assessments: ItemAssessment[] = scores.map((score, index) => {
    const { itemId } = referenceFrame.axes[axis][index]!;
    const text = `研修の📘記録。項目${index}の段階を確認した。`;
    const id = `DEMO-${axis}-${index}`;
    const source = {
      id, sourceVersion: '1', annotationVersion: '1', documentHash: hashSourceText(text),
    };
    evidence.push({
      ...source, sourceId: `${id}-src`, sourceText: text, start: 3, end: 4, span: '📘',
      kind: axis === 'Z' ? 'resource' : 'self-report', polarity: 'affirmative',
      tense: 'present', actor: axis === 'Z' ? 'organization' : 'self',
      review: 'confirmed', reviewerRole: axis === 'Z' ? 'authorized-org' : 'person',
      asOf: node.asOf, origin: 'synthetic-demo', dataClass: 'development-plan', caseId: node.caseId,
      provenanceIds: [],
    });
    return {
      itemId, axis, score, valueKind: 'observed', referenceFrameVersion: referenceFrame.version,
      rubricAnchorId: score === null ? `${itemId}:unconfirmed` : `${itemId}:${score}`,
      evidenceIds: [id], bindings: [source], review: 'confirmed', rationale: 'Fictional confirmation.',
    };
  });
  return { frame: referenceFrame, axis, node, assessments, evidence };
}

describe('HACI axis acceptance', () => {
  it('T01 uses the fixed denominator and keeps all three omitted IDs visible', () => {
    const result = calculateAxis(profile('X', [2]));
    expect(result).toMatchObject({ coverage: 0.25, renderable: false, value: 2, totalWeight: 4 });
    expect(result.missingItemIds).toEqual(referenceFrame.axes.X.slice(1).map(item => item.itemId));
  });

  it('T02 withholds unreviewed or stale assessments even if the item is populated', () => {
    const initial = profile('X', [1, 2, 3, 4]);
    const input = {
      ...initial,
      assessments: initial.assessments.map((item, i) => i === 0 ? { ...item, review: undefined } : item),
      evidence: initial.evidence.map((item, i) => i === 1 ? { ...item, sourceVersion: '2' } : item),
    };
    expect(calculateAxis(input).items.map(item => item.score)).toEqual([null, null, 3, 4]);
    const withoutBinding = { ...initial, assessments: [{ ...initial.assessments[0]!, bindings: [] }] };
    expect(calculateAxis(withoutBinding).coverage).toBe(0);
  });

  it('T03 rejects a future planned value as Before or Observed After', () => {
    const initial = profile('X', [3]);
    const item = { ...initial.assessments[0]!, valueKind: 'planned' } as const;
    const evidence = { ...initial.evidence[0]!, kind: 'person-goal', tense: 'future' } as const;
    for (const stage of ['before', 'observed-after'] as const) {
      const result = calculateAxis({ ...initial, node: { ...node, stage }, evidence: [evidence], assessments: [item] });
      expect(result).toMatchObject({ renderable: false, value: null });
      expect(result.items[0]!.score).toBeNull();
    }
    const plan = calculateAxis({
      ...initial, node: { ...node, stage: 'personal-after', valueKind: 'planned' }, evidence: [evidence], assessments: [item],
    });
    expect(plan.items[0]!.score).toBe(3);
  });

  it('T04 rejects duplicate, surplus, cross-axis and wrong-version inputs with structured codes', () => {
    const initial = profile('X', [2]);
    const [valid] = initial.assessments;
    const cases: [ItemAssessment[], string][] = [
      [[valid!, valid!], 'duplicate_item'],
      [[{ ...valid!, itemId: 'X-UNLISTED' }], 'unknown_item'],
      [[{ ...valid!, axis: 'Z' }], 'wrong_axis'],
      [[{ ...valid!, referenceFrameVersion: '99' }], 'frame_version_mismatch'],
    ];
    for (const [assessments, code] of cases) {
      const result = calculateAxis({ ...initial, assessments });
      expect(result).toMatchObject({ renderable: false, value: null });
      expect(result.issues).toContainEqual(expect.objectContaining({ code, fatal: true }));
    }
  });

  it('T05 rejects booleans, nonintegers, non-finite values, out-of-range numbers and strings', () => {
    const initial = profile('X', [4]);
    for (const score of [true, false, 3.8, NaN, Infinity, -Infinity, -1, 5, '0', undefined]) {
      const result = calculateAxis({
        ...initial, assessments: [{ ...initial.assessments[0]!, score: score as StageScore }],
      });
      expect(result.issues).toContainEqual(expect.objectContaining({ code: 'invalid_score', fatal: true }));
      expect(result.renderable).toBe(false);
    }
  });

  it('T06 admits a confirmed zero without making missing scores zero', () => {
    const result = calculateAxis(profile('X', [0, null, 0, null]));
    expect(result).toMatchObject({ value: 0, medianStage: 0, coverage: 0.5, distribution: [1, 0, 0, 0, 0] });
    expect(result.items.map(item => item.score)).toEqual([0, null, 0, null]);
  });

  it('T07 reproduces an average ordering reversal under two monotone codings', () => {
    const a = calculateAxis(profile('Y', [2, 2, 2]));
    const b = calculateAxis(profile('Y', [0, 3, 3]));
    expect(a.value).toBe(b.value);
    const distribute = (result: typeof a, coding: number[]) =>
      result.distribution!.reduce((average, share, index) => average + share * coding[index]!, 0);
    const highLevelPremium = [0, 1, 2, 4, 5];
    const lowLevelPenalty = [0, 7, 8, 9, 10];
    expect(distribute(a, highLevelPremium)).toBeLessThan(distribute(b, highLevelPremium));
    expect(distribute(a, lowLevelPenalty)).toBeGreaterThan(distribute(b, lowLevelPenalty));
    expect(a.medianStage).toBe(2);
    expect(b.medianStage).toBe(3);
    expect(highLevelPremium[a.medianStage!]!).toBeLessThan(highLevelPremium[b.medianStage!]!);
    expect(lowLevelPenalty[a.medianStage!]!).toBeLessThan(lowLevelPenalty[b.medianStage!]!);
  });

  it('T08 allows juxtaposition of compatible plans and observations, and rejects mismatched reference frames', () => {
    const baseline = { ...node, frame: referenceFrame, horizon: 'now' };
    const equivalent = { ...baseline };
    expect(checkComparable(baseline, equivalent)).toMatchObject({ comparable: true, allowDelta: true });
    const future = { ...baseline, stage: 'personal-after', valueKind: 'planned' } as const;
    expect(checkComparable(baseline, future)).toMatchObject({
      comparable: false, allowDelta: false, allowSideBySide: true, reasons: ['value_kind_mismatch'],
    });
    const mismatchFrames = [
      { ...referenceFrame, id: 'DEMO-other' },
      { ...referenceFrame, version: '99' },
      { ...referenceFrame, rubricVersion: 'other' },
      { ...referenceFrame, formulaVersion: 'other' },
      { ...referenceFrame, goalBasis: 'other' },
      { ...referenceFrame, asOf: '2025-12-15' },
      { ...referenceFrame, axes: { ...referenceFrame.axes, X: referenceFrame.axes.X.slice(1) } },
      { ...referenceFrame, axes: { ...referenceFrame.axes, X: referenceFrame.axes.X.map(item => ({ ...item, weight: 3 })) } },
    ];
    for (const frame of mismatchFrames) {
      expect(checkComparable(baseline, { ...equivalent, frame }).allowDelta).toBe(false);
    }
    expect(checkComparable(baseline, { ...equivalent, caseId: 'DEMO-OTHER' }).allowSideBySide).toBe(false);
    expect(checkComparable(baseline, { ...equivalent, horizon: '3m' }).allowDelta).toBe(false);
  });

  it('T18 omits unconfirmed conditions, missing axes, incompatible frames and unsupported WebGL while retaining a 3×5 table', () => {
    const full = {
      X: calculateAxis(profile('X', [1, 1, 2, 2])),
      Y: calculateAxis(profile('Y', [2, 2, 3])),
      Z: calculateAxis(profile('Z', [1, 1, 3])),
    };
    expect(buildCoordinateView(full, { webgl: true, conditionsMet: true }).coordinate).toEqual([1.5, 7 / 3, 5 / 3]);
    for (const [results, options, reason] of [
      [full, { webgl: false, conditionsMet: true }, 'webgl_unavailable'],
      [{ ...full, Z: calculateAxis(profile('Z', [1])) }, { webgl: true, conditionsMet: true }, 'incomplete_axes'],
      [{ ...full, Z: { ...full.Z, referenceFrameVersion: '99' } }, { webgl: true, conditionsMet: true }, 'incompatible_axes'],
      [full, { webgl: true, conditionsMet: false }, 'conditions_unmet'],
    ] as const) {
      const result = buildCoordinateView(results, options);
      expect(result.coordinate).toBeNull();
      expect(result.reasons).toContain(reason);
      expect(result.rows.map(item => item.axis)).toEqual(axes);
      expect(result.distribution.every(row => row.values.length === 5)).toBe(true);
    }
  });

  it('shows conditional scenarios side by side without calculating a numerical difference', () => {
    const conditional = { ...node, stage: 'beyond', valueKind: 'conditional', frame: referenceFrame, horizon: 'beyond' } as const;
    expect(checkComparable(conditional, conditional)).toMatchObject({
      comparable: false, allowDelta: false, allowSideBySide: true, reasons: ['conditional_comparison'],
    });
  });

  it('checks full hashes, half-open codepoint ranges, and suitable confirmation subjects', () => {
    expect(hashSourceText('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const x = profile('X', [3]);
    const original = x.evidence[0]!;
    expect(original.documentHash).toHaveLength(64);
    expect(calculateAxis(x).items[0]!.score).toBe(3);
    for (const evidence of [
      { ...original, sourceText: `${original.sourceText}。` },
      { ...original, span: '記' },
      { ...original, actor: 'team' as const },
      { ...original, origin: 'genuine-data' as EvidenceRecord['origin'] },
      { ...original, dataClass: 'health-restricted' as const },
      { ...original, polarity: 'negative' as const },
      { ...original, review: 'unreviewed' as const },
    ]) {
      expect(calculateAxis({ ...x, evidence: [evidence] }).items[0]!.score).toBeNull();
    }
    for (const axis of ['Y', 'Z'] as const) {
      const input = profile(axis, [3]);
      const mismatched = { ...input.evidence[0]!, reviewerRole: axis === 'Y' ? 'authorized-org' : 'person' } as const;
      expect(calculateAxis({ ...input, evidence: [mismatched] }).items[0]!.score).toBeNull();
    }
  });
});
