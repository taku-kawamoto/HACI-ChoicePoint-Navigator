import { WatchThinkDo } from './WatchThinkDo';
import { screenPrompt } from './readingPrompts';
import { useLayoutEffect, useRef, useState } from 'react';
import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import type { Account } from './case';
import { manualGuidance } from './manualGuidance';
import './manualGuide.css';

interface Props {
  page: string;
  role: Account;
  lang: Language;
  visible: boolean;
  toggle: () => void;
}

export function ManualGuide({ page, role, lang, visible, toggle }: Props) {
  const host = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(-1);
  const [aboveViewport, setAboveViewport] = useState(false);
  const [peek, setPeek] = useState(false);
  const floating = useRef<HTMLDivElement>(null);
  const guide = manualGuidance[page];
  const t = translation(lang);

  useLayoutEffect(() => {
    const guideBox = host.current;
    if (!guideBox) return;
    const update = () => {
      const above = guideBox.getBoundingClientRect().bottom <= 0;
      setAboveViewport(above);
      if (!above) setPeek(false);
    };
    update();
    const resize = new ResizeObserver(update);
    resize.observe(guideBox);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [guide]);

  useLayoutEffect(() => {
    if (!peek) return;
    const dismiss = (event: PointerEvent) => {
      if (!floating.current?.contains(event.target as Node)) setPeek(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPeek(false);
    };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [peek]);

  useLayoutEffect(() => {
    const session = host.current?.closest('.pb');
    if (!session || (!visible && !peek) || !guide) return;
    let highlighted: HTMLElement | undefined;
    function refresh() {
      // Use only controls from the mounted, authorized view. In particular, a blank
      // board cannot reveal whether a case exists or which grant is missing.
      let next: HTMLElement | undefined;
      const found = guide.cues.findIndex(cue => {
        if (cue.role && cue.role !== role) return false;
        if (cue.when && !session!.querySelector(cue.when)) return false;
        next = [...session!.querySelectorAll<HTMLElement>(cue.target)].find(node =>
          !node.matches(':disabled, [aria-disabled="true"]') && (typeof node.checkVisibility === 'function' ? node.checkVisibility() : node.getClientRects().length > 0));
        return Boolean(next);
      });
      if (next !== highlighted) {
        highlighted?.removeAttribute('data-manual-next');
        next?.setAttribute('data-manual-next', 'true');
        highlighted = next;
      }
      setIndex(found);
    }
    refresh();
    // Editors own transient drafts. Their rendered controls expose readiness without
    // sending draft values, notes or raw records to the guide.
    const observer = new MutationObserver(refresh);
    observer.observe(session, { subtree: true, childList: true, attributes: true,
      attributeFilter: ['disabled', 'aria-disabled', 'aria-pressed', 'open', 'data-guide-recipient',
        'data-guide-peer', 'data-guide-external', 'data-guide-cycle-peer', 'data-guide-cycle-approved',
        'data-guide-period-locked', 'data-guide-track-paused', 'data-guide-agenda'] });
    session.addEventListener('input', refresh);
    session.addEventListener('change', refresh);
    return () => {
      observer.disconnect();
      session.removeEventListener('input', refresh);
      session.removeEventListener('change', refresh);
      highlighted?.removeAttribute('data-manual-next');
    };
  }, [guide, role, visible, peek]);

  if (!guide) return null;
  const next = guide.cues[index];
  const prompt = screenPrompt(page, role);
  const instructions = (compact: boolean) => <>
    <WatchThinkDo lang={lang} watch={t(...prompt.watch)} think={t(...prompt.think)}
      action={<span data-testid={compact ? undefined : 'pb-manual-next-text'} aria-live={compact || !peek ? 'polite' : 'off'}>
        {next ? t(...next.instruction) : t('この画面に表示された内容を確認してください。', 'Review the content visible on this screen.')}
      </span>} />
    <details className="manual-guide-detail">
      <summary>{t('目的と完了条件', 'Purpose and completion criteria')}</summary>
      <p>{t(...guide.purpose)} {t(...guide.complete)}</p>
    </details>
  </>;
  return <>
    <aside className="manual-guide" ref={host} data-testid="pb-manual-guide"
      aria-label={t('この画面のご案内', 'Guide for this screen')} data-expanded={visible}>
      <div className="manual-guide-heading">
        <strong>{t('この画面のご案内', 'Guide for this screen')}</strong>
        <button type="button" className="quiet" aria-expanded={visible} aria-controls="pb-manual-instructions"
          data-testid="pb-guide-toggle" onClick={toggle}>{visible ? t('案内を閉じる', 'Hide guidance') : t('案内を表示する', 'Show guidance')}</button>
      </div>
      <div id="pb-manual-instructions" hidden={!visible}>
        {visible && instructions(false)}
      </div>
    </aside>
    {aboveViewport && <div className="manual-guide-float" ref={floating}>
      <button className="manual-guide-chip" data-testid="pb-guide-chip" type="button"
        aria-controls="pb-guide-peek" aria-expanded={peek}
        onClick={() => setPeek(open => !open)}>{t('ガイド', 'Guide')}</button>
      <aside id="pb-guide-peek" hidden={!peek} className="manual-guide-peek"
        aria-label={t('この画面のご案内', 'Guide for this screen')} data-testid="pb-guide-peek">
        {peek && instructions(true)}
      </aside>
    </div>}
  </>;
}
