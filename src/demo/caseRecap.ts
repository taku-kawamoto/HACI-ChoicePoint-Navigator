import { buildSharePreview, type Purpose, type Recipient, type ShareField, type ShareGrant } from '../domain/access';
import { approveVersion, proposeFoothold } from '../domain/foothold';
import { checkComparable } from '../domain/axis';
import { buildQuestionSet, defaultGoals, type Goal, type Language, type ScenarioRole } from '../services/questions';
import { accessRecords, newPlan, type PlanState } from './plan';
import { scenarioTrajectory } from './trajectoryModel';

export interface ShareSelection {
  recipient: Recipient | null;
  purpose: Purpose;
  selectedFields: ShareField[];
}

export interface CaseSession {
  sessionId: string;
  mode: 'auto' | 'hands-on';
  role: ScenarioRole;
  state: PlanState;
  goals: Goal[];
  selection: ShareSelection;
  webgl: boolean;
}

export function summarizeCase(session: CaseSession, lang: Language) {
  const { role, state, goals, webgl, selection } = session;
  const { proposal } = state;
  const gate = proposeFoothold(proposal);
  const approval = approveVersion(proposal, state.events);
  const approved = approval.status === 'approved';
  const plan = { caseId: proposal.caseId, version: proposal.version, workerId: proposal.policy.workerId, approved };
  const records = accessRecords(state, role, lang);
  const projection = (scope: ShareSelection) => buildSharePreview(records, { plan, grants: state.grants, ...scope });

  // List each consent scope once, even if its latest decision belongs to an older revision.
  const scopes = new Map<string, ShareGrant>();
  for (const grant of state.grants) {
    if (grant.caseId !== proposal.caseId) continue;
    scopes.set(JSON.stringify([grant.recipientId, grant.recipientRole, grant.purpose]), grant);
  }
  const sharing = [...scopes.values()].map(grant => {
    const preview = projection({ recipient: { id: grant.recipientId, role: grant.recipientRole },
      purpose: grant.purpose, selectedFields: [...grant.fields] });
    const status = grant.version !== plan.version ? 'older_revision' : grant.status === 'revoked' ? 'revoked' :
      !approved ? 'plan_unapproved' : preview.status === 'ready' ? 'ready' : 'unavailable';
    return { recipient: grant.recipientRole, id: grant.recipientId, purpose: grant.purpose, version: grant.version,
      requested: grant.fields, permitted: Object.keys(preview.fields) as ShareField[], status } as const;
  });

  const baseline = newPlan(role);
  const questions = buildQuestionSet(goals, role);
  const initialQuestions = buildQuestionSet(defaultGoals, role);
  const current = scenarioTrajectory(role, {
    approved, ready: approved || approval.status === 'ready_for_approval', webgl,
    personalCurrent: proposal.personalGoal === baseline.proposal.personalGoal,
    organizationCurrent: proposal.organizationGoal === baseline.proposal.organizationGoal &&
      proposal.deliverable === baseline.proposal.deliverable && proposal.deadline === baseline.proposal.deadline &&
      state.departmentRequirement === null,
  });
  const observed = current.find(node => node.context.stage === 'observed-after')!;
  const negotiated = current.find(node => node.context.stage === 'negotiated-after')!;
  const preview = projection(selection);
  return {
    proposal, approval, gate, questions, initialQuestions, baseline,
    priorities: goals.filter(goal => goal.selected), supports: state.supports, preview, sharing, current,
    comparison: checkComparable(negotiated.context, observed.context),
  };
}
