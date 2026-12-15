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
