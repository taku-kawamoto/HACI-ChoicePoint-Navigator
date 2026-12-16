import { describe, expect, it } from 'vitest';
import {
  addObservation, assessResponse, chooseGoal, circleDepartment, compareObservations, confirmPurpose, decidePlan, editDraft,
  evaluatePlan, goalAvailability, newCircle, projectCircle, setConsent, setFollowup, setOrgContext, setResponse,
  type CircleCase, type ObservationInput, type OrgResponse,
} from '../../src/circle/model';

const c: CircleCase = {
  id: 'UC-008', personOnlyRoute: false,
  whatOptions: [{ id: 'identify-collision', requiresRequestIds: [] }, { id: 'handle-request', requiresRequestIds: ['UC-008-R2'] }],
  requests: [{ id: 'UC-008-R2' }],
  goalOptions: [{ id: 'do-work', whatOptionIds: ['handle-request'], requiresRequestIds: ['UC-008-R2'] }],
};
const plan = { purpose: 'Coordinate conflicting assignments', goal: 'Handle one request in agreed order', actions: ['Complete one assignment'] };
const privateDraft = () => editDraft(newCircle(c), {
  whyId: 'coordination', whatIds: ['handle-request'], requestIds: ['UC-008-R2'],
});
const draft = () => setConsent(privateDraft(), c, 'proposal', circleDepartment, {
  conditions: 'Could you specify who decides and by when?',
});
const freeReply = { status: 'yes', workerRequest: 'Report the conflict early.', freeReply: 'Could you tell us when it happened?',
  owner: 'Team lead', startDate: '2027-01-12', reviewDate: '2027-01-19' } satisfies Partial<OrgResponse>;
const completeReply = { ...freeReply, commitment: 'Issue a combined priority decision.',
  authority: 'Unit lead decides cross-team priority.', responseDeadline: 'By the end of that shift.' };
const withResponse = () => setResponse(draft(), c, 'UC-008-R2', completeReply);
function approved() {
  let state = chooseGoal(withResponse(), c, 'proceed', 'do-work');
  state = confirmPurpose(confirmPurpose(state, 'worker', plan.purpose), 'organization', plan.purpose);
  return decidePlan(decidePlan(state, c, plan, 'worker'), c, plan, 'organization');
}
const observation: ObservationInput = {
  phase: 'followup', at: '2027-02-01', organization: 'not_delivered', workerDelivery: 'delivered',
  wellbeing: 'worse', learning: 'not_started', learningEvidence: '', learningArtifact: '', next: 'hold',
};

