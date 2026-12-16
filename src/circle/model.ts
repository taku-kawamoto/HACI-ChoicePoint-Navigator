import { buildSharePreview, shareFields, type AccessRecord,
  type Recipient, type ShareField, type ShareGrant } from '../domain/access';
import { approveVersion, validDate, type ApprovalEvent, type ApprovalResult, type FootholdInput } from '../domain/foothold';
import { approvalEvent, sharingGrant } from '../domain/revisionEvents';

export interface CircleCase {
  id: string;
  personOnlyRoute: boolean;
  whatOptions: readonly { id: string; requiresRequestIds: readonly string[] }[];
  requests: readonly { id: string }[];
  goalOptions: readonly { id: string; whatOptionIds: readonly string[]; requiresRequestIds: readonly string[] }[];
}

export interface CircleDraft {
  whyId: string;
  whyNote: string;
  whatIds: string[];
  whatNote: string;
  requestIds: string[];
  noShare: boolean;
}

export type Scale = 1 | 2 | 3 | 4 | 5 | null;
export interface OrgContext {
  busy: Scale;
  staffing: Scale;
  currentAction: string;
  note: string;
}

export interface OrgResponse {
  status: 'yes' | 'conditional' | 'no' | 'unknown';
  commitment: string;
  workerRequest: string;
  freeReply: string;
  owner: string;
  startDate: string;
  reviewDate: string;
  authority: string;
  responseDeadline: string;
  scope: string;
  reason: string;
  alternative: string;
}

export type ResponseField = Exclude<keyof OrgResponse, 'status'>;
export type Choice = 'proceed' | 'change' | 'alternative' | 'hold' | 'stop';
export type Track = 'none' | 'wellbeing' | 'learning' | 'both';
export type Delivery = 'unknown' | 'not_delivered' | 'partial' | 'delivered';
export type Wellbeing = 'unanswered' | 'unknown' | 'improved' | 'unchanged' | 'worse' | 'mixed';
export type Learning = 'unanswered' | 'unknown' | 'not_started' | 'started' | 'tried' | 'used' | 'reusable';
export type FollowupNext = 'continue' | 'change' | 'hold' | 'stop';
export type Indicator = { wellbeing: string; learning: string; period: string };

export interface ObservationInput {
  phase: 'baseline' | 'followup';
  at: string;
  organization: Delivery;
  workerDelivery: Delivery;
  wellbeing: Wellbeing;
  learning: Learning;
  learningEvidence: string;
  learningArtifact: string;
  next: FollowupNext | null;
}
export interface Observation extends ObservationInput {
  id: string;
  caseId: string;
  planRevision: number;
  orgContextVersion: number;
  organizationContext: OrgContext;
  indicatorVersion: number;
  indicator: Indicator;
  track: Track;
}

export type CircleScope = 'proposal' | 'plan' | { observationId: string };
type Voice = 'worker' | 'organization';
interface ScopedConsent {
  grant: ShareGrant;
  records: AccessRecord[];
}

export interface CircleState {
  caseId: string;
  revision: number;
  requestRevision: number;
  draft: CircleDraft;
  orgContextVersion: number;
  context: OrgContext;
  responses: Partial<Record<string, OrgResponse>>;
  choice: { kind: Choice | null; goalId: string | null; alternative: { requestId: string; text: string } | null };
  purpose: Record<Voice, { revision: number; text: string } | null>;
  approvals: ApprovalEvent[];
  planSnapshot: FootholdInput | null;
  consents: ScopedConsent[];
  followup: { choice: Track; indicatorVersion: number; indicator: Indicator };
  observations: Observation[];
}

export interface CirclePlanText {
  purpose: string;
  goal: string;
  actions: readonly string[];
}

export const circleWorker: Recipient = { id: 'circle-worker', role: 'worker' };
export const circleDepartment: Recipient = { id: 'circle-department', role: 'manager' };

export const emptyResponse: OrgResponse = {
  status: 'unknown', commitment: '', workerRequest: '', freeReply: '', owner: '', startDate: '', reviewDate: '',
  authority: '', responseDeadline: '', scope: '', reason: '', alternative: '',
};

export function newCircle(c: CircleCase): CircleState {
  return {
    caseId: c.id, revision: 1, requestRevision: 1,
    draft: { whyId: '', whyNote: '', whatIds: [], whatNote: '', requestIds: [], noShare: c.personOnlyRoute },
    context: { busy: null, staffing: null, currentAction: '', note: '' }, orgContextVersion: 1, responses: {},
    choice: { kind: null, goalId: null, alternative: null }, purpose: { worker: null, organization: null }, approvals: [], planSnapshot: null, consents: [],
    followup: { choice: 'none', indicatorVersion: 1, indicator: { wellbeing: '', learning: '', period: '' } }, observations: [],
  };
}

