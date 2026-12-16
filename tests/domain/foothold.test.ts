import { describe, expect, it } from 'vitest';
import { approveVersion, proposeFoothold, type ApprovalEvent, type FootholdInput } from '../../src/domain/foothold';

const proposal = {
  caseId: 'sample',
  version: 1,
  personalGoal: 'Learn to visualize data',
  organizationGoal: 'Improve reporting',
  personalValue: 'Practice with a repeatable task',
  organizationalValue: 'Reusable monthly report',
  deadline: '2027-03-05',
  deliverable: 'Monthly report prototype',
  reviewAt: '2027-03-08',
  policy: {
    workerId: 'worker',
    organizationApproverIds: ['manager'],
    requiredResourceIds: ['time', 'data'],
    requiredConstraintIds: ['working_hours'],
  },
  constraints: [{ id: 'working_hours', status: 'satisfied', confirmedBy: 'worker' }],
  resources: [
    { id: 'time', label: 'Study time', ownerId: 'manager', quantity: 2, unit: 'hours/week', confirmedBy: 'manager' },
    { id: 'data', label: 'Sample data', ownerId: 'analyst', quantity: 1, unit: 'dataset', confirmedBy: 'manager' },
  ],
} satisfies FootholdInput;

const worker: ApprovalEvent = { caseId: 'sample', version: 1, actorId: 'worker', role: 'worker', action: 'approve' };
const organization: ApprovalEvent = { caseId: 'sample', version: 1, actorId: 'manager', role: 'organization', action: 'approve' };

describe('non-compensatory foothold gate', () => {
  it('T09 confirms that a hard constraint conflict blocks approval regardless of higher axis stages', () => {
    const highestStages = Array.from({ length: 10 }, () => 4);
    const conflicting = {
      ...proposal,
      highestStages,
      resources: [],
      constraints: [{ id: 'working_hours', status: 'conflict' as const, confirmedBy: 'worker' }],
    };
    expect(proposeFoothold(conflicting).status).toBe('invalid_conflict');
    expect(approveVersion(conflicting, [worker, organization]).status).toBe('invalid_conflict');
  });

  it('T10 identifies responsibility, quantity, authority, and unresolved restrictions', () => {
    const incomplete: FootholdInput = {
      ...proposal,
      constraints: [{ id: 'working_hours', status: 'unknown' }],
      resources: [
        { ...proposal.resources[0], ownerId: '', quantity: 0 },
        { ...proposal.resources[1], confirmedBy: 'department-ai' },
      ],
    };
    expect(proposeFoothold(incomplete)).toMatchObject({
      status: 'conditional_missing_resource',
      reasons: expect.arrayContaining(['constraint_unknown', 'resource_owner_missing', 'resource_quantity_invalid', 'resource_authority_unconfirmed']),
    });
    expect(approveVersion(incomplete, [worker, organization]).status).toBe('conditional_missing_resource');
  });

  it('requires the policy to explicitly permit a nonquantified commitment per resource', () => {
    const commitments: FootholdInput = {
      ...proposal,
      resources: [
        { kind: 'commitment', id: 'time', label: 'Adjust meeting order', ownerId: 'manager', confirmedBy: 'manager' },
        proposal.resources[1],
      ],
    };
    expect(proposeFoothold(commitments).reasons).toContain('resource_quantity_invalid');
    const policy = { ...commitments.policy, commitmentResourceIds: ['time'] };
    expect(proposeFoothold({ ...commitments, policy }).status).toBe('ready_for_approval');
  });

  it('T11 does not interpret empty requirements or empty answers as fulfillment', () => {
    expect(proposeFoothold({ ...proposal, resources: [], constraints: [] })).toMatchObject({
      status: 'conditional_missing_resource',
      reasons: expect.arrayContaining(['required_resource_missing', 'required_constraint_missing']),
    });
    expect(proposeFoothold({
      ...proposal,
      policy: { ...proposal.policy, requiredResourceIds: [], requiredConstraintIds: [] },
      resources: [], constraints: [],
    }).status).toBe('conditional_missing_resource');
  });

  it('T12 cannot approve with one party, an AI, unauthorized actors, another case, or another version', () => {
    for (const bad of [
      [worker],
      [worker, { ...organization, role: 'ai' }],
      [worker, { ...organization, actorId: 'other' }],
      [worker, { ...organization, caseId: 'other' }],
      [worker, { ...organization, version: 2 }],
    ] satisfies ApprovalEvent[][]) {
      expect(approveVersion(proposal, bad).status).toBe('ready_for_approval');
    }
  });

  it('T13 approves both parties for the same content version and invalidates approval on withdrawal or revision', () => {
    expect(approveVersion(proposal, [worker, organization])).toMatchObject({
      status: 'approved', workerApproved: true, organizationApproved: true,
    });
    expect(approveVersion({ ...proposal, version: 2 }, [worker, organization])).toMatchObject({
      status: 'ready_for_approval', workerApproved: false, organizationApproved: false,
    });
    expect(approveVersion(proposal, [worker, organization, { ...worker, action: 'revoke' }, organization])).toMatchObject({
      status: 'revoked', workerApproved: false, organizationApproved: false,
    });
    expect(approveVersion({ ...proposal, deliverable: '' }, [worker, organization]).status).toBe('conditional_missing_resource');
  });

  it('holds, declines, or requests revision without editing the original proposal', () => {
    for (const [action, status] of [['hold', 'held'], ['reject', 'rejected'], ['revise', 'revision_requested']] as const) {
      const snapshot = structuredClone(proposal);
      expect(approveVersion(proposal, [worker, organization, { ...worker, action }]).status).toBe(status);
      expect(proposal).toEqual(snapshot);
    }
  });
});
