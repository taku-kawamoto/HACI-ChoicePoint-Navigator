export type PlaybackLocale = 'ja' | 'en';
export type PlaybackStatus = 'ready' | 'running' | 'paused' | 'completed' | 'error';
export type PlaybackPhase =
  | 'idle'
  | 'rebuilding'
  | 'preparing'
  | 'positioning'
  | 'prompt'
  | 'verifying'
  | 'loading-images'
  | 'comparison';

export interface PlaybackSnapshot {
  readonly status: PlaybackStatus;
  readonly phase: PlaybackPhase;
  readonly index: number;
  readonly target: string | null;
  readonly error: string | null;
  readonly locale: PlaybackLocale;
}

export interface PlaybackAction {
  target: string;
}

export interface PlaybackStep<Action extends PlaybackAction> {
  id: string;
  prepare: readonly Action[];
  operation: Action;
  after: readonly Action[];
}

export interface PlaybackAdapter<Action extends PlaybackAction, Step extends PlaybackStep<Action>> {
  /** Start a fresh auto-demo workspace and resolve when its new DOM is ready. */
  reset(signal: AbortSignal): void | Promise<void>;
  find(target: string, signal: AbortSignal): HTMLElement | Promise<HTMLElement>;
  position(element: HTMLElement, signal: AbortSignal): void | Promise<void>;
  /** Invoke the normal control handler synchronously. Any async wait belongs in verification. */
  perform(action: Action, element: HTMLElement): void;
  verifyAction?(action: Action, signal: AbortSignal, locale: PlaybackLocale): void | Promise<void>;
  verify(step: Step, signal: AbortSignal, locale: PlaybackLocale): void | Promise<void>;
  /** Verify the actual pair of images can be displayed before exposing comparison. */
  compare(step: Step, locale: PlaybackLocale, signal: AbortSignal): void | Promise<void>;
}

interface PlaybackOptions {
  locale: PlaybackLocale;
  promptMs?: number;
  compareMs?: number;
  /** Wait for the reader before the primary action and after its verified result. */
  manualAdvance?: boolean;
}

interface Run {
  generation: number;
  signal: AbortSignal;
}

interface Progress {
  cursor: number;
  committed: boolean;
  actionAuthorized: boolean;
  verified: boolean;
  showingComparison: boolean;
  comparisonRemaining: number;
}

const comparisonMinimum = 8000;
const abortError = () => new DOMException('Playback interrupted', 'AbortError');

function delay(ms: number, signal: AbortSignal, elapsed?: (duration: number) => void): Promise<void> {
  if (signal.aborted) return Promise.reject(abortError());
  if (ms <= 0) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const started = Date.now();
    const timer = setTimeout(() => finish(false), ms);

    function finish(interrupted: boolean) {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      elapsed?.(Math.min(ms, Math.max(0, Date.now() - started)));
      if (interrupted) reject(abortError());
      else resolve();
    }

    function abort() {
      finish(true);
    }

    signal.addEventListener('abort', abort, { once: true });
  });
}

/** Coordinates a single synthetic tour. It never reads or saves the hands-on workspace. */
export class Playback<Action extends PlaybackAction, Step extends PlaybackStep<Action>> {
  private snapshot: PlaybackSnapshot;
  private readonly listeners = new Set<() => void>();
  private readonly promptMs: number;
  private readonly compareMs: number;
  private manualAdvance: boolean;
  private controller: AbortController | null = null;
  private generation = 0;
  private disposed = false;

  private stepIndex = 0;
  private replayTarget: number | null = null;
  private resetPending = false;
  private stopAtComparison = false;
  private progress: Progress;

  constructor(
    private readonly steps: readonly Step[],
    private readonly adapter: PlaybackAdapter<Action, Step>,
    options: PlaybackOptions,
  ) {
    this.promptMs = Math.max(0, options.promptMs ?? 1200);
    this.compareMs = Math.max(comparisonMinimum, options.compareMs ?? comparisonMinimum);
    this.manualAdvance = options.manualAdvance ?? false;
    this.progress = this.newProgress();
    this.snapshot = { status: 'ready', phase: 'idle', index: 0, target: null, error: null, locale: options.locale };
  }

