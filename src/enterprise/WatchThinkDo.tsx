import type { ReactNode } from 'react';
import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import './readingCues.css';

interface ReadingCues {
  lang: Language;
  watch: string;
  think: string;
  action: ReactNode;
}

export function WatchThinkDo({ lang, watch, think, action }: ReadingCues) {
  const t = translation(lang);
  return <dl className="reading-cues" aria-label={t('この画面の見方と操作', 'How to read and use this screen')}>
    <div><dt lang="en">WATCH</dt><dd>{watch}</dd></div>
    <div><dt lang="en">THINK</dt><dd>{think}</dd></div>
    <div><dt lang="en">DO</dt><dd>{action}</dd></div>
  </dl>;
}