export function editDraft(s: CircleState, patch: Partial<CircleDraft>): CircleState {
  const draft = { ...s.draft, ...patch };
  if (JSON.stringify(draft) === JSON.stringify(s.draft)) return s;
  return {
    ...s, draft, revision: s.revision + 1, requestRevision: s.requestRevision + 1,
    responses: {}, choice: { kind: null, goalId: null, alternative: null },
  };
}

export function setOrgContext(s: CircleState, patch: Partial<OrgContext>): CircleState {
  const context = { ...s.context, ...patch };
  return JSON.stringify(context) === JSON.stringify(s.context) ? s
    : { ...s, context, orgContextVersion: s.orgContextVersion + 1 };
}

export function requestRequirements(id: string): readonly ResponseField[] {
  const base = ['commitment', 'owner', 'startDate', 'reviewDate'] as const;
  if (id === 'UC-008-R2') return [...base, 'authority', 'responseDeadline'];
  if (id === 'UC-008-R1' || /^UC-(023|031|034)-/.test(id)) return [...base, 'scope'];
  return base;
}

export type ResponseAssessment = {
  status: 'missing' | 'intent_only' | 'free_unconfirmed' | 'specified' | 'conditional' | 'declined';
  missing: readonly ResponseField[];
  commitment: string;
};

export function assessResponse(id: string, r?: OrgResponse): ResponseAssessment {
  const required = requestRequirements(id);
  if (!r) return { status: 'missing', missing: required, commitment: '' };
  const missing = required.filter(field => {
    const value = r[field].trim();
    return field === 'startDate' || field === 'reviewDate' ? !validDate(value) : value === '';
  });
  const commitment = r.commitment.trim();
  if (r.status === 'no') return { status: 'declined', missing, commitment };
  if (r.status === 'conditional') return { status: 'conditional', missing, commitment };
  if (r.status === 'yes' && missing.length === 0) return { status: 'specified', missing, commitment };
  return { status: r.freeReply.trim() || r.workerRequest.trim() ? 'free_unconfirmed' : 'intent_only', missing, commitment };
}

function canShare(s: CircleState, c: CircleCase): boolean {
  return s.caseId === c.id && !s.draft.noShare && !c.personOnlyRoute;
}

export function setResponse(s: CircleState, c: CircleCase, requestId: string, patch: Partial<OrgResponse>,
  recipient: Recipient = circleDepartment): CircleState {
  const shared = projectCircle(s, c, 'proposal', recipient).fields;
  if (!Object.hasOwn(shared, 'conditions') || !s.draft.requestIds.includes(requestId) || !c.requests.some(({ id }) => id === requestId)) return s;
  const current = s.responses[requestId];
  const response = { ...(current ?? emptyResponse), ...patch };
  if (JSON.stringify(response) === JSON.stringify(current)) return s;
  return { ...s, revision: s.revision + 1, responses: { ...s.responses, [requestId]: response } };
}

export function requiredIds(c: CircleCase, whatIds: readonly string[]): string[] {
  return [...new Set(c.whatOptions.filter(w => whatIds.includes(w.id)).flatMap(w => w.requiresRequestIds || []))];
}

export function goalAvailability(c: CircleCase, state: CircleState, goal: CircleCase['goalOptions'][number]) {
  const missingActions = (goal.whatOptionIds || []).filter(id => !state.draft.whatIds.includes(id));
  const dependencies = new Set([...goal.requiresRequestIds, ...requiredIds(c, goal.whatOptionIds)]);
  const missingRequests = [...dependencies].filter(id =>
    !canShare(state, c) || !state.draft.requestIds.includes(id) || assessResponse(id, state.responses[id]).status !== 'specified');
  return { enabled: missingActions.length === 0 && missingRequests.length === 0, missingActions, missingRequests };
}

export function chooseGoal(s: CircleState, c: CircleCase, kind: Choice, goalId?: string, alternativeId?: string): CircleState {
  const goal = c.goalOptions.find(option => option.id === goalId);
  if (s.caseId !== c.id || (goalId && !goal) ||
      (kind === 'proceed' && (!goal || !goalAvailability(c, s, goal).enabled))) return s;
  const alternativeText = alternativeId && s.draft.requestIds.includes(alternativeId)
    ? s.responses[alternativeId]?.alternative.trim() : '';
  if (alternativeId && (kind !== 'alternative' || !alternativeText)) return s;
  const alternative = alternativeId && alternativeText ? { requestId: alternativeId, text: alternativeText } : null;
  const choice = { kind, goalId: goal?.id ?? null, alternative };
  if (JSON.stringify(choice) === JSON.stringify(s.choice)) return s;
  return { ...s, choice, revision: s.revision + 1 };
}

