import { describe, expect, it } from 'vitest';
import { summarizeCase, type CaseSession } from '../../src/demo/caseRecap';
import { newPlan, recordDecision, recordGrant, setConditions, setSupport } from '../../src/demo/plan';
import { managerId } from '../../src/demo/scenarios';
import { defaultGoals } from '../../src/services/questions';
import type { Recipient } from '../../src/domain/access';

const manager: Recipient = { role: 'manager', id: managerId };
const initial = (): CaseSession => ({
  sessionId: 'hands-on-fixture', mode: 'hands-on', role: 'nurse', state: newPlan('nurse'), goals: defaultGoals,
  selection: { recipient: manager, purpose: 'development', selectedFields: ['goal', 'milestone', 'reviewDate'] },
  webgl: true,
});

function approved() {
  const source = initial();
  const plan = recordDecision(recordDecision(source.state, 'worker', 'approve'), 'organization', 'approve');
  return { ...source, state: recordGrant(plan, manager, 'development', source.selection.selectedFields, 'approved') };
}

describe('v0.5 session review', () => {
  it('records a hold on an unconfirmed plan while retaining the independent resource gate', () => {
    const source = initial();
    const missing = setConditions(source.state, 'nurse', 'missing');
    const held = recordDecision(missing, 'worker', 'hold');
    const summary = summarizeCase({ ...source, state: held }, 'ja');
    expect(summary.approval).toMatchObject({ status: 'held', workerApproved: false, organizationApproved: false });
    expect(summary.gate.status).toBe('conditional_missing_resource');
    expect(summary.preview.fields).toEqual({});
    expect(summary.current.find(node => node.context.stage === 'negotiated-after')?.view.coordinate).toBeNull();
  });

  it('reports actual grants separately from the selected purpose and suppresses withdrawn fields', () => {
    const source = approved();
    const alternate = { ...source, selection: { ...source.selection, purpose: 'follow_up' as const } };
    const summary = summarizeCase(alternate, 'en');
    expect(summary.preview.fields).toEqual({});
    expect(summary.sharing).toMatchObject([{ status: 'ready', purpose: 'development', permitted: source.selection.selectedFields }]);
    const revoked = recordGrant(source.state, manager, 'development', source.selection.selectedFields, 'revoked');
    const after = summarizeCase({ ...source, state: revoked }, 'en');
    expect(after.sharing).toMatchObject([{ status: 'revoked', permitted: [] }]);
    expect(after.preview.fields).toEqual({});
  });

  it('invalidates previous approval and sharing when the worker declines additional support', () => {
    const source = approved();
    const state = setSupport(source.state, [], '2026-12-15T12:00:00Z', null);
    const summary = summarizeCase({ ...source, state }, 'en');
    expect(summary.proposal.version).toBe(source.state.proposal.version + 1);
    expect(summary.approval.status).toBe('ready_for_approval');
    expect(summary.supports).toEqual([]);
    expect(summary.preview.fields).toEqual({});
    expect(summary.sharing).toMatchObject([{ status: 'older_revision', permitted: [] }]);
    expect(summary.comparison).toMatchObject({ allowDelta: false, allowSideBySide: true });
  });

  it('ignores events and grants attached to another case ID', () => {
    const source = approved();
    const separated = {
      ...source, state: { ...source.state, proposal: { ...source.state.proposal, caseId: 'separate-fixture' } },
    };
    const summary = summarizeCase(separated, 'en');
    expect(summary.proposal.caseId).toBe('separate-fixture');
    expect(summary.approval.status).toBe('ready_for_approval');
    expect(summary.preview.fields).toEqual({});
    expect(summary.sharing).toEqual([]);
  });
});
