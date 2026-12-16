import type { ReactNode } from 'react';
import type { Language } from '../services/questions';
import { translation } from './text';

export const tones = [
  { id: 'blue', ja: 'ブルー', en: 'Blue', accent: '#1D4ED8', tint: '#EFF4FF' },
  { id: 'teal', ja: 'ティール', en: 'Teal', accent: '#0F766E', tint: '#EDF8F6' },
  { id: 'green', ja: 'グリーン', en: 'Green', accent: '#15803D', tint: '#EEF8F0' },
  { id: 'amber', ja: 'アンバー', en: 'Amber', accent: '#B45309', tint: '#FFF5E8' },
  { id: 'rose', ja: 'ローズ', en: 'Rose', accent: '#BE123C', tint: '#FFF0F4' },
  { id: 'violet', ja: 'バイオレット', en: 'Violet', accent: '#7C3AED', tint: '#F5F0FF' },
] as const;

export function CirclePalette({ lang, value, onChange }: { lang: Language; value: string; onChange: (color: string) => void }) {
  const t = translation(lang);
  return <fieldset className="circle-palette"><legend>{t('画面の色（任意）', 'Display color (optional)')}</legend>
    <div className="circle-swatches">{tones.map(entry => <button key={entry.id} type="button"
      aria-pressed={value === entry.id} data-color={entry.id} onClick={() => onChange(value === entry.id ? '' : entry.id)}>
      <span className="circle-swatch" aria-hidden="true">{value === entry.id && '✓'}</span>{entry[lang]}</button>)}</div>
    <p className="circle-small">{t('選んだ色は本人画面の表示に使います。', 'Choose a color for the worker’s display.')}</p>
  </fieldset>;
}

export function ChoiceCard({ value, active, onClick, children, support }: {
  value: string; active: boolean; onClick: () => void; children: ReactNode; support?: ReactNode;
}) {
  return <div className="circle-option-wrap"><button className="circle-option" type="button" data-value={value} value={value} aria-pressed={active} onClick={onClick}>
    <strong>{children}</strong>{support && <span className="circle-option-note">{support}</span>}
    {active && <span className="circle-checkmark" aria-hidden="true">✓</span>}
  </button></div>;
}
