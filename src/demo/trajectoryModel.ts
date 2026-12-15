import { buildCoordinateView, calculateAxis, hashSourceText } from '../domain/axis';
import { axes, referenceFrame, stageValueKind } from '../domain/referenceFrame';
import type { Axis, ComparisonContext, EvidenceRecord, ItemAssessment, Stage, StageScore } from '../domain/types';
import type { Localized, ScenarioRole } from '../services/questions';
import { caseId, scenarios } from './scenarios';

export const horizons = ['now', '3m', '6m', '12m', 'beyond'] as const;
export type Horizon = typeof horizons[number];
type Profile = Readonly<Record<Axis, readonly (StageScore | null)[]>>;
const emptyProfile: Profile = { X: [], Y: [], Z: [] };

export const stageLabels: Record<Stage, Localized> = {
  before: { ja: 'Before（現在）', en: 'Before' },
  'choice-point': { ja: 'Choice Point（選択点）', en: 'Choice Point' },
  'personal-after': { ja: 'Personal After（本人の希望）', en: 'Personal After' },
  'organizational-after': { ja: 'Organizational After（部署提案）', en: 'Organizational After' },
  foothold: { ja: 'Foothold（足場候補）', en: 'Foothold' },
  'negotiated-after': { ja: 'Negotiated After（合意した計画）', en: 'Negotiated After' },
  'observed-after': { ja: 'Observed After（架空の実施記録）', en: 'Observed After' },
  beyond: { ja: 'Beyond（条件付きの可能性）', en: 'Beyond' },
};

const baseline: Profile = { X: [2, 3, 1, 2], Y: [3, 2, 3], Z: [1, 2, 1] };
type RolesProfiles = Readonly<Record<ScenarioRole, {
  personal: Profile; organizational: Profile; negotiated: Profile; observed: Profile;
}>>;

const pathways: RolesProfiles = {
  nurse: {
    personal: { X: [3, 3, 2, 3], Y: [4, 3, 4], Z: [3, 3, 2] },
    organizational: { X: [3, 4, 3, 4], Y: [3, 2, 3], Z: [3, 3, 3] },
    negotiated: { X: [3, 3, 2, 3], Y: [4, 3, 3], Z: [3, 3, 2] },
    observed: { X: [3, 3, 2, 2], Y: [3, 3, 3], Z: [3, 2, 2] },
  },
  hrbp: {
    personal: { X: [2, 3, 3, 4], Y: [3, 4, 4], Z: [2, 3, 2] },
    organizational: { X: [3, 3, 3, 4], Y: [2, 3, 3], Z: [2, 3, 4] },
    negotiated: { X: [2, 3, 3, 3], Y: [3, 3, 4], Z: [2, 3, 2] },
    observed: { X: [2, 3, null, 3], Y: [3, 3, 3], Z: [2, 2, 2] },
  },
  development: {
    personal: { X: [3, 2, 3, 4], Y: [4, 3, 3], Z: [3, 2, 2] },
    organizational: { X: [2, 3, 4, 4], Y: [2, 3, 2], Z: [2, 3, 4] },
    negotiated: { X: [3, 3, 3, 4], Y: [3, 3, 3], Z: [3, 2, 2] },
    observed: { X: [2, 3, 2, 3], Y: [3, 2, 3], Z: [2, 2, 2] },
  },
};