export function confirmPurpose(s: CircleState, voice: Voice, text: string): CircleState {
  const value = text.trim();
  const previous = s.purpose[voice];
  const reconfirming = previous?.revision === s.revision;
  if (reconfirming && previous.text === value) return s;
  const revision = reconfirming ? s.revision + 1 : s.revision;
  return { ...s, revision, purpose: { ...s.purpose, [voice]: value ? { revision, text: value } : null } };
}

function planInput(s: CircleState, c: CircleCase, text: CirclePlanText): FootholdInput | null {
  const goal = c.goalOptions.find(option => option.id === s.choice.goalId);
  if (s.choice.kind !== 'proceed' || !goal || !canShare(s, c)) return null;
  const required = Array.from(new Set([...goal.requiresRequestIds, ...requiredIds(c, goal.whatOptionIds)]));
  if (!required.length) return null;
  const purpose = text.purpose.trim();
  const bothConfirmed = (['worker', 'organization'] as const).every(voice =>
    s.purpose[voice]?.revision === s.revision && s.purpose[voice]?.text === purpose);
  const ids = { worker: circleWorker.id, organization: circleDepartment.id };
  const responses = required.flatMap(id => {
    const response = s.responses[id];
    return response && assessResponse(id, response).status === 'specified' ? [{ id, response }] : [];
  });
  const policy = { workerId: ids.worker, organizationApproverIds: [ids.organization],
    requiredResourceIds: required, commitmentResourceIds: required, requiredConstraintIds: ['shared-purpose'] };
  return {
    caseId: s.caseId, version: s.revision, personalGoal: text.goal, organizationGoal: purpose,
    personalValue: purpose, organizationalValue: responses.map(({ response }) => response.commitment).join(' / '),
    deadline: responses.map(({ response }) => response.startDate).sort().at(-1) ?? '',
    reviewAt: responses.map(({ response }) => response.reviewDate).sort().at(-1) ?? '',
    deliverable: text.actions.filter(Boolean).join(' / '), policy,
    constraints: [{ id: 'shared-purpose', status: bothConfirmed ? 'satisfied' : 'unknown', confirmedBy: ids.worker }],
    resources: responses.map(({ id, response }) => ({
      kind: 'commitment', id, label: response.commitment, ownerId: response.owner, confirmedBy: ids.organization,
    })),
  };
}

function matchesCurrentSnapshot(s: CircleState, input: FootholdInput): boolean {
  return s.planSnapshot?.version !== s.revision || JSON.stringify(s.planSnapshot) === JSON.stringify(input);
}

export function evaluatePlan(s: CircleState, c: CircleCase, text: CirclePlanText): ApprovalResult | null {
  const input = planInput(s, c, text);
  return input ? approveVersion(input, matchesCurrentSnapshot(s, input) ? s.approvals : []) : null;
}

export function decidePlan(s: CircleState, c: CircleCase, text: CirclePlanText, actor: Voice,
  action: ApprovalEvent['action'] = 'approve'): CircleState {
  const input = planInput(s, c, text);
  if (!input || !matchesCurrentSnapshot(s, input)) return s;
  const evaluation = approveVersion(input, s.approvals);
  const alreadyApproved = actor === 'worker' ? evaluation.workerApproved : evaluation.organizationApproved;
  if (action === 'approve' && (evaluation.status !== 'ready_for_approval' || alreadyApproved)) return s;
  const actorId = actor === 'worker' ? circleWorker.id : circleDepartment.id;
  const event = approvalEvent(input, actor, actorId, action);
  return { ...s, planSnapshot: input, approvals: [...s.approvals, event] };
}

function scopeQuery(s: CircleState, scope: CircleScope) {
  if (scope === 'proposal') {
    return { caseId: `${s.caseId}:proposal`, version: s.requestRevision, purpose: 'development' as const, approved: true };
  }
  if (scope === 'plan') {
    const approved = s.planSnapshot?.version === s.revision && approveVersion(s.planSnapshot, s.approvals).status === 'approved';
    return { caseId: `${s.caseId}:plan`, version: s.revision, purpose: 'development' as const, approved };
  }
  const observation = s.observations.find(item => item.id === scope.observationId);
  return observation ? { caseId: `${s.caseId}:observation:${observation.id}`, version: observation.indicatorVersion,
    purpose: 'follow_up' as const, approved: true } : null;
}

