import { expect, it } from 'vitest';
import { scenarioTrajectory } from '../../src/demo/trajectoryModel';

it('T18 protects planned/observed separation, partial axes and unavailable WebGL in demo data', () => {
  const unapproved = scenarioTrajectory('nurse', { approved: false, ready: true, webgl: true });
  expect(unapproved.find(row => row.context.stage === 'personal-after')?.view.coordinate).not.toBeNull();
  expect(unapproved.find(row => row.context.stage === 'negotiated-after')?.view.coordinate).toBeNull();
  expect(unapproved.find(row => row.context.stage === 'observed-after')?.context.valueKind).toBe('observed');
  expect(unapproved.find(row => row.context.stage === 'beyond')?.view.coordinate).toBeNull();

  const partial = scenarioTrajectory('hrbp', { approved: true, ready: true, webgl: true });
  expect(partial.find(row => row.context.stage === 'negotiated-after')?.view.coordinate).not.toBeNull();
  expect(partial.find(row => row.context.stage === 'observed-after')?.view.coordinate).toBeNull();
  const fallback = scenarioTrajectory('nurse', { approved: true, ready: true, webgl: false });
  expect(fallback.every(row => row.view.coordinate === null && row.view.distribution.length === 3)).toBe(true);
});

it.each([
  { role: 'nurse', zScores: [3, 3, 3], coordinate: [3.5, 8 / 3, 3] },
  { role: 'hrbp', zScores: [2, 3, 4], coordinate: [3.25, 8 / 3, 3] },
  { role: 'development', zScores: [2, 3, 4], coordinate: [3.25, 7 / 3, 3] },
] as const)('renders the complete Organizational After for $role with the correct evidence owners', ({ role, zScores, coordinate }) => {
  const trajectory = scenarioTrajectory(role, { approved: false, ready: true, webgl: true });
  const organization = trajectory.find(row => row.context.stage === 'organizational-after')!;
  const personal = trajectory.find(row => row.context.stage === 'personal-after')!;

  const zAxis = organization.view.rows.find(row => row.axis === 'Z')!;
  expect(zAxis.items.map(item => item.score)).toEqual(zScores);
  expect(zAxis.missingItemIds).toEqual([]);
  expect(organization.view.rows.map(row => row.coverage)).toEqual([1, 1, 1]);
  expect(organization.view.coordinate).toEqual(coordinate);

  const organizationEvidence = organization.evidence.filter(record => record.id.includes('Z-OPP'));
  expect(organizationEvidence.map(record => [record.kind, record.actor, record.reviewerRole])).toEqual(
    zScores.map(score => [score >= 3 ? 'resource' : 'org-proposal', 'organization', 'authorized-org']),
  );

  const conditions = organization.evidence.filter(record => record.id.includes('Y-COND'));
  expect(conditions.map(record => [record.kind, record.actor, record.reviewerRole])).toEqual(
    Array.from({ length: 3 }, () => ['person-goal', 'self', 'person']),
  );

  expect(personal.evidence.find(record => record.id.endsWith('Z-OPP-03'))).toMatchObject({
    kind: 'person-goal', actor: 'self', reviewerRole: 'person',
  });
});