describe('v0.8 Circle audit and governance', () => {
  it('CM-05/06 requests early reporting while authority and response deadline remain individually missing', () => {
    const state = setResponse(draft(), c, 'UC-008-R2', freeReply);
    expect(assessResponse('UC-008-R2', state.responses['UC-008-R2'])).toMatchObject({
      status: 'free_unconfirmed', commitment: '', missing: ['commitment', 'authority', 'responseDeadline'],
    });
    expect(goalAvailability(c, state, c.goalOptions[0])).toMatchObject({ enabled: false, missingRequests: ['UC-008-R2'] });
    const empty = setResponse(state, c, 'UC-008-R2', { freeReply: '', workerRequest: '' });
    expect(assessResponse('UC-008-R2', empty.responses['UC-008-R2'])).toMatchObject({ status: 'intent_only', commitment: '' });
    expect(assessResponse('UC-008-R2', withResponse().responses['UC-008-R2']).status).toBe('specified');
  });

  it('CM-03/04 organization scales preserve the goal, commitment and plan version', () => {
    const state = chooseGoal(withResponse(), c, 'proceed', 'do-work');
    expect(state.context).toMatchObject({ busy: null, staffing: null, currentAction: '' });
    const changed = setOrgContext(state, { busy: 5, staffing: null, currentAction: 'Review allocation' });
    expect(changed).toMatchObject({ context: { busy: 5, staffing: null }, revision: state.revision,
      responses: state.responses, choice: state.choice });
    expect(changed.orgContextVersion).toBe(state.orgContextVersion + 1);
  });

  it('CM-07 treats conditional offers, refusal, unknown, an alternative and stopping separately', () => {
    const state = draft();
    for (const [status, expected] of [['unknown', 'free_unconfirmed'], ['conditional', 'conditional'], ['no', 'declined']] as const) {
      const response = { ...completeReply, status };
      const next = setResponse(state, c, 'UC-008-R2', response);
      expect(assessResponse('UC-008-R2', next.responses['UC-008-R2']).status).toBe(expected);
      expect(goalAvailability(c, next, c.goalOptions[0]).enabled).toBe(false);
    }
    const offered = setResponse(state, c, 'UC-008-R2', { status: 'conditional', alternative: 'Trial a single inbox first.' });
    expect(chooseGoal(offered, c, 'alternative', 'do-work', 'UC-008-R2').choice).toEqual({
      kind: 'alternative', goalId: 'do-work', alternative: { requestId: 'UC-008-R2', text: 'Trial a single inbox first.' },
    });
    expect(chooseGoal(state, c, 'alternative', 'do-work', 'UC-008-R2')).toBe(state);
    expect(chooseGoal(state, c, 'stop').choice.kind).toBe('stop');
  });

  it('requires an active selected-request projection before an organization can respond', () => {
    const local = privateDraft();
    expect(setResponse(local, c, 'UC-008-R2', completeReply)).toBe(local);
    const withdrawn = setConsent(draft(), c, 'proposal', circleDepartment, {}, 'revoked');
    expect(setResponse(withdrawn, c, 'UC-008-R2', completeReply)).toBe(withdrawn);
  });

  it('CM-08 requires separate confirmation, approvals and consent, and makes prior grants stale on edit', () => {
    let state = chooseGoal(withResponse(), c, 'proceed', 'do-work');
    expect(evaluatePlan(state, c, plan)?.status).toBe('conditional_missing_resource');
    state = confirmPurpose(confirmPurpose(state, 'worker', plan.purpose), 'organization', plan.purpose);
    expect(evaluatePlan(state, c, plan)?.status).toBe('ready_for_approval');
    state = decidePlan(state, c, plan, 'worker');
    expect(evaluatePlan(state, c, plan)?.status).toBe('ready_for_approval');
    state = decidePlan(state, c, plan, 'organization');
    expect(evaluatePlan(state, c, plan)?.status).toBe('approved');
    expect(projectCircle(state, c, 'plan', circleDepartment).fields).toEqual({});
    const shared = setConsent(state, c, 'plan', circleDepartment, { goal: plan.goal });
    expect(projectCircle(shared, c, 'plan', circleDepartment).fields).toEqual({ goal: plan.goal });
    const changedApproval = confirmPurpose(shared, 'organization', 'A different organization purpose');
    expect(projectCircle(changedApproval, c, 'plan', circleDepartment).fields).toEqual({});
    const changed = editDraft(shared, { whyNote: 'Keep the current workload stable.' });
    expect(changed.revision).toBeGreaterThan(shared.revision);
    expect(projectCircle(changed, c, 'plan', circleDepartment).fields).toEqual({});
  });

  it.each(['UC-003', 'UC-006', 'UC-010'])('CM-09 %s finishes privately without creating any organization fields', id => {
    const privateCase = { ...c, id, personOnlyRoute: true };
    const state = chooseGoal(editDraft(newCircle(privateCase), { whyNote: 'private canary' }), privateCase, 'hold');
    const attempted = setConsent(state, privateCase, 'proposal', circleDepartment, { goal: 'private canary' });
    expect(evaluatePlan(state, privateCase, plan)).toBeNull();
    expect(projectCircle(attempted, privateCase, 'proposal', circleDepartment).fields).toEqual({});
  });

  it('CM-10 refuses cross-case projection and isolates continuing cases', () => {
    const state = setConsent(draft(), c, 'proposal', circleDepartment, { goal: 'One team only' });
    const other = { ...c, id: 'UC-034' };
    expect(newCircle(other).responses).toEqual({});
    expect(projectCircle(state, other, 'proposal', circleDepartment).fields).toEqual({});
  });
});

