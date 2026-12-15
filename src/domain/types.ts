export type Axis = 'X' | 'Y' | 'Z';
export type StageScore = 0 | 1 | 2 | 3 | 4;
export type Stage = 'before' | 'choice-point' | 'personal-after' | 'organizational-after' |
  'foothold' | 'negotiated-after' | 'observed-after' | 'beyond';
export type ValueKind = 'observed' | 'planned' | 'conditional';
export type Review = 'unreviewed' | 'confirmed' | 'disputed' | 'rejected';
export type ClaimKind = 'observed' | 'self-report' | 'person-goal' | 'org-proposal' |
  'requirement' | 'resource' | 'conditional-hypothesis';

export interface AxisItem {
  itemId: string;
  weight: number;
  label: string;
  labelJa: string;
  anchors: readonly string[];
  anchorsJa: readonly string[];
}

export interface ReferenceFrame {
  id: string;
  version: string;
  rubricVersion: string;
  formulaVersion: string;
  goalBasis: string;
  /** The historical research frame required positive weights. */
  weightPolicy?: 'nonnegative' | 'positive';
  asOf: string;
  axes: Readonly<Record<Axis, readonly AxisItem[]>>;
}

export interface NodeContext {
  stage: Stage;
  valueKind: ValueKind;
  caseId: string;
  asOf: string;
}

export interface ComparisonContext extends NodeContext {
  frame: ReferenceFrame;
  horizon: string;
}

export interface SourceBinding {
  id: string;
  sourceVersion: string;
  annotationVersion: string;
  documentHash: string;
}

export interface EvidenceRecord extends SourceBinding {
  sourceId: string;
  sourceText: string;
  /** Half-open offsets measured in Unicode code points, including supplementary characters. */
  start: number;
  end: number;
  span: string;
  kind: ClaimKind;
  polarity: 'affirmative' | 'negative' | 'conditional' | 'unknown';
  tense: 'past' | 'present' | 'future' | 'unknown';
  actor: 'self' | 'team' | 'organization' | 'other' | 'unknown';
  review: Review;
  reviewerRole: 'person' | 'evidence-reviewer' | 'authorized-org';
  asOf: string | null;
  origin: 'synthetic-demo';
  dataClass: 'development-plan' | 'business-confidential' | 'health-restricted';
  caseId: string;
  provenanceIds: readonly string[];
}

export interface ItemAssessment {
  itemId: string;
  axis: Axis;
  score: StageScore | null;
  valueKind: ValueKind;
  referenceFrameVersion: string;
  rubricAnchorId: string;
  evidenceIds: readonly string[];
  bindings: readonly SourceBinding[];
  review?: Review;
  rationale?: string;
}
