import { useState } from 'react';
import type { ShareField } from '../domain/access';
import type { Language } from '../services/questions';
import type { CatalogCase } from './catalog';
import { circleDepartment, projectCircle, setConsent, type CircleScope, type CircleState } from './model';
import { translation } from './text';

export type ShareValues = Partial<Record<ShareField, string>>;
export const hrRecipient = { id: 'circle-hr', role: 'hr' } as const;

export function ScopeControls({ lang, state, item, scope, values, labels, enabled = true, change }: {
  lang: Language; state: CircleState; item: CatalogCase; scope: CircleScope; values: ShareValues;
  labels: Partial<Record<ShareField, string>>; enabled?: boolean;
  change: (updater: (state: CircleState) => CircleState) => void;
}) {
  const t = translation(lang);
  const available = Object.keys(values).filter(key => values[key as ShareField]) as ShareField[];
  const [fields, setFields] = useState<ShareField[]>([]);
  const [audience, setAudience] = useState('department');
  const recipient = audience === 'hr' ? hrRecipient : circleDepartment;
  const preview = projectCircle(state, item, scope, recipient);
  const isPlan = scope === 'plan';
  const hidden = state.draft.noShare || item.personOnlyRoute;
  const projected = Object.entries(preview.fields);
  return <section className="circle-scope">
    <h3>{isPlan ? t('計画の共有同意', 'Consent to share the plan') : t('この観察記録の共有同意', 'Consent to share this observation')}</h3>
    {!hidden && <details open={!isPlan}>
      <summary data-testid={isPlan ? 'plan-sharing-details' : 'observation-sharing-details'}>{t('共有する場合は、宛先と項目を選ぶ', 'Choose recipient and fields if you wish to share')}</summary>
      <label>{t('プレビューの宛先', 'Preview recipient')}
        <select data-testid={isPlan ? 'plan-share-recipient' : 'observe-share-recipient'} value={audience} onChange={event => setAudience(event.target.value)}>
          <option value="department">{t('部署の責任者', 'Department lead')}</option>
          <option value="hr">{t('人事', 'HR')}</option>
        </select>
      </label>
      <p>{isPlan ? t('目的 · 共同計画', 'Purpose · joint plan') : t('目的 · フォロー', 'Purpose · follow-up')}</p>
      {available.map(field => <label key={field} className="circle-checkbox">
        <input type="checkbox" value={field} checked={fields.includes(field)} onChange={event =>
          setFields(current => event.target.checked ? [...current, field] : current.filter(value => value !== field))} />
        {labels[field] ?? field}
      </label>)}
      <div className="circle-actions">
        <button type="button" data-testid={isPlan ? 'plan-share-consent' : 'observe-share-consent'} disabled={!enabled || !fields.some(field => available.includes(field))}
          onClick={() => change(current => setConsent(current, item, scope, recipient,
            Object.fromEntries(fields.filter(field => available.includes(field)).map(field => [field, values[field]]))))}>
          {t('この範囲に同意', 'Consent to these fields')}
        </button>
        {projected.length > 0 && <button type="button" onClick={() => change(current => setConsent(current, item, scope, recipient, {}, 'revoked'))}>
          {t('同意を撤回', 'Withdraw consent')}
        </button>}
      </div>
    </details>}
    <div data-testid={isPlan ? 'plan-share-preview' : 'follow-up-share-preview'} data-fields={Object.keys(preview.fields).join(',')} className="circle-neutral">
      <strong>{t('宛先への共有プレビュー', 'Recipient preview')}</strong>
      {projected.length ? <dl className="circle-list">{projected.map(([field, value]) =>
        <div key={field}><dt>{labels[field as ShareField] ?? field}</dt><dd>{value}</dd></div>)}</dl>
        : <p>{t('共有項目なし', 'No shared fields')}</p>}
    </div>
  </section>;
}
