import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import { axes, stageValueKind } from './referenceFrame';
import type {
  Axis, AxisItem, ComparisonContext, EvidenceRecord, ItemAssessment, NodeContext,
  ReferenceFrame, StageScore,
} from './types';

type Distribution = [number, number, number, number, number];
type DistributionCell = [number | null, number | null, number | null, number | null, number | null];

type ErrorCode = 'invalid_frame' | 'invalid_weight' | 'invalid_node' | 'duplicate_item' | 'unknown_item' | 'wrong_axis' |
  'frame_version_mismatch' | 'invalid_score';
type MissingCode = 'missing_item' | 'unconfirmed_score' | 'value_kind_mismatch' | 'unreviewed_item' |
  'anchor_mismatch' | 'unusable_evidence';

export interface AxisIssue {
  code: ErrorCode | MissingCode;
  itemId?: string;
  fatal: boolean;
}

interface AxisEntry {
  itemId: string;
  label: string;
  labelJa: string;
  weight: number;
  score: StageScore | null;
  product: number | null;
  evidenceIds: readonly string[];
  rubricAnchorId: string | null;
  reason: MissingCode | null;
}

export interface AxisCalculation {
  axis: Axis;
  referenceFrameId: string;
  referenceFrameVersion: string;
  rubricVersion: string;
  formulaVersion: string;
  frameSignature: string;
  nodeSignature: string;
  value: number | null;
  coverage: number | null;
  numerator: number;
  observedWeight: number;
  totalWeight: number;
  includedItemIds: string[];
  missingItemIds: string[];
  renderable: boolean;
  distribution: Distribution | null;
  medianStage: StageScore | null;
  medianBoundary: [StageScore, StageScore] | null;
  items: AxisEntry[];
  issues: AxisIssue[];
}

interface AxisInput {
  frame: ReferenceFrame;
  axis: Axis;
  node: NodeContext;
  assessments: readonly ItemAssessment[];
  evidence: readonly EvidenceRecord[];
}

