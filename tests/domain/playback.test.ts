import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Playback, type PlaybackAdapter } from '../../src/demo/playback';

type Action = { target: string };
type Step = {
  id: string;
  prepare: Action[];
  operation: Action;
  after: Action[];
};

const steps: Step[] = [
  { id: 'goals', prepare: [{ target: 'goal-open' }], operation: { target: 'goal-order' }, after: [] },
  { id: 'agree', prepare: [{ target: 'worker-approve' }], operation: { target: 'manager-approve' }, after: [{ target: 'worker-view' }] },
  { id: 'share', prepare: [], operation: { target: 'grant-share' }, after: [] },
];

function setup(overrides: Partial<PlaybackAdapter<Action, Step>> = {}, options: { manualAdvance?: boolean } = {}) {
  const operations: string[] = [];
  const adapter: PlaybackAdapter<Action, Step> = {
    reset: vi.fn(() => { operations.length = 0; }),
    find: vi.fn(() => ({} as HTMLElement)),
    position: vi.fn(),
    perform: vi.fn(operation => { operations.push(operation.target); }),
    verifyAction: vi.fn(),
    verify: vi.fn(),
    compare: vi.fn(),
    ...overrides,
  };
  return { playback: new Playback(steps, adapter, { locale: 'ja', promptMs: 400, ...options }), adapter, operations };
}

const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);

function heldCall() {
  let finish!: () => void;
  const waiting = new Promise<void>(resolve => { finish = resolve; });
  return { waiting, finish };
}

describe('v0.4 playback control', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('stops an unfinished scroll and resumes the pending operation at most once', async () => {
    const originalScroll = heldCall();
    let originalSignal: AbortSignal | undefined;
    const position = vi.fn<PlaybackAdapter<Action, Step>['position']>()
      .mockImplementationOnce((_, signal) => { originalSignal = signal; return originalScroll.waiting; })
      .mockImplementation(() => undefined);
    const { playback, operations } = setup({ position });
    playback.start();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'running', phase: 'positioning', index: 0 });
    playback.pause();
    expect(originalSignal?.aborted).toBe(true);
    originalScroll.finish();
    await tick(30_000);
    expect(operations).toEqual(['goal-open']);

    playback.resume();
    await tick(400);
    expect(playback.getSnapshot()).toMatchObject({ status: 'running', phase: 'comparison', index: 0 });
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.dispose();
  });

  it('does not run an operation twice when verification resolves after pause', async () => {
    const originalVerification = heldCall();
    const verifyAction = vi.fn<NonNullable<PlaybackAdapter<Action, Step>['verifyAction']>>()
      .mockImplementationOnce(() => undefined)
      .mockImplementationOnce(() => originalVerification.waiting)
      .mockImplementation(() => undefined);
    const { playback, operations } = setup({ verifyAction });
    playback.start();
    await tick(400);
    expect(playback.getSnapshot().phase).toBe('verifying');
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.pause();
    originalVerification.finish();
    await tick(20_000);
    playback.resume();
    await tick();
    expect(playback.getSnapshot().phase).toBe('comparison');
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.dispose();
  });

  it('gives the comparison at least eight active seconds and freezes it when paused', async () => {
    const { playback } = setup();
    playback.start();
    await tick(400 + 7000);
    expect(playback.getSnapshot()).toMatchObject({ phase: 'comparison', index: 0 });
    playback.pause();
    await tick(10_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 0 });
    playback.resume();
    await tick(999);
    expect(playback.getSnapshot().index).toBe(0);
    await tick(1);
    expect(playback.getSnapshot().index).toBe(1);
    playback.dispose();
  });

  it('reconstructs preceding checkpoints on navigation and leaves only a single set of events', async () => {
    const { playback, adapter, operations } = setup();
    playback.start();
    await tick(400);
    playback.pause();
    playback.next();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 1 });
    expect(operations).toEqual(['goal-open', 'goal-order', 'worker-approve', 'manager-approve', 'worker-view']);
    playback.previous();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', index: 0 });
    expect(operations).toEqual(['goal-open', 'goal-order']);

    playback.next();
    playback.next();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 2 });
    expect(operations).toEqual(['goal-open', 'goal-order', 'worker-approve', 'manager-approve', 'worker-view', 'grant-share']);
    expect(vi.mocked(adapter.compare).mock.calls.map(([step]) => step.id)).toEqual(['goals', 'agree', 'goals', 'share']);
    playback.dispose();
  });

  it('loads the localized image pair while paused and does not repeat committed approvals', async () => {
    const englishImages = heldCall();
    let imageSignal: AbortSignal | undefined;
    const compare = vi.fn<PlaybackAdapter<Action, Step>['compare']>((_, locale, signal) => {
      if (locale === 'en') { imageSignal = signal; return englishImages.waiting; }
    });
    const { playback, operations } = setup({ compare });
    playback.start();
    await tick(400);
    playback.next();
    await tick();
    const versionEvents = operations.slice();
    playback.changeLanguage('en');
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'loading-images', locale: 'en', index: 1 });
    expect(imageSignal?.aborted).toBe(false);
    englishImages.finish();
    await tick(12_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', locale: 'en', index: 1 });
    expect(operations).toEqual(versionEvents);
    playback.dispose();
  });

  it('reports failed targets or images and retries by rebuilding the checkpoint', async () => {
    const compare = vi.fn<PlaybackAdapter<Action, Step>['compare']>()
      .mockRejectedValueOnce(new Error('missing image'))
      .mockImplementation(() => undefined);
    const find = vi.fn<PlaybackAdapter<Action, Step>['find']>()
      .mockRejectedValueOnce(new Error('missing control'))
      .mockImplementation(() => ({} as HTMLElement));
    const { playback, operations } = setup({ find, compare });
    playback.start();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'error', error: 'missing control', index: 0 });
    playback.retry();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'error', error: 'missing image', index: 0 });
    playback.retry();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 0, error: null });
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.dispose();
  });

  it('stops on a failed postcondition before admitting images or advancing', async () => {
    const verify = vi.fn<PlaybackAdapter<Action, Step>['verify']>().mockRejectedValueOnce(new Error('state mismatch'));
    const { playback, operations, adapter } = setup({ verify });
    playback.start();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'error', index: 0, error: 'state mismatch' });
    expect(adapter.compare).not.toHaveBeenCalled();
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.dispose();
  });

  it('honors a reentrant cancellation subscriber before work begins', async () => {
    const { playback, adapter, operations } = setup();
    const unsubscribe = playback.subscribe(() => {
      if (playback.getSnapshot().status === 'running') playback.pause();
    });
    playback.start();
    await tick(30_000);
    expect(playback.getSnapshot().status).toBe('paused');
    expect(adapter.reset).not.toHaveBeenCalled();
    expect(operations).toEqual([]);
    unsubscribe();
    playback.resume();
    await tick(400);
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.dispose();
  });

  it('restarts from a clean case and disposal rejects old asynchronous updates', async () => {
    const previousImages = heldCall();
    const compare = vi.fn<PlaybackAdapter<Action, Step>['compare']>()
      .mockImplementationOnce(() => previousImages.waiting)
      .mockImplementation(() => undefined);
    const { playback, operations } = setup({ compare });
    playback.start();
    await tick(400);
    expect(playback.getSnapshot().phase).toBe('loading-images');
    playback.restart();
    await tick(400);
    previousImages.finish();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ status: 'running', phase: 'comparison', index: 0 });
    expect(operations).toEqual(['goal-open', 'goal-order']);

    const snapshot = playback.getSnapshot();
    playback.dispose();
    await tick(300_000);
    expect(playback.getSnapshot()).toBe(snapshot);
    expect(operations).toEqual(['goal-open', 'goal-order']);
  });

  it('does not navigate beyond the last completed comparison', async () => {
    const { playback, operations } = setup();
    playback.start();
    await tick(3 * (8000 + 400));
    expect(playback.getSnapshot()).toMatchObject({ status: 'completed', phase: 'comparison', index: 2 });
    expect(operations.filter(operation => operation === 'grant-share')).toHaveLength(1);
    playback.next();
    await tick(1000);
    expect(playback.getSnapshot().status).toBe('completed');
    playback.dispose();
  });
});

