export type ConstraintStatus = 'satisfied' | 'unknown' | 'conflict';

export interface ConstraintCheck {
  readonly id: string;
  readonly status: ConstraintStatus;
  readonly confirmedBy?: string;
}

interface FootholdResourceIdentity {
  readonly id: string;
  readonly label: string;
  readonly ownerId: string;
  readonly confirmedBy?: string;
}

export type FootholdResource = FootholdResourceIdentity & (
  | { readonly kind?: 'quantified'; readonly quantity: number; readonly unit: string }
  | { readonly kind: 'commitment'; readonly quantity?: never; readonly unit?: never }
);

export interface FootholdPolicy {
  readonly workerId: string;
  readonly organizationApproverIds: readonly string[];
  readonly requiredResourceIds: readonly string[];
  readonly commitmentResourceIds?: readonly string[];
  readonly requiredConstraintIds: readonly string[];
}

export interface FootholdInput {
  readonly caseId: string;
  readonly version: number;
  readonly personalGoal: string;
  readonly organizationGoal: string;
  readonly personalValue: string;
  readonly organizationalValue: string;
  readonly deadline: string;
  readonly deliverable: string;
  readonly reviewAt: string;
  readonly policy: FootholdPolicy;
  readonly constraints: readonly ConstraintCheck[];
  readonly resources: readonly FootholdResource[];
}

export interface ApprovalEvent {
  readonly caseId: string;
  readonly version: number;
  readonly actorId: string;
  readonly role: 'worker' | 'organization' | 'ai';
  readonly action: 'approve' | 'revoke' | 'hold' | 'reject' | 'revise';
}

export type GateStatus = 'invalid_conflict' | 'conditional_missing_resource' | 'ready_for_approval';

export type GateReason =
  | 'invalid_proposal_identity'
  | 'constraint_policy_missing'
  | 'resource_policy_missing'
  | 'approval_authority_missing'
  | 'duplicated_constraint'
  | 'duplicated_resource'
  | 'required_constraint_missing'
  | 'constraint_unknown'
  | 'constraint_description_missing'
  | 'constraint_conflict'
  | 'required_resource_missing'
  | 'resource_owner_missing'
  | 'resource_description_missing'
  | 'resource_quantity_invalid'
  | 'resource_authority_unconfirmed'
  | 'personal_value_missing'
  | 'organizational_value_missing'
  | 'deadline_missing'
  | 'deliverable_missing'
  | 'review_date_missing';

type FootholdProposal = Omit<FootholdInput, 'policy'>;

export interface FootholdEvaluation {
  readonly status: GateStatus;
  readonly reasons: readonly GateReason[];
  readonly proposal: FootholdProposal;
}

const terminalDecisions = { revoke: 'revoked', hold: 'held', reject: 'rejected', revise: 'revision_requested' } as const;

export type ApprovalStatus = GateStatus | 'approved' | typeof terminalDecisions[keyof typeof terminalDecisions];

export interface ApprovalResult {
  readonly status: ApprovalStatus;
  readonly workerApproved: boolean;
  readonly organizationApproved: boolean;
  readonly reasons: readonly GateReason[];
}