const scores = [0, 1, 2, 3, 4] as const;
const encoding = new TextEncoder();
export const hashSourceText = (text: string) => bytesToHex(sha256(encoding.encode(text)));

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function dateKey(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validNode(node: NodeContext): boolean {
  return nonempty(node.caseId) && dateKey(node.asOf) &&
    Object.hasOwn(stageValueKind, node.stage) && stageValueKind[node.stage] === node.valueKind;
}

function frameIssue(frame: ReferenceFrame): AxisIssue | null {
  const invalidFrame: AxisIssue = { code: 'invalid_frame', fatal: true };
  if (![frame.id, frame.version, frame.rubricVersion, frame.formulaVersion, frame.goalBasis].every(nonempty) ||
    !dateKey(frame.asOf) || !['nonnegative', 'positive'].includes(frame.weightPolicy ?? 'nonnegative')) return invalidFrame;
  const ids = new Set<string>();
  for (const axis of axes) {
    const items = frame.axes?.[axis];
    if (!Array.isArray(items) || !items.length) return invalidFrame;
    let total = 0;
    for (const item of items) {
      if (!item || !nonempty(item.itemId) || ids.has(item.itemId) ||
        !Array.isArray(item.anchors) || item.anchors.length !== 5 || !item.anchors.every(nonempty) ||
        !Array.isArray(item.anchorsJa) || item.anchorsJa.length !== 5 || !item.anchorsJa.every(nonempty)) return invalidFrame;
      if (!Number.isFinite(item.weight) || item.weight < 0 || (item.weight === 0 && frame.weightPolicy === 'positive')) {
        return { code: 'invalid_weight', itemId: item.itemId, fatal: true };
      }
      ids.add(item.itemId);
      total += item.weight;
    }
    if (total === 0 || !Number.isFinite(total * 4)) return invalidFrame;
  }
  return null;
}

function frameKey(frame: ReferenceFrame): string {
  const entries = axes.map(axis => frame.axes[axis].map(item =>
    [item.itemId, item.weight, item.anchors, item.anchorsJa] as const
  ).sort(([a], [b]) => a.localeCompare(b, 'en')));
  return JSON.stringify([frame.id, frame.version, frame.rubricVersion, frame.formulaVersion, frame.goalBasis,
    frame.asOf, frame.weightPolicy ?? 'nonnegative', entries]);
}

function verifiedSource(evidence: EvidenceRecord): boolean {
  if (!nonempty(evidence.sourceId) || !nonempty(evidence.sourceVersion) || !nonempty(evidence.annotationVersion) ||
    !nonempty(evidence.sourceText) || !nonempty(evidence.span) ||
    !Number.isInteger(evidence.start) || !Number.isInteger(evidence.end) ||
    evidence.start < 0 || evidence.end <= evidence.start) return false;
  const points = [...evidence.sourceText];
  return evidence.end <= points.length && points.slice(evidence.start, evidence.end).join('') === evidence.span &&
    evidence.documentHash === hashSourceText(evidence.sourceText);
}

function eligibleClaim(record: EvidenceRecord, node: NodeContext, axis: Axis, score: StageScore): boolean {
  if (record.caseId !== node.caseId || record.origin !== 'synthetic-demo' || record.dataClass !== 'development-plan' ||
    record.review !== 'confirmed' || !verifiedSource(record)) return false;

  const confirmedByPerson = record.actor === 'self' && record.reviewerRole === 'person';
  const confirmedByOrganization = record.actor === 'organization' && record.reviewerRole === 'authorized-org';
  // Above the consultation stage, access needs a concrete organization-authorized resource.
  if (axis === 'Z' && score >= 3 && (!confirmedByOrganization || record.kind !== 'resource')) return false;
  if (axis === 'Y' && !confirmedByPerson) return false;

  if (node.valueKind === 'observed') {
    if ((record.tense !== 'past' && record.tense !== 'present') || record.polarity !== 'affirmative' ||
      !dateKey(record.asOf) || record.asOf > node.asOf) return false;
    if (axis === 'Z' && record.kind === 'resource') return confirmedByOrganization;
    const observedKind = record.kind === 'observed' || record.kind === 'self-report';
    return observedKind && record.actor === 'self' &&
      (confirmedByPerson || (axis === 'X' && record.reviewerRole === 'evidence-reviewer'));
  }

  if (node.valueKind === 'conditional') {
    return record.kind === 'conditional-hypothesis' && record.polarity === 'conditional' &&
      (confirmedByPerson || confirmedByOrganization);
  }

  if (record.polarity !== 'affirmative' || record.tense === 'unknown') return false;
  if (axis === 'Z' && record.kind === 'resource') return confirmedByOrganization;
  if (axis === 'Y' || node.stage === 'personal-after') return confirmedByPerson && record.kind === 'person-goal';
  if (node.stage === 'organizational-after') {
    return confirmedByOrganization && (record.kind === 'org-proposal' || record.kind === 'requirement');
  }
  return (confirmedByPerson && record.kind === 'person-goal') ||
    (confirmedByOrganization && (record.kind === 'org-proposal' || record.kind === 'requirement'));
}

function itemReason(
  assessment: ItemAssessment | undefined,
  input: AxisInput,
  records: ReadonlyMap<string, EvidenceRecord | null>,
): MissingCode | null {
  if (!assessment) return 'missing_item';
  if (assessment.valueKind !== input.node.valueKind) return 'value_kind_mismatch';
  if (assessment.score === null) return 'unconfirmed_score';
  if (assessment.review !== 'confirmed') return 'unreviewed_item';
  if (assessment.rubricAnchorId !== `${assessment.itemId}:${assessment.score}`) return 'anchor_mismatch';
  if (!Array.isArray(assessment.evidenceIds) || !assessment.evidenceIds.length ||
    new Set(assessment.evidenceIds).size !== assessment.evidenceIds.length || !Array.isArray(assessment.bindings) ||
    assessment.bindings.length !== assessment.evidenceIds.length) return 'unusable_evidence';

  for (const id of assessment.evidenceIds) {
    const record = records.get(id);
    const binding = assessment.bindings.find(candidate => candidate.id === id);
    if (!record || !binding || record.sourceVersion !== binding.sourceVersion ||
      record.annotationVersion !== binding.annotationVersion || record.documentHash !== binding.documentHash ||
      !eligibleClaim(record, input.node, input.axis, assessment.score)) return 'unusable_evidence';
  }
  return null;
}

function row(item: AxisItem, reason: MissingCode | null, assessment?: ItemAssessment): AxisEntry {
  const score = reason === null ? (assessment?.score ?? null) : null;
  return {
    itemId: item.itemId, label: item.label, labelJa: item.labelJa, weight: item.weight,
    score, product: score === null ? null : item.weight * score, reason,
    evidenceIds: score === null ? [] : (assessment?.evidenceIds ?? []),
    rubricAnchorId: score === null ? null : (assessment?.rubricAnchorId ?? null),
  };
}

export function calculateAxis(input: AxisInput): AxisCalculation {
  const { frame, axis, node, assessments, evidence } = input;
  const error: AxisIssue | null = axes.includes(axis) ? frameIssue(frame) : { code: 'invalid_frame', fatal: true };
  const frameOkay = !error;
  const items = frameOkay ? frame.axes[axis] : [];
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  const issues: AxisIssue[] = [];
  if (error) issues.push(error);
  if (!validNode(node)) issues.push({ code: 'invalid_node', fatal: true });

  const knownItems = new Set(items.map(item => item.itemId));
  const received = new Map<string, ItemAssessment>();
  for (const entry of frameOkay ? assessments : []) {
    if (!knownItems.has(entry.itemId)) {
      issues.push({ code: 'unknown_item', fatal: true });
      continue;
    }
    const issue = (code: ErrorCode) => issues.push({ itemId: entry.itemId, code, fatal: true });
    if (received.has(entry.itemId)) issue('duplicate_item');
    if (entry.axis !== axis) issue('wrong_axis');
    if (entry.referenceFrameVersion !== frame.version) issue('frame_version_mismatch');
    if (entry.score !== null && !scores.includes(entry.score)) issue('invalid_score');
    received.set(entry.itemId, entry);
  }

  const empty: AxisCalculation = {
    axis, referenceFrameId: frame.id, referenceFrameVersion: frame.version, rubricVersion: frame.rubricVersion,
    formulaVersion: frame.formulaVersion, frameSignature: frameOkay ? frameKey(frame) : '',
    nodeSignature: JSON.stringify([node.caseId, node.stage, node.valueKind, node.asOf]),
    value: null, coverage: null, numerator: 0, observedWeight: 0, totalWeight, includedItemIds: [],
    missingItemIds: items.map(item => item.itemId), renderable: false, distribution: null,
    medianStage: null, medianBoundary: null, items: items.map(item => row(item, 'unconfirmed_score')), issues,
  };
  if (issues.some(issue => issue.fatal)) return empty;

  const records = new Map<string, EvidenceRecord | null>();
  for (const record of evidence) records.set(record.id, records.has(record.id) ? null : record);

  const entries = items.map(item => {
    const assessment = received.get(item.itemId);
    const reason = itemReason(assessment, input, records);
    if (reason) issues.push({ itemId: item.itemId, code: reason, fatal: false });
    return row(item, reason, assessment);
  });

  const included = entries.filter(entry => entry.score !== null);
  const missingItemIds = entries.filter(entry => entry.score === null).map(entry => entry.itemId);
  const observedWeight = included.reduce((sum, entry) => sum + entry.weight, 0);
  const numerator = included.reduce((sum, entry) => sum + (entry.product ?? 0), 0);
  const result = {
    ...empty, items: entries, includedItemIds: included.map(entry => entry.itemId), missingItemIds,
    coverage: observedWeight / totalWeight, observedWeight, numerator,
  };

  if (observedWeight === 0) return result;
  const weights: Distribution = [0, 0, 0, 0, 0];
  for (const { score, weight } of included) if (score !== null) weights[score] += weight;
  let lower: StageScore | null = null;
  let upper: StageScore | null = null;
  let cumulative = 0;
  for (const score of scores) {
    cumulative += weights[score];
    if (lower === null && cumulative * 2 >= observedWeight) lower = score;
    if (cumulative * 2 > observedWeight) {
      upper = score;
      break;
    }
  }
  return {
    ...result,
    value: numerator / observedWeight,
    renderable: observedWeight === totalWeight && missingItemIds.length === 0,
    distribution: weights.map(weight => weight / observedWeight) as Distribution,
    medianStage: lower,
    medianBoundary: lower !== null && upper !== null && lower !== upper ? [lower, upper] : null,
  };
}

export function checkComparable(a: ComparisonContext, b: ComparisonContext) {
  const reasons: string[] = [];
  const framesValid = !frameIssue(a.frame) && !frameIssue(b.frame);
  if (!framesValid || !validNode(a) || !validNode(b) || !nonempty(a.horizon) || !nonempty(b.horizon)) {
    reasons.push('invalid_context');
  }
  if (a.caseId !== b.caseId) reasons.push('case_mismatch');
  if (framesValid && frameKey(a.frame) !== frameKey(b.frame)) reasons.push('frame_mismatch');
  if (a.horizon !== b.horizon || a.asOf !== b.asOf) reasons.push('time_mismatch');
  if (a.valueKind !== b.valueKind) reasons.push('value_kind_mismatch');
  else if (a.valueKind === 'conditional') reasons.push('conditional_comparison');
  const comparable = reasons.length === 0;
  return {
    comparable,
    allowDelta: comparable,
    allowSideBySide: !reasons.includes('invalid_context') && !reasons.includes('case_mismatch'),
    reasons,
  };
}

type FallbackReason = 'webgl_unavailable' | 'incomplete_axes' | 'incompatible_axes' | 'conditions_unmet';
type Coordinate = [number, number, number];

export function buildCoordinateView(
  results: Readonly<Record<Axis, AxisCalculation>>,
  { webgl, conditionsMet }: { webgl: boolean; conditionsMet: boolean },
) {
  const rows = axes.map(axis => results[axis]);
  const reasons: FallbackReason[] = [];
  if (!webgl) reasons.push('webgl_unavailable');
  if (!conditionsMet) reasons.push('conditions_unmet');
  if (rows.some(row => !row.renderable || row.coverage !== 1 || row.value === null)) reasons.push('incomplete_axes');
  if (rows.some((row, index) => row.axis !== axes[index] || row.frameSignature !== results.X.frameSignature ||
    row.referenceFrameVersion !== results.X.referenceFrameVersion || row.nodeSignature !== results.X.nodeSignature)) {
    reasons.push('incompatible_axes');
  }
  const coordinate = reasons.length === 0 ? rows.map(row => row.value) as Coordinate : null;
  return {
    coordinate,
    renderable: coordinate !== null,
    reasons,
    rows,
    distribution: rows.map(row => ({
      axis: row.axis,
      values: (row.distribution ?? [null, null, null, null, null]) as DistributionCell,
    })),
  };
}

export function formatProxy(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return '—';
  return (Math.floor(value * 10 + 0.5) / 10).toFixed(1);
}