describe('reader-paced tutorial gates', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('waits for explicit action and result acknowledgement at each checkpoint', async () => {
    const { playback, adapter, operations } = setup({}, { manualAdvance: true });
    playback.start();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'prompt', index: 0 });
    expect(operations).toEqual(['goal-open']);
    expect(adapter.compare).not.toHaveBeenCalled();

    playback.resume();
    // A repeated click cannot authorize or execute the same operation twice.
    playback.resume();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 0 });
    expect(operations).toEqual(['goal-open', 'goal-order']);

    playback.next();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'prompt', index: 1 });
    expect(operations).toEqual(['goal-open', 'goal-order', 'worker-approve']);
    playback.resume();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 1 });
    expect(operations).toEqual(['goal-open', 'goal-order', 'worker-approve', 'manager-approve', 'worker-view']);
    playback.dispose();
  });

  it('does not expose a reader result until the real action and comparison have been verified', async () => {
    const pendingVerification = heldCall();
    const pendingImages = heldCall();
    const { playback, adapter, operations } = setup({
      verify: vi.fn(() => pendingVerification.waiting),
      compare: vi.fn(() => pendingImages.waiting),
    }, { manualAdvance: true });
    playback.start();
    await tick();
    playback.resume();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'running', phase: 'verifying', index: 0 });
    expect(operations).toEqual(['goal-open', 'goal-order']);
    expect(adapter.compare).not.toHaveBeenCalled();

    pendingVerification.finish();
    await tick();
    expect(playback.getSnapshot()).toMatchObject({ phase: 'loading-images', index: 0 });
    pendingImages.finish();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'comparison', index: 0 });
    expect(operations).toEqual(['goal-open', 'goal-order']);
    playback.dispose();
  });

  it('keeps an unexecuted action gated when its language changes or an earlier step is revisited', async () => {
    const { playback, operations } = setup({}, { manualAdvance: true });
    playback.start();
    await tick();
    playback.changeLanguage('en');
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'prompt', locale: 'en', index: 0 });
    expect(operations).toEqual(['goal-open']);
    playback.resume();
    await tick();
    playback.next();
    await tick();
    playback.previous();
    await tick(30_000);
    expect(playback.getSnapshot()).toMatchObject({ status: 'paused', phase: 'prompt', locale: 'en', index: 0 });
    expect(operations).toEqual(['goal-open']);
    playback.dispose();
  });
});
