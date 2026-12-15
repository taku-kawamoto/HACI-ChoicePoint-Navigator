import type { PlaybackAdapter } from './playback';
import { tourImagePath, type TourCondition, type TourOperation, type TourStep } from './tourScript';
import type { Language } from '../services/questions';

export const tourTarget = (root: HTMLElement | null, id: string) =>
  root?.querySelector<HTMLElement>(`[data-demo-target="${CSS.escape(id)}"]`) ?? null;

const interrupted = () => new DOMException('Tour interrupted', 'AbortError');

function waitFor<T>(read: () => T | null, signal: AbortSignal, description: string): Promise<T> {
  if (signal.aborted) return Promise.reject(interrupted());
  return new Promise((resolve, reject) => {
    let frame = 0;
    const timeout = window.setTimeout(() => finish(new Error(description), null), 5000);

    function finish(error: Error | null, value: T | null) {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      signal.removeEventListener('abort', abort);
      if (error) reject(error);
      else if (value !== null) resolve(value);
    }
    const abort = () => finish(interrupted(), null);

    function check() {
      try {
        const value = read();
        if (value !== null) finish(null, value);
        else frame = requestAnimationFrame(check);
      } catch (error) {
        finish(error instanceof Error ? error : new Error(description), null);
      }
    }

    signal.addEventListener('abort', abort, { once: true });
    check();
  });
}

function matches(element: HTMLElement | null, condition: TourCondition, lang: Language) {
  const requested = typeof condition.value === 'object' ? condition.value[lang] : condition.value;
  switch (condition.kind) {
    case 'exists': return (element?.getClientRects().length ?? 0) > 0;
    case 'missing': return element === null;
    case 'text': return element !== null && element.textContent.includes(String(requested)) !== !!condition.negate;
    case 'attribute': return condition.name !== undefined && element?.getAttribute(condition.name) === requested;
    case 'value': return (element instanceof HTMLSelectElement || element instanceof HTMLInputElement) && element.value === requested;
    case 'checked': return element instanceof HTMLInputElement && element.checked === requested;
    case 'disabled': return (element instanceof HTMLInputElement || element instanceof HTMLButtonElement || element instanceof HTMLSelectElement)
      && element.disabled === requested;
  }
}

function invokeOperation(action: TourOperation, element: HTMLElement) {
  if (element.matches(':disabled')) throw new Error('Control disabled');
  switch (action.kind) {
    case 'click':
      element.click();
      break;
    case 'select':
      if (!(element instanceof HTMLSelectElement) || action.value === undefined || !Array.from(element.options).some(option => option.value === action.value && !option.disabled)) {
        throw new Error('Option unavailable');
      }
      element.value = action.value;
      element.dispatchEvent(new Event('change', { bubbles: true }));
      break;
    case 'check':
      if (!(element instanceof HTMLInputElement) || element.type !== 'checkbox') throw new Error('Checkbox unavailable');
      if (!element.checked) element.click();
      break;
  }
}

function scrollToControl(element: HTMLElement, signal: AbortSignal, toolbar: HTMLElement | null) {
  if (signal.aborted) return Promise.reject(interrupted());
  const top = toolbar?.getBoundingClientRect().bottom ?? 0;
  const start = window.scrollY;
  const desired = Math.max(0, start + element.getBoundingClientRect().top - top - 42);
  const end = Math.min(desired, document.documentElement.scrollHeight - innerHeight);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || Math.abs(start - end) < 3) {
    window.scrollTo({ top: end, behavior: 'instant' });
    return Promise.resolve();
  }

  return new Promise<void>((resolve, reject) => {
    const started = performance.now();
    let frame = requestAnimationFrame(tick);
    function finish(aborted: boolean) {
      cancelAnimationFrame(frame);
      signal.removeEventListener('abort', abort);
      if (aborted) reject(interrupted());
      else resolve();
    }
    const abort = () => finish(true);
    signal.addEventListener('abort', abort, { once: true });
    function tick(now: number) {
      const ratio = Math.min(1, (now - started) / 480);
      window.scrollTo({ top: start + (end - start) * (1 - (1 - ratio) ** 3), behavior: 'instant' });
      if (ratio === 1) finish(false);
      else frame = requestAnimationFrame(tick);
    }
  });
}

export const comparisonUrl = (id: string, lang: Language, phase: 'before' | 'after') =>
  new URL(import.meta.env.BASE_URL + tourImagePath(id, lang, phase), document.baseURI).href;

async function loadImage(src: string, signal: AbortSignal) {
  if (signal.aborted) throw interrupted();
  const image = new Image();
  image.src = src;
  let abort: () => void = () => {};
  let timeout = 0;
  const cancelled = new Promise<never>((_, reject) => {
    abort = () => reject(interrupted());
    signal.addEventListener('abort', abort, { once: true });
    timeout = window.setTimeout(() => reject(new Error('Comparison image timed out')), 7000);
  });
  try {
    await Promise.race([image.decode(), cancelled]);
    if (image.naturalWidth === 0 || image.naturalHeight === 0) throw new Error('Invalid comparison image');
  } catch {
    if (signal.aborted) throw interrupted();
    throw new Error('Comparison image unavailable');
  } finally {
    image.removeAttribute('src');
    window.clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}

export function workspaceAdapter(
  root: () => HTMLElement | null,
  toolbar: () => HTMLElement | null,
  reset: (signal: AbortSignal) => void | Promise<void>,
): PlaybackAdapter<TourOperation, TourStep> {
  const verify = async (conditions: readonly TourCondition[], signal: AbortSignal, lang: Language) => {
    if (conditions.length) await waitFor(() =>
      conditions.every(condition => matches(tourTarget(root(), condition.target), condition, lang)) ? true : null,
    signal, 'Expected state did not appear');
  };
  return {
    reset,
    find: (id, signal) => waitFor(() => {
      const element = tourTarget(root(), id);
      return element?.getClientRects().length ? element : null;
    }, signal, 'Target did not appear'),
    position: (element, signal) => scrollToControl(element, signal, toolbar()),
    perform: invokeOperation,
    verifyAction: (action, signal, lang) => verify(action.expect ?? [], signal, lang),
    verify: (step, signal, lang) => verify(step.expect, signal, lang),
    compare: async (step, lang, signal) => {
      await Promise.all(['before', 'after'].map(side =>
        loadImage(comparisonUrl(step.id, lang, side as 'before' | 'after'), signal)));
    },
  };
}