  getSnapshot = (): PlaybackSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    if (!this.disposed) this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  start() {
    if (this.snapshot.status === 'ready') this.rebuild(0, false);
  }

  setManualAdvance(value: boolean) {
    this.manualAdvance = value;
  }

  pause() {
    if (this.snapshot.status !== 'running' && this.snapshot.status !== 'paused') return;
    this.interrupt();
    this.publish({ status: 'paused' });
  }

  resume() {
    if (this.snapshot.status !== 'paused' || this.disposed) return;
    if (this.manualAdvance && this.snapshot.phase === 'comparison' && this.progress.verified) {
      if (this.snapshot.index + 1 < this.steps.length) this.next();
      else this.publish({ status: 'completed' });
      return;
    }
    if (this.manualAdvance && this.snapshot.phase === 'prompt') this.progress.actionAuthorized = true;
    this.interrupt();
    const generation = this.generation;
    this.publish({ status: 'running' });
    this.launch(generation, run => this.run(run));
  }

  previous() {
    if (this.snapshot.status !== 'ready' && this.snapshot.index > 0) {
      this.rebuild(this.snapshot.index - 1, true);
    }
  }

  next() {
    if (this.snapshot.status !== 'ready' && this.snapshot.index + 1 < this.steps.length) {
      this.rebuild(this.snapshot.index + 1, true);
    }
  }

  restart() {
    this.rebuild(0, false);
  }

  retry() {
    if (this.snapshot.status === 'error') this.rebuild(this.snapshot.index, true);
  }

  changeLanguage(locale: PlaybackLocale) {
    if (this.disposed || this.snapshot.locale === locale) return;
    const { status } = this.snapshot;
    if (status === 'ready') {
      this.publish({ locale });
      return;
    }

    this.interrupt();
    if (this.progress.verified && !this.resetPending && this.stepIndex === this.snapshot.index) {
      // Keep the operation and its verification checkpoint, but hide stale-language images.
      this.progress.showingComparison = false;
      this.progress.comparisonRemaining = this.compareMs;
      const generation = this.generation;
      this.publish({ locale, status: 'paused', phase: 'loading-images', error: null });
      this.launch(generation, async run => {
        await this.loadComparison(this.steps[this.stepIndex], run);
        this.guard(run);
        this.replayTarget = null;
        this.stopAtComparison = false;
      });
      return;
    }

    this.publish({ locale, status: status === 'error' ? 'error' : 'paused' });
  }

  dispose() {
    this.disposed = true;
    this.interrupt();
    this.listeners.clear();
  }

  private newProgress(): Progress {
    return { cursor: 0, committed: false, actionAuthorized: false, verified: false, showingComparison: false, comparisonRemaining: this.compareMs };
  }

  private publish(change: Partial<PlaybackSnapshot>) {
    if (this.disposed) return;
    this.snapshot = { ...this.snapshot, ...change };
    for (const listener of this.listeners) listener();
  }

  private interrupt() {
    this.generation += 1;
    this.controller?.abort();
    this.controller = null;
  }

  private isCurrent(run: Run): boolean {
    return !this.disposed && this.generation === run.generation && !run.signal.aborted;
  }

  private guard(run: Run) {
    if (!this.isCurrent(run)) throw abortError();
  }

  private launch(generation: number, work: (run: Run) => Promise<void>) {
    if (this.disposed || this.generation !== generation) return;
    const controller = new AbortController();
    this.controller = controller;
    const run = { generation: ++this.generation, signal: controller.signal };
    void work(run).catch((error: unknown) => {
      if (!this.isCurrent(run)) return;
      this.publish({
        status: 'error', target: null,
        error: error instanceof Error ? error.message : 'Playback step failed',
      });
    }).finally(() => {
      if (this.controller === controller) this.controller = null;
    });
  }