export function setConsent(s: CircleState, c: CircleCase, scope: CircleScope, recipient: Recipient,
  fields: Partial<Record<ShareField, string>>, status: 'approved' | 'revoked' = 'approved'): CircleState {
  const query = scopeQuery(s, scope);
  if (!canShare(s, c) || !query || !query.approved || recipient.role === 'worker') return s;
  const { caseId, version, purpose } = query;
  const records = shareFields.flatMap(field => {
    const value = fields[field]?.trim();
    return value ? [{ id: field, caseId, version, field, value, dataClass: 'shared_development' as const, provenanceIds: [] }] : [];
  });
  if (status === 'approved' && records.length === 0) return s;
  const consent = { grant: sharingGrant({ caseId, version }, recipient, purpose, records.map(record => record.field), status), records };
  return { ...s, consents: [...s.consents, consent] };
}

export function projectCircle(s: CircleState, c: CircleCase, scope: CircleScope, recipient: Recipient,
  selectedFields: readonly ShareField[] = shareFields) {
  const query = canShare(s, c) && scopeQuery(s, scope);
  if (!query) return { status: 'unavailable' as const, reason: 'consent_required' as const, fields: {} };
  const { caseId, version, purpose, approved } = query;
  const plan = { caseId, version, approved, workerId: circleWorker.id };
  const matching = s.consents.filter(({ grant }) => grant.caseId === caseId && grant.version === version &&
    grant.purpose === purpose && grant.recipientId === recipient.id && grant.recipientRole === recipient.role);
  return buildSharePreview(matching.at(-1)?.records ?? [], {
    plan, recipient, purpose, grants: matching.map(entry => entry.grant), selectedFields,
  });
}

export function setFollowup(s: CircleState, choice: Track, indicator: Indicator): CircleState {
  const { followup } = s;
  if (choice === followup.choice && JSON.stringify(indicator) === JSON.stringify(followup.indicator)) return s;
  return { ...s, followup: { choice, indicatorVersion: followup.indicatorVersion + 1, indicator: { ...indicator } } };
}

export function addObservation(s: CircleState, input: ObservationInput): CircleState {
  const { choice, indicator, indicatorVersion } = s.followup;
  const wellbeing = choice === 'wellbeing' || choice === 'both';
  const learning = choice === 'learning' || choice === 'both';
  const observation: Observation = {
    ...input, id: `${s.caseId}-O${s.observations.length + 1}`, caseId: s.caseId, planRevision: s.revision,
    orgContextVersion: s.orgContextVersion, organizationContext: { ...s.context },
    indicatorVersion, indicator: { ...indicator }, track: choice,
    wellbeing: wellbeing ? input.wellbeing : 'unanswered', learning: learning ? input.learning : 'unanswered',
    learningEvidence: learning ? input.learningEvidence : '', learningArtifact: learning ? input.learningArtifact : '',
  };
  return { ...s, observations: [...s.observations, observation] };
}

export function compareObservations(first?: Observation, current?: Observation, state?: CircleState) {
  const sharingScope = (record?: Observation) => {
    if (!state || !record) return '';
    const latest = new Map<string, ShareGrant>();
    for (const { grant } of state.consents) {
      if (grant.caseId === `${state.caseId}:observation:${record.id}` && grant.version === record.indicatorVersion)
        latest.set(`${grant.recipientId}:${grant.recipientRole}:${grant.purpose}`, grant);
    }
    return JSON.stringify([...latest].filter(([, grant]) => grant.status === 'approved')
      .map(([key, grant]) => [key, [...grant.fields].sort()]).sort());
  };
  const comparable = Boolean(first && current && sharingScope(first) === sharingScope(current) && first.caseId === current.caseId && first.track !== 'none' &&
    first.planRevision === current.planRevision && first.orgContextVersion === current.orgContextVersion &&
    first.phase === 'baseline' && current.phase === 'followup' && first.at < current.at &&
    first.track === current.track && first.indicatorVersion === current.indicatorVersion &&
    first.indicator.period.trim() && first.indicator.period === current.indicator.period &&
    first.indicator.wellbeing === current.indicator.wellbeing && first.indicator.learning === current.indicator.learning);
  const disagreement = Boolean(current && current.organization !== 'unknown' &&
    current.workerDelivery !== 'unknown' && current.organization !== current.workerDelivery);
  return { comparable, disagreement };
}
