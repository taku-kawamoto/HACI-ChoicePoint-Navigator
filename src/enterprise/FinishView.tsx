import { translation } from '../circle/text';
import type { Language } from '../services/questions';
import type { FinishSummary } from './finish';

type Props = {
  lang: Language;
  guided: boolean;
  summary: FinishSummary;
  recordsLabel: string;
  onRecords: () => void;
  onReplay: () => void;
  onHome: () => void;
};

export function FinishView({ lang, guided, summary, recordsLabel, onRecords, onReplay, onHome }: Props) {
  const t = translation(lang);
  const sections = [
    [t('記録したこと', 'Recorded actions'), summary.done],
    [t('未解決の事項', 'Open questions'), summary.open],
    [t('保留・見送り', 'Deferred decisions'), summary.held],
  ] as const;
  return <section className="pb-finish" data-testid="pb-completion" aria-label={t('終了時の振り返り', 'Session review')}>
    <div className="pb-panel">
      <h2>{guided ? t('架空ケースの実演を終了しました', 'The fictional case demonstration has ended') : t('終了理由', 'Reason for ending')}</h2>
      <p data-testid="pb-end-reason">{guided
        ? t('勤務内研修の相談から12週間の振り返りまでを実演しました。記録を開くと、本人に見える経過を確認できます。',
            'The demo followed an on-duty training request through twelve weeks. Open the record to review it from the worker’s perspective.')
        : summary.reason}</p>
      <div className="pb-actions">
        <button className="primary" data-testid="pb-end-records" data-manual-finish-action onClick={onRecords}>{recordsLabel}</button>
        <button data-testid="pb-end-replay" onClick={onReplay}>{t('はじめから再体験', 'Start again')}</button>
        <button data-testid="pb-end-home" onClick={onHome}>{t('入口へ戻る', 'Return to entry')}</button>
      </div>
    </div>
    <div className="pb-finish-lists">
      {sections.map(([label, entries]) => <section key={label} className="pb-panel">
        <h2>{label}</h2>
        {entries.length ? <ul>{entries.map((entry, i) => <li key={i}>{entry}</li>)}</ul>
          : <p className="pb-muted">{t('この表示範囲に該当する記録はありません。', 'No corresponding entry in this view.')}</p>}
      </section>)}
    </div>
  </section>;
}