function present(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function definedSet(values: readonly string[]): boolean {
  return values.length > 0 && values.every(present) && new Set(values).size === values.length;
}

function idsAreUnique(records: readonly { id: string }[]): boolean {
  return new Set(records.map(record => record.id)).size === records.length;
}

function organizationCanApprove(policy: FootholdPolicy, actorId: string | undefined): boolean {
  return present(actorId) && actorId !== policy.workerId && policy.organizationApproverIds.includes(actorId);
}

function evaluateConstraints(input: FootholdInput, reasons: Set<GateReason>): void {
  const { policy, constraints } = input;
  if (!definedSet(policy.requiredConstraintIds)) reasons.add('constraint_policy_missing');
  if (!idsAreUnique(constraints)) reasons.add('duplicated_constraint');

  const checkedIds = new Set(constraints.map(constraint => constraint.id));
  for (const id of policy.requiredConstraintIds) {
    if (!checkedIds.has(id)) reasons.add('required_constraint_missing');
  }

  // A reported conflict takes precedence even in a duplicated or incomplete proposal.
  for (const constraint of constraints) {
    if (!present(constraint.id)) reasons.add('constraint_description_missing');
    if (constraint.status === 'conflict' && constraint.confirmedBy === policy.workerId) {
      reasons.add('constraint_conflict');
    } else if (constraint.status !== 'satisfied' || constraint.confirmedBy !== policy.workerId) {
      reasons.add('constraint_unknown');
    }
  }
}

function evaluateResources(input: FootholdInput, reasons: Set<GateReason>): void {
  const { policy, resources } = input;
  if (!definedSet(policy.requiredResourceIds)) reasons.add('resource_policy_missing');
  if (!idsAreUnique(resources)) reasons.add('duplicated_resource');

  const suppliedIds = new Set(resources.map(resource => resource.id));
  for (const id of policy.requiredResourceIds) {
    if (!suppliedIds.has(id)) reasons.add('required_resource_missing');
  }

  for (const { id, label, ownerId, kind, quantity, unit, confirmedBy } of resources) {
    if (!present(id) || !present(label)) reasons.add('resource_description_missing');
    if (!present(ownerId)) reasons.add('resource_owner_missing');
    const validAmount = kind === 'commitment'
      ? policy.commitmentResourceIds?.includes(id) === true
      : typeof quantity === 'number' && Number.isFinite(quantity) && quantity > 0 && present(unit);
    if (!validAmount) reasons.add('resource_quantity_invalid');
    if (!organizationCanApprove(policy, confirmedBy)) reasons.add('resource_authority_unconfirmed');
  }
}

export function proposeFoothold(input: FootholdInput): FootholdEvaluation {
  const {
    caseId, version, personalGoal, organizationGoal, personalValue, organizationalValue,
    deadline, deliverable, reviewAt, policy, constraints, resources,
  } = input;
  const reasons = new Set<GateReason>();
  if (!present(caseId) || !Number.isSafeInteger(version) || version < 1) reasons.add('invalid_proposal_identity');
  if (!present(policy.workerId) || !definedSet(policy.organizationApproverIds) || policy.organizationApproverIds.includes(policy.workerId)) {
    reasons.add('approval_authority_missing');
  }
  if (!present(personalGoal) || !present(personalValue)) reasons.add('personal_value_missing');
  if (!present(organizationGoal) || !present(organizationalValue)) reasons.add('organizational_value_missing');
  if (!validDate(deadline)) reasons.add('deadline_missing');
  if (!present(deliverable)) reasons.add('deliverable_missing');
  if (!validDate(reviewAt)) reasons.add('review_date_missing');
  evaluateConstraints(input, reasons);
  evaluateResources(input, reasons);
  const proposal = {
    caseId, version, personalGoal, organizationGoal, personalValue, organizationalValue,
    deadline, deliverable, reviewAt, constraints, resources,
  };
  if (reasons.has('constraint_conflict')) return { status: 'invalid_conflict', reasons: [...reasons], proposal };
  return { status: reasons.size ? 'conditional_missing_resource' : 'ready_for_approval', reasons: [...reasons], proposal };
}

export function approveVersion(input: FootholdInput, events: readonly ApprovalEvent[]): ApprovalResult {
  const { status, reasons } = proposeFoothold(input);
  const notApproved = { status, reasons, workerApproved: false, organizationApproved: false };

  let workerApproved = false;
  let organizationApproved = false;
  for (const event of events) {
    if (event.caseId !== input.caseId || event.version !== input.version) continue;
    const isWorker = event.role === 'worker' && event.actorId === input.policy.workerId;
    const isOrganization = event.role === 'organization' && organizationCanApprove(input.policy, event.actorId);
    if (!isWorker && !isOrganization) continue;
    if (event.action !== 'approve') {
      // Following a withdrawal or other decision, a new revision is required.
      if (Object.hasOwn(terminalDecisions, event.action)) {
        return { ...notApproved, status: terminalDecisions[event.action] };
      }
      continue;
    }
    if (status !== 'ready_for_approval') continue;
    if (isWorker) workerApproved = true;
    if (isOrganization) organizationApproved = true;
  }

  return { status: workerApproved && organizationApproved ? 'approved' : status, reasons, workerApproved, organizationApproved };
}
