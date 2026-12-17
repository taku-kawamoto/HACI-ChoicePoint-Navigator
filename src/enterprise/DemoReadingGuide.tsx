import { useLayoutEffect, useRef } from 'react';
import type { Language } from '../services/questions';
import { translation } from '../circle/text';
import { guideSelector, visibleGuideTarget } from './guide';
import { demoPrompt } from './readingPrompts';
import { WatchThinkDo } from './WatchThinkDo';

export function DemoReadingGuide({ lang, stage }: { lang: Language; stage: string }) {
  const host = useRef<HTMLDivElement>(null);
  const t = translation(lang);
  const prompt = demoPrompt(stage);
  useLayoutEffect(() => {
    const root = host.current?.closest('main');
    if (!root) return;
    const selector = guideSelector(stage);
    let marked: HTMLElement | undefined;
    const update = () => {
      const target = visibleGuideTarget(root, selector);
      if (target === marked) return;
      marked?.removeAttribute('data-reading-target');
      target?.setAttribute('data-reading-target', 'true');
      marked = target;
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['open', 'aria-pressed', 'hidden'] });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('resize', update);
      observer.disconnect();
      marked?.removeAttribute('data-reading-target');
    };
  }, [stage]);
  return <div ref={host} data-testid="pb-demo-reading">
    <WatchThinkDo lang={lang} watch={t(...prompt.watch)} think={t(...prompt.think)} action={t(...prompt.action)} />
  </div>;
}