describe('v0.8 Circle follow-up and observed state', () => {
  it('CM-11/12 enables all four requested paths and retains simultaneous deterioration, no delivery and no learning', () => {
    for (const track of ['wellbeing', 'learning', 'both', 'none'] as const) {
      const state = setFollowup(draft(), track, { wellbeing: 'Workload stays manageable', learning: 'Reusable approach', period: 'last shift' });
      expect(state.followup.choice).toBe(track);
    }
    const state = setFollowup(draft(), 'both', { wellbeing: 'Workload', learning: 'Reusable steps', period: 'last shift' });
    const recorded = addObservation(state, observation).observations[0];
    expect(recorded).toMatchObject({ organization: 'not_delivered', wellbeing: 'worse', learning: 'not_started', next: 'hold' });
    const declined = addObservation(setFollowup(state, 'none', state.followup.indicator), observation).observations[0];
    expect(declined).toMatchObject({ organization: 'not_delivered', wellbeing: 'unanswered', learning: 'unanswered' });
  });

  it('CM-13/14 records disagreement and additional observations without advancing the plan', () => {
    let state = setFollowup(approved(), 'wellbeing', { wellbeing: 'Workload', learning: '', period: 'last shift' });
    state = addObservation(state, { ...observation, phase: 'baseline', at: '2027-01-12', organization: 'delivered', wellbeing: 'unchanged' });
    const first = state.observations[0];
    const current = addObservation(state, { ...observation, wellbeing: 'improved' });
    expect(current.revision).toBe(state.revision);
    expect(current.observations[0]).toBe(first);
    expect(current.observations[1].id).not.toBe(first.id);
    expect(compareObservations(first, current.observations[1])).toMatchObject({ comparable: true, disagreement: true });
    const newPeriod = setFollowup(current, 'wellbeing', { wellbeing: 'Workload', learning: '', period: 'last week' });
    const different = addObservation(newPeriod, observation);
    expect(compareObservations(first, different.observations[2]).comparable).toBe(false);
    expect(compareObservations(first, different.observations[2]).disagreement).toBe(true);
  });

  it('CM-15 old plan consent cannot expose any observation or a newer record; a report can be shared explicitly', () => {
    let state = setConsent(approved(), c, 'plan', circleDepartment, { followUp: 'Plan review date' });
    state = setFollowup(state, 'both', { wellbeing: 'Workload', learning: 'Trial', period: 'last shift' });
    state = addObservation(state, { ...observation, learning: 'started', learningEvidence: 'Worker report of reading the materials' });
    const scope = { observationId: state.observations[0].id };
    expect(projectCircle(state, c, scope, circleDepartment).fields).toEqual({});
    state = setConsent(state, c, scope, circleDepartment, { followUp: 'Worker reports reading the materials' });
    expect(projectCircle(state, c, scope, circleDepartment).fields).toEqual({ followUp: 'Worker reports reading the materials' });
    state = addObservation(state, observation);
    expect(projectCircle(state, c, { observationId: state.observations[1].id }, circleDepartment).fields).toEqual({});
  });
});

it('PX-10 refuses deltas across plan, context, chronology or sharing boundaries', () => {
  let state = setFollowup(approved(), 'wellbeing', { wellbeing: 'Workload', learning: '', period: 'same month' });
  state = addObservation(state, { ...observation, phase: 'baseline', at: '2027-01-04' });
  state = addObservation(state, { ...observation, at: '2027-01-31' });
  const [first, current] = state.observations;
  expect(compareObservations(first, current, state).comparable).toBe(true);
  for (const patch of [{ planRevision: current.planRevision + 1 }, { orgContextVersion: current.orgContextVersion + 1 },
    { indicatorVersion: current.indicatorVersion + 1 }, { at: '2027-01-01' }, { track: 'none' as const }])
    expect(compareObservations(first, { ...current, ...patch }, state).comparable).toBe(false);
  state = setConsent(state, c, { observationId: first.id }, circleDepartment, { goal: 'Reported worse' });
  expect(compareObservations(first, current, state).comparable).toBe(false);
  state = setConsent(state, c, { observationId: current.id }, circleDepartment, { goal: 'Reported worse' });
  expect(compareObservations(first, current, state).comparable).toBe(true);
  state = setConsent(state, c, { observationId: current.id }, circleDepartment, {}, 'revoked');
  expect(compareObservations(first, current, state).comparable).toBe(false);
});