  private rebuild(target: number, stopAtComparison: boolean) {
    if (this.disposed) return;
    this.interrupt();
    this.stepIndex = 0;
    this.replayTarget = target;
    this.stopAtComparison = stopAtComparison;
    this.resetPending = true;
    this.progress = this.newProgress();
    const generation = this.generation;
    this.publish({ index: target, status: 'running', phase: 'rebuilding', target: null, error: null });
    this.launch(generation, run => this.run(run));
  }

  private async run(run: Run) {
    if (this.resetPending) {
      await this.adapter.reset(run.signal);
      this.guard(run);
      this.resetPending = false;
    }

    while (this.stepIndex < this.steps.length) {
      const step = this.steps[this.stepIndex];
      const show = this.replayTarget === null || this.stepIndex === this.replayTarget;
      const finished = await this.executeStep(step, show, run);
      this.guard(run);
      if (!finished) return;

      if (show) {
        this.replayTarget = null;
        if (this.stopAtComparison || this.manualAdvance) {
          this.stopAtComparison = false;
          this.publish({ status: 'paused' });
          return;
        }

        const progress = this.progress;
        await delay(progress.comparisonRemaining, run.signal, elapsed => {
          progress.comparisonRemaining = Math.max(0, progress.comparisonRemaining - elapsed);
        });
        this.guard(run);

        if (this.stepIndex + 1 >= this.steps.length) break;
      }

      this.stepIndex += 1;
      this.progress = this.newProgress();
      if (this.replayTarget === null || this.stepIndex === this.replayTarget) {
        this.publish({ index: this.stepIndex, phase: 'preparing', target: null });
      }
    }

    this.publish({ status: 'completed' });
  }

  private async executeStep(step: Step, show: boolean, run: Run) {
    const actions = [...step.prepare, step.operation, ...step.after];
    const progress = this.progress;
    while (progress.cursor < actions.length) {
      this.guard(run);
      const action = actions[progress.cursor];
      const isPrimary = progress.cursor === step.prepare.length;
      if (!progress.committed) {
        let element = await this.adapter.find(action.target, run.signal);
        this.guard(run);

        if (show && isPrimary) {
          this.publish({ phase: 'positioning', target: action.target });
          this.guard(run);
          await this.adapter.position(element, run.signal);
          this.guard(run);
          this.publish({ phase: 'prompt' });
          if (this.manualAdvance && !progress.actionAuthorized) {
            this.publish({ status: 'paused' });
            return false;
          }
          if (!this.manualAdvance && !this.stopAtComparison) await delay(this.promptMs, run.signal);
          this.guard(run);
          if (element.isConnected === false) {
            element = await this.adapter.find(action.target, run.signal);
            this.guard(run);
          }
        }

        // Set this before invoking the handler in case it interrupts the tour synchronously.
        progress.committed = true;
        this.adapter.perform(action, element);
      }

      if (show && isPrimary) this.publish({ phase: 'verifying' });
      this.guard(run);
      await this.adapter.verifyAction?.(action, run.signal, this.snapshot.locale);
      this.guard(run);
      progress.cursor += 1;
      progress.committed = false;
    }

    if (!progress.verified) {
      if (show) this.publish({ phase: 'verifying' });
      this.guard(run);
      await this.adapter.verify(step, run.signal, this.snapshot.locale);
      this.guard(run);
      progress.verified = true;
    }

    if (show && !progress.showingComparison) await this.loadComparison(step, run);
    return true;
  }

  private async loadComparison(step: Step, run: Run) {
    this.publish({ phase: 'loading-images' });
    this.guard(run);
    await this.adapter.compare(step, this.snapshot.locale, run.signal);
    this.guard(run);
    this.progress.showingComparison = true;
    this.publish({ phase: 'comparison' });
  }
}