function materializeEvidence(context: ComparisonContext, role: ScenarioRole, profile: Profile) {
  const evidence: EvidenceRecord[] = [];
  const assessments: ItemAssessment[] = [];
  for (const axis of axes) {
    for (const [index, score] of profile[axis].entries()) {
      if (score === null) continue;
      const item = referenceFrame.axes[axis][index];
      const isConfirmedResource = axis === 'Z' && score >= 3;
      const isOrganizationProposal = context.stage === 'organizational-after' && (axis === 'X' || axis === 'Z');
      const confirmedByOrganization = isConfirmedResource || isOrganizationProposal;
      const kind = context.valueKind === 'conditional' ? 'conditional-hypothesis' :
        isConfirmedResource ? 'resource' : context.valueKind === 'observed' ? 'self-report'
        : isOrganizationProposal ? 'org-proposal' : 'person-goal';
      const stage = item.anchorsJa[score];
      const detail = context.stage === 'before' ? '初回の架空振り返り' : scenarios[role].title.ja;
      const wording = kind === 'conditional-hypothesis' ? `必要な条件が維持される場合に試す段階：${stage}。` : kind === 'resource'
        ? `部署責任者が対象枠・責任者を確認。記録した段階：${stage}。`
        : context.valueKind === 'observed' ? `本人の記録で確認した段階：${stage}。`
        : isOrganizationProposal ? `部署がマイルストーン案に指定した段階：${stage}。`
        : `本人がマイルストーン案で希望した段階：${stage}。`;
      const text = `${detail}。項目「${item.labelJa}」。${wording}`;
      const id = `${role}-${context.stage}-${item.itemId}`;
      const binding = { id, sourceVersion: '1', annotationVersion: '1', documentHash: hashSourceText(text) };
      evidence.push({
        ...binding, sourceId: id, start: [...text].length - [...wording].length, end: [...text].length,
        sourceText: text, span: wording, kind, polarity: context.valueKind === 'conditional' ? 'conditional' : 'affirmative', tense: context.valueKind === 'observed' ? 'past' : 'future',
        actor: confirmedByOrganization ? 'organization' : 'self', reviewerRole: confirmedByOrganization ? 'authorized-org' : 'person',
        review: 'confirmed', origin: 'synthetic-demo', dataClass: 'development-plan', asOf: context.asOf, caseId, provenanceIds: [],
      });
      assessments.push({
        itemId: item.itemId, axis, score, valueKind: context.valueKind, referenceFrameVersion: referenceFrame.version,
        rubricAnchorId: `${item.itemId}:${score}`, evidenceIds: [id], bindings: [binding], review: 'confirmed',
      });
    }
  }
  return { evidence, assessments };
}

const phaseDates: Record<Horizon, string> = { now: '2026-12-15', '3m': '2027-03-15', '6m': '2027-06-15',
  '12m': '2027-12-15', beyond: '2027-12-15' };

function node(role: ScenarioRole, stage: Stage, horizon: Horizon, profile: Profile, condition: boolean, webgl: boolean) {
  const context: ComparisonContext = { stage, caseId, valueKind: stageValueKind[stage], asOf: phaseDates[horizon],
    frame: referenceFrame, horizon };
  const { evidence, assessments } = materializeEvidence(context, role, profile);
  const evaluate = (axis: Axis) => calculateAxis({
    frame: referenceFrame, axis, node: context, evidence, assessments: assessments.filter(item => item.axis === axis),
  });
  const view = buildCoordinateView({ X: evaluate('X'), Y: evaluate('Y'), Z: evaluate('Z') }, { webgl, conditionsMet: condition });
  return { id: stage === 'before' ? 'before' : `${role}-${stage}`, role, horizon, context, view, evidence };
}

export type DemoNode = ReturnType<typeof node>;

export function scenarioTrajectory(role: ScenarioRole, { approved, ready, webgl, personalCurrent = true, organizationCurrent = true }: {
  approved: boolean; ready: boolean; webgl: boolean; personalCurrent?: boolean; organizationCurrent?: boolean;
}): DemoNode[] {
  const { personal, organizational, negotiated, observed } = pathways[role];
  const current = personalCurrent && organizationCurrent;
  const foothold: Profile = { X: [2, 3, 2, 3], Y: [3, 3, 2], Z: [2, 2, 2] };
  return [
    node('nurse', 'before', 'now', baseline, true, webgl),
    node(role, 'choice-point', 'now', emptyProfile, false, webgl),
    node(role, 'personal-after', '3m', personalCurrent ? personal : emptyProfile, true, webgl),
    node(role, 'organizational-after', '3m', organizationCurrent ? organizational : emptyProfile, true, webgl),
    node(role, 'foothold', '3m', ready && current ? foothold : emptyProfile, ready, webgl),
    node(role, 'negotiated-after', '6m', approved && current ? negotiated : emptyProfile, approved, webgl),
    node(role, 'observed-after', '12m', observed, true, webgl),
    node(role, 'beyond', 'beyond', emptyProfile, false, webgl),
  ];
}
