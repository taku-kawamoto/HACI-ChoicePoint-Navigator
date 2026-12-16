import { approvalEvent, sharingGrant } from '../domain/revisionEvents';
import type { ApprovalEvent, FootholdInput } from '../domain/foothold';
import type { AccessRecord, Purpose, Recipient, ShareField, ShareGrant, ViewerRole } from '../domain/access';
import type { Language, Localized, ScenarioRole } from '../services/questions';
import { managerId, sampleProposal, scenarios, supportCatalog, workerId, type Conditions, type Support } from './scenarios';

export const recipientIds: Record<ViewerRole, string> = {
  worker: workerId, manager: managerId, hr: 'hr-demo', nurse: 'nurse-demo',
  internal_ai: 'internal-assistant', personal_ai: 'portable-assistant',
};
export const recipientLabels: Record<ViewerRole, Localized> = {
  worker: { ja: '本人', en: 'Worker' }, manager: { ja: '直属上司', en: 'Direct manager' },
  hr: { ja: 'HR', en: 'HR' }, nurse: { ja: '産業保健師', en: 'Occupational health nurse' },
  internal_ai: { ja: '社内AI', en: 'Internal AI' }, personal_ai: { ja: 'Personal AI', en: 'Personal AI' },
};

export type SupportEvent = {
  at: string; before: number; after: number; choices: readonly Support[]; reason: string | null;
};
export type PlanState = {
  proposal: FootholdInput; variant: Conditions; events: ApprovalEvent[];
  grants: ShareGrant[]; supports: Support[]; supportHistory: SupportEvent[]; departmentRequirement: string | null;
};

export function newPlan(role: ScenarioRole): PlanState {
  return { proposal: sampleProposal(role, 1, 'ready'), variant: 'ready', events: [], grants: [], supports: ['self'], supportHistory: [], departmentRequirement: null };
}

export function updatePlan(state: PlanState, change: Partial<FootholdInput>): PlanState {
  return { ...state, proposal: { ...state.proposal, ...change, version: state.proposal.version + 1 } };
}

export function setConditions(state: PlanState, role: ScenarioRole, variant: Conditions) {
  const { constraints, resources } = sampleProposal(role, state.proposal.version, variant);
  return { ...updatePlan(state, { constraints, resources }), variant };
}

export type OrganizationEdit = Pick<FootholdInput, 'organizationGoal' | 'deliverable' | 'deadline' | 'reviewAt'> & {
  requirement: string; hours: number; confirmsTime: boolean; outsideWorkHours: boolean;
};

export function editOrganization(state: PlanState, edit: OrganizationEdit): PlanState {
  const { requirement, hours, confirmsTime, outsideWorkHours, ...fields } = edit;
  return {
    ...updatePlan(state, { ...fields,
      resources: state.proposal.resources.map(resource => resource.id === 'time' && resource.kind !== 'commitment'
        ? { ...resource, quantity: hours, confirmedBy: confirmsTime ? managerId : undefined } : resource),
      constraints: state.proposal.constraints.map(constraint => constraint.id === 'within-work-hours'
        ? { ...constraint, status: outsideWorkHours ? 'conflict' : 'satisfied' } : constraint),
    }),
    departmentRequirement: requirement, variant: outsideWorkHours ? 'conflict' : confirmsTime ? 'ready' : 'missing',
  };
}

export function setSupport(state: PlanState, choices: Support[], at: string, reason: string | null): PlanState {
  if (choices.length === state.supports.length && choices.every(choice => state.supports.includes(choice))) return state;
  const next = updatePlan(state, {});
  return { ...next, supports: choices, supportHistory: [...state.supportHistory, {
    at, before: state.proposal.version, after: next.proposal.version, choices, reason: reason?.trim() || null,
  }] };
}

export function recordDecision(state: PlanState, role: 'worker' | 'organization', action: ApprovalEvent['action']): PlanState {
  const actorId = role === 'worker' ? workerId : managerId;
  return { ...state, events: [...state.events, approvalEvent(state.proposal, role, actorId, action)] };
}

export function recordGrant(state: PlanState, recipient: Recipient, purpose: Purpose, fields: ShareField[], status: ShareGrant['status']) {
  const grant = sharingGrant(state.proposal, recipient, purpose, fields, status);
  return { ...state, grants: [...state.grants, grant] };
}

export function accessRecords(state: PlanState, role: ScenarioRole, language: Language): AccessRecord[] {
  const { proposal, supports } = state;
  const { caseId } = proposal;
  const scenario = scenarios[role];
  const records: AccessRecord[] = [
    ['goal', proposal.personalGoal === scenario.personal.ja ? scenario.personal[language] : proposal.personalGoal],
    ['milestone', scenario.milestone[language]],
    ['deliverable', proposal.deliverable === scenario.deliverable.ja ? scenario.deliverable[language] : proposal.deliverable],
    ['conditions', language === 'ja' ? '勤務時間内の活動' : 'Activities during scheduled work time'],
    ['reviewDate', proposal.reviewAt],
    ['followUp', supports.length === 0 ? (language === 'ja' ? '追加支援なし' : 'No additional support') :
      supports.map(support => supportCatalog[support].label[language]).join(' / ')],
  ].map(([field, value]) => ({
    id: field, caseId, version: proposal.version, field: field as ShareField, value, dataClass: 'shared_development', provenanceIds: [],
  }));
  records.push({
    id: 'resource', field: 'resource', caseId, version: proposal.version, dataClass: 'department', provenanceIds: [],
    value: language === 'ja' ? `勤務時間内の学習枠（週${proposal.resources.find(resource => resource.id === 'time')?.quantity ?? 0}時間）、架空教材、部署レビュー担当`
      : `Protected learning time (${proposal.resources.find(resource => resource.id === 'time')?.quantity ?? 0}h/week), synthetic materials and department reviewer`,
    shareWith: ['worker', 'manager', 'hr', 'internal_ai'], portable: false,
  });
  return records;
}
